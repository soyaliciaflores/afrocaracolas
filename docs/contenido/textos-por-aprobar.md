# Textos fijos por aprobar

Títulos, botones y avisos fijos del sitio. Gema los revisa y los cambia ella misma en el Studio:
**Textos del sitio** → la pestaña de la página → el campo que dice la columna «Dónde se edita».

Este archivo se genera con `node scripts/textos-por-aprobar.mjs` a partir de `studio/schemas/textosSitio.json`: no lo edites a mano.

No incluye:
- los marcadores de contenido que falta cargar en otros documentos (fotos, descripciones…);
- el menú, el nombre del sitio y los nombres de los ejes, que no se editan aquí;
- los textos largos de cada página (Nosotras, Dona, ejes, proyectos, campañas, notas), que están en sus propios documentos del Studio.

**Textos entre corchetes.** Los que aparecen como `[…]` todavía no existen: los escribe la colectiva. Mientras el campo esté vacío en el Studio, el sitio muestra ese marcador.

**Marcas entre llaves.** `{eje}` es el nombre del eje, `{numero}` y `{total}` son números, `{anio}` un año, `{fecha}` un mes y año, `{hashtag}` el hashtag de la campaña, `{documento}` el título de un documento y `{red}` el nombre de una red. El sitio las cambia por el dato que corresponde: hay que dejarlas tal cual. Si una queda sin cambiar, el sitio no se publica (el build falla) para que no se vea.

**Origen** dice de dónde salió cada texto:
- **Ref. Inicio / Ref. eje / Ref. proyecto / Ref. campañas / Ref. campaña / Ref. incidencia**: de la referencia de diseño aprobada (`docs/diseno/…-referencia.html`).
- **Alicia**: lo pidió Alicia en la instrucción del bloque.
- **Laura**: lo escribió Laura porque ninguna referencia lo traía.

Para agregar un texto: súmalo a `studio/schemas/textosSitio.json`, corre `npm run carga-inicial -- --solo=textosSitio` y este script, y vuelve a desplegar el Studio.

## Inicio

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Dona | Portada del Inicio, botón amarillo. | Inicio → Portada: botón Dona | Ref. Inicio |
| Conoce nuestro trabajo | Portada del Inicio, botón que lleva a Ejes de trabajo. | Inicio → Portada: botón junto a Dona | Ref. Inicio |
| ¿Quiénes somos las Afrocaracolas? | Sección «Quiénes somos», sobre la frase grande. | Inicio → Quiénes somos: etiqueta | Ref. Inicio |
| Desde | Título del primer dato (el año de inicio). | Inicio → Quiénes somos: dato «Desde» | Ref. Inicio |
| Territorio | Título del segundo dato. | Inicio → Quiénes somos: dato «Territorio» | Ref. Inicio |
| Ejes de trabajo | Título del tercer dato (cuántos ejes hay). | Inicio → Quiénes somos: dato «Ejes de trabajo» | Ref. Inicio |
| Conoce nuestra historia | Botón que lleva a Nosotras. | Inicio → Quiénes somos: botón | Ref. Inicio |
| Ejes de trabajo | Sobre el título del selector de ejes. | Inicio → Selector de ejes: etiqueta | Ref. Inicio |
| Siete caminos, un mismo territorio | Título del selector de ejes. | Inicio → Selector de ejes: título | Ref. Inicio |
| Elige un eje para ver de qué trata y qué proyectos lo sostienen. | Bajo el título del selector de ejes. | Inicio → Selector de ejes: texto de ayuda | Ref. Inicio |
| Ver todos los ejes | Enlace a la página Ejes de trabajo, junto al título. | Inicio → Selector de ejes: enlace a todos | Ref. Inicio |
| Proyectos | Sobre la lista de proyectos del eje elegido. | Inicio → Selector de ejes: «Proyectos» | Ref. Inicio |
| Ir al eje {eje} | Enlace al final del eje elegido. {eje} se cambia por el nombre del eje. | Inicio → Selector de ejes: enlace al eje | Ref. Inicio |
| Desde territorio · lo más reciente | Título de las publicaciones de redes del Inicio. | Inicio → Desde territorio: título | Ref. Inicio |
| Síguenos @afrocaracolas | Enlace a Instagram junto al título (Inicio y página de eje). | Inicio → Desde territorio: enlace a Instagram | Ref. Inicio |
| Conoce el proyecto | Botón de una publicación que tiene proyecto (Inicio y página de eje). | Inicio → Desde territorio: botón al proyecto | Ref. Inicio |
| Ver en {red} | Botón que abre la publicación. {red} se cambia por Instagram, Facebook o TikTok. | Inicio → Desde territorio: botón a la red | Ref. Inicio |
| Más publicaciones | Sobre las miniaturas de las demás publicaciones. | Inicio → Desde territorio: «Más publicaciones» | Ref. Inicio |
| Tu donativo en territorio | Sección amarilla del donativo, sobre el título. | Inicio → Tu donativo: etiqueta | Ref. Inicio |
| ¿Qué hacemos con tu donativo? | Título de la sección amarilla del donativo. | Inicio → Tu donativo: título | Ref. Inicio |
| Dona | Botón negro de la sección del donativo. | Inicio → Tu donativo: botón | Ref. Inicio |
| Afrocaracolas en el tiempo | Sobre el título de la línea del tiempo del Inicio. | Inicio → Línea del tiempo: etiqueta | Ref. Inicio |
| El camino que hemos andado | Título de la línea del tiempo del Inicio. | Inicio → Línea del tiempo: título | Ref. Inicio |
| Ver la línea del tiempo completa | Enlace a En el tiempo (Inicio y página de eje). | Inicio → Línea del tiempo: enlace | Ref. Inicio |
| Conoce el Observatorio | Botón de la sección turquesa del Observatorio en el Inicio. | Inicio → Observatorio: botón | Laura |
| Sostén el trabajo de las Afrocaracolas | Sección coral al final del Inicio, de Ejes de trabajo y de cada nota. | Inicio → Llamado a donar: título | Ref. Inicio |
| Tu donativo llega a las comunidades de Afropulco y la Costa Chica. También puedes apoyar con una alianza, en especie o con tu tiempo. | Bajo el título del llamado a donar (Inicio, Ejes de trabajo y notas). | Inicio → Llamado a donar: texto | Ref. Inicio |
| Dona | Botón negro de todos los llamados a donar. | Inicio → Llamado a donar: botón Dona | Ref. Inicio |
| Otras formas de apoyar | Botón blanco de todos los llamados a donar; lleva a Contacto. | Inicio → Llamado a donar: botón blanco | Ref. Inicio |
| Campañas | Sobre el título de la sección Campañas del Inicio. | Inicio → Campañas: etiqueta | Ref. Inicio |
| Alzamos la voz donde hace falta | Título de la sección Campañas del Inicio. | Inicio → Campañas: título | Ref. Inicio |
| Con nuestras campañas alzamos la voz para nombrarnos, visibilizarnos y exigir nuestros derechos. | Bajo el título de la sección Campañas del Inicio. | Inicio → Campañas: texto | textos-propuesta.md (propuesta, por aprobar) |
| Ver todas | Enlace a la página Campañas, junto a las flechas. | Inicio → Campañas: enlace | Ref. Inicio |

## Ejes de trabajo

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Ejes de trabajo | Título de la página Ejes de trabajo. | Ejes de trabajo → Título de la página | Ref. Inicio |
| Elige un eje para ver de qué trata y qué proyectos lo sostienen. | Bajo el título de Ejes de trabajo. También es la descripción para buscadores. | Ejes de trabajo → Texto bajo el título | Ref. Inicio |
| Eje {numero} de {total} | En cada tarjeta de eje, en el selector del Inicio y en la portada de cada eje. {numero} es el orden del eje y {total} cuántos ejes hay. | Ejes de trabajo → Número del eje | Ref. eje |
| Sin proyectos cargados | Pie de la tarjeta y portada de un eje que todavía no tiene proyectos. | Ejes de trabajo → Sin proyectos | Laura |
| 1 proyecto | Pie de la tarjeta y portada de un eje con un proyecto. | Ejes de trabajo → Un proyecto | Laura |
| {numero} proyectos | Pie de la tarjeta y portada de un eje con varios proyectos. {numero} es cuántos. | Ejes de trabajo → Varios proyectos | Ref. eje |

## Página de eje

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Ver proyectos | Portada del eje, botón que baja a los proyectos. | Página de eje → Portada: botón negro | Ref. eje |
| Apoya este eje | Portada del eje, botón que baja al llamado a donar. | Página de eje → Portada: botón blanco | Ref. eje |
| Sobre el eje | Sobre el título de la descripción del eje. | Página de eje → Por qué este eje: etiqueta | Ref. eje |
| Por qué este eje | Título de la descripción del eje. | Página de eje → Por qué este eje: título | Ref. eje |
| Proyectos del eje | Sobre el título de la sección de proyectos. | Página de eje → Proyectos: etiqueta | Ref. eje |
| Lo que sostiene este camino | Título de la sección de proyectos. | Página de eje → Proyectos: título | Ref. eje |
| Desde territorio · Lo más reciente de este eje | Título de las publicaciones de redes del eje. | Página de eje → Desde territorio: título | Ref. eje |
| En el tiempo | Sobre el título de los momentos del eje. | Página de eje → Momentos: etiqueta | Ref. eje |
| {eje} en el tiempo | Título de los momentos del eje. {eje} se cambia por el nombre del eje. | Página de eje → Momentos: título | Laura (la referencia dice «Momentos de este eje»; Alicia eligió este) |
| Apoya el eje {eje} | Llamado a donar al final del eje. {eje} se cambia por el nombre del eje. | Página de eje → Llamado a donar: título | Ref. eje |
| Tu donativo sostiene el trabajo de este eje en Afropulco y la Costa Chica. | Bajo el título del llamado a donar del eje. | Página de eje → Llamado a donar: texto | Ref. eje (aprobado por Alicia) |
| Galería | Título de la galería de fotos (eje y proyecto). | Página de eje → Galería | Ref. eje |
| Otros ejes | Etiqueta sobre los demás ejes, al final de la página. | Página de eje → Otros ejes | Alicia (la referencia dice «Otros ejes de trabajo») |
| Ver todos los ejes | Bajo los otros ejes, al final de la página. | Página de eje → Enlace a todos los ejes | Laura |
| Activo | Estado de un proyecto activo (tarjetas y ficha). | Página de eje → Chip «Activo» | Ref. eje |
| Concluido | Estado de un proyecto concluido (tarjetas y ficha). | Página de eje → Chip «Concluido» | Laura |
| Descargable | Tarjeta de un proyecto que tiene PDF. | Página de eje → Chip «Descargable» | Ref. eje |
| Conoce el proyecto | Al pie de cada tarjeta de proyecto. | Página de eje → Tarjeta de proyecto: enlace | Ref. Inicio |
| Campañas | Sobre el título de las campañas del eje. | Página de eje → Campañas: etiqueta | Laura |
| Campañas de este eje | Título de las campañas del eje (solo aparece si el eje tiene campañas). | Página de eje → Campañas: título | Alicia |

## Proyecto

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Por qué lo hacemos | Primer título de la columna principal. | Proyecto → Título «Por qué» | Ref. proyecto |
| Qué hacemos | Segundo título de la columna principal. | Proyecto → Título «Qué hacemos» | Ref. proyecto |
| Lo que ha pasado hasta ahora | Sobre los recuadros de cifras. | Proyecto → Título de las cifras | Ref. proyecto |
| Ficha del proyecto | Título de la columna blanca. | Proyecto → Ficha: título | Ref. proyecto |
| Dónde | Dato de la ficha. | Proyecto → Ficha: «Dónde» | Ref. proyecto |
| Desde | Dato de la ficha. | Proyecto → Ficha: «Desde» | Ref. proyecto |
| Con quién | Dato de la ficha. | Proyecto → Ficha: «Con quién» | Ref. proyecto |
| Qué falta | Dato de la ficha. | Proyecto → Ficha: «Qué falta» | Ref. proyecto |
| Quiero apoyar este proyecto | Botón coral de la ficha. | Proyecto → Ficha: botón | Alicia |
| Descargables | Título de la lista de PDF del proyecto. | Proyecto → Descargables: título | Laura |
| Descargar | Botón de cada archivo (proyecto y nota). | Proyecto → Botón Descargar | Laura |
| Desde este proyecto | Título de los mosaicos de publicaciones y notas. | Proyecto → Desde este proyecto: título | Ref. proyecto |
| Ver más en Instagram | Enlace a Instagram junto al título de los mosaicos. | Proyecto → Desde este proyecto: enlace | Ref. proyecto |
| Noticia | Chip de un mosaico que es una noticia. | Proyecto → Mosaico: «Noticia» | Laura (con los nombres del Studio) |
| Momento | Chip de un mosaico que es un momento. | Proyecto → Mosaico: «Momento» | Laura (con los nombres del Studio) |
| Archivo histórico | Chip de un mosaico que es archivo histórico. | Proyecto → Mosaico: «Archivo histórico» | Laura (con los nombres del Studio) |
| ¿Quieres que este proyecto siga creciendo? | Llamado a donar al final del proyecto. | Proyecto → Llamado a donar: título | Ref. proyecto |

## Campañas

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Campañas | Portada mango de Campañas. | Campañas → Título de la página | Ref. campañas |
| {numero} campañas desde {anio} | Chip de la portada. {numero} es cuántas campañas hay y {anio} el año de la primera. | Campañas → Contador (varias) | Ref. campañas |
| 1 campaña desde {anio} | Chip de la portada cuando solo hay una campaña. {anio} es su año. | Campañas → Contador (una) | Laura (singular de Ref. campañas) |
| Con nuestras campañas nos nombramos, visibilizamos lo que vivimos las mujeres negras y afromexicanas y exigimos nuestros derechos. | Bajo el título de Campañas. También es la descripción para buscadores. | Campañas → Texto de la portada | textos-propuesta.md (propuesta, por aprobar) |
| Todas | Primer botón del filtro por eje. | Campañas → Filtro: «Todas» | Laura |
| Activa | Chip de una campaña activa (tarjetas y portada). | Campañas → Estado «Activa» | Ref. campañas |
| Concluida | Chip de una campaña concluida (tarjetas y portada). | Campañas → Estado «Concluida» | Ref. campañas |
| Ver campaña | Al pie de cada tarjeta de campaña (Campañas, Inicio y página de eje). | Campañas → Tarjeta: enlace | Ref. campañas |
| Súmate a nuestras campañas | Llamado coral al final de Campañas. | Campañas → Llamado: título | Ref. campañas |
| Dona para que nuestras campañas lleguen más lejos, compártelas en tus redes o súmate como aliada. Escríbenos y caminemos juntas. | Bajo el título del llamado de Campañas. | Campañas → Llamado: texto | textos-propuesta.md (propuesta, por aprobar) |
| Dona | Llamados de Campañas e Incidencia internacional. | Campañas → Botón Dona | Ref. campañas |
| Escríbenos | Llamados de Campañas e Incidencia internacional; lleva a Contacto. | Campañas → Botón Escríbenos | Ref. campañas |
| Desde {fecha} | Portada y ficha de una campaña sin fecha de cierre. {fecha} es el mes y año de inicio. | Campañas → Fecha sin cierre | Laura |
| De qué trata | Página de una campaña. | Campañas → Título «De qué trata» | Ref. campaña |
| Lo que logramos | Sobre las cifras (solo si la campaña tiene cifras). | Campañas → Título «Lo que logramos» | Ref. campaña |
| Ficha de la campaña | Columna blanca de una campaña. | Campañas → Ficha: título | Ref. campaña |
| Cuándo | Dato de la ficha. | Campañas → Ficha: «Cuándo» | Ref. campaña |
| Dónde | Dato de la ficha. | Campañas → Ficha: «Dónde» | Ref. campaña |
| Con quién | Dato de la ficha. | Campañas → Ficha: «Con quién» | Ref. campaña |
| Hashtag | Dato de la ficha. | Campañas → Ficha: «Hashtag» | Ref. campaña |
| Apoya esta campaña | Botón coral de la ficha. | Campañas → Ficha: botón | Ref. campaña |
| Galería | Sobre el título de las fotos de la campaña (solo si hay fotos). | Campañas → Fotos: etiqueta | Laura (antes «Piezas de la campaña») |
| Fotos de la campaña | Título de las fotos de la campaña. | Campañas → Fotos: título | Pedido de Alicia (antes «Carteles, videos y materiales») |
| Ver foto grande | Lo lee el lector de pantalla en cada foto de la cuadrícula. | Campañas → Fotos: ver grande | Laura (visor de fotos) |
| Cerrar | Botón para cerrar la foto grande. | Campañas → Visor: cerrar | Laura (visor de fotos) |
| Foto anterior | Botón de flecha (lo lee el lector de pantalla). | Campañas → Visor: anterior | Laura (visor de fotos) |
| Foto siguiente | Botón de flecha (lo lee el lector de pantalla). | Campañas → Visor: siguiente | Laura (visor de fotos) |
| Foto {numero} de {total} | En la foto grande. {numero} y {total} se cambian por los números. | Campañas → Visor: contador | Laura (visor de fotos) |
| Descargables | Sobre los archivos de la campaña (solo si hay). | Campañas → Descargables: título | Ref. campaña |
| Comparte la campaña | Sección para compartir la campaña. | Campañas → Comparte: título | Ref. campaña |
| Usa {hashtag} y etiqueta a @afrocaracolas. | Bajo el título, solo si la campaña tiene hashtag. {hashtag} se cambia por el hashtag. | Campañas → Comparte: texto | Ref. campaña |
| Copiar enlace | Botón que copia la dirección de la campaña. | Campañas → Botón copiar | Ref. campaña |
| Enlace copiado | Aparece unos segundos después de copiar. | Campañas → Aviso al copiar | Alicia |
| No se pudo copiar. Copia la dirección desde la barra del navegador. | Aparece si el navegador no deja copiar. | Campañas → Aviso si no se pudo copiar | Laura |
| Ver en {red} | Botones de los enlaces de la campaña. {red} se cambia por el nombre de la red. | Campañas → Botón a la red | Ref. campaña |
| Otras campañas | Título al final de una campaña. | Campañas → Otras campañas | Ref. campaña |

## Incidencia internacional

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Incidencia | Sobre el título. | Incidencia internacional → Chip de la portada | Ref. incidencia |
| Incidencia internacional | Portada azul. | Incidencia internacional → Título de la página | Ref. incidencia |
| Participamos en espacios internacionales para visibilizar y denunciar las violaciones de derechos humanos y el racismo que hay en México hacia poblaciones negras. | Bajo el título. También es la descripción para buscadores. | Incidencia internacional → Texto de la portada | Alicia (texto de Gema) |
| participaciones internacionales | Bajo el número de participaciones internacionales. | Incidencia internacional → Cifra: participaciones (varias) | Alicia (la referencia dice «foros internacionales») |
| participación internacional | Bajo el número cuando solo hay una. | Incidencia internacional → Cifra: participación (una) | Laura (singular) |
| países | Bajo el número de países distintos. | Incidencia internacional → Cifra: países (varios) | Ref. incidencia |
| país | Bajo el número cuando solo hay un país. | Incidencia internacional → Cifra: país (uno) | Laura (singular) |
| desde | Bajo el año de la primera participación. | Incidencia internacional → Cifra: «desde» | Ref. incidencia |
| Nuestras participaciones | Sobre el título de la lista. | Incidencia internacional → Participaciones: etiqueta | Ref. incidencia |
| Donde hemos alzado la voz | Título de la lista de participaciones. | Incidencia internacional → Participaciones: título | Ref. incidencia |
| Todos | Primer botón del filtro por organismo. | Incidencia internacional → Filtro: «Todos» | Alicia |
| Leer la nota | En cada participación. | Incidencia internacional → Enlace a la nota | Ref. incidencia |
| Descargar {documento} | En cada participación con documento. {documento} se cambia por su título. | Incidencia internacional → Enlace al documento | Laura (la referencia dice «Descargar posicionamiento») |
| Documentos | Sobre el título de los documentos (solo si hay). | Incidencia internacional → Documentos: etiqueta | Ref. incidencia |
| Posicionamientos e informes | Título de la lista de documentos. | Incidencia internacional → Documentos: título | Ref. incidencia |
| Aquí están los posicionamientos e informes que hemos llevado a espacios internacionales, para que nuestras demandas queden por escrito y cualquiera pueda consultarlas. | Bajo el título de los documentos. | Incidencia internacional → Documentos: texto | textos-propuesta.md (propuesta, por aprobar) |
| Llevemos juntas la voz afromexicana | Llamado coral al final de la página. | Incidencia internacional → Llamado: título | Ref. incidencia |
| La incidencia internacional se sostiene en colectivo. Si eres organización, red o colectiva, tejamos alianza; si quieres apoyar, tu donativo sostiene este trabajo. | Bajo el título del llamado. | Incidencia internacional → Llamado: texto | textos-propuesta.md (propuesta, por aprobar) |

## Nota

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Archivo histórico | Portada de una nota de tipo Archivo histórico. | Nota → Chip «Archivo histórico» | Laura (con el nombre del Studio) |
| Archivos | Título de la lista de archivos para descargar. | Nota → Archivos: título | Alicia |
| El proyecto | Sobre la tarjeta del proyecto de la nota. | Nota → Título sobre el proyecto | Laura |
| Más de este eje | Sobre los chips que llevan a los ejes de la nota. | Nota → Título sobre los ejes | Alicia |
| Momento anterior | Enlace al momento anterior de la línea del tiempo. | Nota → Momento anterior | Laura |
| Momento siguiente | Enlace al momento siguiente de la línea del tiempo. | Nota → Momento siguiente | Laura |

## En el tiempo

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Afrocaracolas en el tiempo | Título de En el tiempo. | En el tiempo → Título de la página | Ref. Inicio |
| El camino que hemos andado, desde 2021. | Bajo el título. También es la descripción para buscadores. | En el tiempo → Texto bajo el título | Alicia |
| Todos | Primer botón del filtro por eje. | En el tiempo → Filtro: «Todos» | Alicia |
| Ir a lo más reciente | Botón que baja al último año. | En el tiempo → Botón a lo más reciente | Alicia |
| Todavía no hay momentos de este eje | Aparece cuando el filtro no deja ningún momento. | En el tiempo → Aviso sin momentos | Alicia |

## Nosotras

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| ¿Quiénes somos las Afrocaracolas? | Portada morada de Nosotras. | Nosotras → Título de la página | Ref. Inicio |
| Misión | Recuadro amarillo. | Nosotras → Título «Misión» | Alicia |
| Visión | Recuadro turquesa. | Nosotras → Título «Visión» | Alicia |
| ¿Por qué Afrocaracolas? | Sobre el texto grande junto al logo. | Nosotras → Etiqueta del nombre | Alicia |
| Cómo trabajamos | Título de sección. | Nosotras → Título «Cómo trabajamos» | Alicia |
| Nuestra incidencia | Título de sección. | Nosotras → Título «Nuestra incidencia» | Alicia |
| Saberes Itinerantes | Recuadro coral. | Nosotras → Título «Saberes Itinerantes» | Ref. Inicio |
| Cómo empezamos | Título de sección. | Nosotras → Título «Cómo empezamos» | Alicia |
| Ver la línea del tiempo | Bajo «Cómo empezamos». | Nosotras → Botón a la línea del tiempo | Alicia |
| Integrantes | Solo aparece si hay integrantes publicadas. | Nosotras → Título «Integrantes» | Laura |

## Dona

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Dona | Portada coral de Dona. | Dona → Título de la página | Alicia |
| Dona | Botón negro de la portada. Lleva al «Enlace para donar» de Página Dona, si existe. | Dona → Botón principal | Alicia |
| En qué usamos tu donativo | Sobre las tarjetas de usos del donativo. | Dona → Título de los usos | Alicia |
| Cómo donar | Título de sección. | Dona → Título «Cómo donar» | Alicia |
| Escríbenos y te contamos cómo apoyar. | Aparece mientras «Cómo donar» esté vacío en Página Dona. | Dona → Texto mientras no hay «Cómo donar» | Alicia |
| Escríbenos | Bajo «Cómo donar». | Dona → Botón a Contacto | Alicia |
| Otras formas de apoyar | Solo aparece si esa sección tiene texto. | Dona → Título «Otras formas de apoyar» | Alicia |
| Preguntas frecuentes | Solo aparece si hay preguntas. | Dona → Título «Preguntas frecuentes» | Alicia |

## Contacto

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Contacto | Portada verde de Contacto. | Contacto → Título de la página | Alicia |
| Escríbenos | Sobre el recuadro del correo. | Contacto → Título del correo | Alicia |
| Copiar correo | Botón que copia el correo. | Contacto → Botón copiar | Alicia |
| Correo copiado | Aparece unos segundos después de copiar. | Contacto → Aviso al copiar | Alicia |
| No se pudo copiar. El correo quedó seleccionado: cópialo con tu teclado. | Aparece si el navegador no deja copiar. | Contacto → Aviso si no se pudo copiar | Laura |
| Abrir en tu correo | Botón blanco junto a «Copiar correo». | Contacto → Enlace al programa de correo | Laura |
| Síguenos | Sobre los botones de redes. | Contacto → Título de las redes | Laura |

## Observatorio

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Observatorio | Portada del Observatorio y sección del Inicio. | Observatorio → Chip negro | Ref. Inicio |
| Próximamente | Portada del Observatorio y sección del Inicio. | Observatorio → Chip blanco | Ref. Inicio |
| Índice de Armonización Constitucional Afromexicana (IACA) | Título de la portada del Observatorio y de su sección en el Inicio (primera vez que se nombra en cada página). | Observatorio → Nombre completo del índice | textos-propuesta.md (propuesta, por aprobar) |
| ¿Qué tanto han avanzado las constituciones de los 32 estados en reconocer a los pueblos y comunidades afromexicanas y sus derechos? Publicaremos el índice con los resultados por entidad. | Bajo el nombre del índice (Observatorio e Inicio). También es la descripción para buscadores. | Observatorio → Pregunta | textos-propuesta.md (propuesta, por aprobar) |
| ¿Qué será el Observatorio? | Título de la segunda sección del Observatorio. | Observatorio → Título sobre el párrafo | Laura |
| Lo que medimos | Observatorio, sobre las tarjetas numeradas de «Lo que medimos». | Observatorio → Título de las variables | textos-propuesta.md (propuesta, por aprobar) |
| Cómo se calcula | Observatorio, sobre «Cómo se calcula». | Observatorio → Título del cálculo | textos-propuesta.md (propuesta, por aprobar) |
| Semáforo | Observatorio, sobre los cuatro niveles del índice. | Observatorio → Título del semáforo | textos-propuesta.md (propuesta, por aprobar) |
| Qué viene en 2027 | Observatorio, sobre «Qué viene». | Observatorio → Título de lo que viene | textos-propuesta.md (propuesta, por aprobar) |
| Parte del eje | Antes del enlace al eje Investigación afrocentrada (Observatorio e Inicio). | Observatorio → «Parte del eje» | Ref. Inicio |

## Pie de página

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| Saberes Itinerantes | Pie de página, bajo el nombre. | Pie de página → Lema bajo el logo | Ref. Inicio |
| Colectiva antirracista y afrofeminista de mujeres afromexicanas. Afropulco y Costa Chica, Guerrero. | Pie de página, bajo el logo. **Imagen para redes: public/imagen-redes.png lleva escrita la frase «Colectiva antirracista y afrofeminista de mujeres afromexicanas»; si cambia, volver a correr node scripts/imagen-redes.mjs.** | Pie de página → Descripción | Ref. Inicio |
| Sitio | Título de la columna de enlaces. | Pie de página → Columna «Sitio» | Ref. Inicio |
| Contacto | Título de la columna de contacto. | Pie de página → Columna «Contacto» | Ref. Inicio |
| Aviso de privacidad | Enlace del pie de página y título de su página. | Pie de página → Aviso de privacidad | Alicia |
| Colectiva antirracista y afrofeminista de mujeres afromexicanas en Afropulco y la Costa Chica de Guerrero. | Lo que ven buscadores y redes en las páginas que no tienen descripción propia. **Imagen para redes: public/imagen-redes.png lleva escrita la frase «Colectiva antirracista y afrofeminista de mujeres afromexicanas»; si cambia, volver a correr node scripts/imagen-redes.mjs.** | Pie de página → Descripción para buscadores | Laura (con las palabras de CLAUDE.md) |

## Página no encontrada

| Texto | Dónde aparece | Dónde se edita | Origen |
|---|---|---|---|
| No encontramos esta página | Página que aparece cuando una dirección no existe (404). | Página no encontrada → Título | Alicia |
| La dirección que buscas no existe o cambió de lugar. | Página 404, debajo del título. | Página no encontrada → Frase bajo el título | textos-propuesta.md (propuesta, por aprobar) |
| Ir al Inicio | Página 404. | Página no encontrada → Botón al Inicio | Laura |
| Ver los ejes de trabajo | Página 404. | Página no encontrada → Botón a los ejes | Laura |
