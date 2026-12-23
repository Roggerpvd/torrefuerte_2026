// Avisos al administrador: notificación push y, si está configurado, correo.
import webpush from 'web-push';
import { resumenTexto } from '../src/lib/requests.js';
import { quitarSuscripcion, suscripciones } from './store.js';

const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, RESEND_API_KEY, CONTACT_EMAIL, FROM_EMAIL } = process.env;
export const clavePush = VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY ? VAPID_PUBLIC_KEY : null;
if (clavePush) {
  webpush.setVapidDetails(`mailto:${CONTACT_EMAIL || 'torrefuertearquitectos@gmail.com'}`, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
}

export async function push(s) {
  if (!clavePush) return;
  const aviso = JSON.stringify({ titulo: 'Nueva cotización', texto: `${s.nombre} · ${s.distrito}` });
  await Promise.allSettled(
    (await suscripciones()).map((sub) =>
      webpush.sendNotification(sub, aviso, { urgency: 'high' }).catch((e) => {
        if (e.statusCode === 404 || e.statusCode === 410) return quitarSuscripcion(sub.endpoint);
        console.error('Push', e.statusCode);
      }),
    ),
  );
}

export async function correo(s) {
  if (!RESEND_API_KEY || !CONTACT_EMAIL) return false;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM_EMAIL || 'onboarding@resend.dev',
      to: [CONTACT_EMAIL],
      reply_to: s.correo || undefined,
      subject: `Solicitud de cotización ${s.folio}`,
      text: resumenTexto(s),
    }),
    signal: AbortSignal.timeout(8000),
  });
  return res.ok;
}
