// Canonical, Open Graph, robots y sitemap con la URL real del despliegue
export default function seo() {
  const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = host && `https://${host.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
  return {
    name: 'seo',
    transformIndexHtml: () => url ? [
      { tag: 'link', attrs: { rel: 'canonical', href: `${url}/` }, injectTo: 'head' },
      { tag: 'meta', attrs: { property: 'og:url', content: `${url}/` }, injectTo: 'head' },
      { tag: 'meta', attrs: { property: 'og:image', content: `${url}/imagenes/marca/hero-obra-md.webp` }, injectTo: 'head' },
    ] : [],
    generateBundle() {
      const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });
      emit('robots.txt', `User-agent: *\nDisallow: /admin\n${url ? `Sitemap: ${url}/sitemap.xml\n` : ''}`);
      if (url) emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/privacidad.html'].map((r) => `<url><loc>${url}${r}</loc></url>`).join('')}</urlset>`);
    },
  };
}
