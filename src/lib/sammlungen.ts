import { getCollection } from 'astro:content';

// Helfer für die Sammlungen projekte, news und stellen.

export async function projekteLaden(kategorie?: string) {
  const alle = await getCollection('projekte');
  return alle
    .filter((p) => !kategorie || p.data.kategorie === kategorie)
    .sort((a, b) => b.data.datum.getTime() - a.data.datum.getTime());
}

export async function newsLaden() {
  return (await getCollection('news')).sort((a, b) => b.data.datum.getTime() - a.data.datum.getTime());
}

export async function stellenLaden() {
  return (await getCollection('stellen'))
    .filter((s) => s.data.aktiv)
    .sort((a, b) => a.data.reihenfolge - b.data.reihenfolge || a.data.titel.localeCompare(b.data.titel, 'de'));
}

export function datumLang(d: Date): string {
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' });
}

export function monatJahr(d: Date): string {
  return d.toLocaleDateString('de-DE', { month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' });
}

// Kurzer Anreißer aus dem Markdown-Text, falls kein teaser gesetzt ist.
export function anreisser(text: string | undefined, laenge = 220): string {
  const rein = (text ?? '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(#{1,6}|[-*+]|>|\d+\.)\s+/gm, '')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return rein.length > laenge ? rein.slice(0, laenge).replace(/\s+\S*$/, '') + ' …' : rein;
}
