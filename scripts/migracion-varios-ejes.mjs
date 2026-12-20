// Migración de ajustes antes del Bloque 5 (una sola vez; se puede volver a correr sin efecto).
//
//   node scripts/migracion-varios-ejes.mjs --simular   → muestra los cambios sin escribir
//   node scripts/migracion-varios-ejes.mjs             → guarda un respaldo y los escribe
//
// 1. Notas y publicaciones de redes: pasa `eje` (una referencia) a `ejes` (lista) con el
//    mismo eje, y quita `eje`. Incluye borradores. No toca nada más.
// 2. Nota «Cimarronas al Poder…»: agrega Autonomía económica después de Autonomía política
//    (decisión de Alicia: su contenido habla de los dos ejes).
//
// Antes de escribir guarda los documentos completos en respaldos/ (fuera de git).

import './lib/errores-seguros.mjs';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createClient } from '@sanity/client';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const simular = process.argv.includes('--simular');

if (existsSync(`${raiz}.env.local`)) process.loadEnvFile(`${raiz}.env.local`);
const { SANITY_PROJECT_ID, SANITY_DATASET, SANITY_WRITE_TOKEN } = process.env;
if (!SANITY_PROJECT_ID || !SANITY_DATASET || !SANITY_WRITE_TOKEN) {
  console.error('Faltan SANITY_PROJECT_ID, SANITY_DATASET o SANITY_WRITE_TOKEN en .env.local.');
  process.exit(1);
}

const client = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  token: SANITY_WRITE_TOKEN,
  apiVersion: '2024-06-01',
  useCdn: false,
  perspective: 'raw', // incluye borradores
});

// Ejes que se agregan a notas concretas (por _id, sin el prefijo drafts.).
const EJES_EXTRA = {
  '427adbe7-ba93-4840-8bd2-0113500fab8d': {
    nombre: 'Cimarronas al Poder…',
    agregar: ['eje-autonomia-politica', 'eje-autonomia-economica'],
  },
};

const ref = (id) => ({ _type: 'reference', _ref: id, _key: randomUUID().slice(0, 12) });

const documentos = await client.fetch('*[_type in ["nota", "publicacionRedes"]]');
const nombresEjes = Object.fromEntries(
  (await client.fetch('*[_type == "eje"]{ _id, "nombre": nombre.es }')).map((e) => [e._id, e.nombre]),
);

const tx = client.transaction();
const cambios = [];

for (const doc of documentos) {
  const base = doc._id.replace(/^drafts\./, '');
  const antes = (doc.ejes ?? []).map((e) => e._ref);
  const despues = [...antes];
  if (doc.eje?._ref && !despues.includes(doc.eje._ref)) despues.unshift(doc.eje._ref);
  for (const id of EJES_EXTRA[base]?.agregar ?? []) if (!despues.includes(id)) despues.push(id);

  const quitarEje = 'eje' in doc;
  const cambiaLista = despues.join() !== antes.join();
  if (!quitarEje && !cambiaLista) continue;

  // Conserva los _key de los ejes que ya estaban en la lista.
  const lista = despues.map((id) => doc.ejes?.find((e) => e._ref === id) ?? ref(id));
  const titulo = doc.title?.es ?? doc.titulo?.es ?? doc._id;
  const nombres = (ids) => (ids.length ? ids.map((id) => nombresEjes[id] ?? `¿${id}?`).join(', ') : '(ninguno)');
  cambios.push({ doc, resumen: `${doc._type} ${doc._id} · ${titulo}\n      eje: ${doc.eje ? nombres([doc.eje._ref]) : '(vacío)'} → ejes: ${nombres(despues)}` });

  tx.patch(doc._id, (p) => {
    let parche = cambiaLista ? p.set({ ejes: lista }) : p;
    if (quitarEje) parche = parche.unset(['eje']);
    return parche;
  });
}

// Revisa que los ejes nuevos existan.
for (const { agregar, nombre } of Object.values(EJES_EXTRA)) {
  for (const id of agregar) if (!nombresEjes[id]) throw new Error(`No existe el eje ${id} (para ${nombre}).`);
}

if (cambios.length === 0) {
  console.log('Nada que cambiar: todas las notas y publicaciones ya usan «ejes».');
  process.exit(0);
}

for (const { resumen } of cambios) console.log(`  ${resumen}`);

if (simular) {
  console.log(`\n[simulación] ${cambios.length} documento(s) cambiarían. Corre sin --simular para escribir.`);
  process.exit(0);
}

const carpeta = `${raiz}respaldos`;
mkdirSync(carpeta, { recursive: true });
const archivo = `${carpeta}/varios-ejes-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(archivo, JSON.stringify(documentos, null, 2));
console.log(`\nRespaldo de ${documentos.length} documento(s) en ${archivo}`);

await tx.commit({ visibility: 'sync' });
console.log(`Listo: ${cambios.length} documento(s) migrados a «ejes».`);
