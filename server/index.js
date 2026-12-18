import express from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crearApp } from './app.js';
import { almacenamiento } from './store.js';

// Servidor propio (PC, VPS, Railway…). En Vercel se usa api/index.js en su lugar.
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(RAIZ, 'dist');
const PUERTO = Number(process.env.PORT) || 3001;
const produccion = process.env.NODE_ENV === 'production' || process.argv.includes('--produccion');

let creada;
try {
  creada = await crearApp();
} catch (e) {
  console.error(`\n  ${e.message}\n  Defínela en el archivo .env (copia .env.example) o en las variables de entorno.\n`);
  process.exit(1);
}
const { app, claveGenerada } = creada;

/* ───────── Sitio web (carpeta dist) ───────── */
if (existsSync(DIST)) {
  app.use(express.static(DIST, { index: false, maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    res.sendFile(path.join(DIST, 'index.html'));
  });
}

app.listen(PUERTO, () => {
  console.log(`\n  Torre Fuerte · servidor en http://localhost:${PUERTO}  (datos: ${almacenamiento()})`);
  console.log(`  Panel de administración: http://localhost:${PUERTO}/admin`);
  if (claveGenerada) {
    console.log(`\n  Sin ADMIN_PASSWORD definida. Clave temporal de esta sesión: ${claveGenerada}`);
    console.log('  (define ADMIN_PASSWORD en .env o en el entorno para fijarla)\n');
  }
  if (!existsSync(DIST)) console.log('  Aviso: no existe dist/. Ejecuta «npm run build» para servir la web desde aquí.\n');
  if (produccion && !process.env.TRUST_PROXY) {
    console.log('  Nota: si usas HTTPS mediante un proxy, define TRUST_PROXY=1 para que la cookie sea «Secure».\n');
  }
});
