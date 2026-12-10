import { getCollection } from 'astro:content';

// Globale Angaben aus src/content/site.json (genau ein Eintrag pro Website).
export async function siteDaten() {
  const [eintrag] = await getCollection('site');
  if (!eintrag) throw new Error('src/content/site.json fehlt oder ist leer');
  return eintrag.data;
}
