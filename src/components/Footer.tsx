import Link from "next/link";
import { SITE } from "@/data/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <Logo />
        <nav className="footer-nav" aria-label="Pie de página">
          <Link href="/#servicios">Servicios</Link>
          <Link href="/#proyectos">Proyectos</Link>
          <Link href="/#nosotros">Nosotros</Link>
          <Link href="/#cotizar">Cotizar</Link>
          <Link href="/seguimiento">Seguimiento</Link>
        </nav>
        <p>{SITE.direccion}</p>
        <p>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a> · {SITE.telefonos.map((t) => t.label).join(" / ")}
        </p>
        <p className="footer-line">
          © {new Date().getFullYear()} {SITE.razonSocial} · RUC {SITE.ruc}
        </p>
      </div>
    </footer>
  );
}
