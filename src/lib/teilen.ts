// Vorschaubild und Adresse für Link-Vorschauen (WhatsApp, Facebook, LinkedIn …).

type Bild = { src: string; alt: string };

/** Erstes echtes Bild (kein Platzhalter) in beliebig verschachtelten Daten. */
export function erstesBild(daten: unknown): Bild | undefined {
  if (!daten || typeof daten !== 'object') return undefined;
  const o = daten as Record<string, unknown>;
  if (typeof o.src === 'string' && typeof o.alt === 'string') {
    return o.src !== 'platzhalter' ? (o as Bild) : undefined;
  }
  for (const wert of Array.isArray(daten) ? daten : Object.values(o)) {
    const b = erstesBild(wert);
    if (b) return b;
  }
  return undefined;
}

/**
 * Basisadresse des aktuellen Builds. Coolify setzt bei Vorschauen COOLIFY_URL auf die Vorschau-Adresse;
 * so zeigt die Link-Vorschau auch Bilder, die es nur in der Vorschau gibt.
 */
export function basisUrl(site: URL | undefined): string {
  const coolify = (process.env.COOLIFY_URL ?? '').split(',')[0]?.trim();
  return (coolify || site?.origin || '').replace(/\/$/, '');
}
