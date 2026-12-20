# Lanzamiento de afrocaracolas.org

El lanzamiento va en dos fases:

- **Fase 1 (esta semana, sin cambio visible).** El DNS sale de Netlify y pasa a Namecheap. La página «Próximamente» sigue igual y se activa el correo contacto@afrocaracolas.org.
- **Fase 2 (el día que Gema apruebe).** El dominio pasa al sitio nuevo en Vercel.

Cada paso dice **quién lo hace** (Alicia en un panel, o Laura en el repo) y **cuánto puede tardar**. Ningún paso se ha hecho todavía.

Accesos que vas a necesitar:
- Namecheap (dominio `afrocaracolas.org`);
- Netlify (sitio «Próximamente»);
- Vercel (proyecto `afrocaracolas`);
- Sanity (https://www.sanity.io/manage);
- GitHub (`soyaliciaflores/afrocaracolas`).

## Cómo está hoy (revisado el 15 de diciembre de 2026)

- El dominio está registrado en **Namecheap**, pero sus **servidores de nombres son los de Netlify**: `dns1.p02.nsone.net`, `dns2.p02.nsone.net`, `dns3.p02.nsone.net` y `dns4.p02.nsone.net`. Por eso hoy el DNS se edita en Netlify, y lo que se ponga en «Advanced DNS» de Namecheap no tiene efecto.
- `afrocaracolas.org` y `www.afrocaracolas.org` muestran «Próximamente» desde Netlify, con HTTPS.
- Desde fuera no se ve correo (MX) ni registros TXT. Aun así, el paso 1a revisa la lista completa dentro de Netlify.
- Publicar en el Studio reconstruye el sitio nuevo en 1–2 minutos, con un webhook de Sanity que llama a un Deploy Hook de Vercel de la rama `rediseno`.

---

# FASE 1 · Sacar el DNS de Netlify (sin cambio visible)

Al terminar esta fase, Namecheap maneja el DNS, «Próximamente» se sigue viendo igual y el correo de contacto funciona.

## 1a. Copiar todos los registros que hoy tiene Netlify

**Quién:** Alicia, en Netlify. **Tarda:** 10 minutos.

1. Entra a https://app.netlify.com → en el menú de tu equipo, **Domains** → **afrocaracolas.org**.
2. Verás la lista **DNS records**. Anota **todos**, uno por fila, en la tabla de abajo, y saca también una captura de pantalla.
   - Los de tipo **NETLIFY** o **NETLIFY6** los crea Netlify para apuntar al sitio. No se copian tal cual: se reemplazan con los del paso 1b. Anótalos de todos modos.
   - Los demás (A, AAAA, CNAME, MX, TXT, SRV, CAA…) sí hay que copiarlos a Namecheap en el paso 1b.
3. Anota también el **nombre del sitio en Netlify**: sitio «Próximamente» → **Site configuration → Site details → Site name**. Por ejemplo, `afrocaracolas-proximamente`, que da la dirección `afrocaracolas-proximamente.netlify.app`.

| Tipo | Nombre (host) | Valor | TTL | Prioridad (solo MX) | ¿Se copia a Namecheap? |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |

Nombre del sitio en Netlify: `______________________.netlify.app`

## 1b. Preparar los registros en Namecheap

**Quién:** Alicia, en Namecheap. **Tarda:** 15 minutos.

Estos registros todavía no hacen nada: entran en efecto cuando cambies los servidores de nombres (paso 1c). Por eso se pueden preparar con calma.

1. Namecheap → **Domain List** → afrocaracolas.org → **Manage** → pestaña **Advanced DNS**.
2. Si Namecheap trae registros de ejemplo, bórralos: el «URL Redirect Record» de `@` o el CNAME de `www` a `parkingpage.namecheap.com`.
3. Agrega estos dos registros para que el dominio siga mostrando «Próximamente». Son los que indica Netlify para usar su sitio con un DNS externo:

   | Tipo | Host | Valor | TTL |
   |---|---|---|---|
   | A Record | `@` | `75.2.60.5` | Automatic |
   | CNAME Record | `www` | `[nombre-del-sitio].netlify.app.` (el del paso 1a) | Automatic |

   `75.2.60.5` es el balanceador de Netlify para dominios raíz. Si Netlify, en **Domain management**, te sugiere otro valor al elegir «external DNS», usa el que te dé.
4. Agrega **todos los demás registros** que copiaste en el paso 1a, excepto los de tipo NETLIFY o NETLIFY6, con el mismo tipo, host y valor.
   - Si alguno es MX, no lo agregues aquí: el correo se configura en el paso 1e y no se pueden tener los dos.
5. Guarda cada registro con la palomita verde.

## 1c. Cambiar los servidores de nombres a Namecheap

**Quién:** Alicia, en Namecheap. **Tarda:** 2 minutos en hacerlo, y de minutos a 48 horas en llegar a todo el mundo (normalmente 1 a 4 horas).

1. Namecheap → afrocaracolas.org → pestaña **Domain** → sección **Nameservers**.
2. Cambia **Custom DNS** por **Namecheap BasicDNS** y guarda con la palomita verde.
3. **No borres nada en Netlify**: ni la zona DNS, ni el dominio del sitio, ni el sitio. Mientras se propaga el cambio, unas personas consultan Netlify y otras Namecheap, y las dos tienen que dar la misma respuesta.

## 1d. Comprobar que terminó y que «Próximamente» sigue con HTTPS

**Quién:** Alicia o Laura, sin tocar nada. **Tarda:** 5 minutos por revisión. Repite la revisión unas horas después si todavía no cambia.

1. Abre https://www.whatsmydns.net/#NS/afrocaracolas.org. La propagación terminó cuando casi todos los países muestran `dns1.registrar-servers.com` y `dns2.registrar-servers.com`.
2. Abre https://www.whatsmydns.net/#A/afrocaracolas.org: debe mostrar `75.2.60.5`.
3. Desde el celular con datos móviles y desde la computadora:
   - [ ] https://afrocaracolas.org muestra «Próximamente» con el candado, sin aviso de «no seguro».
   - [ ] https://www.afrocaracolas.org muestra lo mismo, o redirige a la de arriba.
4. Netlify → sitio «Próximamente» → **Domain management → HTTPS**:
   - El certificado debe decir activo para `afrocaracolas.org` y `www.afrocaracolas.org`.
   - Si dice que no puede verificar el DNS, espera a que termine la propagación y pulsa **Verify DNS configuration** y luego **Renew certificate**.
5. Cuando todo esté bien, puedes borrar en Netlify la **zona DNS** de afrocaracolas.org (Domains → afrocaracolas.org → **Delete DNS zone**).
   - No borres el sitio ni quites el dominio del sitio: se usan en la fase 2 para poder regresar.

Si algo sale mal en esta fase, regresa: Namecheap → Nameservers → **Custom DNS** → los 4 de Netlify (`dns1.p02.nsone.net` a `dns4.p02.nsone.net`). La zona de Netlify sigue ahí mientras no la borres.

## 1e. Reenviar contacto@afrocaracolas.org a un Gmail

**Quién:** Alicia, en Namecheap, después del paso 1d. **Tarda:** 10 minutos, y hasta 1 hora en empezar a llegar el correo.

El reenvío de Namecheap es gratis y solo funciona con **Namecheap BasicDNS**, por eso va después del cambio de servidores de nombres.

1. Namecheap → afrocaracolas.org → **Advanced DNS** → sección **Mail Settings** → elige **Email Forwarding** y guarda. Namecheap agrega solo sus registros MX y TXT; no los cambies.
2. Pestaña **Domain** → sección **Redirect Email** → **Add forwarder**:
   - **Alias:** `contacto`
   - **Forward to:** `[el Gmail que indique Alicia]`
3. Prueba: desde otra cuenta de correo, escribe a contacto@afrocaracolas.org. Si no llega en unos minutos, revisa la carpeta de Spam del Gmail.
4. Las respuestas saldrán desde el Gmail, no desde contacto@: el reenvío gratuito solo recibe.
5. `contacto@afrocaracolas.org` ya está cargado en Studio → **Ajustes del sitio → Correo de contacto** (Bloque 8) y el sitio nuevo lo muestra en Contacto y en el pie de página. Antes de cambiar el dominio hay que confirmar que llega: ver el paso bloqueante de la Fase 2.

---

# FASE 2 · Día del lanzamiento

Al terminar esta fase, afrocaracolas.org muestra el sitio nuevo desde Vercel. Calcula unas 2 horas para los pasos y otras 2 para las revisiones.

## 2a. Pasar el sitio nuevo a `main`

**Quién:** Laura, en el repo, con tu instrucción ese día (o Alicia, en GitHub). **Tarda:** 10 minutos.

1. Pull Request de `rediseno` hacia `main`, titulado «Lanzamiento del sitio nuevo».
2. Esperar el Preview de Vercel en verde.
3. Merge con **Create a merge commit**, sin squash, para conservar el historial. La rama `rediseno` no se borra todavía.

## 2b. Rama de producción y Deploy Hook a `main`

**Quién:** Alicia, en Vercel y Sanity. **Tarda:** 15 minutos.

1. Vercel → proyecto → **Settings → Environments → Production → Branch Tracking**: cambia `rediseno` por `main` y guarda.
2. Vercel → **Deployments**: espera el despliegue de `main` en verde. Si no arranca solo, abre el último de `main` y pulsa **Redeploy**.
3. Abre https://afrocaracolas.vercel.app y revisa que sea el sitio nuevo.
4. **Cambia el Deploy Hook a `main`.** Un Deploy Hook está atado a una rama y no se puede editar.
   - Vercel → **Settings → Git → Deploy Hooks**: crea uno nuevo para la rama `main` y copia su URL.
   - Sanity (https://www.sanity.io/manage → proyecto → **API → Webhooks**): abre el webhook que ya existe, cambia la URL por la nueva y guarda.
   - De regreso en Vercel, borra el Deploy Hook viejo de `rediseno`.
5. Prueba el hook: cambia una coma en Studio → **Textos del sitio**, publica y revisa que en 1–2 minutos haya un despliegue nuevo de `main` en Vercel. Luego regresa la coma.

## Paso bloqueante · Probar el correo de contacto

**Quién:** Alicia. **Tarda:** 5 minutos. **No sigas con 2c ni 2d hasta que esto funcione.**

1. Desde una cuenta que no sea el Gmail de destino, envía un correo de prueba a contacto@afrocaracolas.org.
2. Confirma que llega al Gmail de destino (revisa también Spam).
3. **Si no llega (plan B):** en Studio → **Ajustes del sitio → Correo de contacto**, cambia `contacto@afrocaracolas.org` por el Gmail directo y publica. En 1–2 minutos el sitio muestra el Gmail en Contacto y en el pie de página. Después se revisa el reenvío del paso 1e con calma.

## 2c. Agregar los dominios en Vercel

**Quién:** Alicia, en Vercel. **Tarda:** 5 minutos.

1. Vercel → **Settings → Domains → Add** → `afrocaracolas.org`.
2. Acepta agregar también `www.afrocaracolas.org` y elige **Redirect www.afrocaracolas.org to afrocaracolas.org** (308).
3. Vercel mostrará «Invalid Configuration» y los registros que necesita. **Usa los valores que te muestre Vercel**. Normalmente son estos, pero a veces da otros propios del proyecto:

   | Tipo | Host | Valor |
   |---|---|---|
   | A | `@` | `76.76.21.21` |
   | CNAME | `www` | `cname.vercel-dns.com.` |

## 2d. Cambiar en Namecheap los registros de Netlify por los de Vercel

**Quién:** Alicia, en Namecheap. **Tarda:** 5 minutos, y de 30 minutos a unas horas en verse en todos lados (los servidores de nombres ya no cambian, solo los registros).

1. Namecheap → afrocaracolas.org → **Advanced DNS**.
2. **Anota primero** los dos registros de Netlify que vas a cambiar: los necesitas para regresar (paso 2h).
3. Edita el **A Record** `@`: cambia `75.2.60.5` por el valor de Vercel.
4. Edita el **CNAME** `www`: cambia `[sitio].netlify.app.` por el valor de Vercel.
5. No toques los registros del correo (MX y TXT de Email Forwarding) ni los demás que copiaste en la fase 1.
6. En Vercel → Settings → Domains, espera **Valid Configuration** en los dos dominios. Vercel crea el certificado HTTPS solo, en unos minutos.

## 2e. Activar la analítica

**Quién:** Alicia, en Vercel. **Tarda:** 5 minutos.

1. Vercel → proyecto → **Analytics → Enable** (Web Analytics).
2. **Settings → Environment Variables**: agrega `PUBLIC_ANALYTICS` = `true` y márcala solo para **Production**.
3. **Deployments → Redeploy** del último de `main`. Sin redeploy, la variable no entra en efecto.
4. Studio → **Ajustes del sitio → Aviso de privacidad**: la colectiva agrega el párrafo de `docs/contenido/aviso-analitica.md` (o su versión revisada).

Para apagarla: borra la variable y haz Redeploy.

## 2f. Revisiones

**Quién:** Alicia, con el celular y la computadora. **Tarda:** 30 minutos. Repítelas al día siguiente.

Usa el celular con datos móviles (no el wifi de casa) y la computadora.

- [ ] https://afrocaracolas.org abre el sitio nuevo con el candado de HTTPS bien.
- [ ] http://afrocaracolas.org (sin «s») lleva a https://afrocaracolas.org.
- [ ] https://www.afrocaracolas.org lleva a https://afrocaracolas.org.
- [ ] https://afrocaracolas.org/quienes-somos lleva a /nosotras y https://afrocaracolas.org/donar lleva a /dona.
- [ ] https://afrocaracolas.org/una-pagina-que-no-existe muestra «No encontramos esta página».
- [ ] https://afrocaracolas.org/robots.txt y https://afrocaracolas.org/sitemap-index.xml abren.
- [ ] **WhatsApp.** Mándate a ti misma https://afrocaracolas.org y revisa que salgan el título, la descripción y la imagen con el logo sobre negro. Haz lo mismo con una nota, por ejemplo https://afrocaracolas.org/en-el-tiempo/cuarto-encuentro-mujeres-afromexicanas-derechos-politicos-tepjf, que debe mostrar su foto. WhatsApp guarda la vista previa un tiempo: si sale la de «Próximamente», agrega `?v=1` al final del enlace.
- [ ] **Facebook.** Revisa la vista previa en https://developers.facebook.com/tools/debug/ y pulsa «Volver a extraer» si sale la vieja.
- [ ] **Correo.** Escribe a contacto@afrocaracolas.org y revisa que siga llegando al Gmail.
- [ ] **Analítica.** Vercel → Analytics muestra visitas unos minutos después de navegar el sitio.
- [ ] Opcional: da de alta el sitio en Google Search Console y envía `https://afrocaracolas.org/sitemap-index.xml`.

## 2g. Netlify, una semana después

**Quién:** Alicia, en Netlify. **Tarda:** 10 minutos.

Cuando el sitio nuevo lleve **una semana** funcionando bien:

1. Descarga una copia de «Próximamente»: Netlify → el sitio → **Deploys** → el último → **Download**. El HTML también está en este repo, en `docs/referencia/proximamente.html`.
2. Sitio → **Domain management**: quita `afrocaracolas.org` y `www.afrocaracolas.org`.
3. Borra el sitio, o déjalo sin dominio si prefieres conservarlo.

## 2h. Cómo regresar a «Próximamente» si algo falla

**Quién:** Alicia, en Namecheap. **Tarda:** 5 minutos, y de 30 minutos a unas horas en verse.

Mientras no hayas hecho el paso 2g:

1. Namecheap → afrocaracolas.org → **Advanced DNS**: regresa los dos registros a los de Netlify que anotaste en el paso 2d:
   - A `@` → `75.2.60.5`
   - CNAME `www` → `[sitio].netlify.app.`
2. Netlify sigue teniendo el dominio y su certificado, así que «Próximamente» vuelve con HTTPS. Si el certificado venció, ve a Domain management → HTTPS → **Renew certificate**.
3. El correo no se afecta: sus registros no se tocaron.
4. El sitio nuevo sigue en https://afrocaracolas.vercel.app para corregir lo que haga falta. En Vercel puedes quitar el dominio, aunque no es obligatorio.

Si ya hiciste el paso 2g:
1. Arrastra una carpeta con `docs/referencia/proximamente.html`, renombrado a `index.html`, a https://app.netlify.com/drop.
2. Agrega `afrocaracolas.org` y `www` a ese sitio nuevo.
3. Pon en Namecheap los registros que Netlify te indique.
