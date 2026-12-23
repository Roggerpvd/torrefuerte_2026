// Función serverless (Vercel): valida la solicitud y la envía por correo con Resend.
import { randomUUID } from 'node:crypto';
import { validarSolicitud } from '../server/validar.js';
import { resumenTexto } from '../src/lib/requests.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' });
  const { origin, host } = req.headers;
  if (origin && URL.parse(origin)?.host !== host) return res.status(403).json({ error: 'Origen no permitido.' });
  if (Number(req.headers['content-length']) > 20000) return res.status(413).json({ error: 'Solicitud demasiado grande.' });

  const r = validarSolicitud(req.body);
  if (!r.ok) return res.status(400).json({ error: r.error });
  const { RESEND_API_KEY, CONTACT_EMAIL, FROM_EMAIL = 'onboarding@resend.dev' } = process.env;
  if (!RESEND_API_KEY || !CONTACT_EMAIL) return res.status(503).json({ error: 'Envío no configurado.' });

  const folio = /^TF-\d{6}-[A-Z0-9]{4}$/.test(r.folio) ? r.folio : `TF-${randomUUID().slice(0, 10).toUpperCase()}`;
  try {
    const envio = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [CONTACT_EMAIL],
        reply_to: r.datos.correo,
        subject: `Solicitud de cotización ${folio}`,
        text: resumenTexto({ ...r.datos, folio }),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!envio.ok) throw new Error(`Resend ${envio.status}`);
  } catch (e) {
    console.error(e.message);
    return res.status(502).json({ error: 'No se pudo enviar.' });
  }
  return res.status(201).json({ folio });
}
