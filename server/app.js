import express from 'express';
import { COOKIE, crearAuth, leerCookie, resolverClave, resolverSecreto } from './auth.js';
import { ESTADOS, actualizar, contar, crear, eliminar, guardarSuscripcion, iniciarAlmacen, listar } from './store.js';
import { rutasProyectos } from './proyectos.js';
import { clavePush, correo, push } from './avisos.js';
import { validarSolicitud } from './validar.js';

/**
 * API de solicitudes y del panel de administración.
 * La usan tanto el servidor local (server/index.js) como la función de Vercel (api/index.js).
 */
export async function crearApp({ almacen } = {}) {
  const { clave, generada } = resolverClave();
  const auth = crearAuth({ clave, secreto: await resolverSecreto() });
  await iniciarAlmacen(almacen);

  const app = express();
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY || process.env.VERCEL) app.set('trust proxy', 1);

  /* ───────── Límite de intentos por IP ───────── */
  const limitar = (nombre, max, ventanaMs) => async (req, res, next) => {
    try {
      if ((await contar(`${nombre}:${req.ip}`, ventanaMs)) > max) {
        res.set('Retry-After', String(Math.ceil(ventanaMs / 1000)));
        return res.status(429).json({ error: 'Demasiados intentos. Espera un momento.' });
      }
      next();
    } catch (e) {
      next(e);
    }
  };
  const limiteLogin = limitar('login', 6, 15 * 60_000);
  const limiteEnvio = limitar('envio', 10, 60 * 60_000);

  /* ───────── Cabeceras y protección básica ───────── */
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
    });
    if (req.path.startsWith('/api/') || req.path === '/admin') {
      res.set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' });
    }
    // Las acciones que cambian datos solo se aceptan desde esta misma web
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const origen = req.headers.origin;
      let host = '';
      try {
        host = origen ? new URL(origen).host : '';
      } catch {
        return res.status(403).json({ error: 'Origen no permitido.' });
      }
      if (origen && host !== req.headers.host) {
        return res.status(403).json({ error: 'Origen no permitido.' });
      }
    }
    next();
  });
  app.use(express.json({ limit: '64kb' }));

  /* ───────── Recepción pública de solicitudes ───────── */
  app.post('/api/solicitudes', limiteEnvio, async (req, res) => {
    const v = validarSolicitud(req.body);
    if (!v.ok) return res.status(400).json({ error: v.error });
    const s = await crear(v.datos, v.folio);
    // Un fallo en los avisos no debe perder la solicitud ya guardada
    await Promise.allSettled([push(s), correo(s)]);
    res.status(201).json({ folio: s.folio });
  });

  /* ───────── Administrador ───────── */
  const serializar = (nombre, valor, req, maxAge) =>
    [
      `${nombre}=${encodeURIComponent(valor)}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Strict',
      req.secure ? 'Secure' : '',
      `Max-Age=${Math.floor(maxAge / 1000)}`,
    ]
      .filter(Boolean)
      .join('; ');

  const soloAdmin = (req, res, next) =>
    auth.tokenValido(leerCookie(req, COOKIE)) ? next() : res.status(401).json({ error: 'No autorizado.' });

  app.post('/api/admin/login', limiteLogin, (req, res) => {
    if (!auth.claveCorrecta(req.body?.clave)) return res.status(401).json({ error: 'Clave incorrecta.' });
    res.set('Set-Cookie', serializar(COOKIE, auth.crearToken(), req, auth.duracion));
    res.json({ ok: true });
  });
  app.post('/api/admin/logout', (req, res) => {
    res.set('Set-Cookie', serializar(COOKIE, '', req, 0));
    res.json({ ok: true });
  });
  app.get('/api/admin/me', soloAdmin, (_req, res) => res.json({ ok: true, estados: ESTADOS }));

  app.get('/api/admin/solicitudes', soloAdmin, async (_req, res) => {
    res.json({ solicitudes: await listar(), estados: ESTADOS });
  });

  app.patch('/api/admin/solicitudes/:folio', soloAdmin, async (req, res) => {
    const { estado, nota, monto } = req.body ?? {};
    if (monto !== undefined && monto !== null && !(Number.isFinite(monto) && monto >= 0 && monto <= 1e9))
      return res.status(400).json({ error: 'Monto inválido.' });
    if (estado !== undefined && !(estado in ESTADOS)) return res.status(400).json({ error: 'Estado inválido.' });
    const texto = typeof nota === 'string' ? nota.trim().slice(0, 1000) : '';
    const s = await actualizar(req.params.folio, { estado, nota: texto, monto });
    if (!s) return res.status(404).json({ error: 'No existe.' });
    res.json({ solicitud: s });
  });

  app.delete('/api/admin/solicitudes/:folio', soloAdmin, async (req, res) => {
    (await eliminar(req.params.folio)) ? res.json({ ok: true }) : res.status(404).json({ error: 'No existe.' });
  });

  const celda = (v) => {
    let t = Array.isArray(v) ? v.join('; ') : String(v ?? '');
    if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; // evita fórmulas al abrir en Excel
    return `"${t.replace(/"/g, '""')}"`;
  };
  app.get('/api/admin/push', soloAdmin, (_req, res) => res.json({ clave: clavePush }));
  app.post('/api/admin/push', soloAdmin, async (req, res) => {
    const { endpoint, keys } = req.body ?? {};
    // Solo servicios push conocidos: el servidor no debe llamar a direcciones arbitrarias
    const host = URL.parse(endpoint ?? '')?.hostname ?? '';
    if (!/(^|\.)(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/.test(host) || !keys?.auth || !keys?.p256dh)
      return res.status(400).json({ error: 'Suscripción inválida.' });
    await guardarSuscripcion({ endpoint, keys: { auth: keys.auth, p256dh: keys.p256dh } });
    res.json({ ok: true });
  });

  rutasProyectos(app, soloAdmin);

  app.get('/api/admin/solicitudes.csv', soloAdmin, async (_req, res) => {
    const cols = [
      'folio', 'creada', 'estado', 'monto', 'nombre', 'documento', 'empresa', 'telefono', 'correo',
      'contactoPreferido', 'horario', 'servicios', 'tipoProyecto', 'estadoInmueble', 'departamento',
      'provincia', 'distrito', 'direccion', 'areaTerreno', 'areaConstruida', 'pisos', 'presupuesto',
      'plazo', 'inicio', 'visitaTecnica', 'enlace', 'descripcion',
    ];
    const filas = (await listar()).map((s) => cols.map((c) => celda(s[c])).join(','));
    res.type('text/csv; charset=utf-8');
    res.set('Content-Disposition', 'attachment; filename="solicitudes-torre-fuerte.csv"');
    res.send('\uFEFF' + [cols.join(','), ...filas].join('\r\n'));
  });

  app.use('/api', (_req, res) => res.status(404).json({ error: 'No existe.' }));

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status && err.status < 500 ? err.status : 500).json({ error: 'Error del servidor.' });
  });

  return { app, claveGenerada: generada ? clave : null };
}
