import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HardHat, PencilRuler, Hammer } from "lucide-react";
import { SITE } from "@/data/site";
import { HERO } from "@/data/projects";
import sizes from "@/data/imagenes.json";

const S = sizes as Record<string, [number, number]>;
const lado = (src: string) => ({ src, w: S[src][0], h: S[src][1] });
const izq = lado("/imagenes/proyectos/viv-3/1.webp");
const der = lado("/imagenes/proyectos/viv-7/1.webp");

export function Hero() {
  return (
    <section id="inicio" className="hero">
      <div className="container">
        <span className="eyebrow">{SITE.lema}</span>
        <h1>
          Proyectos <span className="mark">sólidos</span>, de la idea a la obra
        </h1>
        <p className="lead">
          Somos un equipo multidisciplinario de arquitectos e ingenieros. Cuéntanos tu proyecto, recibe una cotización y
          haz seguimiento de tu solicitud en línea.
        </p>
        <div className="hero-cta">
          <Link href="/#cotizar" className="btn btn-primary">
            Solicitar cotización <ArrowRight aria-hidden="true" />
          </Link>
          <Link href="/#proyectos" className="btn">
            Ver proyectos
          </Link>
        </div>

        <div className="showcase" aria-label="Proyectos destacados">
          <div className="shot shot-side shot-left">
            <Image src={izq.src} alt="Vivienda con fachada en tono cobre" width={izq.w} height={izq.h} sizes="260px" />
          </div>

          <div className="shot-main-wrap">
            <div className="shot shot-main">
              <Image
                src={HERO.src}
                alt="Render nocturno de vivienda moderna con terraza y pérgola"
                width={HERO.w}
                height={HERO.h}
                sizes="(min-width: 900px) 360px, 70vw"
                priority
              />
            </div>
            <span className="float-chip glass fc-a">
              <PencilRuler aria-hidden="true" /> Diseño
            </span>
            <span className="float-chip glass fc-b">
              <Hammer aria-hidden="true" /> Construcción
            </span>
            <span className="float-chip glass fc-c">
              <HardHat aria-hidden="true" /> Supervisión
            </span>
          </div>

          <div className="shot shot-side shot-right">
            <Image src={der.src} alt="Vivienda de volúmenes blancos con puerta de madera" width={der.w} height={der.h} sizes="260px" />
          </div>
        </div>

        <div className="stats" role="list">
          {SITE.cifras.map((c) => (
            <div className="stat" role="listitem" key={c.etiqueta}>
              <b>
                {c.valor}
                {c.sufijo && <i>{c.sufijo}</i>}
              </b>
              <span>{c.etiqueta}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
