// Función de Vercel: atiende todo lo que empieza con /api (ver vercel.json)
import { crearApp } from '../server/app.js';

let handler;
try {
  handler = (await crearApp()).app;
} catch (e) {
  console.error(e);
  handler = (_req, res) =>
    res.status(500).json({ error: `Servidor mal configurado: ${e.message}` });
}

export default handler;
