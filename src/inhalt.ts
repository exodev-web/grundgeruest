import { defineCollection } from "astro:content";
import { existsSync } from "node:fs";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";

/*
 * Inhaltsmodell des exodev-Grundgerüsts. Kundenseiten binden es in src/content.config.ts ein:
 *
 *   import { grundgeruestCollections } from '@exodev/grundgeruest/inhalt';
 *   export const collections = grundgeruestCollections();
 *
 * Die Zentrale (zentrale.exodev.de) spiegelt dieses Modell im InhaltsValidator und im KI-Prompt.
 *
 * Alle Inhalte liegen unter src/content und sind von Layout und Design getrennt.
 * Die KI (und Menschen) ändern ausschließlich Dateien in src/content.
 *
 * - site.json      Globale Angaben: Name, Kontakt, Navigation, Suchmaschinen-Einstellung
 * - seiten/*.md    Eine Datei pro Seite. Strukturierte Abschnitte im Frontmatter (blocks),
 *                  freier Text (z. B. Impressum) im Markdown-Teil darunter.
 */

const button = z.object({
  text: z.string(),
  link: z.string(),
  stil: z.enum(["primaer", "sekundaer"]).default("primaer"),
});

// Bilder liegen unter public/bilder/ (auch in Unterordnern) und werden mit /bilder/<pfad> referenziert.
// src "platzhalter" zeigt einen sichtbaren Platzhalter; alt beschreibt dann, welches Foto fehlt.
const bild = z.object({
  src: z
    .string()
    .regex(
      /^(\/bilder\/(?!.*\.\.)[a-z0-9._\/-]+|platzhalter)$/i,
      'Bilder müssen unter /bilder/ liegen oder "platzhalter" sein',
    ),
  alt: z.string(),
});

// Feste Varianten statt freier Gestaltung: Seiten bleiben im Design des Kunden.
const hintergrund = z.enum(["weiss", "hell", "dunkel", "akzent"]).optional();

const standardBausteine = [
  z.object({
    typ: z.literal("hero"),
    titel: z.string(),
    text: z.string().optional(),
    bild: bild.optional(),
    buttons: z.array(button).default([]),
  }),
  z.object({
    typ: z.literal("karten"),
    hintergrund,
    titel: z.string().optional(),
    karten: z.array(
      z.object({
        titel: z.string(),
        text: z.string(),
        bild: bild.optional(),
        link: button.optional(),
      }),
    ),
  }),
  z.object({
    typ: z.literal("schritte"),
    hintergrund,
    titel: z.string().optional(),
    schritte: z.array(z.object({ titel: z.string(), text: z.string() })),
  }),
  z.object({
    typ: z.literal("liste"),
    hintergrund,
    titel: z.string().optional(),
    einleitung: z.string().optional(),
    punkte: z.array(z.string()),
    hinweis: z.string().optional(),
    bild: bild.optional(),
    bildPosition: z.enum(["links", "rechts"]).default("rechts"),
  }),
  z.object({
    typ: z.literal("text"),
    hintergrund,
    titel: z.string().optional(),
    text: z.string(),
    bild: bild.optional(),
    bildPosition: z.enum(["oben", "links", "rechts"]).default("oben"),
  }),
  z.object({
    typ: z.literal("kontakt"),
    hintergrund,
    titel: z.string().optional(),
  }),
  z.object({
    typ: z.literal("cta"),
    titel: z.string(),
    text: z.string().optional(),
    button: button,
  }),
  z.object({
    typ: z.literal("faq"),
    hintergrund,
    titel: z.string().optional(),
    fragen: z.array(z.object({ frage: z.string(), antwort: z.string() })),
  }),
  z.object({
    typ: z.literal("stimmen"),
    hintergrund,
    titel: z.string().optional(),
    stimmen: z.array(
      z.object({
        zitat: z.string(),
        name: z.string(),
        rolle: z.string().optional(),
      }),
    ),
  }),
  z.object({
    typ: z.literal("zahlen"),
    hintergrund,
    titel: z.string().optional(),
    zahlen: z.array(z.object({ wert: z.string(), text: z.string() })),
  }),
  z.object({
    typ: z.literal("galerie"),
    hintergrund,
    titel: z.string().optional(),
    text: z.string().optional(),
    bilder: z.array(bild),
  }),
  // Listen aus den Sammlungen (src/content/projekte, news, stellen)
  z.object({
    typ: z.literal("projekte"),
    hintergrund,
    titel: z.string().optional(),
    anzahl: z.number().int().positive().optional(),
    kategorie: z.string().optional(),
    button: button.optional(),
  }),
  z.object({
    typ: z.literal("news"),
    hintergrund,
    titel: z.string().optional(),
    anzahl: z.number().int().positive().optional(),
    button: button.optional(),
  }),
  // Kontaktformular; Ziel-Adresse kommt aus src/einstellungen.json (pflegt die Zentrale)
  z.object({
    typ: z.literal("formular"),
    hintergrund,
    titel: z.string().optional(),
    text: z.string().optional(),
    telefon: z.boolean().default(true),
    button: z.string().default("Nachricht senden"),
  }),
  z.object({
    typ: z.literal("stellen"),
    hintergrund,
    titel: z.string().optional(),
    text: z.string().optional(),
    leer: z.string().optional(),
  }),
] as const;

// Datumsangaben als JJJJ-MM-TT; YAML-Datumswerte werden ebenfalls akzeptiert.
const datum = z.coerce.date();

export { bild, button, hintergrund, z };

export interface GrundgeruestOptionen {
  /** Sonderbausteine eines Kunden, jeweils z.object({ typ: z.literal('…'), … }) */
  zusatzBausteine?: z.ZodObject<any>[];
}

export function grundgeruestCollections(optionen: GrundgeruestOptionen = {}) {
  const block = z.discriminatedUnion("typ", [
    ...standardBausteine,
    ...(optionen.zusatzBausteine ?? []),
  ] as any);

  const seiten = defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/seiten" }),
    schema: z.object({
      titel: z.string(),
      beschreibung: z.string(),
      reihenfolge: z.number().default(100),
      inNavigation: z.boolean().default(false),
      navigationsTitel: z.string().optional(),
      blocks: z.array(block).default([]),
    }),
  });

  // Sammlungen: je Eintrag eine Datei, Detailseite unter /projekte/<datei>/ usw.
  // Der Text des Eintrags steht im Markdown-Teil unter dem Frontmatter.
  const projekte = defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/projekte" }),
    schema: z.object({
      titel: z.string(),
      ort: z.string().optional(),
      datum: datum,
      // Anzeige statt Datum, z. B. „Frühjahr 2022“ (datum dient dann nur der Sortierung)
      zeitraum: z.string().optional(),
      kategorie: z.string().optional(),
      beschreibung: z.string().optional(),
      bilder: z.array(bild).default([]),
    }),
  });

  const news = defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/news" }),
    schema: z.object({
      titel: z.string(),
      datum: datum,
      teaser: z.string().optional(),
      bild: bild.optional(),
      bilder: z.array(bild).default([]),
    }),
  });

  const stellen = defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/stellen" }),
    schema: z.object({
      titel: z.string(),
      teaser: z.string().optional(),
      aktiv: z.boolean().default(true),
      reihenfolge: z.number().default(100),
    }),
  });

  const site = defineCollection({
    loader: file("./src/content/site.json"),
    schema: z.object({
      name: z.string(),
      unterzeile: z.string(),
      noindex: z.boolean().default(false),
      telefon: z.string(),
      telefonLink: z.string(),
      whatsapp: z.string().optional(),
      email: z.string(),
      adresse: z.object({
        strasse: z.string(),
        plz: z.string(),
        ort: z.string(),
      }),
      terminLink: z.string(),
      footerLinks: z.array(z.object({ text: z.string(), link: z.string() })),
      logo: z.object({ src: z.string(), alt: z.string() }).optional(),
    oeffnungszeiten: z.array(z.string()).default([]),
    social: z.array(z.object({ name: z.string(), link: z.string() })).default([]),
    }),
  });

  // Sammlungen nur anmelden, wenn die Website sie nutzt (Ordner vorhanden).
  const vorhanden = (ordner: string) => existsSync(`./src/content/${ordner}`);
  return {
    seiten,
    site,
    ...(vorhanden("projekte") ? { projekte } : {}),
    ...(vorhanden("news") ? { news } : {}),
    ...(vorhanden("stellen") ? { stellen } : {}),
  };
}
