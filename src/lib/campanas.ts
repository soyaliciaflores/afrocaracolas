// Orden, color y fechas de las campañas. Las consultas traen todas; aquí se decide qué va primero.
import { colorEje, type ColorEje } from '../data/ejes';
import { mesYAnio, rellenar } from './formato';
import type { CampanaResumen } from './queries';

/** Fecha que dice qué tan reciente es una campaña: la de cierre o, si sigue, la de inicio. */
const reciente = (c: CampanaResumen) => c.fechaFin ?? c.fechaInicio ?? '';
const porInicio = (a: CampanaResumen, b: CampanaResumen) => (b.fechaInicio ?? '').localeCompare(a.fechaInicio ?? '');

/** Inicio: hasta `max`. Primero las destacadas, luego las activas, luego las más recientes. */
export function campanasParaInicio(campanas: CampanaResumen[], max = 6) {
  const rango = (c: CampanaResumen) => (c.destacada ? 0 : c.estado === 'activa' ? 1 : 2);
  return [...campanas].sort((a, b) => rango(a) - rango(b) || porInicio(a, b)).slice(0, max);
}

/** /campanas y página de eje: activas primero (la más nueva arriba); después las concluidas, de la más reciente a la más antigua. */
export function campanasParaLista(campanas: CampanaResumen[]) {
  const activas = campanas.filter((c) => c.estado === 'activa').sort(porInicio);
  const concluidas = campanas
    .filter((c) => c.estado !== 'activa')
    .sort((a, b) => reciente(b).localeCompare(reciente(a)));
  return [...activas, ...concluidas];
}

/** «Otras campañas»: hasta `max`, primero las que comparten más ejes con la actual, luego las más recientes. */
export function otrasCampanas(actual: CampanaResumen, todas: CampanaResumen[], max = 3) {
  const mios = new Set(actual.ejes.map((e) => e.slug));
  const comunes = (c: CampanaResumen) => c.ejes.filter((e) => mios.has(e.slug)).length;
  return todas
    .filter((c) => c._id !== actual._id)
    .sort((a, b) => comunes(b) - comunes(a) || reciente(b).localeCompare(reciente(a)))
    .slice(0, max);
}

/** Color de la campaña: el de su primer eje; sin eje, mango. */
export function colorCampana(c: Pick<CampanaResumen, 'ejes'>): ColorEje {
  return c.ejes[0] ? colorEje(c.ejes[0].slug) : { color: 'var(--color-mango)', colorTexto: 'var(--color-negro)' };
}

/** Año de inicio, «2025». */
export const anioCampana = (c: CampanaResumen) => c.fechaInicio?.slice(0, 4);

/** «marzo de 2025 – junio de 2025», o «Desde marzo de 2025» si no tiene cierre. */
export function cuandoCampana(c: CampanaResumen, desde: string): string | undefined {
  if (!c.fechaInicio) return undefined;
  const inicio = mesYAnio(c.fechaInicio);
  if (!c.fechaFin) return rellenar(desde, { fecha: inicio });
  const fin = mesYAnio(c.fechaFin);
  return inicio === fin ? inicio : `${inicio} – ${fin}`;
}

/** Nombre visible de cada red de los enlaces de una campaña. */
export const NOMBRES_REDES: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  x: 'X',
  otro: 'el sitio',
};
