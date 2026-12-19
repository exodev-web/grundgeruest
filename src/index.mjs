/*
 * exodev-Grundgerüst als Astro-Integration.
 *
 * Kundenseite, astro.config.mjs:
 *
 *   import grundgeruest from '@exodev/grundgeruest';
 *   export default defineConfig({
 *     integrations: [grundgeruest({
 *       stil: './src/design.css',                          // Farben, Schrift, eigene Styles
 *       layout: './src/Layout.astro',                      // optional: eigenes Layout (individuelles Design)
 *       bausteine: { hero: './src/bausteine/Hero.astro' }, // optional: Bausteine ersetzen oder Sonderbausteine ergänzen
 *     })],
 *   });
 *
 * Die Integration legt die Seiten-Route (/[...slug]) und robots.txt an. Inhalte kommen aus
 * src/content (siehe inhalt.ts), das Design bleibt beim Kunden.
 *
 * src/einstellungen.json pflegt nur die Zentrale (nicht die KI), z. B. { "matomoId": 7 }.
 * Mit matomoId wird die Besucherstatistik samt Zustimmungshinweis auf allen Seiten eingebunden.
 */
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const MATOMO_URL = 'https://matomo.exodev.de/';

/**
 * @typedef {object} Optionen
 * @property {string | string[]} [stil] CSS-Dateien des Kunden, relativ zum Projekt; werden nach den Basis-Styles geladen.
 * @property {string} [layout] Eigenes Layout (Props: titel, beschreibung, site; Inhalt über <slot />).
 * @property {Record<string, string>} [bausteine] Blocktyp => Astro-Komponente (Props: b, i, site). Ersetzt Standard-Bausteine oder ergänzt Sonderbausteine.
 */

const VIRTUELL = 'virtual:exodev-grundgeruest';

/**
 * @param {Optionen} [optionen]
 * @returns {import('astro').AstroIntegration}
 */
export default function grundgeruest(optionen = {}) {
  const paket = path.dirname(fileURLToPath(import.meta.url));

  return {
    name: '@exodev/grundgeruest',
    hooks: {
      'astro:config:setup': ({ config, injectRoute, injectScript, updateConfig }) => {
        const wurzel = fileURLToPath(config.root);
        const einstellungsDatei = path.join(wurzel, 'src', 'einstellungen.json');
        const einstellungenRoh = fs.existsSync(einstellungsDatei) ? fs.readFileSync(einstellungsDatei, 'utf8') : '';
        const einstellungen = einstellungenRoh ? JSON.parse(einstellungenRoh) : {};
        // Kennung der Einstellungen: die Zentrale erkennt daran, wann neue Einstellungen online sind
        const kennung = einstellungenRoh ? createHash('sha256').update(einstellungenRoh).digest('hex').slice(0, 16) : null;
        const matomoId = Number.isInteger(einstellungen.matomoId) && einstellungen.matomoId > 0 ? einstellungen.matomoId : null;
        const absolut = (/** @type {string} */ p) => JSON.stringify(path.resolve(wurzel, p));

        /** @type {string[]} */
        const zeilen = [];
        for (const css of [optionen.stil ?? []].flat()) {
          zeilen.push(`import ${absolut(css)};`);
        }
        zeilen.push(`export { default as Layout } from ${optionen.layout ? absolut(optionen.layout) : JSON.stringify(path.join(paket, 'Layout.astro'))};`);
        const eintraege = Object.entries(optionen.bausteine ?? {});
        eintraege.forEach(([, datei], n) => zeilen.push(`import B${n} from ${absolut(datei)};`));
        zeilen.push(`export const bausteine = { ${eintraege.map(([typ], n) => `${JSON.stringify(typ)}: B${n}`).join(', ')} };`);
        const formular = typeof einstellungen.formular === 'string' && /^https:\/\/[a-z0-9.-]+\/f\/[a-f0-9]{24}$/.test(einstellungen.formular) ? einstellungen.formular : null;
        zeilen.push(`export const einstellungen = ${JSON.stringify({ matomoId, formular, kennung })};`);
        const code = zeilen.join('\n');

        if (matomoId) {
          injectScript(
            'page',
            `import { statistik } from ${JSON.stringify(path.join(paket, 'statistik.js'))}; statistik(${matomoId}, ${JSON.stringify(MATOMO_URL)});`,
          );
        }

        updateConfig({
          vite: {
            plugins: [
              {
                name: 'exodev-grundgeruest',
                resolveId: (/** @type {string} */ id) => (id === VIRTUELL ? '\0' + VIRTUELL : undefined),
                load: (/** @type {string} */ id) => (id === '\0' + VIRTUELL ? code : undefined),
              },
            ],
          },
        });

        injectRoute({ pattern: '/[...slug]', entrypoint: path.join(paket, 'seite.astro') });
        injectRoute({ pattern: '/robots.txt', entrypoint: path.join(paket, 'robots.txt.ts') });
        // Detailseiten der Sammlungen; Übersichten sind normale Seiten (projekte.md, news.md, stellenanzeigen.md)
        const sammlung = (/** @type {string} */ ordner) => fs.existsSync(path.join(wurzel, 'src', 'content', ordner));
        if (sammlung('projekte')) injectRoute({ pattern: '/projekte/[slug]', entrypoint: path.join(paket, 'route-projekte.astro') });
        if (sammlung('news')) injectRoute({ pattern: '/news/[slug]', entrypoint: path.join(paket, 'route-news.astro') });
        if (sammlung('stellen')) injectRoute({ pattern: '/stellenanzeigen/[slug]', entrypoint: path.join(paket, 'route-stellen.astro') });
      },
    },
  };
}
