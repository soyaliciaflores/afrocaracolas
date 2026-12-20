import { defineArrayMember, defineField, defineType } from 'sanity';
import { maxCaracteres } from '../objetos/localizados';
import { SubirVariasFotos } from '../../components/SubirVariasFotos';

// Redes que se pueden enlazar desde una campaña («Comparte la campaña»).
export const REDES_CAMPANA = [
  { title: 'Instagram', value: 'instagram' },
  { title: 'Facebook', value: 'facebook' },
  { title: 'TikTok', value: 'tiktok' },
  { title: 'YouTube', value: 'youtube' },
  { title: 'X (Twitter)', value: 'x' },
  { title: 'Otro sitio', value: 'otro' },
];

export const campana = defineType({
  name: 'campana',
  title: 'Campaña',
  type: 'document',
  description: 'Una campaña de la colectiva. Aparece en Campañas, en el Inicio y en la página de sus ejes.',
  groups: [
    { name: 'general', title: 'General', default: true },
    { name: 'contenido', title: 'Contenido' },
    { name: 'fotos', title: 'Fotos' },
    { name: 'extras', title: 'Cifras, descargas y enlaces' },
  ],
  fields: [
    defineField({
      name: 'nombre',
      title: 'Nombre',
      type: 'textoLocal',
      group: 'general',
      validation: (r) => r.required().error('Escribe el nombre de la campaña.'),
    }),
    defineField({
      name: 'slug',
      title: 'Slug (URL)',
      type: 'slug',
      group: 'general',
      description: 'Parte final de la dirección: afrocaracolas.org/campanas/… Genérala con el botón «Generate».',
      options: { source: 'nombre.es', maxLength: 64 },
      validation: (r) => r.required().error('Genera el slug con el botón «Generate».'),
    }),
    defineField({
      name: 'ejes',
      title: 'Ejes',
      type: 'array',
      group: 'general',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'eje' }] })],
      description: 'Los ejes de trabajo de la campaña; puede ser más de uno. El primero da el color de su página.',
      validation: (r) => r.unique().error('Ese eje ya está en la lista.'),
    }),
    defineField({
      name: 'estado',
      title: 'Estado',
      type: 'string',
      group: 'general',
      options: {
        list: [
          { title: 'Activa', value: 'activa' },
          { title: 'Concluida', value: 'concluida' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'activa',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'fechaInicio',
      title: 'Fecha de inicio',
      type: 'date',
      group: 'general',
      options: { dateFormat: 'DD/MM/YYYY' },
      validation: (r) => r.required().error('Escribe la fecha de inicio: con ella se ordenan las campañas.'),
    }),
    defineField({
      name: 'fechaFin',
      title: 'Fecha de cierre',
      type: 'date',
      group: 'general',
      description: 'Opcional. Déjala vacía si la campaña sigue.',
      options: { dateFormat: 'DD/MM/YYYY' },
      validation: (r) =>
        r.custom((fin: string | undefined, { document }) => {
          const inicio = document?.fechaInicio as string | undefined;
          return fin && inicio && fin < inicio ? 'La fecha de cierre no puede ser anterior a la de inicio.' : true;
        }),
    }),
    defineField({
      name: 'destacada',
      title: 'Destacada',
      type: 'boolean',
      group: 'general',
      description: 'Actívalo para que salga primero en el Inicio.',
      initialValue: false,
    }),
    defineField({
      name: 'imagenPrincipal',
      title: 'Imagen principal',
      type: 'imagen',
      group: ['general', 'fotos'],
      description: 'La foto de portada. Sale en la portada de la campaña, en las tarjetas y al compartir en redes.',
    }),
    defineField({
      // El nombre interno sigue siendo «piezas» para no mover datos; en el Studio se ve como fotos.
      name: 'piezas',
      title: 'Fotos y piezas de la campaña',
      type: 'array',
      group: ['general', 'fotos'],
      description:
        "Sube aquí todas las fotos de la campaña (actividades, carteles, infografías). Puedes seleccionar varias a la vez. La foto de portada va en 'Imagen principal'.",
      of: [defineArrayMember({ type: 'imagen' })],
      options: { layout: 'grid' },
      components: { input: SubirVariasFotos },
    }),
    defineField({
      name: 'resumen',
      title: 'Resumen',
      type: 'textoLargoLocal',
      group: 'contenido',
      description: 'Qué exige la campaña y a quién se dirige, en una o dos frases. Sale en las tarjetas y al compartir.',
      validation: maxCaracteres(220),
    }),
    defineField({
      name: 'descripcion',
      title: 'De qué trata',
      type: 'bloqueLocal',
      group: 'contenido',
      description: 'Por qué la lanzamos, qué denuncia y qué pedimos.',
    }),
    defineField({
      name: 'lugar',
      title: 'Dónde',
      type: 'textoLocal',
      group: 'contenido',
      description: 'Comunidades, ciudad o «En línea». No pongas la comunidad de una integrante sin su consentimiento.',
    }),
    defineField({
      name: 'conQuien',
      title: 'Con quién',
      type: 'textoLargoLocal',
      group: 'contenido',
      description: 'Aliadas y organizaciones.',
    }),
    defineField({
      name: 'hashtag',
      title: 'Hashtag',
      type: 'string',
      group: 'contenido',
      description: 'Sin el signo #, por ejemplo VocesCimarronas. El sitio lo agrega.',
      validation: (r) =>
        r.custom((valor: string | undefined) => {
          if (!valor) return true;
          if (valor.startsWith('#')) return 'Escríbelo sin el signo #.';
          if (/\s/.test(valor)) return 'Un hashtag no lleva espacios.';
          return true;
        }),
    }),
    defineField({
      name: 'cifras',
      title: 'Lo que logramos',
      type: 'array',
      group: 'extras',
      description: 'Opcional. Resultados de la campaña. Solo cifras confirmadas.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'cifra',
          title: 'Cifra',
          fields: [
            defineField({
              name: 'valor',
              title: 'Valor',
              type: 'string',
              description: 'El número tal como se debe leer, con formato de México: 1,500 · 12.5 %',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'etiqueta',
              title: 'Etiqueta',
              type: 'textoLocal',
              description: 'Qué cuenta ese número, por ejemplo «comunidades alcanzadas».',
              validation: (r) => r.required(),
            }),
          ],
          preview: {
            select: { valor: 'valor', etiqueta: 'etiqueta.es' },
            prepare: ({ valor, etiqueta }) => ({ title: `${valor ?? ''} ${etiqueta ?? ''}`.trim() }),
          },
        }),
      ],
    }),
    defineField({
      name: 'descargables',
      title: 'Descargables',
      type: 'array',
      group: 'extras',
      description: 'Opcional. Materiales para descargar (PDF, imágenes).',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'descargable',
          title: 'Descargable',
          fields: [
            defineField({ name: 'titulo', title: 'Título', type: 'textoLocal', validation: (r) => r.required() }),
            defineField({
              name: 'archivo',
              title: 'Archivo',
              type: 'file',
              validation: (r) => r.required().error('Sube el archivo.'),
            }),
          ],
          preview: { select: { title: 'titulo.es' } },
        }),
      ],
    }),
    defineField({
      name: 'enlaces',
      title: 'Enlaces en redes',
      type: 'array',
      group: 'extras',
      description: 'Opcional. Publicaciones de la campaña en redes. Salen como botones «Ver en…».',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'enlace',
          title: 'Enlace',
          fields: [
            defineField({
              name: 'red',
              title: 'Red',
              type: 'string',
              options: { list: REDES_CAMPANA },
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'url',
              title: 'Dirección (URL)',
              type: 'url',
              validation: (r) => r.required().uri({ scheme: ['https'] }).error('Escribe una dirección completa que empiece con https://'),
            }),
          ],
          preview: {
            select: { red: 'red', url: 'url' },
            prepare: ({ red, url }) => ({
              title: REDES_CAMPANA.find((x) => x.value === red)?.title ?? 'Enlace',
              subtitle: url,
            }),
          },
        }),
      ],
    }),
  ],
  orderings: [
    { title: 'Fecha de inicio, más reciente', name: 'inicioDesc', by: [{ field: 'fechaInicio', direction: 'desc' }] },
    { title: 'Nombre', name: 'nombreAsc', by: [{ field: 'nombre.es', direction: 'asc' }] },
  ],
  preview: {
    select: { nombre: 'nombre.es', estado: 'estado', inicio: 'fechaInicio', destacada: 'destacada', media: 'imagenPrincipal' },
    prepare: ({ nombre, estado, inicio, destacada, media }) => ({
      title: nombre ?? 'Campaña sin nombre',
      subtitle: [estado === 'concluida' ? 'Concluida' : 'Activa', inicio?.slice(0, 4), destacada ? 'Destacada' : undefined]
        .filter(Boolean)
        .join(' · '),
      media,
    }),
  },
});
