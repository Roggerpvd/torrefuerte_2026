import type { Metadata, Viewport } from "next";
import "@fontsource-variable/sora";
import "@fontsource-variable/manrope";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/site.css";
import "@/styles/form.css";
import "@/styles/admin.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Torre Fuerte Arquitectos e Ingenieros | Diseño, construcción y supervisión en Tacna",
    template: "%s | Torre Fuerte",
  },
  description:
    "Arquitectura, ingeniería y construcción: proyectos residenciales, comerciales y educativos, supervisión de obra, drywall y estructuras metálicas. Solicita tu cotización en línea.",
  applicationName: "Torre Fuerte",
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
  openGraph: {
    title: "Torre Fuerte Arquitectos e Ingenieros",
    description: "Diseño, construcción y supervisión. Solicita tu cotización en línea.",
    type: "website",
    locale: "es_PE",
    images: [{ url: "/imagenes/marca/hero-obra.webp", width: 1600, height: 2200 }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e2e8f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1326" },
  ],
};

// Se ejecuta antes de pintar: aplica el tema guardado (o el del sistema) y evita el parpadeo
const THEME_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('tf-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t}catch(e){d.dataset.theme='light'}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <Header />
        <main id="contenido">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
