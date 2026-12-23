import { useEffect, useRef } from 'react';
import { CheckCircle, Clock, EnvelopeSimple, Trash, Tray, WhatsappLogo, X } from '@phosphor-icons/react';
import { nombreServicio } from '../data/services.js';
import { urlCorreo, urlWhatsapp } from '../lib/requests.js';

const fecha = (iso) =>
  new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });

export default function MyRequests({ solicitudes, onEliminar, onCerrar, onNueva }) {
  const cerrarRef = useRef(null);

  useEffect(() => {
    const previo = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cerrarRef.current?.focus();
    const alTeclear = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', alTeclear);
    return () => {
      window.removeEventListener('keydown', alTeclear);
      document.body.style.overflow = overflow;
      previo?.focus?.();
    };
  }, [onCerrar]);

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="mis-sol-titulo">
        <div className="modal-head">
          <div>
            <h3 id="mis-sol-titulo">Mis solicitudes</h3>
            <p className="hint" style={{ marginTop: 4 }}>
              Guardadas solo en este dispositivo.
            </p>
          </div>
          <button ref={cerrarRef} type="button" className="icon-btn" onClick={onCerrar} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>

        {solicitudes.length === 0 ? (
          <div className="empty">
            <Tray size={44} weight="duotone" />
            <p>Aún no has enviado solicitudes.</p>
            <button type="button" className="btn btn--primary btn--sm" onClick={onNueva}>
              Solicitar cotización
            </button>
          </div>
        ) : (
          <ul className="req-list">
            {solicitudes.map((s) => (
              <li key={s.folio} className="req">
                <div className="req-top">
                  <b>{s.folio}</b>
                  <span className={`status${s.envio === 'servidor' ? ' status--ok' : ''}`}>
                    {s.envio === 'servidor' ? <CheckCircle size={13} /> : <Clock size={13} />}
                    {s.envio === 'servidor' ? 'Enviada' : 'Pendiente de enviar'}
                  </span>
                </div>
                <p>
                  <strong>{s.servicios.map(nombreServicio).join(', ')}</strong>
                  <br />
                  {[s.distrito, s.departamento].filter(Boolean).join(', ')} · <small>{fecha(s.creada)}</small>
                </p>
                <div className="req-actions">
                  <a className="btn btn--sm" href={urlWhatsapp(s)} target="_blank" rel="noopener noreferrer">
                    <WhatsappLogo size={15} /> WhatsApp
                  </a>
                  <a className="btn btn--sm" href={urlCorreo(s)}>
                    <EnvelopeSimple size={15} /> Correo
                  </a>
                  <button
                    type="button"
                    className="btn btn--sm btn--ghost"
                    onClick={() => onEliminar(s.folio)}
                    aria-label={`Eliminar solicitud ${s.folio}`}
                  >
                    <Trash size={15} /> Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
