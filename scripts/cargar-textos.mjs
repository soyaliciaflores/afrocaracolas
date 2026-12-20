// Carga en Sanity los textos de docs/contenido/textos-propuesta.md (Bloques 8 y 9).
//
//   node scripts/cargar-textos.mjs --simular   → muestra qué cambia, campo por campo, sin escribir nada
//   node scripts/cargar-textos.mjs             → respalda en respaldos/ y escribe
//
// Los textos se leen del documento (no se copian a mano). Se puede volver a correr: las claves de los
// bloques son fijas y los campos que ya tienen el texto del documento no se tocan.
//
// Reglas:
// - Campo vacío → se llena.
// - Campo con el mismo texto → no se toca.
// - Campo con otro texto → se reemplaza solo si lo cargó un script nuestro. Si el documento lo editó
//   Alicia a mano en el Studio (PROTEGIDOS o historial con otra autoría), se deja y se reporta.
// - Si un documento tiene un borrador abierto en el Studio, no se toca (se reporta).
import './lib/errores-seguros.mjs';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createClient } from '@sanity/client';

process.loadEnvFile('.env.local');
const simular = process.argv.includes('--simular');
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET,
  token: process.env.SANITY_WRITE_TOKEN,
  apiVersion: '2024-06-01',
  useCdn: false,
  perspective: 'raw',
});

// Documentos que Alicia llenó a mano: solo se llenan sus campos vacíos.
// La nota de la ONU va aquí porque su resumen y su texto no los cargó ningún script
// (el historial de Sanity no llega hasta su creación).
const PROTEGIDOS = new Set(['paginaInicio', '78f5dcc9-aa62-4aaf-b6df-443a798b944e']);
// La campaña «Las mujeres afromexicanas somos» no se toca en absoluto.
const INTOCABLES = new Set(['afb3c950-c988-4ffc-8d7b-0a8aeab0e813']);

// ── Lectura del documento ─────────────────────────────────────────────────
const DOC = 'docs/contenido/textos-propuesta.md';
const lineas = readFileSync(DOC, 'utf8').split(/\r?\n/);

/** Quita los escapes del Markdown exportado: \[ \] y &#91;. */
const limpiar = (t) => t.replaceAll('\\[', '[').replaceAll('\\]', ']').replaceAll('&#91;', '[').trim();

/** Líneas de una sección: desde su título hasta el siguiente título del mismo nivel o mayor. */
function seccion(titulo, desde = 0) {
  const i = lineas.findIndex((l, n) => n >= desde && /^#{2,4} /.test(l) && l.replace(/^#+ /, '').startsWith(titulo));
  if (i < 0) throw new Error(`No encontré la sección «${titulo}» en ${DOC}.`);
  const nivel = lineas[i].match(/^#+/)[0].length;
  let fin = lineas.findIndex((l, n) => n > i && /^#+ /.test(l) && l.match(/^#+/)[0].length <= nivel);
  if (fin < 0) fin = lineas.length;
  return Object.assign(lineas.slice(i + 1, fin), { inicio: i });
}

/** Segunda columna de la fila de tabla cuya primera columna es `campo`. */
function fila(sec, campo, columna = 1) {
  const l = sec.find((x) => x.startsWith('|') && limpiar(x.split('|')[1]) === campo);
  if (!l) throw new Error(`No encontré la fila «${campo}».`);
  return limpiar(l.split('|')[columna + 1]);
}

/** Párrafos de texto corrido: sin títulos, tablas, notas (>) ni etiquetas en negritas («**Botón:** …»). */
const parrafos = (sec, { conEtiquetas = false } = {}) =>
  sec
    .join('\n')
    .split(/\n\s*\n/)
    .map((p) => p.split('\n').map((l) => l.trim()).join(' ').trim())
    .filter((p) => p && !p.startsWith('|') && !p.startsWith('>') && (conEtiquetas || !/^\*\*[^*]+:?\*\*/.test(p)) && !p.startsWith('#'))
    .map(limpiar);

/** Texto que sigue a una etiqueta en negritas, por ejemplo «**Apoya este eje:** …». */
function etiqueta(sec, nombre) {
  const l = sec.find((x) => x.startsWith(`**${nombre}:**`));
  if (!l) throw new Error(`No encontré «${nombre}».`);
  return limpiar(l.slice(nombre.length + 5)).replace(/ \((Propuesta|Ya existe|Documento base)\)$/, '');
}

/** Elementos de una lista numerada (1. … 2. …). */
const listaNumerada = (sec) => sec.filter((l) => /^\d+\. /.test(l)).map((l) => limpiar(l.replace(/^\d+\. /, '')));

/** Marcas «[Por confirmar…]» que están solas en un renglón de la sección. */
const marcasSueltas = (sec) => sec.map(limpiar).filter((l) => /^\[Por confirmar/.test(l));


// ── Constructores de valores de Sanity ───────────────────────────────────
const clave = (...p) => createHash('sha1').update(p.join('|')).digest('hex').slice(0, 12);
function spans(texto, base) {
  return texto
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((parte, i) => {
      const negritas = parte.startsWith('**') && parte.endsWith('**');
      return { _type: 'span', _key: `${base}s${i}`, text: negritas ? parte.slice(2, -2) : parte, marks: negritas ? ['strong'] : [] };
    });
}
/** Bloques: cada elemento es un párrafo, o [estilo, texto], o ['numero', texto] para lista numerada. */
function bloques(campo, items) {
  return items.map((item, i) => {
    const [estilo, texto] = Array.isArray(item) ? item : ['normal', item];
    const k = clave(campo, i, texto);
    const b = { _type: 'block', _key: k, style: estilo === 'numero' ? 'normal' : estilo, markDefs: [], children: spans(texto, k) };
    if (estilo === 'numero') Object.assign(b, { listItem: 'number', level: 1 });
    return b;
  });
}
const texto = (es) => ({ _type: 'textoLocal', es });
const textoLargo = (es) => ({ _type: 'textoLargoLocal', es });
const bloqueLocal = (campo, items) => ({ _type: 'bloqueLocal', es: bloques(campo, items) });
const contenidoLocal = (campo, items) => ({ _type: 'contenidoLocal', es: bloques(campo, items) });
const ref = (id, k) => ({ _type: 'reference', _ref: id, ...(k ? { _key: k } : {}) });
const refs = (ids) => ids.map((id) => ref(id, clave(id)));

// ── Lo que se carga ──────────────────────────────────────────────────────
// Cada operación: documento, campo (ruta con puntos) y valor nuevo.
const ops = [];
const poner = (id, campo, valor, nota) => ops.push({ id, campo, valor, nota });
// Documentos nuevos (proyectos): se crean si no existen.
const nuevos = [];

// Textos del sitio: cambios de la tabla y marcadores que ya tienen propuesta.
{
  const cambios = seccion('Cambios a textos fijos que ya existen');
  const listado = seccion('Listado de Campañas');
  const incid = seccion('Portada y textos de la página');
  const T = (grupo, k, v) => poner('textosSitio', `${grupo}.${k}.es`, v);
  T('observatorio', 'nombreIndice', fila(cambios, 'Observatorio → Nombre completo del índice', 2));
  T('observatorio', 'pregunta', fila(cambios, 'Observatorio → Pregunta', 2));
  T('inicio', 'campanasIntro', fila(cambios, 'Inicio → Campañas: texto', 2));
  T('campanas', 'intro', fila(listado, 'Texto de la portada (también para buscadores)'));
  T('campanas', 'sumateTexto', fila(listado, 'Llamado: texto'));
  T('incidencia', 'documentosTexto', fila(incid, 'Documentos: texto'));
  T('incidencia', 'llamadoTexto', fila(incid, 'Llamado: texto'));
}

// Página de Inicio (Alicia la editó a mano: solo se llenan los vacíos).
{
  const portada = seccion('Portada');
  const quienes = seccion('Quiénes somos', portada.inicio);
  poner('paginaInicio', 'tituloPortada', texto(fila(portada, 'Frase de portada (título)')));
  poner('paginaInicio', 'subtituloPortada', textoLargo(fila(portada, 'Subtítulo')));
  poner('paginaInicio', 'fraseQuienesSomos', textoLargo(fila(quienes, 'Frase grande')));
  poner('paginaInicio', 'anioInicio', Number(fila(quienes, 'Dato «Desde»')));
  poner('paginaInicio', 'territorio', texto(fila(quienes, 'Dato «Territorio»')));
  // Bloque 9: texto propio de «Tu donativo en territorio» (con su marca por confirmar).
  poner('paginaInicio', 'textoDonativo', bloqueLocal('inicio.donativo', [fila(seccion('Tu donativo en territorio'), 'Texto')]));
}

// Página Nosotras.
{
  const P = (titulo) => parrafos(seccion(titulo));
  poner('paginaNosotras', 'intro', bloqueLocal('nosotras.intro', P('¿Quiénes somos? (Gema, textual)')));
  poner('paginaNosotras', 'porQueAfrocaracolas', bloqueLocal('nosotras.porQue', P('¿Por qué Afrocaracolas?')));
  poner('paginaNosotras', 'mision', bloqueLocal('nosotras.mision', P('Misión')));
  poner('paginaNosotras', 'vision', bloqueLocal('nosotras.vision', P('Visión')));
  poner('paginaNosotras', 'comoTrabajamos', bloqueLocal('nosotras.como', P('Cómo trabajamos')));
  poner('paginaNosotras', 'saberesItinerantes', bloqueLocal('nosotras.saberes', P('Saberes Itinerantes')));
  poner('paginaNosotras', 'incidencia', bloqueLocal('nosotras.incidencia', P('Nuestra incidencia')));
  // Cómo empezamos: textual de Gema; solo se limpian los restos del PDF. La última línea es la frase de cierre.
  const empezamos = P('Cómo empezamos').map((p) => p.replace('conmemora- ción', 'conmemoración').replace('libertad01', 'libertad.'));
  const cierre = empezamos.pop();
  poner('paginaNosotras', 'comoEmpezamos', bloqueLocal('nosotras.empezamos', empezamos));
  poner('paginaNosotras', 'fraseCierre', texto(cierre));
}

// Ejes: descripción corta (la «frase destacada» del documento), descripción larga y «Apoya este eje».
const EJES = [
  ['eje-justicia-climatica-y-racial', 'Justicia climática y racial', 'Eje 1'],
  ['eje-granja-acuicola', 'Granja Acuícola', 'Eje 2'],
  ['eje-autonomia-politica', 'Autonomía política', 'Eje 3'],
  ['eje-autonomia-economica', 'Autonomía económica', 'Eje 4'],
  ['eje-formacion-cimarrona', 'Formación Cimarrona', 'Eje 5'],
  ['eje-eicafro', 'EICAfro', 'Eje 6'],
  ['eje-investigacion-afrocentrada', 'Investigación afrocentrada', 'Eje 7'],
];
{
  const selector = seccion('Selector de ejes');
  for (const [id, nombre, titulo] of EJES) {
    poner(id, 'descripcionCorta', textoLargo(fila(selector, nombre)));
    const sec = seccion(titulo);
    const i = sec.findIndex((l) => l.startsWith('**Descripción**'));
    const fin = sec.findIndex((l, n) => n > i && /^\*\*[^*]+\*\*/.test(l));
    const desc = parrafos(sec.slice(i + 1, fin)).filter((p) => !p.startsWith('['));
    poner(id, 'descripcion', bloqueLocal(`${id}.descripcion`, [...desc, ...marcasSueltas(sec)]));
    poner(id, 'textoApoya', textoLargo(etiqueta(sec, 'Apoya este eje')));
  }
}

// Proyectos.
const EJE = Object.fromEntries(EJES.map(([id, nombre]) => [nombre, id]));
function proyecto({ id, slug, titulo, eje, otros = [], campos }) {
  const sec = seccion(titulo, seccion('5. Fichas de proyecto').inicio);
  const f = (campo) => fila(sec, campo);
  const v = campos(f, sec);
  nuevos.push({ _id: id, _type: 'proyecto', slug: { _type: 'slug', current: slug }, estado: 'activo', eje: ref(EJE[eje]) });
  poner(id, 'nombre', texto(v.nombre ?? titulo));
  poner(id, 'eje', ref(EJE[eje]));
  if (otros.length) poner(id, 'otrosEjes', refs(otros.map((e) => EJE[e])));
  for (const c of ['resumen', 'porQue', 'queFalta']) if (v[c]) poner(id, c, textoLargo(v[c]));
  if (v.queHacemos) poner(id, 'queHacemos', bloqueLocal(`${id}.queHacemos`, v.queHacemos));
  if (v.lugar) poner(id, 'lugar', texto(v.lugar));
}
const conObjetivos = (que, sec) => [que, ['h3', 'Objetivos'], ...listaNumerada(sec).map((o) => ['numero', o])];

proyecto({
  id: 'proyecto-jurismemoria',
  slug: 'jurismemoria-y-saberes-cimarrones',
  titulo: 'Jurismemoria y saberes cimarrones',
  eje: 'Autonomía política',
  otros: ['Formación Cimarrona'],
  campos: (f, sec) => ({
    nombre: f('Nombre'),
    resumen: f('Resumen'),
    porQue: f('Por qué lo hacemos'),
    queHacemos: conObjetivos(f('Qué hacemos'), sec),
    lugar: f('Dónde'),
    queFalta: f('Qué falta'),
    // «Desde» y «Con quién» son opcionales y están por confirmar: se quedan vacíos.
  }),
});
proyecto({
  id: 'proyecto-agenda-politica',
  slug: 'agenda-politica',
  titulo: 'Agenda Política de los derechos político-electorales',
  eje: 'Autonomía política',
  campos: (f) => {
    const marca = f('Por qué · Qué hacemos · Objetivos · Dónde · Desde · Con quién');
    return { nombre: 'Agenda Política de los derechos político-electorales de las mujeres afromexicanas', resumen: f('Resumen'), porQue: marca, queHacemos: [marca] };
  },
});
proyecto({
  id: 'proyecto-cartilla-de-derechos',
  slug: 'cartilla-de-derechos',
  titulo: 'Cartilla de derechos de las mujeres afromexicanas',
  eje: 'Autonomía política',
  otros: ['Formación Cimarrona'],
  campos: (f) => {
    const marca = f('Resto de campos');
    return { resumen: f('Resumen'), porQue: marca, queHacemos: [marca] };
  },
});
proyecto({
  id: 'proyecto-afroemprendimiento',
  slug: 'afroemprendimiento',
  titulo: 'Afroemprendimiento',
  eje: 'Autonomía económica',
  campos: (f) => ({ resumen: f('Resumen'), porQue: f('Por qué lo hacemos'), queHacemos: [f('Qué hacemos')], queFalta: f('Qué falta') }),
});
proyecto({
  id: 'proyecto-salud-sexual-y-reproductiva',
  slug: 'salud-sexual-y-reproductiva',
  titulo: 'Investigación en salud sexual y reproductiva',
  eje: 'Investigación afrocentrada',
  otros: ['Justicia climática y racial'],
  campos: (f) => ({
    nombre: 'Investigación en salud sexual y reproductiva',
    resumen: f('Resumen'),
    porQue: f('Por qué lo hacemos'),
    queHacemos: [f('Resto de campos')],
  }),
});
proyecto({
  id: 'proyecto-iaca',
  slug: 'iaca',
  titulo: 'Índice de Armonización Constitucional Afromexicana (IACA)',
  eje: 'Investigación afrocentrada',
  otros: ['Autonomía política'],
  campos: (f, sec) => ({
    nombre: 'Índice de Armonización Constitucional Afromexicana (IACA)',
    resumen: f('Resumen'),
    porQue: f('Por qué lo hacemos'),
    queHacemos: conObjetivos(f('Qué hacemos'), sec),
    lugar: f('Dónde'),
    queFalta: f('Qué falta'),
    // «Con quién» se queda vacío hasta que el equipo confirme (lo llena Alicia). Sin cifras.
    // «Desde: 2026» no se carga: el campo es una fecha completa y el sitio mostraría un mes inventado.
  }),
});

// Momentos de 2021 (ya existían con otro título: se actualizan, no se duplican).
{
  const m1 = seccion('Momento 1 · Empezamos a reunirnos');
  const m2 = seccion('Momento 2 · Primera Asamblea-Tallercita');
  const empezamos = parrafos(seccion('Cómo empezamos')).map((p) => p.replace('conmemora- ción', 'conmemoración'));
  const id1 = 'momento-2021-primeras-lineas';
  poner(id1, 'title', texto(fila(m1, 'Título')));
  poner(id1, 'slug', { _type: 'slug', current: 'empezamos-a-reunirnos' });
  poner(id1, 'excerpt', textoLargo(fila(m1, 'Resumen')));
  poner(id1, 'body', contenidoLocal(`${id1}.body`, [empezamos.find((p) => p.startsWith('Empezamos a reunirnos'))]));
  const id2 = 'momento-2021-primera-asamblea';
  const cuerpo2 = fila(m2, 'Texto completo');
  const corte = cuerpo2.indexOf(' [Por confirmar');
  poner(id2, 'title', texto(fila(m2, 'Título')));
  poner(id2, 'ejes', refs([EJE['Autonomía política'], EJE['Formación Cimarrona']]));
  poner(id2, 'excerpt', textoLargo(fila(m2, 'Resumen')));
  poner(id2, 'body', contenidoLocal(`${id2}.body`, [cuerpo2.slice(0, corte), cuerpo2.slice(corte + 1)]));
}

// Incidencia: nota de la ONU. Lugar, país, fecha y documento quedan vacíos (por confirmar).
{
  const onu = seccion('Participación: Grupo de Trabajo de Expertos de la ONU');
  const id = '78f5dcc9-aa62-4aaf-b6df-443a798b944e';
  poner(id, 'excerpt', textoLargo(fila(onu, 'Resumen')));
  poner(id, 'organismo', texto(fila(onu, 'Organismo')));
  poner(id, 'foro', texto(fila(onu, 'Foro')));
}

// Página Dona.
{
  const dona = seccion('12. Dona');
  const sub = (t) => seccion(t, dona.inicio);
  poner('paginaDona', 'subtituloPortada', textoLargo(fila(sub('Portada'), 'Subtítulo de portada')));
  poner('paginaDona', 'porQueDonar', bloqueLocal('dona.porQue', parrafos(sub('Por qué donar'))));
  const usos = sub('En qué usamos tu donativo')
    .filter((l) => l.startsWith('|') && !/^\| (Título|---)/.test(l))
    .map((l) => l.split('|').map(limpiar))
    .map(([, titulo, txt]) => ({ _type: 'uso', _key: clave('uso', titulo), titulo: texto(titulo), texto: textoLargo(txt) }));
  poner('paginaDona', 'usos', usos);
  poner('paginaDona', 'otrasFormas', bloqueLocal('dona.otras', parrafos(sub('Otras formas de apoyar'))));
  // Preguntas frecuentes (opcionales): las marcas no se cargan; la pregunta que solo tiene una marca se omite.
  const faq = sub('Preguntas frecuentes')
    .filter((l) => l.startsWith('**¿'))
    .map((l) => {
      const [, pregunta, respuesta] = l.match(/^\*\*(.+?)\*\* (.+)$/);
      return [pregunta, limpiar(respuesta).replace(/\s*\[Por confirmar[^\]]*\]/g, '').trim()];
    })
    .filter(([, r]) => r);
  poner('paginaDona', 'preguntasFrecuentes', faq.map(([p, r]) => ({ _type: 'pregunta', _key: clave('faq', p), pregunta: texto(p), respuesta: textoLargo(r) })));
}

// Contacto y aviso de privacidad (Ajustes del sitio).
{
  const contacto = seccion('Contacto', seccion('13. Contacto').inicio);
  poner('ajustesSitio', 'textoContacto', bloqueLocal('contacto.texto', [fila(contacto, 'Texto de portada')]));
  poner('ajustesSitio', 'correo', fila(contacto, 'Correo'));
  const aviso = parrafos(seccion('Aviso de privacidad (borrador para revisar)'), { conEtiquetas: true }).filter((p) => !p.startsWith('Es un borrador'));
  // La marca para Laura ya se resolvió: la analítica de Vercel no usa cookies ni guarda datos personales.
  const avisoFinal = aviso.map((p) => p.replace(/\s*\[Por confirmar con Laura:[^\]]*\]/, ''));
  poner('ajustesSitio', 'avisoPrivacidad', bloqueLocal('aviso', avisoFinal));
}

// Página 404: frase bajo el título (Bloque 9).
poner('textosSitio', 'noEncontrada.frase.es', fila(seccion('Página no encontrada (404)'), 'Frase (si el campo existe)'));

// Página Observatorio (Bloque 9). El contacto de Daniela no se carga todavía.
{
  const obs = seccion('11. Observatorio');
  const sub = (t) => seccion(t, obs.inicio);
  const titulo = (sec) => lineas[sec.inicio].replace(/^#+ /, '').replace(/\s*\(.*\)$/, '');
  const queSera = sub('¿Qué será el Observatorio?');
  const medimos = sub('Lo que medimos');
  const calculo = sub('Cómo se calcula');
  const viene = sub('Qué viene');
  nuevos.push({ _id: 'paginaObservatorio', _type: 'paginaObservatorio' });
  poner('paginaObservatorio', 'queSera', bloqueLocal('observatorio.queSera', parrafos(queSera)));
  const variables = listaNumerada(medimos).map((l) => {
    const [, tit, txt] = l.match(/^\*\*(.+?)\.?\*\* (.+)$/);
    return { _type: 'variable', _key: clave('variable', tit), titulo: texto(tit), texto: textoLargo(txt) };
  });
  poner('paginaObservatorio', 'variables', variables);
  poner('paginaObservatorio', 'comoSeCalcula', bloqueLocal('observatorio.calculo', parrafos(calculo)));
  // «Avanzado, de 7 a 10 (verde) · …»: nivel y color salen del documento. Los rangos con «puntos» y el texto
  // de cada nivel los aprobó Alicia (documento del Proyecto IACA, 20-dic-2026).
  const APROBADO = {
    Avanzado: ['7 a 10 puntos', 'La constitución reconoce explícitamente a los pueblos y comunidades afromexicanas y garantiza la mayoría de los derechos evaluados.'],
    Intermedio: ['4 a 6 puntos', 'Hay reconocimiento, pero varios derechos se garantizan de forma parcial, indirecta o no se garantizan.'],
    Bajo: ['1 a 3 puntos', 'Menciones aisladas o ambiguas, o derechos que llegan solo por extensión.'],
    Nulo: ['0 puntos', 'La constitución no nombra a los pueblos y comunidades afromexicanas ni les reconoce derechos por ninguna vía.'],
  };
  const semaforo = etiqueta(calculo, 'Semáforo')
    .replace(/\.$/, '')
    .split(' · ')
    .map((n) => {
      const [, nivel, , color] = n.match(/^(.+?), (.+) \((verde|amarillo|rojo|gris)\)$/);
      const [rango, txt] = APROBADO[nivel];
      return { _type: 'nivel', _key: clave('nivel', nivel), nivel: texto(nivel), rango: texto(rango), texto: textoLargo(txt), color };
    });
  poner('paginaObservatorio', 'semaforo', semaforo);
  poner('paginaObservatorio', 'queViene', bloqueLocal('observatorio.queViene', parrafos(viene)));
  const T = (k, v) => poner('textosSitio', `observatorio.${k}.es`, v);
  T('loQueMedimos', titulo(medimos));
  T('comoSeCalcula', titulo(calculo));
  T('semaforo', 'Semáforo');
  T('queViene', titulo(viene));
}

// ── Comparar y escribir ──────────────────────────────────────────────────
const comoTexto = (v) => {
  if (v == null) return '';
  if (typeof v !== 'object') return String(v);
  if (v._type === 'reference') return `→ ${v._ref}`;
  if (v._type === 'slug') return v.current;
  if (Array.isArray(v)) return v.map(comoTexto).join(' · ');
  if (Array.isArray(v.es)) return v.es.map((b) => (b.listItem ? '1. ' : b.style === 'h3' ? '### ' : '') + (b.children ?? []).map((c) => c.text).join('')).join(' ¶ ');
  if ('es' in v) return v.es ?? '';
  if (v.titulo || v.pregunta) return comoTexto(v.titulo ?? v.pregunta) + ': ' + comoTexto(v.texto ?? v.respuesta);
  return JSON.stringify(v);
};
const leerRuta = (doc, ruta) => ruta.split('.').reduce((o, k) => (o == null ? undefined : o[k]), doc);
/** Lo que se ve: texto, estilo y lista de cada bloque; en referencias, a qué apuntan. Sin claves ni _type. */
const contenidoVisible = (v) => {
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(contenidoVisible).join('\n');
  if (typeof v !== 'object') return String(v);
  if (v._ref) return '→' + v._ref;
  if (v._type === 'slug' || 'current' in v) return v.current;
  if (Array.isArray(v.es)) return v.es.map((b) => [b.style, b.listItem ?? '', (b.children ?? []).map((c) => c.text + (c.marks?.length ? '*' : '')).join('')].join('|')).join('\n');
  if ('es' in v) return v.es ?? '';
  return Object.entries(v).filter(([k]) => !k.startsWith('_')).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => k + '=' + contenidoVisible(x)).join(';');
};
const igual = (actual, nuevo) => actual != null && contenidoVisible(actual) === contenidoVisible(nuevo);

const ids = [...new Set([...ops.map((o) => o.id), ...nuevos.map((n) => n._id)])];
const docs = Object.fromEntries((await client.fetch('*[_id in $ids]', { ids })).map((d) => [d._id, d]));
const borradores = new Set(await client.fetch('*[_id in $ids]._id', { ids: ids.map((i) => `drafts.${i}`) }));

const informe = { llenar: [], reemplazar: [], conflictos: [], iguales: 0, borradores: [] };
const porDoc = new Map();
for (const op of ops) {
  if (INTOCABLES.has(op.id)) continue;
  if (borradores.has(`drafts.${op.id}`)) {
    informe.borradores.push(op);
    continue;
  }
  const actual = leerRuta(docs[op.id] ?? {}, op.campo);
  const vacio = actual == null || actual === '' || (Array.isArray(actual) && actual.length === 0) || (typeof actual === 'object' && !Array.isArray(actual) && 'es' in actual && (actual.es == null || actual.es === '' || (Array.isArray(actual.es) && actual.es.length === 0)));
  if (igual(actual, op.valor)) {
    informe.iguales++;
    continue;
  }
  const tipo = vacio ? 'llenar' : PROTEGIDOS.has(op.id) ? 'conflictos' : 'reemplazar';
  informe[tipo].push({ ...op, actual });
  if (tipo !== 'conflictos') {
    if (!porDoc.has(op.id)) porDoc.set(op.id, {});
    porDoc.get(op.id)[op.campo] = op.valor;
  }
}

const corto = (t, n = 110) => (t.length > n ? t.slice(0, n - 1) + '…' : t);
const nombreDoc = (id) => (docs[id]?.nombre?.es ?? docs[id]?.title?.es ?? id).slice(0, 40);
const crear = nuevos.filter((n) => !docs[n._id]);
console.log(`\n${simular ? 'SIMULACIÓN (no se escribe nada)' : 'CARGA'} · ${DOC}\n`);
if (crear.length) console.log(`Documentos nuevos: ${crear.map((n) => n._id).join(', ')}\n`);
for (const [titulo, lista] of [['Se llenan (estaban vacíos)', informe.llenar], ['Se reemplazan (los había cargado un script)', informe.reemplazar]]) {
  console.log(`${titulo}: ${lista.length}`);
  for (const o of lista) {
    console.log(`  · ${nombreDoc(o.id)} → ${o.campo}`);
    if (o.actual != null && comoTexto(o.actual)) console.log(`      antes: ${corto(comoTexto(o.actual))}`);
    console.log(`      ahora: ${corto(comoTexto(o.valor))}`);
  }
  console.log('');
}
console.log(`Conflictos (no se tocan): ${informe.conflictos.length}`);
for (const o of informe.conflictos) console.log(`  · ${nombreDoc(o.id)} → ${o.campo}\n      actual:    ${comoTexto(o.actual)}\n      documento: ${comoTexto(o.valor)}`);
if (informe.borradores.length) console.log(`\nCon borrador abierto en el Studio (no se tocan): ${[...new Set(informe.borradores.map((o) => o.id))].join(', ')}`);
console.log(`\nSin cambios: ${informe.iguales} campos.`);
mkdirSync('respaldos', { recursive: true });
writeFileSync('respaldos/.ultimo-informe-carga.json', JSON.stringify(informe, null, 1));

if (simular || (porDoc.size === 0 && crear.length === 0)) {
  if (!simular) console.log('\nNada que cambiar.');
  process.exit(0);
}

mkdirSync('respaldos', { recursive: true });
const respaldo = `respaldos/carga-textos-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(respaldo, JSON.stringify(Object.values(docs), null, 1));
console.log(`\nRespaldo: ${respaldo}`);

const tx = client.transaction();
for (const n of crear) tx.createIfNotExists(n);
for (const [id, campos] of porDoc) tx.patch(id, (p) => p.set(campos));
await tx.commit();
console.log(`Listo: ${crear.length} documentos creados y ${porDoc.size} actualizados.`);
