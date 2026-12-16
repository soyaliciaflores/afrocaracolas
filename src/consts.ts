export const SITE_TITLE = 'Afrocaracolas';
export const SITE_DESCRIPTION =
  'Colectiva antirracista y afrofeminista de mujeres afromexicanas en Afropulco y la Costa Chica de Guerrero.';
export const SITE_URL = 'https://afrocaracolas.org';

// Etiqueta de idioma para <html lang> por cada locale de Astro.
export const LANG_TAGS: Record<string, string> = { es: 'es-MX', en: 'en' };

// Observatorio: el mismo nombre y la misma pregunta en el Inicio y en /observatorio.
export const NOMBRE_INDICE = 'IACA (Índice de Armonización Constitucional Afromexicano)';
export const PREGUNTA_OBSERVATORIO =
  '¿Qué tanto han avanzado los congresos de los 32 estados en reconocer a los pueblos afromexicanos como sujetos de derechos? Publicaremos el índice con resultados por entidad.';

export const NAV_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/nosotras', label: 'Nosotras' },
  { href: '/ejes', label: 'Ejes de trabajo' },
  { href: '/en-el-tiempo', label: 'En el tiempo' },
  { href: '/observatorio', label: 'Observatorio' },
  { href: '/contacto', label: 'Contacto' },
];

export const DONA_LINK = { href: '/dona', label: 'Dona' };
