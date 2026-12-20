// Utilidades de presentación: fechas en es-MX y textos con una parte destacada.

const ZONA = 'America/Mexico_City';

/**
 * Convierte una fecha de Sanity en Date.
 * - `date` (AAAA-MM-DD, sin hora): se lee como mediodía en México para que no cambie de día.
 * - `datetime` (ISO con hora): se usa tal cual y se muestra en hora de México.
 */
function aFecha(fecha: string): Date {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? new Date(`${fecha}T12:00:00-06:00`) : new Date(fecha);
}

const formatear = (fecha: string, opciones: Intl.DateTimeFormatOptions) =>
  aFecha(fecha).toLocaleDateString('es-MX', { ...opciones, timeZone: ZONA });

/** «8 de marzo» */
export const diaYMes = (fecha: string) => formatear(fecha, { day: 'numeric', month: 'long' });

/** «8 de marzo de 2021» */
export const fechaLarga = (fecha: string) => formatear(fecha, { day: 'numeric', month: 'long', year: 'numeric' });

/** «marzo de 2021» */
export const mesYAnio = (fecha: string) => formatear(fecha, { month: 'long', year: 'numeric' });

/** «2021» */
export const anio = (fecha: string) => formatear(fecha, { year: 'numeric' });


/** Tamaño de archivo en es-MX: «1.2 MB», «850 KB». */
export function tamanoArchivo(bytes: number): string {
  const unidades = ['B', 'KB', 'MB', 'GB'];
  let valor = bytes;
  let i = 0;
  while (valor >= 1024 && i < unidades.length - 1) {
    valor /= 1024;
    i++;
  }
  const decimales = i >= 2 && valor < 10 ? 1 : 0;
  return `${valor.toLocaleString('es-MX', { maximumFractionDigits: decimales })} ${unidades[i]}`;
}

/** Separa `texto` en [antes, destacado, después]. Si `destacado` no está en el texto, no destaca nada. */
export function partirDestacado(texto: string, destacado?: string): [string, string, string] {
  const i = destacado ? texto.indexOf(destacado) : -1;
  if (!destacado || i === -1) return [texto, '', ''];
  return [texto.slice(0, i), destacado, texto.slice(i + destacado.length)];
}

/**
 * Cambia las marcas entre llaves de un texto del sitio por su valor:
 * rellenar('Apoya el eje {eje}', { eje: 'Autonomía política' }). Los números van en formato es-MX.
 */
export function rellenar(texto: string, valores: Record<string, string | number>): string {
  return texto.replace(/\{(\w+)\}/g, (marca, clave: string) => {
    const valor = valores[clave];
    if (valor === undefined) return marca;
    return typeof valor === 'number' ? valor.toLocaleString('es-MX') : valor;
  });
}

/** «Sin proyectos cargados», «1 proyecto», «12 proyectos» (tarjetas de /ejes y portada de un eje). */
export const cuantosProyectos = (n: number, t: { sinProyectos: string; unProyecto: string; variosProyectos: string }) =>
  n === 0 ? t.sinProyectos : n === 1 ? t.unProyecto : rellenar(t.variosProyectos, { numero: n });

/** Primera oración de un texto con formato de Sanity (para la descripción en buscadores). */
export function primeraFrase(bloques?: { _type: string; [campo: string]: unknown }[]): string | undefined {
  const primero = bloques?.find((b) => b._type === 'block');
  const hijos = (primero?.children ?? []) as { text?: string }[];
  const texto = hijos.map((c) => c.text ?? '').join('').trim();
  if (!texto) return undefined;
  const fin = texto.search(/[.!?](\s|$)/);
  return fin === -1 ? texto : texto.slice(0, fin + 1);
}
