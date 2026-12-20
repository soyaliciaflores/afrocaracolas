// Bloque 7: marca la nota «Exigencias y Voces de las Juventudes Afromexicanas…» como
// participación de incidencia internacional (organismo ONU y su foro). Lugar y país los llena Alicia.
//
//   node scripts/migracion-bloque-7.mjs --simular   → muestra los cambios sin escribir
//   node scripts/migracion-bloque-7.mjs             → guarda un respaldo y los escribe
//
// Incluye el borrador si existe. Solo llena organismo y foro si están vacíos. Se puede volver a correr.

import './lib/errores-seguros.mjs';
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

const NOTA = '78f5dcc9-aa62-4aaf-b6df-443a798b944e';
const CAMPOS = {
  incidencia: 'internacional',
  organismo: { es: 'ONU' },
  foro: { es: 'Grupo de Trabajo de Expertos sobre los Afrodescendientes' },
};

const documentos = await client.fetch('*[_id in $ids]', { ids: [NOTA, `drafts.${NOTA}`] });
if (documentos.length === 0) throw new Error(`No encontré la nota ${NOTA}.`);

const cambios = documentos.filter(
  (d) => d.incidencia !== CAMPOS.incidencia || !d.organismo?.es || !d.foro?.es,
);
for (const d of documentos) {
  console.log(`  ${d._id} · ${d.title?.es}`);
  console.log(`      incidencia: ${d.incidencia ?? '(vacío)'} → ${CAMPOS.incidencia}`);
  console.log(`      organismo: ${d.organismo?.es ?? '(vacío)'}${d.organismo?.es ? ' (se queda)' : ` → ${CAMPOS.organismo.es}`}`);
  console.log(`      foro: ${d.foro?.es ?? '(vacío)'}${d.foro?.es ? ' (se queda)' : ` → ${CAMPOS.foro.es}`}`);
}
if (cambios.length === 0) {
  console.log('Nada que cambiar.');
  process.exit(0);
}
if (simular) {
  console.log(`\n[simulación] ${cambios.length} documento(s) cambiarían. Corre sin --simular para escribir.`);
  process.exit(0);
}

const carpeta = `${raiz}respaldos`;
mkdirSync(carpeta, { recursive: true });
const archivo = `${carpeta}/bloque-7-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(archivo, JSON.stringify(documentos, null, 2));
console.log(`\nRespaldo en ${archivo}`);

const tx = client.transaction();
for (const d of cambios) {
  tx.patch(d._id, (p) => p.set({ incidencia: CAMPOS.incidencia }).setIfMissing({ organismo: CAMPOS.organismo, foro: CAMPOS.foro }));
}
await tx.commit({ visibility: 'sync' });
console.log(`Listo: ${cambios.length} documento(s) actualizados.`);
