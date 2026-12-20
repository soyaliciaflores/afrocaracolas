// @ts-check

import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import { SITE_URL } from './src/consts';

// Sin Sanity el sitio se construiría vacío: mejor fallar con un mensaje claro.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const faltan = ['SANITY_PROJECT_ID', 'SANITY_DATASET'].filter((nombre) => !env[nombre]);
if (faltan.length > 0) {
	throw new Error(
		`Faltan variables de entorno de Sanity: ${faltan.join(', ')}.\n` +
			'Defínelas en .env.local (en tu computadora) o en Vercel → Settings → Environment Variables.\n' +
			'Valores: SANITY_PROJECT_ID=zw44t9i9 y SANITY_DATASET=production. Ver README.md.',
	);
}
if (!/^[a-z0-9-]+$/.test(env.SANITY_PROJECT_ID) || !/^~?[a-z0-9_-]{1,64}$/.test(env.SANITY_DATASET)) {
	throw new Error(
		'Las variables de Sanity tienen un formato no válido:\n' +
			`  SANITY_PROJECT_ID=${JSON.stringify(env.SANITY_PROJECT_ID)}\n` +
			`  SANITY_DATASET=${JSON.stringify(env.SANITY_DATASET)}\n` +
			'Deben ser exactamente zw44t9i9 y production: en minúsculas, sin comillas ni espacios.',
	);
}

// Al terminar el build, falla si alguna página muestra una marca de «Textos del sitio» sin cambiar
// (por ejemplo «Apoya el eje {eje}»): así un error en rellenar() no llega a publicarse.
const MARCAS = /\{(?:eje|numero|total|red|anio|fecha|hashtag|documento)\}/;
function revisarMarcas() {
	return {
		name: 'revisar-marcas',
		hooks: {
			'astro:build:done': async ({ dir }) => {
				const raiz = fileURLToPath(dir);
				const archivos = (await readdir(raiz, { recursive: true })).filter((f) => f.endsWith('.html'));
				const errores = [];
				for (const archivo of archivos) {
					// Solo el texto visible: sin <script> ni <style>.
					const html = (await readFile(join(raiz, archivo), 'utf8')).replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
					for (const [, texto] of html.matchAll(/>([^<]*)</g)) {
						if (MARCAS.test(texto)) errores.push(`  ${relative(raiz, join(raiz, archivo))}: «${texto.trim()}»`);
					}
				}
				if (errores.length > 0) {
					throw new Error(`Hay marcas sin reemplazar en ${errores.length} lugar(es):\n${errores.slice(0, 20).join('\n')}`);
				}
			},
		},
	};
}

// https://astro.build/config
// Las redirecciones viven en vercel.json (301 reales).
export default defineConfig({
	// La URL base sale de una sola constante (src/consts.ts).
	site: SITE_URL,
	// Direcciones sin barra final, igual que los enlaces del sitio (vercel.json redirige las que la traen).
	trailingSlash: 'never',
	integrations: [sitemap(), revisarMarcas()],
	i18n: {
		locales: ['es', 'en'],
		defaultLocale: 'es',
		routing: {
			prefixDefaultLocale: false,
		},
	},
});
