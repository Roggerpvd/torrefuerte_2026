import { useCallback, useEffect, useState } from 'react';
import { CATEGORIAS, PROYECTOS, miniatura } from '../data/projects.js';

const VACIO = { titulo: '', categoria: 'residencial', tipo: 'Obra ejecutada', ubicacion: '', descripcion: '', fotos: [] };
const categoria = (id) => CATEGORIAS.find((c) => c.id === id)?.nombre;

async function pedir(ruta, opciones) {
  const res = await fetch(ruta, opciones);
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(datos.error || 'No se pudo completar la acción.');
  return datos;
}
const enviar = (ruta, method, body) =>
  pedir(ruta, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

// Reduce la foto en el propio equipo para que suba rápido y la web cargue ligera
async function subir(archivo) {
  const bmp = await createImageBitmap(archivo, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error(`No se pudo leer «${archivo.name}». Usa JPG o PNG.`);
  });
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const lienzo = Object.assign(document.createElement('canvas'), { width: bmp.width * k, height: bmp.height * k });
  lienzo.getContext('2d').drawImage(bmp, 0, 0, lienzo.width, lienzo.height);
  const aBlob = (tipo) => new Promise((ok) => lienzo.toBlob(ok, tipo, 0.82));
  let blob = await aBlob('image/webp');
  if (blob.type !== 'image/webp') blob = await aBlob('image/jpeg');
  return (await pedir('/api/admin/imagenes', { method: 'POST', headers: { 'Content-Type': blob.type }, body: blob })).url;
}

export default function PaginaWeb() {
  const [datos, setDatos] = useState({ propios: [], ocultos: [] });
  const [form, setForm] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [porBorrar, setPorBorrar] = useState(null);

  const cargar = useCallback(async () => setDatos(await pedir('/api/proyectos')), []);
  const intentar = async (fn) => {
    setOcupado(true);
    setMensaje('');
    try {
      await fn();
    } catch (e) {
      setMensaje(e.message);
    }
    setOcupado(false);
  };
  useEffect(() => {
    cargar().catch((e) => setMensaje(e.message));
  }, [cargar]);

  const campo = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  const agregarFotos = (e) => {
    const archivos = [...e.target.files].slice(0, 10 - form.fotos.length);
    e.target.value = '';
    intentar(async () => {
      for (const a of archivos) {
        const url = await subir(a);
        setForm((f) => f && { ...f, fotos: [...f.fotos, url] });
      }
    });
  };
  const publicar = (e) => {
    e.preventDefault();
    intentar(async () => {
      await enviar('/api/admin/proyectos', 'POST', form);
      setForm(null);
      await cargar();
      setMensaje('Proyecto publicado en la página principal.');
    });
  };

  if (form) {
    return (
      <form className="web-form" onSubmit={publicar}>
        <h2>{form.id ? 'Editar proyecto' : 'Nuevo proyecto'}</h2>
        <label>Título<input className="input" required maxLength={90} {...campo('titulo')} /></label>
        <div className="web-dos">
          <label>Categoría
            <select className="select" {...campo('categoria')}>
              {CATEGORIAS.slice(1).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
          <label>Tipo
            <select className="select" {...campo('tipo')}>
              <option>Obra ejecutada</option>
              <option>Render</option>
            </select>
          </label>
        </div>
        <label>Ubicación (opcional)<input className="input" maxLength={80} {...campo('ubicacion')} /></label>
        <label>Descripción breve<textarea className="textarea" rows={3} maxLength={280} {...campo('descripcion')} /></label>
        <label>Fotos (hasta 10). La primera es la portada.
          <input type="file" accept="image/*" multiple disabled={ocupado || form.fotos.length >= 10} onChange={agregarFotos} />
        </label>
        <ul className="web-fotos">
          {form.fotos.map((src, i) => (
            <li key={src}>
              <img src={src} alt={`Foto ${i + 1}`} />
              {i === 0 ? <span>Portada</span> : (
                <button type="button" className="btn btn--sm" onClick={() => setForm({ ...form, fotos: [src, ...form.fotos.filter((u) => u !== src)] })}>Hacer portada</button>
              )}
              <button type="button" className="btn btn--sm" onClick={() => setForm({ ...form, fotos: form.fotos.filter((u) => u !== src) })}>Quitar</button>
            </li>
          ))}
        </ul>
        {(ocupado || mensaje) && <p role="status">{ocupado ? 'Procesando…' : mensaje}</p>}
        <div className="fila">
          <button className="btn btn--primary" disabled={ocupado || !form.fotos.length}>Publicar</button>
          <button type="button" className="btn" onClick={() => { setForm(null); setMensaje(''); }}>Cancelar</button>
        </div>
      </form>
    );
  }

  const lista = [...datos.propios.map((p) => ({ ...p, propio: true })), ...PROYECTOS];
  return (
    <section className="web">
      <div className="fila">
        <p>Los proyectos nuevos aparecen primero en la página principal.</p>
        <button className="btn btn--primary" onClick={() => { setForm(VACIO); setMensaje(''); }}>Nuevo proyecto</button>
      </div>
      {mensaje && <p role="status">{mensaje}</p>}
      <ul className="web-lista">
        {lista.map((p) => {
          const oculto = datos.ocultos.includes(p.id);
          return (
            <li key={p.id} data-oculto={oculto}>
              <img src={miniatura(p.imagenes[0].src)} alt="" loading="lazy" />
              <h3>{p.titulo}</h3>
              <small>{categoria(p.categoria)} · {oculto ? 'Oculto' : 'Visible'}</small>
              <div className="fila">
                {p.propio ? (
                  porBorrar === p.id ? (
                    <>
                      <button className="btn btn--sm" disabled={ocupado} onClick={() => intentar(async () => { await pedir(`/api/admin/proyectos/${p.id}`, { method: 'DELETE' }); await cargar(); })}>Confirmar</button>
                      <button className="btn btn--sm" onClick={() => setPorBorrar(null)}>Cancelar</button>
                    </>
                  ) : (
                    <>
                      <button className="btn btn--sm" onClick={() => setForm({ ...p, ubicacion: p.ubicacion ?? '', fotos: p.imagenes.map((f) => f.src) })}>Editar</button>
                      <button className="btn btn--sm" onClick={() => setPorBorrar(p.id)}>Eliminar</button>
                    </>
                  )
                ) : (
                  <button className="btn btn--sm" disabled={ocupado} onClick={() => intentar(async () => { await enviar('/api/admin/ocultos', 'PUT', { id: p.id, oculto: !oculto }); await cargar(); })}>
                    {oculto ? 'Mostrar' : 'Ocultar'}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
