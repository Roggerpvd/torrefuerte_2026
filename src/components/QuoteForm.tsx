"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCheck, Copy, FileSearch, MessageCircle, Send } from "lucide-react";
import {
  CANALES,
  DOCUMENTACION,
  HORARIOS,
  PLAZOS,
  PRESUPUESTOS,
  SITUACION_TERRENO,
  TIPOS_CLIENTE,
  TIPOS_PROYECTO,
} from "@/data/options";
import { GRUPOS, servicioLabel } from "@/data/services";
import { waLink } from "@/data/site";
import type { PedidoCotizacion } from "@/lib/cotizar";
import { PASOS_CAMPOS, erroresDeCampos } from "@/lib/validation";

type Form = {
  nombre: string;
  telefono: string;
  email: string;
  tipoCliente: string;
  empresa: string;
  ruc: string;
  servicios: string[];
  tipoProyecto: string;
  ubicacion: string;
  situacionTerreno: string;
  areaM2: string;
  pisos: string;
  documentacion: string[];
  presupuesto: string;
  plazo: string;
  descripcion: string;
  enlace: string;
  canal: string;
  horario: string;
  acepta: boolean;
  web: string; // honeypot
};

const INICIAL: Form = {
  nombre: "",
  telefono: "",
  email: "",
  tipoCliente: "persona",
  empresa: "",
  ruc: "",
  servicios: [],
  tipoProyecto: "",
  ubicacion: "",
  situacionTerreno: "",
  areaM2: "",
  pisos: "",
  documentacion: [],
  presupuesto: "",
  plazo: "",
  descripcion: "",
  enlace: "",
  canal: "whatsapp",
  horario: "cualquiera",
  acepta: false,
  web: "",
};

const num = (v: string) => (v.trim() === "" ? undefined : Number(v));
const aPayload = (d: Form) => ({ ...d, areaM2: num(d.areaM2), pisos: num(d.pisos) });

const PASOS = ["Contacto", "Proyecto", "Detalles"];

export function QuoteForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const [paso, setPaso] = useState(0);
  const [d, setD] = useState<Form>(INICIAL);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const [errorGlobal, setErrorGlobal] = useState("");
  const [codigo, setCodigo] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [resumen, setResumen] = useState({ nombre: "", servicios: "" });

  const id = (c: string) => `${uid}-${c}`;

  // Precarga desde servicios / proyectos (evento global "tf:cotizar")
  useEffect(() => {
    const onPedido = (e: Event) => {
      const p = (e as CustomEvent<PedidoCotizacion>).detail;
      setCodigo(null);
      setErrorGlobal("");
      setPaso(0);
      setD((prev) => ({
        ...prev,
        servicios: p.servicio && !prev.servicios.includes(p.servicio) ? [...prev.servicios, p.servicio] : prev.servicios,
        tipoProyecto: p.tipoProyecto ?? prev.tipoProyecto,
        descripcion: p.descripcion && prev.descripcion.trim() === "" ? p.descripcion : prev.descripcion,
      }));
    };
    window.addEventListener("tf:cotizar", onPedido);
    return () => window.removeEventListener("tf:cotizar", onPedido);
  }, []);

  // dRef siempre tiene el último estado, para encadenar cambios sin depender del siguiente render
  const dRef = useRef(d);
  dRef.current = d;

  const set = useCallback(<K extends keyof Form>(campo: K, valor: Form[K]) => {
    const next = { ...dRef.current, [campo]: valor };
    dRef.current = next;
    setD(next);
    // Si el campo ya tenía error, lo revalidamos en vivo para que desaparezca al corregirlo
    const revisar = [campo as string, ...(campo === "tipoCliente" ? ["empresa"] : [])];
    setErrores((er) => {
      if (!revisar.some((c) => er[c])) return er;
      const copia = { ...er };
      for (const c of revisar) delete copia[c];
      return { ...copia, ...erroresDeCampos(aPayload(next), revisar) };
    });
  }, []);

  const alternar = (campo: "servicios" | "documentacion", valor: string) => {
    const actual = dRef.current[campo];
    if (campo === "documentacion" && valor === "ninguna") {
      set(campo, actual.includes("ninguna") ? [] : ["ninguna"]);
      return;
    }
    const sin = campo === "documentacion" ? actual.filter((x) => x !== "ninguna") : actual;
    set(campo, sin.includes(valor) ? sin.filter((x) => x !== valor) : [...sin, valor]);
  };

  const enfocarPrimerError = () => {
    requestAnimationFrame(() => {
      const el = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]');
      el?.focus({ preventScroll: false });
    });
  };

  const validarPaso = (p: number) => {
    const errs = erroresDeCampos(aPayload(d), PASOS_CAMPOS[p]);
    setErrores((prev) => {
      const copia = { ...prev };
      for (const c of PASOS_CAMPOS[p]) delete copia[c];
      return { ...copia, ...errs };
    });
    if (Object.keys(errs).length) {
      enfocarPrimerError();
      return false;
    }
    return true;
  };

  const irAPaso = (p: number) => {
    setPaso(p);
    requestAnimationFrame(() => tituloRef.current?.focus());
  };

  const siguiente = () => {
    if (validarPaso(paso)) irAPaso(paso + 1);
  };

  const enviar = async () => {
    setErrorGlobal("");
    // Revalida todo antes de enviar
    for (let p = 0; p < PASOS.length; p++) {
      if (!validarPaso(p)) {
        setPaso(p);
        return;
      }
    }
    setEnviando(true);
    try {
      const res = await fetch("/api/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aPayload(d)),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setResumen({ nombre: d.nombre, servicios: d.servicios.map(servicioLabel).join(", ") });
        setCodigo(json.codigo);
        setD(INICIAL);
        setErrores({});
        setPaso(0);
        requestAnimationFrame(() => tituloRef.current?.focus());
      } else if (res.status === 422 && json.campos) {
        setErrores(json.campos);
        const primero = Object.keys(json.campos)[0];
        const pasoErr = Math.max(0, PASOS_CAMPOS.findIndex((cs) => cs.includes(primero)));
        setPaso(pasoErr);
        setErrorGlobal(json.error ?? "Revisa los campos marcados.");
        enfocarPrimerError();
      } else {
        setErrorGlobal(json.error ?? "No pudimos enviar tu solicitud. Intenta de nuevo o escríbenos por WhatsApp.");
      }
    } catch {
      setErrorGlobal("No hay conexión con el servidor. Revisa tu internet o escríbenos por WhatsApp.");
    } finally {
      setEnviando(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paso < PASOS.length - 1) siguiente();
    else void enviar();
  };

  const copiar = async () => {
    if (!codigo) return;
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* el usuario puede copiarlo manualmente */
    }
  };

  // ── Pantalla de confirmación ──
  if (codigo) {
    const msg = `Hola Torre Fuerte, soy ${resumen.nombre}. Acabo de enviar una solicitud de cotización (código ${codigo}) para: ${resumen.servicios}.`;
    return (
      <div className="glass form-card success" aria-live="polite">
        <div className="ok-ico">
          <Check aria-hidden="true" />
        </div>
        <h3 ref={tituloRef} tabIndex={-1}>
          ¡Solicitud enviada!
        </h3>
        <p>Recibimos tu solicitud. Un profesional la revisará y te contactará por el canal que elegiste. Guarda tu código de seguimiento:</p>
        <div className="code" aria-label={`Código de seguimiento ${codigo}`}>
          {codigo}
        </div>
        <div>
          <button type="button" className="btn btn-sm" onClick={copiar}>
            {copiado ? <CheckCheck aria-hidden="true" /> : <Copy aria-hidden="true" />} {copiado ? "Copiado" : "Copiar código"}
          </button>
        </div>
        <div className="success-actions">
          <a className="btn btn-primary" href={waLink(msg)} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden="true" /> Avisar por WhatsApp
          </a>
          <Link className="btn" href={`/seguimiento?codigo=${codigo}`}>
            <FileSearch aria-hidden="true" /> Ver estado
          </Link>
          <button type="button" className="btn" onClick={() => setCodigo(null)}>
            Nueva solicitud
          </button>
        </div>
      </div>
    );
  }

  const err = (c: string) => errores[c];
  const aria = (c: string) => ({
    "aria-invalid": err(c) ? (true as const) : undefined,
    "aria-describedby": err(c) ? id(`${c}-err`) : undefined,
  });
  const msg = (c: string) =>
    err(c) ? (
      <p className="field-error" id={id(`${c}-err`)} role="alert">
        {err(c)}
      </p>
    ) : null;

  const esEmpresa = d.tipoCliente !== "persona";

  return (
    <form ref={formRef} className="glass form-card" onSubmit={onSubmit} noValidate aria-labelledby={id("titulo")}>
      <h3 id={id("titulo")}>Solicitud de cotización</h3>
      <p className="sub">Toma 2 minutos. Los campos con * son obligatorios.</p>

      <ol className="stepper" aria-label="Progreso del formulario">
        {PASOS.map((p, i) => (
          <li key={p} className={i === paso ? "is-current" : i < paso ? "is-done" : ""} aria-current={i === paso ? "step" : undefined}>
            <b>{i < paso ? <Check size={14} aria-hidden="true" /> : i + 1}</b>
            <span>{p}</span>
          </li>
        ))}
      </ol>

      {/* Campo trampa para bots: las personas no lo ven */}
      <div className="hp" aria-hidden="true">
        <label>
          No completar este campo
          <input type="text" name="web" tabIndex={-1} autoComplete="off" value={d.web} onChange={(e) => set("web", e.target.value)} />
        </label>
      </div>

      {/* ───── Paso 1 · Contacto ───── */}
      <fieldset className="form-step" hidden={paso !== 0}>
        <legend className="sr-only">Paso 1 de 3: datos de contacto</legend>
        <h4 ref={paso === 0 ? tituloRef : undefined} tabIndex={-1} className="sr-only">
          Datos de contacto
        </h4>

        {d.servicios.length > 0 && (
          <p className="alert" role="status">
            Servicio seleccionado: {d.servicios.map(servicioLabel).join(" · ")}
          </p>
        )}

        <div className="field">
          <label htmlFor={id("nombre")} className="req">
            Nombre completo
          </label>
          <input
            id={id("nombre")}
            className="field-input"
            name="nombre"
            autoComplete="name"
            placeholder="Ej. María Quispe Flores"
            value={d.nombre}
            onChange={(e) => set("nombre", e.target.value)}
            {...aria("nombre")}
          />
          {msg("nombre")}
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor={id("telefono")} className="req">
              Teléfono / WhatsApp
            </label>
            <input
              id={id("telefono")}
              className="field-input"
              name="telefono"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Ej. 952 916 986"
              value={d.telefono}
              onChange={(e) => set("telefono", e.target.value)}
              {...aria("telefono")}
            />
            {msg("telefono")}
          </div>
          <div className="field">
            <label htmlFor={id("email")} className="req">
              Correo electrónico
            </label>
            <input
              id={id("email")}
              className="field-input"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="tucorreo@ejemplo.com"
              value={d.email}
              onChange={(e) => set("email", e.target.value)}
              {...aria("email")}
            />
            {msg("email")}
          </div>
        </div>

        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="legend req">Soy…</legend>
          <div className="seg">
            {TIPOS_CLIENTE.map((o) => (
              <label className="choice" key={o.id}>
                <input
                  type="radio"
                  name="tipoCliente"
                  value={o.id}
                  checked={d.tipoCliente === o.id}
                  onChange={() => set("tipoCliente", o.id)}
                />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {esEmpresa && (
          <div className="grid-2">
            <div className="field">
              <label htmlFor={id("empresa")} className="req">
                {d.tipoCliente === "entidad" ? "Entidad" : "Empresa"}
              </label>
              <input
                id={id("empresa")}
                className="field-input"
                name="empresa"
                autoComplete="organization"
                placeholder="Razón social o nombre"
                value={d.empresa}
                onChange={(e) => set("empresa", e.target.value)}
                {...aria("empresa")}
              />
              {msg("empresa")}
            </div>
            <div className="field">
              <label htmlFor={id("ruc")}>
                RUC <span className="opt">(opcional)</span>
              </label>
              <input
                id={id("ruc")}
                className="field-input"
                name="ruc"
                inputMode="numeric"
                maxLength={11}
                placeholder="11 dígitos"
                value={d.ruc}
                onChange={(e) => set("ruc", e.target.value.replace(/\D/g, ""))}
                {...aria("ruc")}
              />
              {msg("ruc")}
            </div>
          </div>
        )}
      </fieldset>

      {/* ───── Paso 2 · Proyecto ───── */}
      <fieldset className="form-step" hidden={paso !== 1}>
        <legend className="sr-only">Paso 2 de 3: tu proyecto</legend>
        <h4 ref={paso === 1 ? tituloRef : undefined} tabIndex={-1} className="sr-only">
          Tu proyecto
        </h4>

        <div className="field" data-invalid={err("servicios") ? "true" : undefined} tabIndex={-1} style={{ outline: "none" }}>
          <span className="legend req" id={id("svc-l")}>
            ¿Qué servicio necesitas? <span className="opt">(puedes elegir varios)</span>
          </span>
          <div style={{ display: "grid", gap: 12 }} role="group" aria-labelledby={id("svc-l")}>
            {GRUPOS.map((g) => (
              <fieldset className="svc-group" key={g.id}>
                <legend>{g.titulo}</legend>
                <div className="choices">
                  {g.items.map((s) => (
                    <label className="choice" key={s.id}>
                      <input type="checkbox" checked={d.servicios.includes(s.id)} onChange={() => alternar("servicios", s.id)} />
                      <span>{s.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          {msg("servicios")}
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor={id("tipoProyecto")} className="req">
              Tipo de proyecto
            </label>
            <select
              id={id("tipoProyecto")}
              className="field-input"
              name="tipoProyecto"
              value={d.tipoProyecto}
              onChange={(e) => set("tipoProyecto", e.target.value)}
              {...aria("tipoProyecto")}
            >
              <option value="">Selecciona…</option>
              {TIPOS_PROYECTO.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            {msg("tipoProyecto")}
          </div>
          <div className="field">
            <label htmlFor={id("situacionTerreno")} className="req">
              Situación del terreno / inmueble
            </label>
            <select
              id={id("situacionTerreno")}
              className="field-input"
              name="situacionTerreno"
              value={d.situacionTerreno}
              onChange={(e) => set("situacionTerreno", e.target.value)}
              {...aria("situacionTerreno")}
            >
              <option value="">Selecciona…</option>
              {SITUACION_TERRENO.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            {msg("situacionTerreno")}
          </div>
        </div>

        <div className="field">
          <label htmlFor={id("ubicacion")} className="req">
            Ubicación de la obra
          </label>
          <input
            id={id("ubicacion")}
            className="field-input"
            name="ubicacion"
            autoComplete="off"
            placeholder="Ciudad, distrito y dirección o referencia"
            value={d.ubicacion}
            onChange={(e) => set("ubicacion", e.target.value)}
            {...aria("ubicacion")}
          />
          {msg("ubicacion")}
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor={id("areaM2")}>
              Área aproximada (m²) <span className="opt">(opcional)</span>
            </label>
            <input
              id={id("areaM2")}
              className="field-input"
              name="areaM2"
              type="number"
              inputMode="decimal"
              min={1}
              step="any"
              placeholder="Ej. 120"
              value={d.areaM2}
              onChange={(e) => set("areaM2", e.target.value)}
              {...aria("areaM2")}
            />
            {msg("areaM2")}
          </div>
          <div className="field">
            <label htmlFor={id("pisos")}>
              Número de pisos <span className="opt">(opcional)</span>
            </label>
            <input
              id={id("pisos")}
              className="field-input"
              name="pisos"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder="Ej. 2"
              value={d.pisos}
              onChange={(e) => set("pisos", e.target.value)}
              {...aria("pisos")}
            />
            {msg("pisos")}
          </div>
        </div>
      </fieldset>

      {/* ───── Paso 3 · Detalles ───── */}
      <fieldset className="form-step" hidden={paso !== 2}>
        <legend className="sr-only">Paso 3 de 3: detalles y preferencias de contacto</legend>
        <h4 ref={paso === 2 ? tituloRef : undefined} tabIndex={-1} className="sr-only">
          Detalles
        </h4>

        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="legend">
            Documentación con la que cuentas <span className="opt">(opcional)</span>
          </legend>
          <div className="choices">
            {DOCUMENTACION.map((o) => (
              <label className="choice" key={o.id}>
                <input type="checkbox" checked={d.documentacion.includes(o.id)} onChange={() => alternar("documentacion", o.id)} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid-2">
          <div className="field">
            <label htmlFor={id("presupuesto")} className="req">
              Presupuesto referencial
            </label>
            <select
              id={id("presupuesto")}
              className="field-input"
              name="presupuesto"
              value={d.presupuesto}
              onChange={(e) => set("presupuesto", e.target.value)}
              {...aria("presupuesto")}
            >
              <option value="">Selecciona…</option>
              {PRESUPUESTOS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            {msg("presupuesto")}
          </div>
          <div className="field">
            <label htmlFor={id("plazo")} className="req">
              Plazo deseado
            </label>
            <select
              id={id("plazo")}
              className="field-input"
              name="plazo"
              value={d.plazo}
              onChange={(e) => set("plazo", e.target.value)}
              {...aria("plazo")}
            >
              <option value="">Selecciona…</option>
              {PLAZOS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            {msg("plazo")}
          </div>
        </div>

        <div className="field">
          <label htmlFor={id("descripcion")} className="req">
            Describe lo que necesitas
          </label>
          <textarea
            id={id("descripcion")}
            className="field-input"
            name="descripcion"
            maxLength={2000}
            placeholder="Ej. Vivienda de 2 pisos en terreno de 160 m², con cochera y azotea. Necesito planos y presupuesto."
            value={d.descripcion}
            onChange={(e) => set("descripcion", e.target.value)}
            {...aria("descripcion")}
          />
          <span className="counter" aria-hidden="true">
            {d.descripcion.length}/2000
          </span>
          {msg("descripcion")}
        </div>

        <div className="field">
          <label htmlFor={id("enlace")}>
            Enlace a planos o fotos <span className="opt">(opcional)</span>
          </label>
          <input
            id={id("enlace")}
            className="field-input"
            name="enlace"
            type="url"
            inputMode="url"
            placeholder="https://drive.google.com/…"
            value={d.enlace}
            onChange={(e) => set("enlace", e.target.value)}
            aria-describedby={err("enlace") ? id("enlace-err") : id("enlace-hint")}
            aria-invalid={err("enlace") ? true : undefined}
          />
          <p className="hint" id={id("enlace-hint")}>
            Puedes compartir una carpeta de Drive u otro enlace con tus archivos.
          </p>
          {msg("enlace")}
        </div>

        <div className="grid-2">
          <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="legend req">¿Cómo prefieres que te contactemos?</legend>
            <div className="choices">
              {CANALES.map((o) => (
                <label className="choice" key={o.id}>
                  <input type="radio" name="canal" value={o.id} checked={d.canal === o.id} onChange={() => set("canal", o.id)} />
                  <span>{o.label}</span>
                </label>
              ))}
            </div>
            {msg("canal")}
          </fieldset>
          <div className="field">
            <label htmlFor={id("horario")} className="req">
              Horario preferido
            </label>
            <select
              id={id("horario")}
              className="field-input"
              name="horario"
              value={d.horario}
              onChange={(e) => set("horario", e.target.value)}
              {...aria("horario")}
            >
              {HORARIOS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            {msg("horario")}
          </div>
        </div>

        <div>
          <label className="consent" data-invalid={err("acepta") ? "true" : undefined}>
            <input
              type="checkbox"
              checked={d.acepta}
              onChange={(e) => set("acepta", e.target.checked)}
              aria-invalid={err("acepta") ? true : undefined}
              aria-describedby={err("acepta") ? id("acepta-err") : undefined}
            />
            <span>
              Autorizo a Torre Fuerte a usar mis datos para atender esta solicitud y contactarme (Ley N.º 29733, Protección de Datos
              Personales).
            </span>
          </label>
          <div style={{ marginTop: 8 }}>
            {msg("acepta")}
          </div>
        </div>
      </fieldset>

      {errorGlobal && (
        <p className="alert" role="alert" style={{ marginTop: 22 }}>
          {errorGlobal}
        </p>
      )}

      <div className="form-nav">
        {paso > 0 ? (
          <button type="button" className="btn" onClick={() => irAPaso(paso - 1)}>
            <ArrowLeft aria-hidden="true" /> Atrás
          </button>
        ) : (
          <span className="spacer" />
        )}
        {paso < PASOS.length - 1 ? (
          <button type="submit" className="btn btn-primary">
            Siguiente <ArrowRight aria-hidden="true" />
          </button>
        ) : (
          <button type="submit" className="btn btn-primary" disabled={enviando}>
            {enviando ? "Enviando…" : "Enviar solicitud"} <Send aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  );
}
