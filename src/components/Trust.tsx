import Image from "next/image";
import { SITE } from "@/data/site";
import { Reveal } from "./Reveal";

export function Trust() {
  return (
    <section className="trust" aria-label="Instituciones que confían en nosotros">
      <div className="container">
        <Reveal>
          <p>Instituciones que confían en nosotros</p>
          <div className="logos">
            {SITE.clientes.map((c) => (
              <div className="logo-card" key={c.nombre}>
                <Image src={c.logo} alt={c.nombre} width={160} height={90} sizes="160px" />
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
