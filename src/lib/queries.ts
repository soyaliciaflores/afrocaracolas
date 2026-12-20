import catalogoTextos from '../../studio/schemas/textosSitio.json';
import { getSanityClient } from './sanity';

// Consultas a Sanity para las páginas del sitio (bloques 3, 4 y 5).
// Los textos en dos idiomas ({ es, en }) se resuelven aquí: se pide `lang` y,
// si ese idioma está vacío, se usa el español.

export type Lang = 'es' | 'en';

const l = (campo: string) => `coalesce(${campo}[$lang], ${campo}.es)`;

// ── Tipos ─────────────────────────────────────────────────────────────────

/** Portable Text tal como lo guarda Sanity. */
export type Bloques = { _type: string; _key: string; [campo: string]: unknown }[];

export interface Imagen {
  /** Referencia al asset, con recorte y punto focal: se pasa tal cual a urlImagen(). */
  asset: { _ref: string };
  crop?: { top: number; bottom: number; left: number; right: number };
  hotspot?: { x: number; y: number; height: number; width: number };
  url: string;
  ancho: number;
  alto: number;
  lqip?: string;
  alt: string;
  pie?: string;
}

export interface EjeResumen {
  _id: string;
  slug: string;
  orden: number;
  nombre: string;
  /** Nombre completo de una sigla, por ejemplo «Escuela Itinerante de Cine Afro». */
  nombreCompleto?: string;
  descripcionCorta?: string;
  fotoPrincipal?: Imagen;
  proyectos: ProyectoResumen[];
}

export interface Eje extends EjeResumen {
  descripcion?: Bloques;
  /** Frase de la colectiva para «Por qué este eje». */
  fraseDestacada?: { texto?: string; fuente?: string };
  /** Texto propio del llamado «Apoya este eje»; si falta, se usa el de Textos del sitio. */
  textoApoya?: string;
  galeria: Imagen[];
  /** Momentos de la línea del tiempo de este eje, del más antiguo al más reciente. */
  momentos: NotaResumen[];
  publicaciones: PublicacionRedes[];
  campanas: CampanaResumen[];
}

export interface EjeRef {
  slug: string;
  nombre: string;
}

/** Proyecto enlazado desde una nota o publicación, con el slug de su eje para armar la URL. */
export interface ProyectoRef {
  slug: string;
  nombre: string;
  eje: string;
}

export interface ProyectoResumen {
  _id: string;
  slug: string;
  nombre: string;
  estado: 'activo' | 'concluido';
  resumen?: string;
  fotoPrincipal?: Imagen;
  eje: EjeRef;
  /** Ejes además del principal (el principal da la URL y el color). */
  otrosEjes: EjeRef[];
  /** Si tiene al menos un PDF para descargar. */
  tieneDescargables: boolean;
}

export interface Proyecto extends ProyectoResumen {
  fechaInicio?: string;
  fechaFin?: string;
  porQue?: string;
  queHacemos?: Bloques;
  lugar?: string;
  conQuien?: string;
  queFalta?: string;
  galeria: Imagen[];
  cita?: { texto: string; autora?: string; comunidad?: string };
  cifras: { valor: string; etiqueta: string }[];
  descargables: Descargable[];
  destacado: boolean;
  notas: NotaResumen[];
  publicaciones: PublicacionRedes[];
}

export interface NotaResumen {
  _id: string;
  slug: string;
  titulo: string;
  /** Fecha del evento (AAAA-MM-DD). Si falta, la de publicación (ISO con hora). */
  fecha?: string;
  resumen?: string;
  tipo: 'noticia' | 'momento' | 'archivoHistorico';
  imagen?: Imagen;
  /** Ejes de la nota; el primero da el color en la línea del tiempo. */
  ejes: EjeRef[];
  proyecto?: ProyectoRef;
}

/** Archivo para descargar (ficha de proyecto y nota). */
export interface Descargable {
  titulo: string;
  url: string;
  /** Tamaño en bytes. */
  tamano?: number;
  /** Extensión del archivo, por ejemplo «pdf». */
  formato?: string;
}

/** Datos de una participación en un espacio de incidencia (notas con incidencia ≠ ninguna). */
export interface DatosIncidencia {
  incidencia: 'ninguna' | 'internacional' | 'nacional';
  organismo?: string;
  foro?: string;
  lugar?: string;
  pais?: string;
  documentos: Descargable[];
}

/** Una participación de incidencia internacional (/incidencia-internacional). */
export type Participacion = NotaResumen & DatosIncidencia;

export interface Nota extends NotaResumen, DatosIncidencia {
  /** Contenido con párrafos, subtítulos y fotos (bloques `imagen` ya resueltos). */
  cuerpo?: Bloques;
  archivos: Descargable[];
  /** El proyecto completo, para mostrar su tarjeta. */
  proyectoTarjeta?: ProyectoResumen;
}

export interface CampanaResumen {
  _id: string;
  slug: string;
  nombre: string;
  estado: 'activa' | 'concluida';
  /** AAAA-MM-DD */
  fechaInicio?: string;
  fechaFin?: string;
  resumen?: string;
  imagen?: Imagen;
  /** Ejes de la campaña; el primero da el color. */
  ejes: EjeRef[];
  destacada: boolean;
}

export interface Campana extends CampanaResumen {
  descripcion?: Bloques;
  lugar?: string;
  conQuien?: string;
  /** Sin el signo #. */
  hashtag?: string;
  piezas: Imagen[];
  cifras: { valor: string; etiqueta: string }[];
  descargables: Descargable[];
  enlaces: { red: string; url: string }[];
}

export interface PublicacionRedes {
  _id: string;
  red: 'instagram' | 'facebook' | 'tiktok';
  url: string;
  titulo: string;
  texto?: string;
  fecha: string;
  lugar?: string;
  portada?: Imagen;
  video?: string;
  /** Ejes de la publicación; el primero da el color. */
  ejes: EjeRef[];
  proyecto?: ProyectoRef;
}

export interface Integrante {
  _id: string;
  nombreVisible: string;
  rol?: string;
  descripcion?: string;
  /** Solo viene si la integrante autorizó mostrar su foto (mostrarFoto). */
  foto?: Imagen;
}

export interface Ajustes {
  correo?: string;
  redes: { instagram?: string; facebook?: string; tiktok?: string };
  donorboxUrl?: string;
  /** Párrafo de bienvenida de /contacto. */
  textoContacto?: Bloques;
  avisoPrivacidad?: Bloques;
}

export interface PaginaInicio {
  etiquetaPortada?: string;
  tituloPortada?: string;
  tituloDestacado?: string;
  subtituloPortada?: string;
  fotosPortada: Imagen[];
  fraseQuienesSomos?: string;
  fraseQuienesSomosDestacada?: string;
  anioInicio?: number;
  territorio?: string;
  /** Texto de «Tu donativo en territorio». Si falta, el Inicio usa «¿Por qué donar?» de la Página Dona. */
  textoDonativo?: Bloques;
}

export interface PaginaNosotras {
  intro?: Bloques;
  mision?: Bloques;
  vision?: Bloques;
  porQueAfrocaracolas?: Bloques;
  comoTrabajamos?: Bloques;
  incidencia?: Bloques;
  saberesItinerantes?: Bloques;
  comoEmpezamos?: Bloques;
  fraseCierre?: string;
}

export interface PaginaDona {
  subtituloPortada?: string;
  porQueDonar?: Bloques;
  usos: { titulo: string; texto?: string; eje?: EjeRef }[];
  otrasFormas?: Bloques;
  preguntasFrecuentes: { pregunta: string; respuesta: string }[];
  comoDonar?: Bloques;
  /** Si existe, el botón «Dona» de /dona lleva aquí. */
  enlaceDonar?: string;
}

export type ColorSemaforo = 'verde' | 'amarillo' | 'rojo' | 'gris';

export interface PaginaObservatorio {
  queSera?: Bloques;
  variables: { titulo: string; texto?: string }[];
  comoSeCalcula?: Bloques;
  semaforo: { nivel: string; rango: string; texto?: string; color?: ColorSemaforo }[];
  queViene?: Bloques;
  contacto?: string;
}

// ── Fragmentos GROQ ───────────────────────────────────────────────────────

const imagen = (campo: string) => `${campo}{
  asset,
  crop,
  hotspot,
  "url": asset->url,
  "ancho": asset->metadata.dimensions.width,
  "alto": asset->metadata.dimensions.height,
  "lqip": asset->metadata.lqip,
  "alt": ${l('alt')},
  "pie": ${l('pie')}
}`;

const galeria = `"galeria": coalesce(galeria[]${imagen('')}, [])`;

const ejeRef = `"eje": eje->{ "slug": slug.current, "nombre": ${l('nombre')} }`;

// Lista de ejes de una nota o publicación, en el orden del Studio (sin referencias rotas).
const ejesRef = `"ejes": coalesce(ejes[defined(@->slug.current)]->{ "slug": slug.current, "nombre": ${l('nombre')} }, [])`;

// Proyecto de una nota o publicación. Solo si su eje existe, para poder armar la URL.
const proyectoRef = `"proyecto": select(defined(proyecto->eje->slug.current) => proyecto->{ "slug": slug.current, "nombre": ${l('nombre')}, "eje": eje->slug.current })`;

// Las publicaciones marcadas «Ocultar del sitio» no aparecen en ninguna parte.
const publicacionVisible = '_type == "publicacionRedes" && ocultarDelSitio != true';

const proyectoResumen = `{
  _id,
  "slug": slug.current,
  "nombre": ${l('nombre')},
  estado,
  "resumen": ${l('resumen')},
  "fotoPrincipal": ${imagen('fotoPrincipal')},
  ${ejeRef},
  "otrosEjes": coalesce(otrosEjes[defined(@->slug.current)]->{ "slug": slug.current, "nombre": ${l('nombre')} }, []),
  "tieneDescargables": count(descargables[defined(archivo.asset)]) > 0
}`;

// Fecha del evento (date). Las notas viejas sin fechaEvento usan publishedAt.
const fechaNota = 'coalesce(fechaEvento, publishedAt)';
// Orden cronológico; si dos notas tienen la misma fecha, va primero la que se publicó antes.
const ordenAsc = `order(${fechaNota} asc, publishedAt asc)`;
const ordenDesc = `order(${fechaNota} desc, publishedAt desc)`;

const notaCampos = `
  _id,
  "slug": slug.current,
  "titulo": ${l('title')},
  "fecha": ${fechaNota},
  "resumen": ${l('excerpt')},
  "tipo": coalesce(tipo, "noticia"),
  "imagen": heroImage{
    asset,
    crop,
    hotspot,
    "url": asset->url,
    "ancho": asset->metadata.dimensions.width,
    "alto": asset->metadata.dimensions.height,
    "lqip": asset->metadata.lqip,
    "alt": coalesce(altText, "")
  },
  ${ejesRef},
  ${proyectoRef}
`;

const notaResumen = `{${notaCampos}}`;

const publicacion = `{
  _id,
  red,
  url,
  "titulo": ${l('titulo')},
  "texto": ${l('texto')},
  fecha,
  "lugar": ${l('lugar')},
  "portada": ${imagen('portada')},
  "video": video.asset->url,
  ${ejesRef},
  ${proyectoRef}
}`;

const ejeResumen = `
  _id,
  "slug": slug.current,
  orden,
  "nombre": ${l('nombre')},
  "nombreCompleto": ${l('nombreCompleto')},
  "descripcionCorta": ${l('descripcionCorta')},
  "fotoPrincipal": ${imagen('fotoPrincipal')},
  "proyectos": *[_type == "proyecto" && (eje._ref == ^._id || ^._id in otrosEjes[]._ref)] | order(nombre.es asc) ${proyectoResumen}
`;

// Archivo para descargar: título, URL, tamaño y extensión.
const descargable = `{ "titulo": ${l('titulo')}, "url": archivo.asset->url, "tamano": archivo.asset->size, "formato": archivo.asset->extension }`;

// Contenido con fotos (contenidoLocal): las fotos traen su URL, medidas y textos en el idioma pedido.
const contenido = (campo: string) => `coalesce(${campo}[$lang], ${campo}.es)[]{
  ...,
  _type == "imagen" => {
    "url": asset->url,
    "ancho": asset->metadata.dimensions.width,
    "alto": asset->metadata.dimensions.height,
    "lqip": asset->metadata.lqip,
    "alt": ${l('alt')},
    "pie": ${l('pie')}
  }
}`;

// Campaña en tarjetas: nombre, estado, fechas, resumen, imagen y ejes.
const campanaCampos = `
  _id,
  "slug": slug.current,
  "nombre": ${l('nombre')},
  "estado": coalesce(estado, "activa"),
  fechaInicio,
  fechaFin,
  "resumen": ${l('resumen')},
  "imagen": select(defined(imagenPrincipal.asset) => ${imagen('imagenPrincipal')}),
  ${ejesRef},
  "destacada": coalesce(destacada, false)
`;
const campanaResumen = `{${campanaCampos}}`;

// Datos de incidencia de una nota.
const incidenciaCampos = `
  "incidencia": coalesce(incidencia, "ninguna"),
  "organismo": ${l('organismo')},
  "foro": ${l('foro')},
  "lugar": ${l('lugar')},
  "pais": ${l('pais')},
  "documentos": coalesce(documentos[defined(archivo.asset)]${descargable}, [])
`;

// ── Consultas ─────────────────────────────────────────────────────────────

function fetch<T>(query: string, params: Record<string, unknown> = {}): Promise<T> {
  return getSanityClient().fetch<T>(query, { lang: 'es', ...params });
}

// Los ajustes se piden en cada página (pie de página): se guardan para no repetir la consulta.
const ajustesPorIdioma = new Map<Lang, Promise<Ajustes | null>>();

/** Ajustes generales: correo, redes, Donorbox, texto de Contacto y aviso de privacidad. */
export function getAjustes(lang: Lang = 'es') {
  if (!ajustesPorIdioma.has(lang)) ajustesPorIdioma.set(lang, consultarAjustes(lang));
  return ajustesPorIdioma.get(lang)!;
}

function consultarAjustes(lang: Lang) {
  return fetch<Ajustes | null>(
    `*[_id == "ajustesSitio"][0]{
      correo,
      "redes": coalesce(redes, {}),
      donorboxUrl,
      "textoContacto": ${l('textoContacto')},
      "avisoPrivacidad": ${l('avisoPrivacidad')}
    }`,
    { lang },
  );
}

/** Los 7 ejes en orden, con sus proyectos (Inicio y /ejes). */
export function getEjes(lang: Lang = 'es') {
  return fetch<EjeResumen[]>(`*[_type == "eje" && defined(slug.current)] | order(orden asc) { ${ejeResumen} }`, {
    lang,
  });
}

/** Un eje con descripción, galería, proyectos, momentos y publicaciones (/ejes/[eje]). */
export function getEje(slug: string, lang: Lang = 'es') {
  return fetch<Eje | null>(
    `*[_type == "eje" && slug.current == $slug][0]{
      ${ejeResumen},
      "descripcion": ${l('descripcion')},
      "textoApoya": ${l('textoApoya')},
      "fraseDestacada": select(defined(fraseDestacada.texto.es) => fraseDestacada{ "texto": ${l('texto')}, "fuente": ${l('fuente')} }),
      ${galeria},
      "momentos": *[_type == "nota" && enLineaDelTiempo == true && ^._id in ejes[]._ref && defined(${fechaNota})] | ${ordenAsc} ${notaResumen},
      "publicaciones": *[${publicacionVisible} && ^._id in ejes[]._ref] | order(fecha desc)[0...8] ${publicacion},
      "campanas": *[_type == "campana" && defined(slug.current) && defined(nombre) && ^._id in ejes[]._ref] | order(fechaInicio desc) ${campanaResumen}
    }`,
    { slug, lang },
  );
}

/** Todos los proyectos con su eje (rutas /ejes/[eje]/[proyecto]). */
export function getProyectos(lang: Lang = 'es') {
  return fetch<ProyectoResumen[]>(
    `*[_type == "proyecto" && defined(slug.current) && defined(eje->slug.current)] | order(nombre.es asc) ${proyectoResumen}`,
    { lang },
  );
}

/** Proyectos marcados como destacados (Inicio). */
export function getProyectosDestacados(lang: Lang = 'es') {
  return fetch<ProyectoResumen[]>(
    `*[_type == "proyecto" && destacado == true && defined(eje->slug.current)] | order(fechaInicio desc) ${proyectoResumen}`,
    { lang },
  );
}

/** Ficha completa de un proyecto (/ejes/[eje]/[proyecto]). */
export function getProyecto(ejeSlug: string, slug: string, lang: Lang = 'es') {
  return fetch<Proyecto | null>(
    `*[_type == "proyecto" && slug.current == $slug && eje->slug.current == $ejeSlug][0]{
      _id,
      "slug": slug.current,
      "nombre": ${l('nombre')},
      estado,
      fechaInicio,
      fechaFin,
      "resumen": ${l('resumen')},
      "porQue": ${l('porQue')},
      "queHacemos": ${l('queHacemos')},
      "lugar": ${l('lugar')},
      "conQuien": ${l('conQuien')},
      "queFalta": ${l('queFalta')},
      "fotoPrincipal": ${imagen('fotoPrincipal')},
      ${galeria},
      "cita": cita{ "texto": ${l('texto')}, "autora": ${l('autora')}, "comunidad": ${l('comunidad')} },
      "cifras": coalesce(cifras[]{ valor, "etiqueta": ${l('etiqueta')} }, []),
      "descargables": coalesce(descargables[defined(archivo.asset)]${descargable}, []),
      "destacado": coalesce(destacado, false),
      ${ejeRef},
      "otrosEjes": coalesce(otrosEjes[defined(@->slug.current)]->{ "slug": slug.current, "nombre": ${l('nombre')} }, []),
      "notas": *[_type == "nota" && proyecto._ref == ^._id] | ${ordenDesc} ${notaResumen},
      "publicaciones": *[${publicacionVisible} && proyecto._ref == ^._id] | order(fecha desc) ${publicacion}
    }`,
    { ejeSlug, slug, lang },
  );
}

/** Notas más recientes de cualquier tipo (Inicio). */
export function getNotasRecientes(limite = 3, lang: Lang = 'es') {
  return fetch<NotaResumen[]>(
    `*[_type == "nota" && defined(slug.current)] | ${ordenDesc}[0...$limite] ${notaResumen}`,
    { limite, lang },
  );
}

/** Todas las notas con slug, para generar sus páginas (/en-el-tiempo/[slug]). */
export function getNotas(lang: Lang = 'es') {
  return fetch<NotaResumen[]>(`*[_type == "nota" && defined(slug.current)] | ${ordenAsc} ${notaResumen}`, { lang });
}

/** Una nota completa con su contenido, archivos y proyecto (/en-el-tiempo/[slug]). */
export function getNota(slug: string, lang: Lang = 'es') {
  return fetch<Nota | null>(
    `*[_type == "nota" && slug.current == $slug][0]{
      ${notaCampos},
      "cuerpo": ${contenido('body')},
      ${incidenciaCampos},
      "archivos": coalesce(archivos[defined(archivo.asset)]${descargable}, []),
      "proyectoTarjeta": select(defined(proyecto->eje->slug.current) => proyecto->${proyectoResumen})
    }`,
    { slug, lang },
  );
}

/** Momentos de la línea del tiempo, del más antiguo al más reciente (/en-el-tiempo). */
export function getLineaDelTiempo(lang: Lang = 'es') {
  return fetch<NotaResumen[]>(
    `*[_type == "nota" && enLineaDelTiempo == true && defined(${fechaNota})] | ${ordenAsc} ${notaResumen}`,
    { lang },
  );
}

/** Los momentos más recientes de la línea del tiempo, en orden cronológico (Inicio). */
export async function getMomentosRecientes(limite = 4, lang: Lang = 'es') {
  const recientes = await fetch<NotaResumen[]>(
    `*[_type == "nota" && enLineaDelTiempo == true && defined(${fechaNota})] | ${ordenDesc}[0...$limite] ${notaResumen}`,
    { limite, lang },
  );
  return recientes.reverse();
}

/** Publicaciones de redes más recientes (Inicio). */
export function getPublicacionesRedes(limite = 8, lang: Lang = 'es') {
  return fetch<PublicacionRedes[]>(`*[${publicacionVisible}] | order(fecha desc)[0...$limite] ${publicacion}`, {
    limite,
    lang,
  });
}

/** Integrantes publicadas. La foto solo viene si ella autorizó mostrarla (/nosotras). */
export function getIntegrantes(lang: Lang = 'es') {
  return fetch<Integrante[]>(
    `*[_type == "integrante" && publicada == true] | order(orden asc, nombreVisible asc){
      _id,
      nombreVisible,
      "rol": ${l('rol')},
      "descripcion": ${l('descripcion')},
      "foto": select(mostrarFoto == true => ${imagen('foto')}, null)
    }`,
    { lang },
  );
}

/** Contenido de la Página de Inicio. */
export function getPaginaInicio(lang: Lang = 'es') {
  return fetch<PaginaInicio | null>(
    `*[_id == "paginaInicio"][0]{
      "etiquetaPortada": ${l('etiquetaPortada')},
      "tituloPortada": ${l('tituloPortada')},
      "tituloDestacado": ${l('tituloDestacado')},
      "subtituloPortada": ${l('subtituloPortada')},
      "fotosPortada": coalesce(fotosPortada[defined(asset)]${imagen('')}, []),
      "fraseQuienesSomos": ${l('fraseQuienesSomos')},
      "fraseQuienesSomosDestacada": ${l('fraseQuienesSomosDestacada')},
      anioInicio,
      "territorio": ${l('territorio')},
      "textoDonativo": ${l('textoDonativo')}
    }`,
    { lang },
  );
}

/** Contenido de la página Observatorio. */
export function getPaginaObservatorio(lang: Lang = 'es') {
  return fetch<PaginaObservatorio | null>(
    `*[_id == "paginaObservatorio"][0]{
      "queSera": ${l('queSera')},
      "variables": coalesce(variables[defined(titulo)]{ "titulo": ${l('titulo')}, "texto": ${l('texto')} }, []),
      "comoSeCalcula": ${l('comoSeCalcula')},
      "semaforo": coalesce(semaforo[defined(nivel)]{ "nivel": ${l('nivel')}, "rango": ${l('rango')}, "texto": ${l('texto')}, color }, []),
      "queViene": ${l('queViene')},
      "contacto": ${l('contacto')}
    }`,
    { lang },
  );
}

/** Contenido de la página Nosotras. */
export function getPaginaNosotras(lang: Lang = 'es') {
  return fetch<PaginaNosotras | null>(
    `*[_id == "paginaNosotras"][0]{
      "intro": ${l('intro')},
      "mision": ${l('mision')},
      "vision": ${l('vision')},
      "porQueAfrocaracolas": ${l('porQueAfrocaracolas')},
      "comoTrabajamos": ${l('comoTrabajamos')},
      "incidencia": ${l('incidencia')},
      "saberesItinerantes": ${l('saberesItinerantes')},
      "comoEmpezamos": ${l('comoEmpezamos')},
      "fraseCierre": ${l('fraseCierre')}
    }`,
    { lang },
  );
}

/** Contenido de la página Dona. */
export function getPaginaDona(lang: Lang = 'es') {
  return fetch<PaginaDona | null>(
    `*[_id == "paginaDona"][0]{
      "subtituloPortada": ${l('subtituloPortada')},
      "porQueDonar": ${l('porQueDonar')},
      "usos": coalesce(usos[]{ "titulo": ${l('titulo')}, "texto": ${l('texto')}, ${ejeRef} }, []),
      "otrasFormas": ${l('otrasFormas')},
      "preguntasFrecuentes": coalesce(preguntasFrecuentes[]{ "pregunta": ${l('pregunta')}, "respuesta": ${l('respuesta')} }, []),
      "comoDonar": ${l('comoDonar')},
      enlaceDonar
    }`,
    { lang },
  );
}

/** Todas las campañas, de la más reciente a la más antigua (el orden de cada página se arma en lib/campanas). */
export function getCampanas(lang: Lang = 'es') {
  return fetch<CampanaResumen[]>(`*[_type == "campana" && defined(slug.current) && defined(nombre)] | order(fechaInicio desc) ${campanaResumen}`, { lang });
}

/** Una campaña completa (/campanas/[slug]). */
export function getCampana(slug: string, lang: Lang = 'es') {
  return fetch<Campana | null>(
    `*[_type == "campana" && slug.current == $slug][0]{
      ${campanaCampos},
      "descripcion": ${l('descripcion')},
      "lugar": ${l('lugar')},
      "conQuien": ${l('conQuien')},
      hashtag,
      "piezas": coalesce(piezas[defined(asset)]${imagen('')}, []),
      "cifras": coalesce(cifras[]{ valor, "etiqueta": ${l('etiqueta')} }, []),
      "descargables": coalesce(descargables[defined(archivo.asset)]${descargable}, []),
      "enlaces": coalesce(enlaces[defined(url)]{ red, url }, [])
    }`,
    { slug, lang },
  );
}

/** Participaciones de incidencia internacional, de la más reciente a la más antigua. */
export function getParticipaciones(lang: Lang = 'es') {
  return fetch<Participacion[]>(
    `*[_type == "nota" && incidencia == "internacional" && defined(slug.current) && defined(${fechaNota})] | ${ordenDesc}{
      ${notaCampos},
      ${incidenciaCampos}
    }`,
    { lang },
  );
}

// ── Textos del sitio ──────────────────────────────────────────────────────
// Títulos, botones y avisos fijos (documento «Textos del sitio»). La lista de campos es
// studio/schemas/textosSitio.json; si un texto falta en Sanity, se ve un marcador.

type Catalogo = typeof catalogoTextos;
export type TextosSitio = { [P in keyof Catalogo]: { [C in keyof Catalogo[P]['textos']]: string } };

const textosPorIdioma = new Map<Lang, Promise<TextosSitio>>();

/** Los textos fijos de todas las páginas, en el idioma pedido (o en español si falta). */
export function getTextos(lang: Lang = 'es') {
  if (!textosPorIdioma.has(lang)) textosPorIdioma.set(lang, consultarTextos(lang));
  return textosPorIdioma.get(lang)!;
}

async function consultarTextos(lang: Lang): Promise<TextosSitio> {
  type Local = { es?: string; en?: string };
  const doc = await fetch<Record<string, Record<string, Local | undefined> | undefined> | null>(`*[_id == "textosSitio"][0]`);
  const paginas = catalogoTextos as Record<string, { titulo: string; textos: Record<string, { titulo: string; marcador?: string }> }>;
  return Object.fromEntries(
    Object.entries(paginas).map(([pagina, { titulo, textos }]) => [
      pagina,
      Object.fromEntries(
        Object.entries(textos).map(([campo, texto]) => {
          const valor = doc?.[pagina]?.[campo];
          // Sin texto: el marcador del catálogo (lo escribe la colectiva) o un aviso de que falta.
          const pendiente = texto.marcador ?? `Texto pendiente: Textos del sitio › ${titulo} › ${texto.titulo}`;
          return [campo, valor?.[lang] || valor?.es || `[${pendiente}]`];
        }),
      ),
    ]),
  ) as TextosSitio;
}
