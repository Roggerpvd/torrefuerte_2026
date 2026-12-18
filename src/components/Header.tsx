"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/#servicios", label: "Servicios" },
  { href: "/#proyectos", label: "Proyectos" },
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/seguimiento", label: "Seguimiento" },
];

export function Header() {
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto]);

  return (
    <header className="site-header">
      <div className="container">
        <div className="header-bar glass">
          <Logo />

          <nav className="nav" aria-label="Principal">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <Link href="/#cotizar" className="btn btn-primary btn-sm">
              Solicitar cotización
            </Link>
            <ThemeToggle />
            <button
              type="button"
              className="btn btn-icon menu-btn"
              aria-expanded={abierto}
              aria-controls="menu-movil"
              aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setAbierto((v) => !v)}
            >
              {abierto ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>

          <nav id="menu-movil" className="mobile-menu glass" aria-label="Menú móvil" hidden={!abierto}>
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setAbierto(false)}>
                {l.label}
              </Link>
            ))}
            <Link href="/#cotizar" className="btn btn-primary" onClick={() => setAbierto(false)}>
              Solicitar cotización
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
