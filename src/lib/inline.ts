// Wandelt kurze Texte aus dem Frontmatter in sicheres HTML um.
// Unterstützt nur **fett** und [[Platzhalter]] – mehr braucht ein Abschnitt nicht, und die KI kann so nichts kaputt machen.
export function inline(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[\[(.+?)\]\]/g, '<span class="platzhalter" title="Platzhalter">$1</span>');
}

// Enthält ein Text einen [[Platzhalter]]?
export function hatPlatzhalter(text: string): boolean {
  return /\[\[.+?\]\]/.test(text);
}

// "termin" ist ein Kurzname für den Link zur Terminbuchung aus site.json.
export function resolveLink(link: string, terminLink: string): string {
  return link === 'termin' ? terminLink : link;
}

export function isExternal(link: string): boolean {
  return /^https?:\/\//.test(link);
}
