// Migración del Bloque 4 (una sola vez; se puede volver a correr sin efecto).
//
//   node scripts/migracion-fecha-evento.mjs --simular   → muestra los cambios sin escribir
//   node scripts/migracion-fecha-evento.mjs             → los escribe
//
// Copia a `fechaEvento` (date, sin hora) el día de `publishedAt` en hora de México,
// en las notas que todavía no tienen fechaEvento. Incluye borradores. No toca nada más.

import './lib/errores-seguros.mjs';
import { existsSync } from 'node:fs';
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

/** «2021-03-08T18:00:00Z» → «2021-03-08», tomando el día en la Ciudad de México. */
const diaEnMexico = (iso) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Mexico_City',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));

const notas = await client.fetch('*[_type == "nota" && !defined(fechaEvento)]{ _id, publishedAt, "titulo": title.es }');
const tx = client.transaction();
let cambios = 0;

for (const nota of notas) {
  if (!nota.publishedAt) {
    console.log(`  ⚠ ${nota._id} · ${nota.titulo}: no tiene publishedAt, se queda sin fechaEvento.`);
    continue;
  }
  const dia = diaEnMexico(nota.publishedAt);
  console.log(`  ${nota._id} · ${nota.titulo}\n      ${nota.publishedAt} → fechaEvento ${dia}`);
  tx.patch(nota._id, (p) => p.set({ fechaEvento: dia }));
  cambios++;
}

if (cambios === 0) {
  console.log('Nada que cambiar: todas las notas ya tienen fechaEvento.');
} else if (simular) {
  console.log(`\n[simulación] ${cambios} nota(s) cambiarían. Corre sin --simular para escribir.`);
} else {
  await tx.commit();
  console.log(`\nListo: ${cambios} nota(s) con fechaEvento.`);
}
