// Hintergrund eines Abschnitts: feste Varianten, Standard je Blocktyp.
const standardHintergrund: Record<string, string> = { schritte: 'hell', stimmen: 'hell' };

export function abschnittKlasse(b: { typ: string; hintergrund?: string }, extra = ''): string {
  return ['abschnitt', `abschnitt--${b.hintergrund ?? standardHintergrund[b.typ] ?? 'weiss'}`, extra].filter(Boolean).join(' ');
}
