export const SITE_TITLE = 'Afrocaracolas';
export const SITE_URL = 'https://afrocaracolas.org';

// Etiqueta de idioma para <html lang> por cada locale de Astro.
export const LANG_TAGS: Record<string, string> = { es: 'es-MX', en: 'en' };


// Menú principal. Inicio se queda en el logo; Contacto va en el pie de página y en los botones «Escríbenos».
export const NAV_LINKS = [
  { href: '/nosotras', label: 'Nosotras' },
  { href: '/ejes', label: 'Ejes de trabajo' },
  { href: '/campanas', label: 'Campañas' },
  { href: '/incidencia-internacional', label: 'Incidencia internacional' },
  { href: '/en-el-tiempo', label: 'En el tiempo' },
  { href: '/observatorio', label: 'Observatorio' },
];

export const DONA_LINK = { href: '/dona', label: 'Dona' };
