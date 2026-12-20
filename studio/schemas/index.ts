import { campana } from './documentos/campana';
import { eje } from './documentos/eje';
import { integrante } from './documentos/integrante';
import { nota } from './documentos/nota';
import { proyecto } from './documentos/proyecto';
import { publicacionRedes } from './documentos/publicacionRedes';
import { imagen } from './objetos/imagen';
import { bloqueLocal, contenidoLocal, textoLargoLocal, textoLocal } from './objetos/localizados';
import { ajustesSitio, paginaDona, paginaInicio, paginaNosotras, paginaObservatorio } from './singletons';
import { textosSitio } from './textosSitio';

export const schemaTypes = [
  // Objetos reutilizables
  textoLocal,
  textoLargoLocal,
  bloqueLocal,
  contenidoLocal,
  imagen,
  // Documentos únicos
  paginaInicio,
  ajustesSitio,
  paginaNosotras,
  paginaDona,
  paginaObservatorio,
  textosSitio,
  // Documentos
  eje,
  proyecto,
  campana,
  nota,
  publicacionRedes,
  integrante,
];

export const SINGLETONS = new Set(['paginaInicio', 'ajustesSitio', 'paginaNosotras', 'paginaDona', 'paginaObservatorio', 'textosSitio']);
