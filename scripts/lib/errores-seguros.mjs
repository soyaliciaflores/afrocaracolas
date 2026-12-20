// Errores sin secretos. Impórtalo PRIMERO en todo script que use el token de Sanity:
//
//   import './lib/errores-seguros.mjs';
//
// Por qué: cuando falla la red, @sanity/client (vía get-it) adjunta al error la petición HTTP completa,
// con el encabezado «authorization: Bearer <token>». Si el error no se atrapa, Node imprime el objeto
// entero y el token sale en la terminal. Aquí se atrapan esos errores y se muestra solo el mensaje.

/** Mensaje corto del error, sin configuración ni encabezados, y con cualquier token tachado. */
export function mensajeSeguro(e) {
  const partes = [];
  if (e?.statusCode) partes.push(`HTTP ${e.statusCode}`);
  if (e?.code) partes.push(e.code);
  partes.push(e?.message ?? String(e));
  return tachar(partes.join(' · '));
}

function tachar(texto) {
  let t = texto.replace(/Bearer\s+[\w.-]+/gi, 'Bearer [token oculto]');
  const token = process.env.SANITY_WRITE_TOKEN;
  if (token) t = t.replaceAll(token, '[token oculto]');
  return t.replace(/\bsk[A-Za-z0-9]{40,}\b/g, '[token oculto]');
}

function salir(e) {
  console.error(`\nError: ${mensajeSeguro(e)}`);
  process.exit(1);
}
process.on('uncaughtException', salir);
process.on('unhandledRejection', salir);
