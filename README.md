# Torre Fuerte · Plataforma de solicitudes, cotizaciones y atención comercial

Web corporativa de **Torre Fuerte Arquitectos e Ingenieros SAC** con portafolio, servicios y un
formulario de cotización en 3 pasos. Hecha con **Vite + React**, estilo *glassmorphism + neumorphism* con degradados azules,
tema claro/oscuro y diseño responsive.

## Cómo correrla (VS Code)

Requiere Node.js 20.19 o superior.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera /dist
npm run preview  # prueba la versión compilada
```

## Identidad visual

- **Tipografía:** Archivo (autoalojada); los títulos usan la versión ancha (`--head-stretch`).
- **Tema claro:** blanco neutro con azul marino (`--accent #163a7d`).
- **Tema oscuro:** medianoche (`#0a0f1c`) con acento azul claro (`#a9c1f7`).
- Todos los colores viven en `src/styles/tokens.css`; cambiar ahí cambia todo el sitio.
- **Logo:** el logo original de Torre Fuerte (torre almenada), siempre **fondo negro y marca blanca**.
  - `public/logo-torre-fuerte.svg` / `.png`: logo cuadrado.
  - `public/logo-horizontal.svg`: placa horizontal con el nombre (texto convertido a trazos, no necesita fuentes).
  - `public/favicon.svg` y `public/apple-touch-icon.png`: íconos de pestaña y de pantalla de inicio.
  - En la web se dibuja desde `src/components/Logo.jsx` (y `Logo.tsx` en la versión Next).
- Los logos de clientes (Innova Schools, etc.) son de terceros y no se modificaron.

## Skills de diseño (`.claude/skills/`)

Copiadas sin modificar de sus repositorios oficiales (versiones del 16/12/2026 o las más recientes a esa fecha). Claude Code las detecta al abrir la carpeta.

| Skill | Origen | Licencia |
|---|---|---|
| `emil-design-eng`, `animate`, `review-animations` y demás | github.com/emilkowalski/skills | MIT |
| `impeccable` | github.com/pbakaus/impeccable | Apache 2.0 |
| `design-taste-frontend` (Taste) | github.com/Leonxlnx/taste-skill | MIT |

- `impeccable` descarga un programa auxiliar la primera vez que ejecuta sus comandos.
- De Taste se incluyó la guía (`SKILL.md` y `references/`), no sus recursos ni scripts (~40 MB).
  Para el kit completo: `npx skills add https://github.com/Leonxlnx/taste-skill --skill design-taste-frontend`

**Referencia de estructura:** skanska.com/us/en (tres áreas con imagen, portafolio guiado por fotos,
cifras en una sola fila). No se copió código, textos ni imágenes.

## Efectos visuales

`src/styles/efectos.css` reúne los azules difuminados, el cristal y el relieve. La transparencia se ajusta con
`--glass-transparency` (hoy 55 %, es decir, superficies 45 % opacas). La interacción está en
`src/hooks/useInteractivo.js`.

**La página se construye al hacer scroll** (`src/hooks/useConstruccion.js` + final de `efectos.css`): cada
título tiende una viga y el texto sube desde ella; cada bloque levanta primero su estructura y luego llegan
los acabados; las fotos se levantan de abajo hacia arriba. El avance solo crece (al subir no se desarma) y,
con «reducir movimiento» o sin JavaScript, todo se ve completo desde el inicio.

**Iconos de botones:** `@phosphor-icons/react`. El logo (`Logo.jsx`) y los logos de clientes no se tocaron.

## Estructura

```
src/
  data/        ← AQUÍ se edita el contenido
    company.js     datos de la empresa, cifras, valores, proceso
    services.js    servicios (3 áreas del brochure)
    projects.js    proyectos + qué imágenes usa cada uno
    clients.js     trayectoria por cliente
    formOptions.js opciones del formulario
  components/  secciones de la página
  lib/requests.js  validación, folio, WhatsApp/correo, guardado
  styles/      tokens (colores/tema), base, componentes, secciones, formulario
public/imagenes/  fotos y renders (cada uno con miniatura -sm.webp)
```

## Imágenes ↔ proyectos

| Carpeta | Contenido | Dónde se usa |
|---|---|---|
| `viv-1…10` | renders de viviendas | Residencial (7 proyectos; 1-2, 6-10 y 7-9 son vista día/noche) |
| `int-2…28` | renders de interiores | Diseño interior (salas, cocinas, dormitorios, baños, estudios) |
| `int-1` | fotos reales SS.HH. y lactario | Educativo · Innova Tacna 02 |
| `edu-1…7` | fotos de obra en colegios | Educativo |
| `est-1…3` | toldo y estructuras / depósitos | Estructuras metálicas |
| `hid-1` | tubería HDPE | Obras hidráulicas · Tarata |
| `marca/` | hero, portada del brochure, logos | Hero, Nosotros, Trayectoria |

La asociación de las fotos `edu-*` con una sede concreta se infirió del brochure; ajústala en `projects.js` si hace falta.
El logo de Imagina School está en `public/imagenes/marca/` pero **no se muestra**, porque no aparece en el brochure (ver `clients.js`).

## Formulario de cotización

Pide lo que el ingeniero necesita para dimensionar el trabajo: contacto, servicios, tipo de proyecto,
ubicación, áreas, pisos, documentos disponibles, presupuesto y plazo referenciales, visita técnica,
enlace a planos y descripción. Al enviar genera un **folio** (`TF-AAMMDD-XXXX`).

Se envía por `POST` a `/api/solicitudes` (el servidor del panel). Si no hay servidor, la solicitud se guarda en
el navegador («Mis solicitudes») y el cliente la envía con un clic por **WhatsApp** o **correo**. Con
`VITE_FORM_ENDPOINT` puedes apuntarla a otro servicio que acepte un `POST` JSON.

## Panel de administración (`/admin`)

Servidor Node + Express (`server/`) que recibe las solicitudes del formulario y las muestra en un panel
protegido con clave: lista con búsqueda y filtros por estado, detalle completo, cambio de estado
(Nueva → En revisión → Cotizada → Cerrada / Descartada), notas internas, historial, botones para responder por
WhatsApp, llamada o correo, exportar a CSV (Excel) y eliminar.

```bash
cp .env.example .env      # y escribe tu ADMIN_PASSWORD (mínimo 8 caracteres)
npm install
npm start                 # compila la web y la sirve en http://localhost:3001  → panel en /admin
```

Durante el desarrollo usa dos terminales: `npm run server` y `npm run dev` (Vite reenvía `/api` al servidor).
Sin `ADMIN_PASSWORD`, el servidor genera una clave temporal y la muestra en consola (solo fuera de producción).

- En local y en un servidor propio las solicitudes se guardan en `data/solicitudes.json` (carpeta configurable
  con `DATA_DIR`): haz copia de esa carpeta. En Vercel se guardan en Upstash Redis (ver más abajo).
- Detrás de un proxy HTTPS (Nginx, Caddy…) define `TRUST_PROXY=1` para que la sesión use cookie «Secure».
- Seguridad: clave comparada en tiempo constante, sesión firmada de 12 h (HttpOnly, SameSite=Strict), máximo
  6 intentos de ingreso cada 15 min y 10 envíos por hora y por IP, validación del lado del servidor y rechazo de
  peticiones de otros orígenes. El panel no se indexa en buscadores.
- Si el servidor no está disponible, el formulario sigue funcionando: la solicitud queda en el dispositivo y el
  cliente la envía por WhatsApp o correo, como antes.

## Publicar en Vercel

`vercel.json` ya indica que es un proyecto Vite, redirige `/api/*` a la función `api/index.js` (la misma API del
servidor local) y `/admin` a la aplicación. Pasos:

1. Sube estos archivos a tu repositorio de GitHub (rama `main`); Vercel despliega solo.
2. En Vercel → tu proyecto → **Storage** → **Marketplace** → **Upstash Redis** → crear y conectar al proyecto.
   Vercel agrega `KV_REST_API_URL` y `KV_REST_API_TOKEN` automáticamente.
3. En **Settings → Environment Variables** agrega `ADMIN_PASSWORD` (tu clave, mínimo 8 caracteres) y
   `SESSION_SECRET` (texto largo al azar, ver `.env.example`).
4. **Redeploy** (las variables nuevas se aplican en el siguiente despliegue) y entra a `https://tu-dominio/admin`.

Si falta alguna variable, `/api/…` responde con un mensaje que dice cuál.

## Notas

- Las cifras de la portada (13 servicios, 5 clientes, 3 regiones) se calcularon de «Servicios ejecutados» del brochure; edítalas en `company.js`.
- No se incluyó la lista completa de fotos de avance de obra ni la experiencia individual con CIP del brochure.
