"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const alternar = () => {
    const el = document.documentElement;
    const siguiente = el.dataset.theme === "dark" ? "light" : "dark";
    el.dataset.theme = siguiente;
    try {
      localStorage.setItem("tf-theme", siguiente);
    } catch {
      /* modo privado: el cambio sigue valiendo en esta visita */
    }
  };

  // Ambos íconos se renderizan; CSS muestra el correcto según data-theme (sin desajuste de hidratación)
  return (
    <button
      type="button"
      className="btn btn-icon theme-toggle"
      onClick={alternar}
      aria-label="Cambiar entre tema claro y oscuro"
      title="Cambiar tema"
    >
      <Sun className="icon-sun" aria-hidden="true" />
      <Moon className="icon-moon" aria-hidden="true" />
    </button>
  );
}
