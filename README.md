# @exodev/grundgeruest

Gemeinsames Grundgerüst aller exodev-Kundenwebsites, die per WhatsApp gepflegt werden (Steuerzentrale: zentrale.exodev.de).

Enthält das Inhaltsmodell (`src/content/site.json`, `src/content/seiten/*.md`), die Bausteine, die Seiten-Route und die Basis-Styles. Das Design bleibt in der Kundenseite.

## Einbinden

`astro.config.mjs`:

```js
import grundgeruest from '@exodev/grundgeruest';

export default defineConfig({
  integrations: [
    grundgeruest({
      stil: './src/design.css',                          // Farben, Schrift, eigene Styles
      layout: './src/Layout.astro',                      // optional, individuelles Design
      bausteine: { hero: './src/bausteine/Hero.astro' }, // optional, Bausteine ersetzen oder Sonderbausteine ergänzen
    }),
  ],
});
```

`src/content.config.ts`:

```ts
import { grundgeruestCollections, z } from '@exodev/grundgeruest/inhalt';

export const collections = grundgeruestCollections({
  // optional: Sonderbausteine dieses Kunden
  zusatzBausteine: [z.object({ typ: z.literal('projekte'), projekte: z.array(z.object({ titel: z.string() })) })],
});
```

## Sammlungen: Projekte, News, Stellen

Optional, aktiv sobald der Ordner existiert:

- `src/content/projekte/*.md` → Detailseiten `/projekte/<datei>/`, Liste mit Baustein `projekte` (titel, anzahl, kategorie, button)
- `src/content/news/*.md` → `/news/<datei>/`, Baustein `news` (titel, anzahl, button)
- `src/content/stellen/*.md` → `/stellenanzeigen/<datei>/`, Baustein `stellen` (titel, text, leer)

Der Text eines Eintrags steht im Markdown-Teil. Übersichtsseiten sind normale Seiten (`projekte.md`, `news.md`, `stellenanzeigen.md`) mit dem jeweiligen Baustein. Detailseiten lassen sich über `bausteine: { 'projekt-detail' | 'news-detail' | 'stelle-detail': … }` ersetzen.

`site.json` kennt zusätzlich `oeffnungszeiten` (Liste von Zeilen) und `social` ([{ name, link }]). In Texten sind Links als `[Text](https://…)` erlaubt.

## Kontaktformular

Baustein `formular` (titel, text, telefon, button). Die Anfragen gehen an den Formular-Dienst von exodev (`formulare.exodev.de`, Teil der Zentrale), der sie per E-Mail an den Kunden schickt – auf der Website läuft kein Server-Code. Die Formular-Adresse schreibt die Zentrale als `formular` in `src/einstellungen.json`, sobald dort ein Empfänger hinterlegt ist; ohne sie zeigt der Baustein nur Telefon und E-Mail. Ergebnis-Meldungen erscheinen ohne JavaScript über `#formular-gesendet`, `#formular-fehler` und `#formular-wartung`.

## Besucherstatistik

Optional über Matomo (matomo.exodev.de) ohne Cookies und nur nach Zustimmung. Aktiv, sobald `src/einstellungen.json` eine `matomoId` enthält; diese Datei schreibt nur die Zentrale. Der Hinweis erscheint dann auf allen Seiten; eigene Layouts brauchen einen Link oder Button mit `data-statistik-einstellungen`, damit Besucher ihre Wahl ändern können (das Standard-Layout hat ihn im Fuß).

## Design-Stufen

- **Baukasten:** nur `stil` mit Farben und Schrift (CSS-Variablen aus `basis.css`).
- **Individuelles Design:** eigenes `layout` und eigene Darstellung einzelner Bausteine; Inhaltsmodell unverändert, die KI arbeitet wie gewohnt.
- **Sonderbausteine:** zusätzliche Blocktypen über `zusatzBausteine` und `bausteine`. Die Zentrale braucht dafür eine Zusatzbeschreibung für die KI.

Regel: Kein Text steht fest im Design. Alles, was der Kunde per WhatsApp ändern können soll, gehört in `src/content`.

Props der Bausteine: `b` (Block aus dem Frontmatter), `i` (Position auf der Seite), `site` (site.json). Props des Layouts: `titel`, `beschreibung`, `site`, Inhalt über `<slot />`.
