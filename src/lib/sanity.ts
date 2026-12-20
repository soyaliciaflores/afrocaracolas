import { createClient, type SanityClient } from '@sanity/client';
import { createImageUrlBuilder, type ImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';

let _client: SanityClient | null = null;
let _builder: ImageUrlBuilder | null = null;

/**
 * Cliente de solo lectura: solo ve contenido publicado y no necesita token.
 * Sin CDN (useCdn: false): el build corre justo después de publicar en el Studio y la CDN
 * puede devolver por unos minutos una respuesta vieja; la API directa siempre trae lo último.
 */
export function getSanityClient(): SanityClient {
  if (!_client) {
    const projectId = import.meta.env.SANITY_PROJECT_ID;
    const dataset = import.meta.env.SANITY_DATASET;
    if (!projectId || !dataset) {
      throw new Error('Faltan SANITY_PROJECT_ID o SANITY_DATASET. Ver README.md.');
    }
    _client = createClient({
      projectId,
      dataset,
      apiVersion: '2024-06-01',
      useCdn: false,
      perspective: 'published',
    });
  }
  return _client;
}

/**
 * URL de una imagen del CDN de Sanity con formato automático.
 * Con `alto`, recorta respetando el punto focal (hotspot) que se marcó en el Studio.
 */
export function urlImagen(fuente: SanityImageSource, ancho: number, alto?: number): string {
  _builder ??= createImageUrlBuilder(getSanityClient());
  let b = _builder.image(fuente).width(Math.round(ancho)).auto('format').quality(80);
  b = alto ? b.height(Math.round(alto)).fit('crop') : b.fit('max');
  return b.url();
}

/**
 * Imagen para compartir en redes (og:image): 1200×630, recortada por el punto focal, en JPG.
 * JPG y no formato automático porque algunas apps (WhatsApp) no leen bien WebP al compartir.
 */
export function urlImagenRedes(fuente: SanityImageSource): string {
  _builder ??= createImageUrlBuilder(getSanityClient());
  return _builder.image(fuente).width(1200).height(630).fit('crop').format('jpg').quality(80).url();
}
