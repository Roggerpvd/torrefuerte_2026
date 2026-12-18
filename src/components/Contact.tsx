import Link from "next/link";
import { Building2, FileSearch, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE, waLink } from "@/data/site";
import { QuoteForm } from "./QuoteForm";
import { Reveal } from "./Reveal";

export function Contact() {
  return (
    <section id="cotizar" className="section">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">Cotización y contacto</span>
          <h2>Cuéntanos tu proyecto y te respondemos</h2>
          <p>
            Completa el formulario con los datos que necesita nuestro equipo técnico para evaluar tu requerimiento. Al enviarlo
            recibirás un código para seguir el estado de tu solicitud.
          </p>
        </Reveal>

        <div className="contact-grid">
          <Reveal className="contact-col">
            <aside className="glass contact-card" aria-label="Datos de contacto">
              <h3>Atención directa</h3>
              <p>¿Prefieres hablar con nosotros? Escríbenos o llámanos.</p>
              <ul className="contact-list">
                <li>
                  <span className="ci-ico">
                    <Phone aria-hidden="true" />
                  </span>
                  <div>
                    <small>Teléfonos</small>
                    {SITE.telefonos.map((t, i) => (
                      <span key={t.tel}>
                        {i > 0 && " / "}
                        <a href={`tel:+${t.tel}`}>
                          <b>{t.label}</b>
                        </a>
                      </span>
                    ))}
                  </div>
                </li>
                <li>
                  <span className="ci-ico">
                    <Mail aria-hidden="true" />
                  </span>
                  <div>
                    <small>Correo</small>
                    <a href={`mailto:${SITE.email}`}>
                      <b>{SITE.email}</b>
                    </a>
                  </div>
                </li>
                <li>
                  <span className="ci-ico">
                    <MapPin aria-hidden="true" />
                  </span>
                  <div>
                    <small>Oficina</small>
                    <span>{SITE.direccion}</span>
                  </div>
                </li>
                <li>
                  <span className="ci-ico">
                    <Building2 aria-hidden="true" />
                  </span>
                  <div>
                    <small>Razón social</small>
                    <span>
                      {SITE.razonSocial}
                      <br />
                      RUC {SITE.ruc}
                    </span>
                  </div>
                </li>
              </ul>
              <div className="contact-actions">
                <a
                  className="btn btn-primary"
                  href={waLink("Hola Torre Fuerte, quisiera información sobre una cotización.")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle aria-hidden="true" /> Escribir por WhatsApp
                </a>
                <Link className="btn" href="/seguimiento">
                  <FileSearch aria-hidden="true" /> Consultar mi solicitud
                </Link>
              </div>
            </aside>
          </Reveal>

          <Reveal delay={100}>
            <QuoteForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
