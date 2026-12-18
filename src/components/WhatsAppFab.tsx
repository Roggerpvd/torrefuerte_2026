import { MessageCircle } from "lucide-react";
import { waLink } from "@/data/site";

export function WhatsAppFab() {
  return (
    <a
      className="btn btn-primary btn-icon fab"
      href={waLink("Hola Torre Fuerte, quisiera información sobre una cotización.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      title="Escribir por WhatsApp"
    >
      <MessageCircle aria-hidden="true" />
    </a>
  );
}
