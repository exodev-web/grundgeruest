/*
 * Besucherstatistik mit Matomo (matomo.exodev.de), ohne Cookies, nur nach Zustimmung.
 * Wird von der Integration auf jeder Seite eingebunden, sobald src/einstellungen.json eine matomoId enthält.
 * Die Entscheidung des Besuchers liegt im localStorage; Links mit data-statistik-einstellungen öffnen den Hinweis erneut.
 */
export function statistik(siteId, matomoUrl) {
  const SCHLUESSEL = 'exodev-statistik';
  const lesen = () => {
    try {
      return localStorage.getItem(SCHLUESSEL);
    } catch {
      return null;
    }
  };
  const merken = (wert) => {
    try {
      localStorage.setItem(SCHLUESSEL, wert);
    } catch {
      /* ohne Speicher gilt die Wahl nur für diesen Seitenaufruf */
    }
  };

  let geladen = false;
  const laden = () => {
    if (geladen) return;
    geladen = true;
    const paq = (window._paq = window._paq || []);
    paq.push(['disableCookies']);
    paq.push(['trackPageView']);
    paq.push(['enableLinkTracking']);
    paq.push(['setTrackerUrl', matomoUrl + 'matomo.php']);
    paq.push(['setSiteId', String(siteId)]);
    const s = document.createElement('script');
    s.async = true;
    s.src = matomoUrl + 'matomo.js';
    document.head.appendChild(s);
  };

  const hinweis = () => {
    if (document.querySelector('.statistik-hinweis')) return;
    const box = document.createElement('div');
    box.className = 'statistik-hinweis';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Besucherstatistik');
    box.innerHTML =
      '<p><strong>Besucherstatistik</strong><br>Dürfen wir anonym zählen, wie diese Website genutzt wird? Wir verwenden dafür Matomo ohne Cookies auf einem eigenen Server von exodev; Daten gehen nicht an Dritte. Mehr in der <a href="/datenschutz/">Datenschutzerklärung</a>.</p>' +
      '<div class="statistik-hinweis__knoepfe"><button type="button" data-wahl="nein">Ablehnen</button><button type="button" data-wahl="ja">Zustimmen</button></div>';
    box.addEventListener('click', (e) => {
      const knopf = e.target.closest('[data-wahl]');
      if (!knopf) return;
      const wahl = knopf.getAttribute('data-wahl');
      merken(wahl);
      box.remove();
      if (wahl === 'ja') laden();
      else if (geladen && window._paq) window._paq.push(['optUserOut']);
    });
    document.body.appendChild(box);
    box.querySelector('[data-wahl="ja"]').focus();
  };

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-statistik-einstellungen]')) {
      e.preventDefault();
      hinweis();
    }
  });

  const wahl = lesen();
  if (wahl === 'ja') laden();
  else if (wahl !== 'nein') hinweis();
}
