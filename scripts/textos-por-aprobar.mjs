// Escribe docs/contenido/textos-por-aprobar.md a partir de studio/schemas/textosSitio.json.
//
//   node scripts/textos-por-aprobar.mjs
//
// Córrelo cada vez que agregues o cambies un texto en el catálogo. El texto de cada fila es el de
// partida (el que carga npm run carga-inicial); lo que Gema cambie después vive en el Studio.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const catalogo = JSON.parse(readFileSync(`${raiz}studio/schemas/textosSitio.json`, 'utf8'));
const celda = (x) => String(x).replaceAll('|', '\\|');

let md = `# Textos fijos por aprobar

Títulos, botones y avisos fijos del sitio. Gema los revisa y los cambia ella misma en el Studio:
**Textos del sitio** → la pestaña de la página → el campo que dice la columna «Dónde se edita».

Este archivo se genera con \`node scripts/textos-por-aprobar.mjs\` a partir de \`studio/schemas/textosSitio.json\`: no lo edites a mano.

No incluye:
- los marcadores de contenido que falta cargar en otros documentos (fotos, descripciones…);
- el menú, el nombre del sitio y los nombres de los ejes, que no se editan aquí;
- los textos largos de cada página (Nosotras, Dona, ejes, proyectos, campañas, notas), que están en sus propios documentos del Studio.

**Textos entre corchetes.** Los que aparecen como \`[…]\` todavía no existen: los escribe la colectiva. Mientras el campo esté vacío en el Studio, el sitio muestra ese marcador.

**Marcas entre llaves.** \`{eje}\` es el nombre del eje, \`{numero}\` y \`{total}\` son números, \`{anio}\` un año, \`{fecha}\` un mes y año, \`{hashtag}\` el hashtag de la campaña, \`{documento}\` el título de un documento y \`{red}\` el nombre de una red. El sitio las cambia por el dato que corresponde: hay que dejarlas tal cual. Si una queda sin cambiar, el sitio no se publica (el build falla) para que no se vea.

**Origen** dice de dónde salió cada texto:
- **Ref. Inicio / Ref. eje / Ref. proyecto / Ref. campañas / Ref. campaña / Ref. incidencia**: de la referencia de diseño aprobada (\`docs/diseno/…-referencia.html\`).
- **Alicia**: lo pidió Alicia en la instrucción del bloque.
- **Laura**: lo escribió Laura porque ninguna referencia lo traía.

Para agregar un texto: súmalo a \`studio/schemas/textosSitio.json\`, corre \`npm run carga-inicial -- --solo=textosSitio\` y este script, y vuelve a desplegar el Studio.
`;

for (const { titulo, textos } of Object.values(catalogo)) {
  md += `\n## ${titulo}\n\n| Texto | Dónde aparece | Dónde se edita | Origen |\n|---|---|---|---|\n`;
  for (const t of Object.values(textos)) {
    const texto = t.es || `[${t.marcador}]`;
    const donde = [t.donde, t.nota ? `**${t.nota}**` : ''].filter(Boolean).join(' ');
    md += `| ${celda(texto)} | ${celda(donde)} | ${celda(`${titulo} → ${t.titulo}`)} | ${celda(t.origen ?? '—')} |\n`;
  }
}

writeFileSync(`${raiz}docs/contenido/textos-por-aprobar.md`, md);
const total = Object.values(catalogo).reduce((n, g) => n + Object.keys(g.textos).length, 0);
console.log(`Listo: ${total} textos en docs/contenido/textos-por-aprobar.md`);
