import { defineField, defineType } from 'sanity';
import catalogo from './textosSitio.json';

// «Textos del sitio»: los textos fijos de cada página (títulos de sección, botones, avisos).
// La lista sale de textosSitio.json, el mismo archivo que usan el sitio y el script de carga.
// Cada página es una pestaña y un objeto con un campo textoLocal por texto.

type Catalogo = Record<string, { titulo: string; textos: Record<string, { titulo: string; donde: string; es: string; marcador?: string }> }>;
const paginas = catalogo as Catalogo;

const MARCAS =
  'Las palabras entre llaves, como {eje}, {numero} o {red}, el sitio las cambia por el dato que corresponde: déjalas tal cual.';

export const textosSitio = defineType({
  name: 'textosSitio',
  title: 'Textos del sitio',
  type: 'document',
  description: `Títulos, botones y avisos fijos del sitio, por página. ${MARCAS}`,
  groups: Object.entries(paginas).map(([nombre, pagina], i) => ({ name: nombre, title: pagina.titulo, default: i === 0 })),
  fields: Object.entries(paginas).map(([nombre, pagina]) =>
    defineField({
      name: nombre,
      title: pagina.titulo,
      type: 'object',
      group: nombre,
      options: { collapsible: false },
      fields: Object.entries(pagina.textos).map(([campo, texto]) =>
        defineField({
          name: campo,
          title: texto.titulo,
          type: 'textoLocal',
          description: [
            texto.donde,
            /\{\w+\}/.test(texto.es) ? 'No borres lo que va entre llaves.' : '',
            texto.marcador ? `Todavía vacío: mientras tanto el sitio muestra «[${texto.marcador}]».` : '',
          ]
            .filter(Boolean)
            .join(' '),
        }),
      ),
    }),
  ),
  preview: { prepare: () => ({ title: 'Textos del sitio' }) },
});
