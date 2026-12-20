// Genera docs/contenido/pendientes-gema.md: todas las marcas «[Por confirmar…]» (y otros corchetes por llenar)
// que hay en el contenido publicado de Sanity, agrupadas por página y con dónde se editan en el Studio.
//
//   node scripts/pendientes-gema.mjs
import './lib/errores-seguros.mjs';
import { writeFileSync } from 'node:fs';
import { createClient } from '@sanity/client';

process.loadEnvFile('.env.local');
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET,
  apiVersion: '2024-06-01',
  useCdn: false,
  perspective: 'published',
});
const catalogo = (await import('../studio/schemas/textosSitio.json', { with: { type: 'json' } })).default;

const docs = await client.fetch(`*[_type in ["textosSitio","paginaInicio","paginaNosotras","paginaDona","paginaObservatorio","ajustesSitio","eje","proyecto","nota","campana","integrante"]]{
  ..., "ejeSlug": eje->slug.current, "ejeNombre": eje->nombre.es
}`);

// Nombre visible de cada campo en el Studio.
const CAMPOS = {
  descripcionCorta: 'Descripción corta', descripcion: 'Descripción', textoApoya: 'Texto de «Apoya este eje»',
  resumen: 'Resumen', porQue: 'Por qué lo hacemos', queHacemos: 'Qué hacemos', queFalta: 'Qué falta',
  lugar: 'Lugar', conQuien: 'Con quién', excerpt: 'Resumen', body: 'Contenido', title: 'Título', nombre: 'Nombre',
  intro: 'Introducción', mision: 'Misión', vision: 'Visión', porQueAfrocaracolas: '¿Por qué Afrocaracolas?',
  comoTrabajamos: 'Cómo trabajamos', incidencia: 'Incidencia', saberesItinerantes: 'Saberes Itinerantes',
  comoEmpezamos: 'Cómo empezamos', fraseCierre: 'Frase de cierre', porQueDonar: '¿Por qué donar?',
  usos: '¿En qué usamos tu donativo?', otrasFormas: 'Otras formas de apoyar', preguntasFrecuentes: 'Preguntas frecuentes',
  avisoPrivacidad: 'Aviso de privacidad', textoContacto: 'Texto de bienvenida de Contacto',
  textoDonativo: 'Tu donativo en territorio: texto', queSera: '¿Qué será el Observatorio?', variables: 'Lo que medimos',
  comoSeCalcula: 'Cómo se calcula', semaforo: 'Semáforo', queViene: 'Qué viene', contacto: 'Contacto',
  tituloPortada: 'Título de la portada', subtituloPortada: 'Subtítulo de la portada', fraseQuienesSomos: 'Frase de «Quiénes somos»',
};

/** Página del sitio y lugar en el Studio de un documento. */
function ubicar(d) {
  const n = (x) => x?.es ?? '';
  switch (d._type) {
    case 'paginaInicio': return ['Inicio (/)', 'Página de Inicio'];
    case 'paginaNosotras': return ['Nosotras (/nosotras)', 'Página Nosotras'];
    case 'paginaDona': return ['Dona (/dona)', 'Página Dona'];
    case 'paginaObservatorio': return ['Observatorio (/observatorio)', 'Página Observatorio'];
    case 'ajustesSitio': return ['Contacto y aviso de privacidad', 'Ajustes del sitio'];
    case 'eje': return [`Eje ${n(d.nombre)} (/ejes/${d.slug?.current})`, `Ejes → ${n(d.nombre)}`];
    case 'proyecto': return [`Proyecto ${n(d.nombre)} (/ejes/${d.ejeSlug}/${d.slug?.current})`, `Proyectos → ${n(d.nombre)}`];
    case 'nota': return [`${n(d.title)} (/en-el-tiempo/${d.slug?.current})`, `Notas y momentos → ${n(d.title)}`];
    case 'campana': return [`Campaña ${n(d.nombre)} (/campanas/${d.slug?.current})`, `Campañas → ${n(d.nombre)}`];
    default: return [d._type, d._type];
  }
}

const MARCA = /\[(?:Por confirmar|fecha de publicación)[^\]]*\]/g;
const filas = [];
function recorrer(v, ruta, d) {
  if (typeof v === 'string') {
    for (const m of v.matchAll(MARCA)) filas.push({ d, ruta, marca: m[0] });
  } else if (Array.isArray(v)) v.forEach((x, i) => recorrer(x, [...ruta, x?._type === 'block' ? null : i], d));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!k.startsWith('_') && k !== 'en') recorrer(x, [...ruta, k], d);
}
for (const d of docs) recorrer(d, [], d);

// Agrupar por página.
const grupos = new Map();
for (const { d, ruta, marca } of filas) {
  let pagina, studio;
  if (d._type === 'textosSitio') {
    const [g, k] = ruta;
    const e = catalogo[g]?.textos?.[k];
    pagina = `Textos fijos · ${catalogo[g]?.titulo ?? g}`;
    studio = `Textos del sitio → ${catalogo[g]?.titulo ?? g} → ${e?.titulo ?? k}`;
  } else {
    const [p, s] = ubicar(d);
    const campo = ruta.find((x) => typeof x === 'string' && CAMPOS[x]);
    pagina = p;
    studio = `${s} → ${CAMPOS[campo] ?? ruta.filter((x) => typeof x === 'string').join(' → ')}`;
  }
  if (!grupos.has(pagina)) grupos.set(pagina, []);
  const lista = grupos.get(pagina);
  if (!lista.some((x) => x.marca === marca && x.studio === studio)) lista.push({ marca, studio });
}

const total = [...grupos.values()].reduce((n, l) => n + l.length, 0);
const hoy = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
let md = `# Pendientes para Gema\n\nGenerado el ${hoy} con \`node scripts/pendientes-gema.mjs\` a partir del contenido publicado en Sanity.\n\n`;
md += `Son las **${total} marcas** «[Por confirmar…]» que hoy se ven en el sitio. Cada una dice qué falta y dónde se edita en el Studio (https://afrocaracolas.sanity.studio). Cuando Gema responda, se reemplaza la marca por el texto y se publica.\n\n`;
for (const [pagina, lista] of grupos) {
  md += `## ${pagina}\n\n| Qué falta | Dónde se edita |\n| --- | --- |\n`;
  for (const { marca, studio } of lista) md += `| ${marca.replaceAll('|', '\\|')} | ${studio} |\n`;
  md += '\n';
}
md += `## Por confirmar que no se ve en el sitio\n\nEstos datos también están pendientes, pero sus campos son opcionales y quedaron vacíos para que el sitio los oculte:\n\n`;
md += [
  'Proyectos: fecha de inicio («Desde») y «Con quién» de Jurismemoria; lugar, fechas y aliadas de Agenda Política, Cartilla, Afroemprendimiento e investigación de salud (Otis).',
  'IACA: «Con quién» (lo llena Alicia cuando el equipo confirme).',
  'Granja acuícola de tilapia: comunidad y municipio (solo si la integrante lo autoriza), desde cuándo, cuántas mujeres participan y cifras de producción. Fotos: las sube Alicia en el Studio.',
  'Observatorio: si se publica el contacto de Daniela (campo «Contacto», opcional) y, si el equipo quiere, un texto corto para cada nivel del semáforo.',
  'Incidencia: lugar, país, fecha y documento de la participación ante el Grupo de Trabajo de Expertos de la ONU, y las participaciones en el Foro Permanente.',
  'Campaña «Las mujeres afromexicanas somos»: lugar, con quién, hashtag, y nombre o descripción de cada retrato.',
  'Campaña contra el cambio climático: todos sus datos e imágenes.',
  'Momentos: fotos y archivos de los dos momentos de 2021, y momentos de 2021 a 2026.',
  'Dona: si se pueden destinar donativos a un eje o proyecto, el método de pago y si se aceptan donativos desde fuera de México.',
  'Contacto: enlaces a TikTok y otras redes; a qué Gmail llega contacto@afrocaracolas.org.',
  'Nosotras: integrantes (nombres, roles, descripciones y fotos autorizadas) y las «Correcciones mínimas» propuestas al texto de Gema.',
].map((x) => `- ${x}`).join('\n');
md += '\n';
writeFileSync('docs/contenido/pendientes-gema.md', md);
console.log(`Listo: ${total} marcas en ${grupos.size} páginas → docs/contenido/pendientes-gema.md`);
