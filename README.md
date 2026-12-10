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

## Design-Stufen

- **Baukasten:** nur `stil` mit Farben und Schrift (CSS-Variablen aus `basis.css`).
- **Individuelles Design:** eigenes `layout` und eigene Darstellung einzelner Bausteine; Inhaltsmodell unverändert, die KI arbeitet wie gewohnt.
- **Sonderbausteine:** zusätzliche Blocktypen über `zusatzBausteine` und `bausteine`. Die Zentrale braucht dafür eine Zusatzbeschreibung für die KI.

Regel: Kein Text steht fest im Design. Alles, was der Kunde per WhatsApp ändern können soll, gehört in `src/content`.

Props der Bausteine: `b` (Block aus dem Frontmatter), `i` (Position auf der Seite), `site` (site.json). Props des Layouts: `titel`, `beschreibung`, `site`, Inhalt über `<slot />`.
