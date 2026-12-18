import { useState } from 'react';
import { ClipboardText, List, Moon, Sun, X } from '@phosphor-icons/react';
import Logo from './Logo.jsx';

const ENLACES = [
  { href: '#servicios', texto: 'Servicios' },
  { href: '#proyectos', texto: 'Proyectos' },
  { href: '#trayectoria', texto: 'Trayectoria' },
  { href: '#nosotros', texto: 'Nosotros' },
  { href: '#contacto', texto: 'Contacto' },
];

export function ThemeSwitch({ theme, onToggle }) {
  const oscuro = theme === 'dark';
  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={oscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      title={oscuro ? 'Tema claro' : 'Tema oscuro'}
      onClick={onToggle}
    >
      {oscuro ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
    </button>
  );
}

export default function Header({ theme, onToggleTheme, onOpenRequests, requestCount }) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  return (
    <header className="site-header">
      <div className="container">
        <div className="bar">
          <a className="brand" href="#inicio" aria-label="Torre Fuerte, ir al inicio" onClick={cerrar}>
            <Logo />
            <span className="brand-text">
              <strong>Torre Fuerte</strong>
              <span>Arquitectos e Ingenieros</span>
            </span>
          </a>

          <nav className="nav" aria-label="Principal">
            {ENLACES.map((l) => (
              <a key={l.href} href={l.href}>
                {l.texto}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={onOpenRequests}
              aria-label={`Mis solicitudes (${requestCount})`}
              title="Mis solicitudes"
            >
              <ClipboardText size={19} aria-hidden="true" />
              {requestCount > 0 && (
                <span className="badge" aria-hidden="true">
                  {requestCount}
                </span>
              )}
            </button>
            <ThemeSwitch theme={theme} onToggle={onToggleTheme} />
            <a className="btn btn--primary btn--sm btn--cta" href="#cotizar">
              Cotizar
            </a>
            <button
              type="button"
              className="icon-btn menu-btn"
              aria-expanded={abierto}
              aria-controls="menu-movil"
              aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setAbierto((v) => !v)}
            >
              {abierto ? <X size={20} /> : <List size={20} />}
            </button>
          </div>
        </div>
      </div>

        <div id="menu-movil" className="mobile-sheet" hidden={!abierto}>
          <nav aria-label="Menú móvil">
            {ENLACES.map((l) => (
              <a key={l.href} href={l.href} onClick={cerrar}>
                {l.texto}
              </a>
            ))}
          </nav>
          <a className="btn btn--primary btn--block" href="#cotizar" onClick={cerrar}>
            Solicitar cotización
          </a>
        </div>
    </header>
  );
}
