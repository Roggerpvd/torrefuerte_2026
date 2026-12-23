import type { Metadata } from "next";
import { Suspense } from "react";
import { Tracker } from "@/components/Tracker";

export const metadata: Metadata = {
  title: "Seguimiento de solicitud",
  description: "Consulta el estado de tu solicitud de cotización con tu código de seguimiento.",
};

export default function SeguimientoPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Seguimiento</span>
          <h2>Consulta el estado de tu solicitud</h2>
          <p>Ingresa el código que recibiste al enviar tu solicitud (formato TF-XXXXXX).</p>
        </div>
        <Suspense fallback={null}>
          <Tracker />
        </Suspense>
      </div>
    </section>
  );
}
