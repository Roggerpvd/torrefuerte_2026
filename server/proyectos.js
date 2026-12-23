// Gestión de los proyectos de la página: fotos en Vercel Blob (o en data/ al trabajar en local).
import express from 'express';
import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DIR } from './config.js';
import { poner, quitar, todos } from './store.js';

const CATEGORIAS = ['residencial', 'interior', 'educativo', 'estructuras', 'hidraulica'];
const enBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const URL_VALIDA = /^(https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/proyectos\/|\/api\/imagenes\/)[\w.-]+$/i;
const CARPETA = path.join(DIR, 'imagenes');
const texto = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

async function borrarFotos(urls) {
  try {
    const remotas = urls.filter((u) => u.startsWith('https://'));
    if (remotas.length) await (await import('@vercel/blob')).del(remotas);
    await Promise.all(urls.filter((u) => u.startsWith('/api/')).map((u) => fs.rm(path.join(CARPETA, path.basename(u)), { force: true })));
  } catch (e) {
    console.error('No se borraron las fotos:', e.message);
  }
}

export function rutasProyectos(app, soloAdmin) {
  app.get('/api/proyectos', async (_req, res) => {
    const propios = (await todos('proyectos')).sort((a, b) => b.creado.localeCompare(a.creado));
    res.json({ propios, ocultos: (await todos('ocultos')).map((o) => o.id) });
  });

  app.get('/api/imagenes/:nombre', (req, res) => res.sendFile(path.join(CARPETA, path.basename(req.params.nombre))));

  app.post('/api/admin/imagenes', soloAdmin, express.raw({ type: 'image/*', limit: '4mb' }), async (req, res) => {
    const b = req.body;
    // Se comprueba el contenido real, no solo el tipo declarado
    const jpg = b?.[0] === 0xff && b?.[1] === 0xd8;
    const webp = b?.toString('ascii', 8, 12) === 'WEBP';
    if (!jpg && !webp) return res.status(400).json({ error: 'La foto debe ser JPG o WebP.' });
    const nombre = `${randomUUID()}.${jpg ? 'jpg' : 'webp'}`;
    if (enBlob()) {
      const { put } = await import('@vercel/blob');
      const { url } = await put(`proyectos/${nombre}`, b, { access: 'public', contentType: jpg ? 'image/jpeg' : 'image/webp' });
      return res.status(201).json({ url });
    }
    if (process.env.VERCEL) return res.status(503).json({ error: 'Falta conectar Vercel Blob.' });
    await fs.mkdir(CARPETA, { recursive: true });
    await fs.writeFile(path.join(CARPETA, nombre), b);
    res.status(201).json({ url: `/api/imagenes/${nombre}` });
  });

  app.post('/api/admin/proyectos', soloAdmin, async (req, res) => {
    const d = req.body ?? {};
    const titulo = texto(d.titulo, 90);
    const fotos = Array.isArray(d.fotos) ? d.fotos.filter((u) => URL_VALIDA.test(u)).slice(0, 10) : [];
    if (!titulo || !CATEGORIAS.includes(d.categoria) || !fotos.length)
      return res.status(400).json({ error: 'Completa el título, la categoría y al menos una foto.' });
    const previo = (await todos('proyectos')).find((p) => p.id === d.id);
    const id = previo?.id ?? `web-${randomUUID().slice(0, 8)}`;
    const residencial = d.categoria === 'residencial';
    const p = {
      id,
      titulo,
      categoria: d.categoria,
      tipo: d.tipo === 'Render' ? 'Render' : 'Obra ejecutada',
      descripcion: texto(d.descripcion, 280),
      ubicacion: texto(d.ubicacion, 80),
      servicio: residencial ? 'Diseño arquitectónico' : titulo,
      servicios: residencial ? ['arq-residencial'] : [],
      tipoProyecto: residencial ? 'residencial' : '',
      imagenes: fotos.map((src, i) => ({ src, alt: `${titulo}, foto ${i + 1}` })),
      creado: previo?.creado ?? new Date().toISOString(),
    };
    await poner('proyectos', id, p);
    if (previo) await borrarFotos(previo.imagenes.map((f) => f.src).filter((u) => !fotos.includes(u)));
    res.status(201).json({ proyecto: p });
  });

  app.delete('/api/admin/proyectos/:id', soloAdmin, async (req, res) => {
    const p = (await todos('proyectos')).find((x) => x.id === req.params.id);
    if (!p) return res.status(404).json({ error: 'No existe.' });
    await quitar('proyectos', p.id);
    await borrarFotos(p.imagenes.map((f) => f.src));
    res.json({ ok: true });
  });

  app.put('/api/admin/ocultos', soloAdmin, async (req, res) => {
    const id = texto(req.body?.id, 40);
    if (!id) return res.status(400).json({ error: 'Falta el proyecto.' });
    if (req.body.oculto) await poner('ocultos', id, { id });
    else await quitar('ocultos', id);
    res.json({ ok: true });
  });
}
