// Crea el proyecto de la granja acuícola de tilapia (textos que pasó Alicia; los de Gema van textuales).
//
//   node scripts/proyecto-granja.mjs --simular   → muestra qué se crearía o cambiaría, sin escribir
//   node scripts/proyecto-granja.mjs             → respalda en respaldos/ y escribe
//
// Se puede volver a correr: si el proyecto ya existe, solo llena los campos vacíos y avisa de los que
// tengan otro texto (no los reemplaza). Desde, Con quién, Cifras, Qué falta y fotos quedan vacíos.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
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

const ID = 'proyecto-granja-acuicola-de-tilapia';
const clave = (...p) => createHash('sha1').update(p.join('|')).digest('hex').slice(0, 12);
const ref = (id, k) => ({ _type: 'reference', _ref: id, ...(k ? { _key: k } : {}) });
const parrafo = (campo, texto) => {
  const k = clave(campo, texto);
  return { _type: 'block', _key: k, style: 'normal', markDefs: [], children: [{ _type: 'span', _key: `${k}s0`, text: texto, marks: [] }] };
};

const campos = {
  nombre: { _type: 'textoLocal', es: 'Granja acuícola de tilapia [Por confirmar con Gema: nombre oficial del proyecto]' },
  slug: { _type: 'slug', current: 'granja-acuicola-de-tilapia' },
  eje: ref('eje-granja-acuicola'),
  otrosEjes: ['eje-autonomia-economica', 'eje-justicia-climatica-y-racial'].map((id) => ref(id, clave(id))),
  estado: 'activo',
  resumen: {
    _type: 'textoLargoLocal',
    es: 'Criamos tilapia de forma sustentable para fortalecer la soberanía alimentaria y la autonomía económica de las mujeres negras y afromexicanas de la Costa Chica.',
  },
  porQue: {
    _type: 'textoLargoLocal',
    es: 'Nuestra granja acuícola es una respuesta ante la crisis climática. Utilizamos el cultivo de peces como un proyecto productivo que impulsa el empoderamiento económico de las mujeres costeñas, y vinculamos el trabajo en el agua y la tierra con la reivindicación de la identidad negra y afromexicana.',
  },
  queHacemos: {
    _type: 'bloqueLocal',
    es: [
      'Impulsamos la producción sustentable de tilapia como una estrategia comunitaria para fortalecer la soberanía alimentaria y la autonomía económica de las mujeres negras y afromexicanas de la Costa Chica. Implementamos Procedimientos Operativos Estandarizados de Saneamiento (POES) para garantizar la higiene, inocuidad y calidad en la crianza y producción de tilapia.',
      'Integramos el trabajo físico de la acuacultura con espacios de acompañamiento emocional, cooperación y comunicación asertiva entre las integrantes para sostener los proyectos comunitarios de forma digna. Las mujeres pescadoras siembran y cosechan alevines en el terreno de una de nuestras integrantes.',
    ].map((t) => parrafo('granja.queHacemos', t)),
  },
  lugar: { _type: 'textoLocal', es: 'Costa Chica' },
};

// Lo que se ve, sin claves ni _type, para comparar.
const visible = (v) => {
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(visible).join('\n');
  if (typeof v !== 'object') return String(v);
  if (v._ref) return '→' + v._ref;
  if ('current' in v) return v.current;
  if (Array.isArray(v.es)) return v.es.map((b) => (b.children ?? []).map((c) => c.text).join('')).join('\n');
  if ('es' in v) return v.es ?? '';
  return JSON.stringify(v);
};

const [actual, borrador, slugOcupado] = await Promise.all([
  client.fetch('*[_id == $id][0]', { id: ID }),
  client.fetch('defined(*[_id == $id][0])', { id: `drafts.${ID}` }),
  client.fetch('*[_type == "proyecto" && slug.current == $s && !(_id in [$id, $d])][0]._id', { s: campos.slug.current, id: ID, d: `drafts.${ID}` }),
]);
if (borrador) throw new Error('El proyecto tiene un borrador abierto en el Studio: no se toca.');
if (slugOcupado) throw new Error(`Otro proyecto (${slugOcupado}) ya usa el slug ${campos.slug.current}.`);

const llenar = {};
const distintos = [];
for (const [campo, valor] of Object.entries(campos)) {
  const v = actual?.[campo];
  if (v == null || visible(v) === '') llenar[campo] = valor;
  else if (visible(v) !== visible(valor)) distintos.push(campo);
}

console.log(`\n${simular ? 'SIMULACIÓN (no se escribe nada)' : 'CARGA'} · ${ID}`);
console.log(actual ? 'El proyecto ya existe.' : 'Proyecto nuevo.');
for (const [c, v] of Object.entries(llenar)) console.log(`  · ${c}: ${visible(v).replaceAll('\n', ' ¶ ')}`);
if (distintos.length) console.log(`Con otro texto (no se tocan): ${distintos.join(', ')}`);
if (!Object.keys(llenar).length) console.log('Nada que cambiar.');
if (simular || !Object.keys(llenar).length) process.exit(0);

mkdirSync('respaldos', { recursive: true });
const respaldo = `respaldos/proyecto-granja-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(respaldo, JSON.stringify(actual ?? null, null, 1));
console.log(`Respaldo: ${respaldo}`);
await client
  .transaction()
  .createIfNotExists({ _id: ID, _type: 'proyecto' })
  .patch(ID, (p) => p.set(llenar))
  .commit()
  .catch((e) => {
    console.log('Error al escribir:', e.statusCode ?? e.code ?? 'desconocido');
    process.exit(1);
  });
console.log('Listo.');
