import { defineArrayMember, defineField, defineType } from 'sanity';

// Los campos originales (title, slug, publishedAt, excerpt, heroImage, body) conservan su nombre.
// title, excerpt y body pasaron a dos idiomas con scripts/migracion-cierre-bloque-2.mjs.
// Los datos de incidencia solo se piden si la nota es una participación.
const sinIncidencia = ({ document }: { document?: { incidencia?: string } }) =>
  !document?.incidencia || document.incidencia === 'ninguna';

export const nota = defineType({
  name: 'nota',
  title: 'Nota o momento',
  type: 'document',
  description: 'Noticias y momentos de la línea del tiempo «Afrocaracolas en el tiempo».',
  fields: [
    defineField({
      name: 'title',
      title: 'Título',
      type: 'textoLocal',
      validation: (r) => r.required().error('Escribe el título.'),
    }),
    defineField({
      name: 'slug',
      title: 'Slug (URL)',
      type: 'slug',
      description: 'Parte final de la dirección. Genérala con el botón «Generate».',
      options: { source: 'title.es', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'tipo',
      title: 'Tipo',
      type: 'string',
      description: 'Noticia: algo reciente. Momento: un hito de la colectiva. Archivo histórico: documentos o fotos de otros años.',
      options: {
        list: [
          { title: 'Noticia', value: 'noticia' },
          { title: 'Momento', value: 'momento' },
          { title: 'Archivo histórico', value: 'archivoHistorico' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'noticia',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'enLineaDelTiempo',
      title: 'Mostrar en la línea del tiempo',
      type: 'boolean',
      description: 'Actívalo para que aparezca en «Afrocaracolas en el tiempo».',
      initialValue: false,
    }),
    defineField({
      name: 'fechaEvento',
      title: 'Fecha del evento',
      type: 'date',
      description:
        'El día en que ocurrió, sin hora. Con esta fecha se ordenan y se muestran los momentos en todo el sitio.',
      options: { dateFormat: 'DD/MM/YYYY' },
      validation: (r) =>
        r.custom((fecha: string | undefined, { document }) =>
          !fecha && document?.enLineaDelTiempo ? 'Escribe la fecha del evento: la línea del tiempo la necesita.' : true,
        ),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Fecha de publicación',
      type: 'datetime',
      description: 'Cuándo se publicó la nota en el sitio. Para la fecha en que ocurrió, usa «Fecha del evento».',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'ejes',
      title: 'Ejes',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'eje' }] })],
      description: 'Opcional. Los ejes de trabajo relacionados; puede ser más de uno. El primero de la lista da el color en la línea del tiempo.',
      validation: (r) => r.unique().error('Ese eje ya está en la lista.'),
    }),
    defineField({
      name: 'proyecto',
      title: 'Proyecto',
      type: 'reference',
      to: [{ type: 'proyecto' }],
      description: 'Opcional. Si elegiste ejes, solo aparecen sus proyectos.',
      options: {
        filter: ({ document }) => {
          const ejeIds = ((document?.ejes as { _ref?: string }[] | undefined) ?? []).map((e) => e._ref).filter(Boolean);
          return ejeIds.length ? { filter: 'eje._ref in $ejeIds', params: { ejeIds } } : {};
        },
      },
    }),
    defineField({
      name: 'excerpt',
      title: 'Resumen',
      type: 'textoLargoLocal',
      description: 'Breve descripción que aparece en listados y redes sociales.',
    }),
    defineField({
      name: 'heroImage',
      title: 'Imagen principal',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'altText',
          title: 'Texto alternativo',
          type: 'string',
          description: 'Describe lo que se ve en la foto, para personas que usan lector de pantalla.',
          validation: (r) => r.required().error('Agrega el texto alternativo de la imagen.'),
        }),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Contenido',
      type: 'contenidoLocal',
      description: 'El texto de la nota. Puedes poner fotos entre los párrafos.',
    }),
    defineField({
      name: 'archivos',
      title: 'Archivos',
      type: 'array',
      description: 'Opcional. Documentos para descargar (PDF, fotos, audio).',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'archivoAdjunto',
          title: 'Archivo',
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
      name: 'incidencia',
      title: 'Incidencia',
      type: 'string',
      description: 'Si la nota es una participación en un espacio de incidencia. «Internacional» la muestra en la página Incidencia internacional.',
      options: {
        list: [
          { title: 'Ninguna', value: 'ninguna' },
          { title: 'Internacional', value: 'internacional' },
          { title: 'Nacional', value: 'nacional' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'ninguna',
    }),
    defineField({
      name: 'organismo',
      title: 'Organismo',
      type: 'textoLocal',
      description: 'Por ejemplo «ONU». Escríbelo siempre igual: con él se filtran las participaciones.',
      hidden: sinIncidencia,
    }),
    defineField({
      name: 'foro',
      title: 'Foro o evento',
      type: 'textoLocal',
      description: 'Por ejemplo «Grupo de Trabajo de Expertos sobre los Afrodescendientes».',
      hidden: sinIncidencia,
    }),
    defineField({
      name: 'lugar',
      title: 'Lugar',
      type: 'textoLocal',
      description: 'Ciudad y país, o «En línea». Por ejemplo «Ginebra, Suiza».',
      hidden: sinIncidencia,
    }),
    defineField({
      name: 'pais',
      title: 'País',
      type: 'textoLocal',
      description: 'Solo el país, por ejemplo «Suiza». Con él se cuentan los países. Déjalo vacío si fue en línea.',
      hidden: sinIncidencia,
    }),
    defineField({
      name: 'documentos',
      title: 'Documentos presentados',
      type: 'array',
      description: 'Posicionamientos e informes que presentamos. Salen en la nota y en «Posicionamientos e informes».',
      hidden: sinIncidencia,
      of: [
        defineArrayMember({
          type: 'object',
          name: 'documento',
          title: 'Documento',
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
  ],
  preview: {
    select: { title: 'title.es', fecha: 'fechaEvento', tipo: 'tipo', media: 'heroImage' },
    prepare({ title, fecha, tipo, media }) {
      const tipos: Record<string, string> = { noticia: 'Noticia', momento: 'Momento', archivoHistorico: 'Archivo histórico' };
      // `fecha` es AAAA-MM-DD: se lee a mediodía para que no cambie de día por la zona horaria.
      const dia = fecha ? new Date(`${fecha}T12:00:00`).toLocaleDateString('es-MX') : 'Sin fecha del evento';
      return { title, subtitle: [tipos[tipo] ?? 'Noticia', dia].join(' · '), media };
    },
  },
  orderings: [
    {
      title: 'Fecha del evento, más reciente',
      name: 'fechaEventoDesc',
      by: [{ field: 'fechaEvento', direction: 'desc' }],
    },
    {
      title: 'Fecha de publicación, más reciente',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
});
