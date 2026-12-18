import { WhatsappLogo } from '@phosphor-icons/react';
import { EMPRESA } from '../data/company.js';

export default function WhatsAppFab() {
  return (
    <a
      className="fab"
      href={`https://wa.me/${EMPRESA.whatsapp}?text=${encodeURIComponent(
        'Hola Torre Fuerte, quisiera información sobre sus servicios.',
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
    >
      <span className="dot">
        <WhatsappLogo size={20} />
      </span>
      <span>WhatsApp</span>
    </a>
  );
}
