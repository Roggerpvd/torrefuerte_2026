import { EnvelopeSimple, MapPin, Phone, WhatsappLogo } from '@phosphor-icons/react';
import { EMPRESA } from '../data/company.js';
import Logo from './Logo.jsx';

export default function Contact() {
  const [usuario, dominio] = EMPRESA.correo.split('@');
  return (
    <>
      <section id="contacto" className="section section--alt" aria-labelledby="contacto-titulo">
        <div className="container">
          <div className="section-head">
            <h2 id="contacto-titulo">Hablemos de tu proyecto</h2>
            <p>También puedes escribirnos o llamarnos directamente.</p>
          </div>

          <div className="contact-grid">
            <div className="contact-item">
              <h3>
                <Phone size={19} weight="duotone" aria-hidden="true" /> Teléfonos
              </h3>
              {EMPRESA.telefonos.map((t) => (
                <a key={t.tel} href={`tel:${t.tel}`}>
                  {t.texto}
                </a>
              ))}
            </div>
            <div className="contact-item">
              <h3>
                <WhatsappLogo size={19} weight="duotone" aria-hidden="true" /> WhatsApp
              </h3>
              <a href={`https://wa.me/${EMPRESA.whatsapp}`} target="_blank" rel="noopener noreferrer">
                Escríbenos ahora
              </a>
            </div>
            <div className="contact-item">
              <h3>
                <EnvelopeSimple size={19} weight="duotone" aria-hidden="true" /> Correo
              </h3>
              <a href={`mailto:${EMPRESA.correo}`}>
                {usuario}
                <wbr />@{dominio}
              </a>
            </div>
            <div className="contact-item">
              <h3>
                <MapPin size={19} weight="duotone" aria-hidden="true" /> Oficina
              </h3>
              <a href={EMPRESA.mapa} target="_blank" rel="noopener noreferrer">
                {EMPRESA.direccion}
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <span className="brand">
              <Logo />
              <span className="brand-text">
                <strong>Torre Fuerte</strong>
                <span>Arquitectos e Ingenieros</span>
              </span>
            </span>
            <nav className="footer-nav" aria-label="Pie de página">
              <a href="#servicios">Servicios</a>
              <a href="#proyectos">Proyectos</a>
              <a href="#trayectoria">Trayectoria</a>
              <a href="#nosotros">Nosotros</a>
              <a href="#cotizar">Cotizar</a>
            </nav>
          </div>
          <div className="footer-legal">
            <p>
              {EMPRESA.razonSocial} · RUC {EMPRESA.ruc}
            </p>
            <p><a href="/privacidad.html">Política de privacidad</a></p>
            <p>© {new Date().getFullYear()} Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
