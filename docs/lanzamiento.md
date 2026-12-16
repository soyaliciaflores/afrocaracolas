# Lanzamiento de afrocaracolas.org

Pasos para el día en que Gema apruebe el sitio. Síguelos en orden. Ninguno se ha hecho todavía.

Ten a la mano: acceso a GitHub (repo `soyaliciaflores/afrocaracolas`), a Vercel (proyecto `afrocaracolas`), a Namecheap (dominio `afrocaracolas.org`) y a Netlify (sitio «Próximamente»).

## 0. Antes de empezar: dónde está hoy el DNS

Revisado el 15 de diciembre de 2026:

- El dominio está registrado en **Namecheap**, pero sus **servidores de nombres apuntan a Netlify** (`dns1.p02.nsone.net`, `dns2.p02.nsone.net`, `dns3.p02.nsone.net`, `dns4.p02.nsone.net`).
- Por eso, hoy los registros DNS se editan en **Netlify → Domains → afrocaracolas.org**, no en Namecheap. Lo que pongas en «Advanced DNS» de Namecheap **no tiene efecto** mientras los servidores de nombres sean los de Netlify.
- No hay correo (MX) ni registros TXT en el dominio, así que no hay nada que conservar al moverlo.
- `afrocaracolas.org` y `www.afrocaracolas.org` responden hoy desde Netlify (la página «Próximamente»).

En el paso 3, los servidores de nombres regresan a Namecheap y los registros se ponen ahí. Así el DNS queda donde dice `CLAUDE.md`, y Netlify se puede apagar después.

Anota antes de cambiar nada, para poder regresar (paso 6):
- los 4 servidores de nombres de arriba;
- en Netlify → Domains → afrocaracolas.org, los registros que tenga, con captura de pantalla.

## 1. Pasar el sitio nuevo a `main`

1. En GitHub, abre un Pull Request de `rediseno` hacia `main` con el título «Lanzamiento del sitio nuevo».
2. Revisa que el Preview de Vercel del PR salga en verde.
3. Haz el merge con **Create a merge commit**; no uses squash, para conservar el historial.
4. No borres la rama `rediseno` todavía.

## 2. Regresar la rama de producción de Vercel a `main`

1. Vercel → proyecto `afrocaracolas` → **Settings → Environments → Production → Branch Tracking**: cambia `rediseno` por `main` y guarda.
2. Vercel → **Deployments**: espera el despliegue de `main` en verde. Si no arranca solo, abre el último despliegue de `main` y pulsa **Redeploy**.
3. Abre https://afrocaracolas.vercel.app y revisa que sea el sitio nuevo.
4. **Settings → Environment Variables**: confirma que `SANITY_PROJECT_ID` y `SANITY_DATASET` están marcadas para **Production**.

## 3. Conectar el dominio

### 3a. En Vercel

1. Vercel → **Settings → Domains → Add**: escribe `afrocaracolas.org`.
2. Vercel ofrece agregar también `www.afrocaracolas.org`. Acepta y elige **Redirect www.afrocaracolas.org to afrocaracolas.org** (308).
3. Vercel mostrará los registros que necesita, con el aviso «Invalid Configuration». **Usa los valores que muestre Vercel.** Normalmente son:

   | Tipo | Host | Valor |
   |---|---|---|
   | A | `@` | `76.76.21.21` |
   | CNAME | `www` | `cname.vercel-dns.com.` |

   A veces Vercel da valores propios del proyecto, como otra IP o un CNAME del tipo `xxxx.vercel-dns-017.com`. Si es así, usa esos.

### 3b. En Namecheap

1. Namecheap → **Domain List → afrocaracolas.org → Manage**.
2. En **Nameservers**, cambia «Custom DNS» (los de Netlify) por **Namecheap BasicDNS** y guarda (✓).
3. Ve a **Advanced DNS**:
   - borra los registros que Namecheap ponga por defecto (por ejemplo, el «URL Redirect» de `@` o el CNAME de `www` a `parkingpage.namecheap.com`);
   - agrega los dos registros de Vercel del paso 3a, con TTL «Automatic».
4. No toques nada más: no hay correo que configurar.

El cambio de servidores de nombres tarda **de minutos a 48 horas** en llegar a todo el mundo. Mientras tanto, algunas personas verán «Próximamente» y otras el sitio nuevo; las dos versiones funcionan. Por eso **no borres nada en Netlify todavía** (paso 5).

### 3c. Esperar a Vercel

En Vercel → Settings → Domains, espera a que los dos dominios digan **Valid Configuration**. Vercel crea el certificado HTTPS solo, unos minutos después.

## 4. Qué revisar después del cambio

Hazlo desde el celular con datos móviles (no el wifi de casa) y desde la computadora.

- [ ] https://afrocaracolas.org abre el sitio nuevo y el candado de HTTPS está bien, sin aviso de «no seguro».
- [ ] http://afrocaracolas.org (sin la «s») lleva a https://afrocaracolas.org.
- [ ] https://www.afrocaracolas.org lleva a https://afrocaracolas.org.
- [ ] https://afrocaracolas.org/quienes-somos lleva a /nosotras y https://afrocaracolas.org/donar lleva a /dona.
- [ ] https://afrocaracolas.org/una-pagina-que-no-existe muestra «No encontramos esta página».
- [ ] https://afrocaracolas.org/robots.txt y https://afrocaracolas.org/sitemap-index.xml abren.
- [ ] **Imagen al compartir.** Manda el enlace https://afrocaracolas.org por WhatsApp (a ti misma) y revisa que salgan el título, la descripción y la imagen con el logo sobre negro. Haz lo mismo con una nota (por ejemplo, /en-el-tiempo/cuarto-encuentro-mujeres-afromexicanas-derechos-politicos-tepjf), que debe mostrar su foto. WhatsApp guarda la vista previa un tiempo: si ves la de «Próximamente», prueba agregando `?v=1` al final del enlace.
- [ ] Para Facebook, revisa la vista previa en https://developers.facebook.com/tools/debug/ y pulsa «Volver a extraer» si sale la vieja.
- [ ] Opcional: da de alta el sitio en Google Search Console y envía `https://afrocaracolas.org/sitemap-index.xml`.

## 5. Qué hacer con Netlify después

Espera **una semana** con el sitio nuevo funcionando y la lista del paso 4 completa. Luego:

1. En Netlify, en el sitio «Próximamente» → **Domain management**: quita `afrocaracolas.org` y `www.afrocaracolas.org`.
2. En Netlify → **Domains**: borra la zona DNS de `afrocaracolas.org`. Ya no se usa, porque el dominio ahora resuelve desde Namecheap.
3. Antes de borrar el sitio «Próximamente», descarga una copia: Deploys → el último → **Download**. El HTML también está en este repo, en `docs/referencia/proximamente.html`.
4. Borra el sitio de Netlify, o déjalo sin dominio si prefieres conservarlo.

## 6. Cómo regresar a «Próximamente» si algo sale mal

Mientras no hayas hecho el paso 5, el regreso es rápido:

1. Namecheap → afrocaracolas.org → **Nameservers** → **Custom DNS**, y vuelve a poner los 4 de Netlify:
   `dns1.p02.nsone.net`, `dns2.p02.nsone.net`, `dns3.p02.nsone.net`, `dns4.p02.nsone.net`.
2. Guarda. En minutos u horas, el dominio vuelve a mostrar «Próximamente» desde Netlify, que sigue igual que antes.
3. En Vercel → Settings → Domains puedes quitar `afrocaracolas.org`. No es obligatorio: sin DNS apuntando a Vercel, ahí no pasa nada.
4. El sitio nuevo sigue en https://afrocaracolas.vercel.app para corregir lo que haga falta.

Si ya borraste Netlify (paso 5), arrastra `docs/referencia/proximamente.html` (renombrado a `index.html` dentro de una carpeta) a https://app.netlify.com/drop, conecta el dominio a ese sitio nuevo y sigue sus instrucciones de DNS.

## Pendientes que conviene resolver antes del lanzamiento

- **Que lo que publique Gema llegue solo al sitio.** El sitio es estático: un cambio en el Studio solo aparece cuando Vercel vuelve a construir el sitio. Para que sea automático:
  1. En Vercel → Settings → Git → **Deploy Hooks**, crea uno para la rama de producción y copia su URL.
  2. En https://www.sanity.io/manage → proyecto → **API → Webhooks**, crea uno con esa URL, dataset `production` y disparador «Create, Update, Delete».

  Sin esto, después de cada cambio en el Studio hay que pulsar «Redeploy» en Vercel.
- **Analítica (opcional, apagada).** Ver la sección siguiente.

## Analítica de Vercel (si Alicia la aprueba)

El sitio ya está preparado, pero no carga nada mientras no se active. Para activarla:

1. Vercel → proyecto → **Analytics → Enable** (Web Analytics).
2. Vercel → Settings → Environment Variables: agrega `PUBLIC_ANALYTICS` = `true` para Production.
3. Redeploy.

Para apagarla, borra la variable y haz Redeploy.

Qué recoge Vercel Web Analytics, según su documentación:
- qué páginas se visitan y de qué sitio llegó la persona (referrer);
- país, navegador, sistema operativo y tipo de dispositivo.

No usa cookies ni guarda la IP. Cada visita se cuenta con un identificador temporal que se descarta en 24 horas, así que no sigue a nadie entre días ni entre sitios.

Aun así, conviene mencionarlo en el aviso de privacidad, por ejemplo: «Usamos estadísticas de visitas sin cookies, que no identifican a nadie».
