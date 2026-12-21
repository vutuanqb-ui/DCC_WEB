/* Bereich für Betriebe (web/doanh-nghiep-duc) – Impressum einer Firmenwebseite lesen und Stammdaten herausziehen.
   Ohne Abhängigkeiten, Node 18+. Wird von der Serverfunktion api/impressum.js geladen (dieselbe Funktion läuft auf Vercel
   und im lokalen Server tools/lokal.mjs). Prüfungen ohne Netz: node kiem/doanh-nghiep/test-impressum.mjs

   Grundsatz: Es wird nur zurückgegeben, was wörtlich im Text steht. Nichts wird geraten oder ergänzt.
   Sicherheit: nur http/https, keine IP-Adressen, keine internen Namen, höchstens 3 Weiterleitungen (jede wird neu geprüft),
   8 Sekunden je Abruf, höchstens 600 KB, nur text/html, keine Cookies. Die Seite selbst wird nie zurückgegeben. */

export const UA = 'Betriebsformular/1.0 (Impressum-Abfrage)';
const MAX_BYTES = 600 * 1024;
const TIMEOUT_MS = 8000;
const GESAMT_MS = 26000;
const MAX_REDIRECTS = 3;

/* ======================= Adresse prüfen ======================= */

const TLD_GESPERRT = ['local', 'localhost', 'internal', 'intranet', 'lan', 'home', 'corp', 'test', 'example', 'invalid', 'onion', 'arpa', 'localdomain'];

/* Gibt ein URL-Objekt zurück oder null, wenn die Adresse nicht abgerufen werden darf. */
export function pruefeUrl(u) {
  let url;
  try { url = u instanceof URL ? u : new URL(String(u)); } catch (e) { return null; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (url.username || url.password) return null;
  if (url.port && !((url.protocol === 'http:' && url.port === '80') || (url.protocol === 'https:' && url.port === '443'))) return null;
  const h = url.hostname.toLowerCase().replace(/\.$/, '');
  if (!h || h.length > 253) return null;
  if (h.indexOf(':') >= 0 || h.charAt(0) === '[') return null;                 // IPv6
  if (/^[0-9.]+$/.test(h) || /^0x[0-9a-f]+$/i.test(h)) return null;            // IPv4, auch dezimal/hexadezimal
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(h)) return null;
  const tld = h.slice(h.lastIndexOf('.') + 1);
  if (!/^([a-z]{2,24}|xn--[a-z0-9-]{2,40})$/.test(tld)) return null;
  if (TLD_GESPERRT.indexOf(tld) >= 0) return null;
  if (h === 'localhost' || /(^|\.)localhost$/.test(h)) return null;
  return url;
}

/* Private, interne oder nicht öffentliche IP-Adresse? (für die Prüfung der Namensauflösung) */
export function privateAdresse(ip) {
  const s = String(ip || '').toLowerCase().replace(/^\[|\]$/g, '');
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s);
  if (v4) {
    const a = [+v4[1], +v4[2]];
    return a[0] === 0 || a[0] === 10 || a[0] === 127 || (a[0] === 100 && a[1] >= 64 && a[1] <= 127) || (a[0] === 169 && a[1] === 254) ||
      (a[0] === 172 && a[1] >= 16 && a[1] <= 31) || (a[0] === 192 && a[1] === 168) || (a[0] === 192 && a[1] === 0) ||
      (a[0] === 198 && (a[1] === 18 || a[1] === 19)) || a[0] >= 224;
  }
  if (s.indexOf(':') < 0) return true;                                           // weder IPv4 noch IPv6: nicht abrufen
  const m4 = /^(?:::ffff:|64:ff9b::)(\d{1,3}(?:\.\d{1,3}){3})$/.exec(s);         // IPv4 in IPv6 verpackt
  if (m4) return privateAdresse(m4[1]);
  if (/^::ffff:/.test(s)) return true;
  return s === '::' || s === '::1' || /^f[cd]/.test(s) || /^fe[89ab]/.test(s) || /^ff/.test(s);
}

/* Prüfung der Namensauflösung über DNS-over-HTTPS (für Cloudflare, wo es kein dns.lookup gibt).
   false, sobald eine der Adressen privat ist. Ist die Abfrage selbst nicht möglich, entscheidet der Abruf. */
export function dohPruefung(fetchImpl) {
  const merk = {};
  const frage = async (host, typ) => {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 3000);
    try {
      const res = await fetchImpl('https://cloudflare-dns.com/dns-query?name=' + encodeURIComponent(host) + '&type=' + typ, { headers: { Accept: 'application/dns-json' }, signal: ac.signal });
      if (!res.ok) return [];
      const j = await res.json();
      return (j && Array.isArray(j.Answer) ? j.Answer : []).filter(a => a && (a.type === 1 || a.type === 28)).map(a => String(a.data));
    } catch (e) { return []; } finally { clearTimeout(t); }
  };
  return host => {
    if (!merk[host]) merk[host] = Promise.all([frage(host, 'A'), frage(host, 'AAAA')]).then(r => !r[0].concat(r[1]).some(privateAdresse));
    return merk[host];
  };
}

/* Eingabe des Kunden ("www.gasthaus-xyz.de", "https://xyz.de/kontakt") → { basis, pfad } oder null */
export function normalisiere(eingabe) {
  let s = String(eingabe == null ? '' : eingabe).trim().replace(/\s+/g, '');
  if (!s || s.length > 200) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^https?:\/\//i.test(s)) return null;  // mailto:, javascript:, ftp: …
  const ohneSchema = !/^https?:\/\//i.test(s);
  if (ohneSchema) s = 'https://' + s;
  const url = pruefeUrl(s);
  if (!url) return null;
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  return { host, schema: ohneSchema ? '' : url.protocol, pfad: url.pathname && url.pathname !== '/' ? url.pathname : '' };
}

/* ======================= Abruf ======================= */

class Fehler extends Error {
  constructor(code, info) { super(code); this.code = code; this.info = info || ''; }
}

async function liesBegrenzt(res) {
  if (!res.body || !res.body.getReader) {
    const buf = new Uint8Array(await res.arrayBuffer());
    return buf.length > MAX_BYTES ? buf.slice(0, MAX_BYTES) : buf;
  }
  const reader = res.body.getReader();
  const teile = []; let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (n + value.length >= MAX_BYTES) { teile.push(value.slice(0, MAX_BYTES - n)); n = MAX_BYTES; try { await reader.cancel(); } catch (e) { /* schon beendet */ } break; }
    teile.push(value); n += value.length;
  }
  const out = new Uint8Array(n); let o = 0;
  for (const t of teile) { out.set(t, o); o += t.length; }
  return out;
}

function dekodiere(bytes, contentType) {
  let cs = (/charset\s*=\s*["']?([\w-]+)/i.exec(contentType || '') || [])[1] || '';
  if (!cs) {
    const kopf = new TextDecoder('latin1').decode(bytes.slice(0, 2048));
    cs = (/<meta[^>]+charset\s*=\s*["']?([\w-]+)/i.exec(kopf) || [])[1] || 'utf-8';
  }
  try { return new TextDecoder(cs).decode(bytes); } catch (e) { return new TextDecoder('utf-8').decode(bytes); }
}

/* Eine Seite holen. Weiterleitungen werden von Hand verfolgt und jedes Ziel neu geprüft. */
async function holeSeite(start, fetchImpl, opt, frist, skript) {
  let url = pruefeUrl(start);
  if (!url) throw new Fehler('gesperrt');
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    if (opt && opt.hostPruefung && !(await opt.hostPruefung(url.hostname))) throw new Fehler('gesperrt');
    const rest = frist - Date.now();
    if (rest < 500) throw new Fehler('zeit');
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), Math.min(TIMEOUT_MS, rest));
    try {
      let res;
      try {
        res = await fetchImpl(url.href, {
          method: 'GET', redirect: 'manual', signal: ac.signal,
          headers: { 'User-Agent': UA, 'Accept': skript ? 'application/javascript,text/javascript,application/json;q=0.9,*/*;q=0.1' : 'text/html,application/xhtml+xml;q=0.9', 'Accept-Language': 'de-DE,de;q=0.9' }
        });
      } catch (e) { throw new Fehler('netz', String(e && e.message || e)); }
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        try { if (res.body && res.body.cancel) await res.body.cancel(); } catch (e) { /* egal */ }
        if (!loc) throw new Fehler('status', String(res.status));
        let ziel = null;
        try { ziel = pruefeUrl(new URL(loc, url)); } catch (e) { ziel = null; }
        if (!ziel) throw new Fehler('gesperrt');
        url = ziel;
        continue;
      }
      if (res.status !== 200) {
        try { if (res.body && res.body.cancel) await res.body.cancel(); } catch (e) { /* egal */ }
        throw new Fehler('status', String(res.status));
      }
      const ct = res.headers.get('content-type') || '';
      if (!(skript ? /^\s*(application|text)\/(x-)?(javascript|ecmascript|json)\b/i : /^\s*(text\/html|application\/xhtml\+xml)\b/i).test(ct)) {
        try { if (res.body && res.body.cancel) await res.body.cancel(); } catch (e) { /* egal */ }
        throw new Fehler('typ', ct);
      }
      let bytes;
      try { bytes = await liesBegrenzt(res); } catch (e) { throw new Fehler('netz', String(e && e.message || e)); }
      url.hash = '';
      return { url: url.href, html: dekodiere(bytes, ct) };
    } finally { clearTimeout(t); }
  }
  throw new Fehler('weiterleitung');
}

/* ======================= HTML → Text ======================= */

const ENT = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ensp: ' ', emsp: ' ', thinsp: ' ', shy: '', zwnj: '', zwj: '',
  auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß',
  eacute: 'é', egrave: 'è', ecirc: 'ê', aacute: 'á', agrave: 'à', acirc: 'â', iacute: 'í', oacute: 'ó', uacute: 'ú',
  ccedil: 'ç', ntilde: 'ñ', Eacute: 'É', ograve: 'ò', igrave: 'ì', ugrave: 'ù',
  ndash: '–', mdash: '—', middot: '·', bull: '•', hellip: '…', copy: '©', reg: '®', trade: '™', sect: '§', euro: '€',
  laquo: '«', raquo: '»', bdquo: '„', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', sbquo: '‚',
  commat: '@', period: '.', colon: ':', plus: '+', lpar: '(', rpar: ')', sol: '/', hyphen: '-', dash: '-', comma: ',', num: '#', lowbar: '_'
};
/* Buchstaben mit Akzent (&scaron; &Ccedil; &oslash; …), damit Namen nicht mitten im Wort abbrechen */
(function () {
  const AKZENT = { grave: '\u0300', acute: '\u0301', circ: '\u0302', tilde: '\u0303', uml: '\u0308', ring: '\u030A', cedil: '\u0327', caron: '\u030C', macr: '\u0304', breve: '\u0306', dot: '\u0307', ogon: '\u0328', dblac: '\u030B' };
  'AaCcDdEeGgIiLlNnOoRrSsTtUuYyZz'.split('').forEach(b => Object.keys(AKZENT).forEach(k => {
    const z = (b + AKZENT[k]).normalize('NFC');
    if (z.length === 1 && !Object.prototype.hasOwnProperty.call(ENT, b + k)) ENT[b + k] = z;
  }));
  Object.assign(ENT, { oslash: 'ø', Oslash: 'Ø', aelig: 'æ', AElig: 'Æ', oelig: 'œ', OElig: 'Œ', eth: 'ð', ETH: 'Ð', thorn: 'þ', THORN: 'Þ', lstrok: 'ł', Lstrok: 'Ł', dstrok: 'đ', Dstrok: 'Đ', inodot: 'ı', acute: '´', grave: '`', rsquor: '’' });
})();
function entitaeten(s) {
  return s.replace(/&(#[xX][0-9a-fA-F]{1,6}|#\d{1,7}|[a-zA-Z][a-zA-Z0-9]{1,10});/g, (m, e) => {
    if (e.charAt(0) === '#') {
      const n = e.charAt(1).toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      if (!(n > 0 && n < 0x110000) || (n >= 0xD800 && n <= 0xDFFF)) return ' ';
      try { return String.fromCodePoint(n); } catch (err) { return ' '; }
    }
    return Object.prototype.hasOwnProperty.call(ENT, e) ? ENT[e] : m;
  });
}
/* E-Mail-Schutz von Cloudflare: erstes Byte ist der Schlüssel */
function cfEmail(hex) {
  try {
    const k = parseInt(hex.slice(0, 2), 16); let out = '';
    for (let i = 2; i + 1 < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ k);
    return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(out) ? out : '';
  } catch (e) { return ''; }
}

export function htmlZuText(html) {
  let s = String(html || '');
  s = s.replace(/<!--[\s\S]*?-->/g, ' ');
  s = s.replace(/<(script|style|noscript|svg|template|head|select|iframe|textarea|button)\b[\s\S]*?<\/\1\s*>/gi, '\n');
  /* geschützte oder nur im Link stehende E-Mail-Adressen sichtbar machen */
  s = s.replace(/<([a-z]+)\b[^>]*\bdata-cfemail\s*=\s*["']([0-9a-f]+)["'][^>]*>[\s\S]*?<\/\1\s*>/gi, (m, t, hex) => ' ' + cfEmail(hex) + ' ');
  s = s.replace(/<a\b[^>]*\bhref\s*=\s*["'][^"']*\/cdn-cgi\/l\/email-protection#([0-9a-f]+)["'][^>]*>([\s\S]*?)<\/a\s*>/gi, (m, hex, innen) => (/@/.test(innen) ? innen : ' ' + cfEmail(hex) + ' '));
  s = s.replace(/<a\b[^>]*\bhref\s*=\s*["']\s*mailto:([^"'?]+)[^"']*["'][^>]*>([\s\S]*?)<\/a\s*>/gi, (m, adr, innen) => {
    const text = entitaeten(innen.replace(/<[^>]+>/g, ''));
    if (/@|\(at\)|\[at\]/i.test(text)) return innen;
    let a = adr; try { a = decodeURIComponent(entitaeten(adr)); } catch (e) { a = adr; }
    return innen + ' ' + a.trim() + ' ';
  });
  s = s.replace(/<(?:td|th)\b[^>]*>/gi, ' ');
  s = s.replace(/<\/?(?:p|div|br|li|ul|ol|tr|table|tbody|thead|h[1-6]|section|article|header|footer|address|dd|dt|dl|blockquote|pre|hr|nav|main|aside|form|figure|figcaption|label)\b[^>]*>/gi, '\n');
  s = s.replace(/<[^>]+>/g, '');
  s = entitaeten(s);
  s = s.replace(/&#x?[0-9a-f]{1,6};/gi, m => entitaeten(m));      // doppelt kodiert (&amp;#x6A;)
  s = s.replace(/\r/g, '\n').replace(/[  -   　\t\f\v]/g, ' ').replace(/[​-‏⁠﻿­]/g, '');
  return s.split('\n').map(z => z.replace(/ {2,}/g, ' ').trim()).filter(Boolean).join('\n');
}

/* Links, die zum Impressum führen könnten (beste zuerst) */
export function impressumLinks(html, basis) {
  const out = [], gesehen = {};
  const re = /<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi;
  let m;
  while ((m = re.exec(String(html || ''))) && out.length < 400) {
    const href = (/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(m[1]) || []);
    let h = href[1] != null ? href[1] : href[2] != null ? href[2] : href[3];
    if (h == null) continue;
    h = entitaeten(h).trim();
    if (!h || /^(mailto:|tel:|javascript:|data:|sms:|whatsapp:)/i.test(h)) continue;
    const text = entitaeten(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim().toLowerCase();
    const titel = ((/\btitle\s*=\s*["']([^"']*)["']/i.exec(m[1]) || [])[1] || '').toLowerCase();
    const hl = h.toLowerCase();
    let p = 0;
    if (/impressum|imprint/.test(hl) || /impressum|imprint/.test(text) || /impressum/.test(titel)) p = 3;
    else if (/legal-?notice|anbieterkennzeichnung|rechtliche|rechtliches|legal(?![a-z])/.test(hl) || /rechtliche|anbieterkennzeichnung|legal notice/.test(text)) p = 2;
    if (!p) continue;
    let ziel;
    try { ziel = new URL(h, basis); } catch (e) { continue; }
    ziel.hash = '';
    if (!pruefeUrl(ziel) || gesehen[ziel.href]) continue;
    gesehen[ziel.href] = 1;
    out.push({ url: ziel.href, p });
  }
  return out.sort((a, b) => b.p - a.p).slice(0, 3).map(x => x.url);
}

/* ======================= Auswertung des Textes ======================= */

const KOPF = /^(impressum|imprint|anbieterkennzeichnung|legal notice|site notice|rechtliche (hinweise|angaben)|angaben gem(äß|aess|\.)?\s*§\s*5|informationen gem(äß|aess|\.)?\s*§\s*5|pflichtangaben)/i;
const ENDE = /^(haftungsausschluss|haftungshinweis|haftung für|disclaimer|datenschutz|urheberrecht|bildnachweis|bildquellen|bildrechte|fotos?\s*:|fotonachweis|copyright|streitschlichtung|streitbeilegung|verbraucherstreitbeilegung|verbraucherschlichtung|online-streitbeilegung|eu-streitschlichtung|alternative streitbeilegung|außergerichtliche|quellenangaben|konzept(ion)?\b|webdesign|web-design|gestaltung\b|realisierung|realisation|umsetzung\b|design\s*(&|und|:)|technische umsetzung|hosting|cookie|produktion\b|programmierung|layout\b|art direction|website by|erstellt (von|durch|mit)|widerspruch|externe links|links zu|social media|soziale medien)/i;

const FREMD = /^(konzept(ion)?\b|webdesign|web-design|gestaltung\b|realisierung|realisation|umsetzung\b|design\s*(&|und|:|\/)|technische (umsetzung|realisierung)|hosting|produktion\b|programmierung|layout\b|art direction|website by|webseite erstellt|erstellt (von|durch|mit)|agentur\s*:|fotos?\s*:|fotograf)/i;

const RF = [
  { c: 'sonst', re: /\b(?:AG|SE|UG(?:\s*\(haftungsbeschr(?:ä|ae)nkt\))?|Ltd\.?|Limited)\s*&\s*Co\.?\s*(?:KG|OHG)(?:aA)?(?![A-Za-zäöüß])/ },
  { c: 'gmbhcokg', re: /\bGmbH\s*(?:&|und|\+)\s*Co\.?\s*KG(?![A-Za-zäöüß])/i },
  { c: 'ug', re: /\bUG\s*\(\s*haftungsbeschr(?:ä|ae)nkt\s*\)|\bUG(?![A-Za-zäöüß])/ },
  { c: 'gmbh', re: /\bg?GmbH(?![A-Za-zäöüß])/ },
  { c: 'ek', re: /\be\.\s?K(?:fm|fr)?\.?(?![A-Za-zäöüß])|\beingetragener? Kaufmann\b|\beingetragene Kauffrau\b|\be\.\s?Kfm\./ },
  { c: 'ohg', re: /\b[oO]HG(?![A-Za-zäöüß])/ },
  { c: 'gbr', re: /\be?GbR(?![A-Za-zäöüß])/ },
  { c: 'sonst', re: /\bPartG(?:\s?mbB)?(?![A-Za-zäöüß])|\bPartnerschaftsgesellschaft\b|\bKGaA(?![A-Za-zäöüß])/ },
  { c: 'kg', re: /\bKG(?![A-Za-zäöüß])/ },
  { c: 'ag', re: /\bAG(?![A-Za-zäöüß])/ },
  { c: 'eg', re: /\beG(?![A-Za-zäöüß])/ },
  { c: 'ev', re: /\be\.\s?V\.?(?![A-Za-zäöüß])/ }
];
export function rechtsformAus(name) {
  for (const r of RF) { const m = r.re.exec(name || ''); if (m) return { code: r.c, text: m[0].replace(/\s+/g, ' ') }; }
  return null;
}

const ROLLE = '(?:Gesch(?:ä|ae)ftsf(?:ü|ue)hrend(?:e|er|en)?\\s+(?:Gesellschafter(?:in)?|Direktor(?:in)?)|Gesch(?:ä|ae)ftsf(?:ü|ue)hrer(?:\\s?[\\/*:_]?\\s?-?in(?:nen)?)?|Gesch(?:ä|ae)ftsf(?:ü|ue)hrung|Gesch(?:ä|ae)ftsleitung|Inhaber(?:\\s?[\\/*:_]?\\s?-?in)?|Inh\\.|Vorstand(?:svorsitzende[r]?)?|Gesellschafter(?:in)?)';
const LABEL = new RegExp('(?:^|[\\s,(;:•·|])(' + ROLLE + '|Vertreten\\s+(?:wird\\s+\\S+\\s+)?durch(?:\\s+(?:den|die|der|das))?|Vertretungsberechtigt(?:e|er|en)?(?:\\s+Person(?:en)?)?|Betreiber(?:in)?)\\s*[:\\-–]?\\s*', 'gi');
const ROLLE_VORN = new RegExp('^(?:(?:den|die|der|dem|das|unseren?)\\s+)?' + ROLLE + '\\s*[:\\-–]?\\s+', 'i');
const ROLLE_NUR = new RegExp('^' + ROLLE + '$', 'i');
const TITEL = /^(?:Dr\.?(?:-Ing\.?)?(?:\s?(?:med|rer|jur|iur|phil|oec|nat|pol|dent|vet|h\.\s?c)\.?)*|Prof\.?|Dipl\.?\s?-?\s?[A-Za-zäöü]+\.?(?:\s?\((?:FH|BA|TU|TH|Univ\.?)\))?|Mag\.?|Ing\.?|RA|StB|B\.\s?A\.|M\.\s?A\.|B\.\s?Sc\.|M\.\s?Sc\.|MBA|LL\.\s?M\.|[A-ZÄÖÜ][a-zäöüß]+meister(?:in)?|Meister(?:in)?)\s+/;
const PARTIKEL = /^(von|van|vom|de|der|den|zu|zur|di|del|della|da|dos|el|al|ten|te|le|la|und)$/i;
const KEIN_NAME = /^(Herr|Herrn|Frau|Die|Der|Den|Das|Dem|Eine?|Zum|Zur|Am|Im|An|Auf|Bei|Alte[srn]?|Neue[srn]?|Unser[e]?|Gesellschaft|Gesellschafter|Firma|Gesch(ä|ae)ftsf(ü|ue)hr\w*|Inhaber\w*|Telefon|Telefax|Kontakt|Deutschland|Germany|Amtsgericht|Registergericht|Handelsregister|Impressum|Vertret\w*|Verantwortlich\w*|Anschrift|Adresse|Sitz|Vorstand|Aufsichtsrat\w*|Vorsitzende[r]?|Website|Webseite|Internet|Seite|Inhalt[e]?|Angaben|Umsatzsteuer\w*|Steuernummer|Nach|Sowie|Siehe|Tel|Fax|Mobil|Mail|Email|Rechtsform|Datenschutz\w*|Team|Familie)$/i;
const BETRIEBSWORT = /^(Hotel|Gasthaus|Gasthof|Restaurant|Caf(é|e)|Eiscaf(é|e)|Eisdiele|B(ä|ae)ckerei|Konditorei|Metzgerei|Fleischerei|Pension|Landhaus|Landhotel|Pizzeria|Ristorante|Trattoria|Osteria|Bistro|Bar|Brauerei|Brauhaus|Weingut|Haus|Hof|Stube|Stuben|Service|Praxis|Studio|Shop|Werkstatt|Salon|Betrieb|Gruppe|Group|Holding|Verwaltung|Verwaltungs|Betriebs|Gastronomie|Catering|Imbiss|Grill|Lounge|Club|Verein|Stiftung|Gemeinde|Stadt|Apotheke|Kanzlei|Agentur|Design|Media|Medien|Verlag|Handel|Bau|Technik|Immobilien|Online|Digital|Solutions|Systems|Software|Consulting|Management|Marketing)$/i;
const BETRIEBSENDE = /(haus|hof|stube|stuben|keller|b(ä|ae)ckerei|konditorei|metzgerei|service|bau|technik|handel|werk|werke|betrieb|betriebe|gesellschaft|gastronomie|hotel|caf(é|e)|restaurant|garten|markt|laden|zentrum|center|verein|verband|gmbh)$/i;

function istNamensWort(t) { return /^\p{Lu}[\p{Ll}'’]+(?:-\p{Lu}[\p{Ll}'’]+)*$/u.test(t) || /^\p{Lu}\.$/u.test(t); }

/* "Herr Dr. Max von Mustermann" → { anrede, vorname, nachname } oder null */
export function person(roh) {
  let s = String(roh || '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().replace(/[.,;:]+$/, '').trim();
  let anrede = '';
  const a = /^(Herrn?|Frau)\s+/.exec(s);
  if (a) { anrede = a[1] === 'Frau' ? 'Frau' : 'Herr'; s = s.slice(a[0].length); }
  for (let i = 0; i < 4; i++) { const t = TITEL.exec(s); if (!t) break; s = s.slice(t[0].length); }
  if (!s || /\d|@/.test(s) || rechtsformAus(s)) return null;
  const w = s.split(' ');
  if (w.length < 2 || w.length > 5) return null;
  if (!istNamensWort(w[0]) || !istNamensWort(w[w.length - 1]) || /\.$/.test(w[w.length - 1])) return null;
  for (const t of w) {
    if (PARTIKEL.test(t) && t !== w[0]) continue;
    if (!istNamensWort(t) || KEIN_NAME.test(t) || BETRIEBSWORT.test(t) || (t.length > 6 && BETRIEBSENDE.test(t))) return null;
  }
  let k = w.length - 1;
  while (k > 1 && PARTIKEL.test(w[k - 1])) k--;
  return { anrede, vorname: w.slice(0, k).join(' '), nachname: w.slice(k).join(' ') };
}

/* streng: gilt für Zeilen unter einer Bezeichnung. Steht dort etwas anderes als Namen (und Funktionen), zählt die ganze Zeile nicht. */
function namenAus(text, streng) {
  let s = String(text || '').replace(/\([^)]*\)/g, ' ');
  if (/&#?[a-z0-9]{2,10};/i.test(s)) return [];                 // nicht aufgelöstes Sonderzeichen: lieber kein Name als ein abgeschnittener
  s = s.split(/\s*(?<![\p{L}\d])(?:Registergericht|Amtsgericht|Handelsregister|Registernummer|HR\s?[AB]\b|USt|Umsatzsteuer|Steuernummer|St\.-?Nr|Telefon|Tel\.|Fax|E-?Mail|Kontakt|Anschrift|Verantwortlich|Aufsichts)/iu)[0];
  const out = []; let letzte = '', fremd = false;
  s.split(/\s*(?:,|;|\/|\||&|\bund\b|\bsowie\b|·|•)\s*/).forEach(teil => {
    let t = teil.trim(), rolle = '';
    const r = ROLLE_VORN.exec(t);
    if (r) { rolle = funktionAus(r[0]); t = t.slice(r[0].length); }
    if (rolle) letzte = rolle;
    const p = person(t);
    if (p) { p.funktion = letzte; out.push(p); }
    else if (t.replace(/[\s.:\-–]/g, '') && !ROLLE_NUR.test(t)) fremd = true;
  });
  return streng && fremd ? [] : out;
}
function funktionAus(label) {
  const l = String(label || '').toLowerCase().replace(/ae/g, 'ä').replace(/ue/g, 'ü');
  if (/geschäftsf|geschäftsleitung/.test(l)) return 'Geschäftsführer/in';
  if (/inhaber|inh\./.test(l)) return 'Inhaber/in';
  if (/vorstand/.test(l)) return 'Vorstand';
  if (/gesellschafter/.test(l)) return 'Gesellschafter/in';
  return '';
}

function vertreterAus(lines) {
  const out = [], dbg = [];
  const add = (p, f, zeile) => {
    const key = (p.vorname + ' ' + p.nachname).toLowerCase();
    const alt = out.find(x => (x.vorname + ' ' + x.nachname).toLowerCase() === key);
    const fkt = p.funktion || f || '';
    if (alt) { if (!alt.funktion && fkt) alt.funktion = fkt; if (!alt.anrede && p.anrede) alt.anrede = p.anrede; return; }
    out.push({ anrede: p.anrede, vorname: p.vorname, nachname: p.nachname, funktion: fkt });
    dbg.push(kurz(zeile));
  };
  for (let i = 0; i < lines.length; i++) {
    const z = lines[i];
    if (/verantwortlich/i.test(z) && !/vertret|gesch(ä|ae)ftsf|inhaber/i.test(z)) continue;
    LABEL.lastIndex = 0;
    let m;
    while ((m = LABEL.exec(z))) {
      const rest = z.slice(m.index + m[0].length).trim();
      const f = funktionAus(m[1]) || (rest.length < 60 ? funktionAus(rest) : '');   // „Vertretungsberechtigte Geschäftsführer:“
      const inZeile = rest && rest.replace(/[:\-–\s]/g, '') ? namenAus(rest) : [];
      if (inZeile.length) {
        inZeile.forEach(p => add(p, f, z));
      } else if (!rest || /:$/.test(rest) || !rest.replace(/[:\-–\s]/g, '')) {
        /* Wert steht in den folgenden Zeilen */
        for (let j = i + 1; j < Math.min(lines.length, i + 5); j++) {
          if (/:\s*\S/.test(lines[j]) && !ROLLE_VORN.test(lines[j])) break;      // „Bilddateien: …“, „Kontakt: …“
          const ps = namenAus(lines[j], true);
          if (!ps.length) break;
          ps.forEach(p => add(p, f, lines[j]));
        }
      }
      if (m[0].length === 0) LABEL.lastIndex++;
    }
  }
  return { liste: out.slice(0, 4), dbg };
}

const kurz = s => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > 160 ? t.slice(0, 157) + '…' : t; };

/* Straße + Hausnummer aus einem Zeilenstück */
export function strasseAus(roh) {
  let s = String(roh || '').trim().replace(/^(?:Anschrift|Adresse|Sitz|Postanschrift|Hausanschrift|Besucheranschrift|Stra(?:ß|ss)e)\s*:\s*/i, '')  .replace(/\s*\([^)]*\)\s*$/, '').replace(/[,;.]+$/, '').trim();
  if (!s || s.length > 70 || /@|https?:|www\./i.test(s)) return null;
  if (/^(Tel|Telefon|Fax|Fon|Mobil|HR[AB]|Postfach|Seit|Nr|USt|Steuer|St\.-?Nr|Handelsregister|Amtsgericht|Registergericht|IBAN|BIC)\b/i.test(s)) return null;
  const m = /^(.*?[\p{L}.)])(?:\s+|(?<=\.))(\d{1,4}(?:\s?[a-zA-Z](?![a-zA-Z]))?(?:\s?[-–\/+]\s?\d{1,4}(?:\s?[a-zA-Z](?![a-zA-Z]))?)?)$/u.exec(s);
  if (!m) return null;
  const str = m[1].trim().replace(/,$/, '');
  if ((str.match(/\p{L}/gu) || []).length < 3) return null;
  return { strasse: str, hausnr: m[2].replace(/\s*([-–\/+])\s*/g, '$1').replace(/\s+/g, ' ') };
}

const PLZ_RE = /(?<![\d+\/\-.])(?:D\s?[-–]\s?)?(\d{5})\s+(\p{Lu}[\p{L}.\-\/() ]{1,45})/gu;
function plzOrte(lines) {
  const out = [];
  lines.forEach((z, i) => {
    PLZ_RE.lastIndex = 0;
    let m;
    while ((m = PLZ_RE.exec(z))) {
      const davor = z.slice(0, m.index);
      if (/(?:HR\s?[AB]|VR|GnR|PR|Nr\.?|Nummer|Tel\.?|Telefon|Fax|Fon|Mobil|Postfach|PF|unter|Steuernummer)\s*[:.]?\s*$/i.test(davor)) continue;
      let ort = m[2];
      if (/^(Amtsgericht|Registergericht|Tel|Telefon|Fax|Mobil|E-?Mail|USt|Steuer|HR[AB]|Deutschland|Germany|Postfach)\b/i.test(ort)) continue;
      ort = ort.split(/\s+(?:Tel|Telefon|Fon|Fax|Mobil|E-?Mail|Mail|Deutschland|Germany|Web|Internet|USt|Handelsregister|Registergericht|Amtsgericht|Gesch(?:ä|ae)ftsf\S*|Inhaber\S*|Vertreten)\b|\s+[-–|·•]\s+|\s*\(\s*(?:Deutschland|Germany)/i)[0];
      ort = ort.replace(/[\s.,\-–\/(]+$/, '').trim();
      const w = ort.split(' ');
      if (w.length > 4) ort = w.slice(0, 4).join(' ');
      if (ort.length < 2 || m[1].slice(0, 2) === '00') continue;
      out.push({ i, pos: m.index, plz: m[1], ort, zeile: z });
    }
  });
  return out;
}

const NAME_LABEL = /^(?:Firma|Firmenname|Betreiber(?:in)?|Anbieter(?:in)?|Diensteanbieter(?:in)?|Herausgeber(?:in)?|Unternehmen|Name|Seitenbetreiber|Verantwortliche Stelle|Angaben gem(?:äß|aess|\.)?\s*§\s*5\s*(?:TMG|DDG)|Verantwortlich(?: für den Inhalt)?)\s*(?:dieser (?:Website|Webseite|Seite)s?|der (?:Website|Webseite|Seite)s?)?\s*(?:ist)?\s*:\s*/i;
const UEBERSCHRIFT = /^(impressum|imprint|kontakt|anschrift|adresse|postanschrift|hausanschrift|anbieter(in)?|diensteanbieter(in)?|betreiber(in)?|herausgeber(in)?|seitenbetreiber|verantwortlich\b.*|angaben gem.*|informationen gem.*|anbieterkennzeichnung.*|pflichtangaben.*|rechtliche.*|so erreichen sie uns|kontaktdaten|unternehmensangaben|firmensitz|sitz der gesellschaft|home|startseite|menü|menu|navigation)\s*:?$/i;

const BERUFSZEILE = /^(?:(?:Dipl\.?\s?-?\s?[\p{L}.]+(?:\s?\([A-Za-z.]+\))?|[\p{L}-]*(?:meister|betriebswirt|techniker|ingenieur|kaufmann|kauffrau|koch|köchin|konditor|sommelier)(?:in)?)(?:\s?\([\p{L}. ]+\))?(?:\s*(?:,|\/|&|und)\s*|$))+$/iu;
function nameAus(lines, strIdx, vorStrasse) {
  const sauber = s => s.replace(/^(?:©|\(c\)|Copyright)\s*(?:\d{4}(?:\s*[-–]\s*\d{4})?)?\s*/i, '').replace(NAME_LABEL, '').replace(/^[\s,;|·•–-]+|[\s,;|·•–-]+$/g, '').trim();
  if (vorStrasse) {
    const teile = vorStrasse.split(/\s*[,|·•]\s*/).map(sauber).filter(Boolean);
    const t = teile.reverse().find(x => !/^c\/o\b/i.test(x));
    if (t && t.length >= 2 && t.length <= 90 && !UEBERSCHRIFT.test(t)) return { name: t, zeile: vorStrasse, i: strIdx };
  }
  const kand = [];
  for (let j = strIdx - 1; j >= Math.max(0, strIdx - 5); j--) {
    const z = lines[j];
    if (/^c\/o\b/i.test(z)) continue;
    if (KOPF.test(z) && z.length < 90 && !/:\s*\S/.test(z)) break;
    if (UEBERSCHRIFT.test(z)) break;
    LABEL.lastIndex = 0;
    const lm = LABEL.exec(z);
    if (lm && lm.index < 3) continue;                         // "Inhaber: …", "Geschäftsführer: …"
    if (/^(Tel|Telefon|Fax|Fon|Mobil|E-?Mail|Web|Internet|www\.|https?:)/i.test(z) || /@/.test(z)) continue;
    if (BERUFSZEILE.test(z)) continue;                         // „Fleischermeister, Betriebswirt (dH)“ zwischen Name und Straße
    const t = sauber(z);
    if (!t || t.length < 2 || t.length > 90 || /:$/.test(t)) { if (kand.length) break; continue; }
    kand.push({ name: t, zeile: z, i: j });
    if (kand.length >= 3) break;
  }
  if (!kand.length) return null;
  const mitForm = kand.find(k => rechtsformAus(k.name));
  if (mitForm) return mitForm;
  /* Einzelunternehmen: unten der Name der Person, darüber die Bezeichnung des Betriebs */
  if (kand.length > 1 && person(kand[0].name) && !person(kand[1].name)) return Object.assign({ personZeile: kand[0] }, kand[1]);
  /* … oder umgekehrt: oben die Person, darunter die Bezeichnung des Betriebs */
  if (kand.length > 1 && !person(kand[0].name) && person(kand[1].name)) return Object.assign({ personZeile: kand[1] }, kand[0]);
  return kand[0];
}

/* Mögliche Ausschnitte: ab einer Überschrift „Impressum“ oder rund um eine Postleitzahl; Ende, wo Haftung/Datenschutz/Bildnachweis beginnen */
export function ausschnitte(lines) {
  const plz = plzOrte(lines), out = [], gesehen = {};
  const hatPlz = (a, b) => plz.some(p => p.i >= a && p.i <= b);
  const bis = start => {
    let ende = Math.min(lines.length, start + 90);
    for (let i = start + 3; i < ende; i++) if (lines[i].length < 80 && ENDE.test(lines[i]) && hatPlz(start, i)) { ende = i; break; }
    return ende;
  };
  const dazu = (start, kopf, verankert) => { if (gesehen[start] || out.length >= 10) return; gesehen[start] = 1; out.push({ lines: lines.slice(start, bis(start)), kopf, verankert: kopf || !!verankert }); };
  for (let i = 0; i < lines.length; i++) if (lines[i].length < 90 && KOPF.test(lines[i]) && hatPlz(i, i + 30)) dazu(i, true);
  const kopfDa = lines.some(z => z.length < 90 && KOPF.test(z));
  plz.slice(0, 6).forEach(p => {
    let start = Math.max(0, p.i - 8), fremd = false;
    for (let j = p.i - 1; j >= start; j--) if (lines[j].length < 80 && ENDE.test(lines[j])) { start = j + 1; fremd = FREMD.test(lines[j]); break; }
    if (!fremd) dazu(start, false, kopfDa);                      // Block eines Webdesigners o. Ä. gehört nicht zum Betrieb
  });
  if (!out.length) out.push({ lines, kopf: false, verankert: false });
  return out;
}

/* Kernfunktion: Text eines Impressums → Felder. Leere Felder werden weggelassen. */
export function extrahiere(text) {
  const alle = String(text || '').split('\n').map(z => z.trim()).filter(Boolean);
  let best = null;
  ausschnitte(alle).forEach(a => {
    const r = ausFenster(a.lines);
    r.verankert = a.verankert; r.g = guete(r.felder) + (a.kopf ? 2 : 0);   // Ausschnitt unter der Überschrift „Impressum“ hat Vorrang
    if (!best || r.g > best.g) best = r;
  });
  return best ? plattform(best, alle) : best;
}

/* Shops von Liefer- und Bestellplattformen (Lieferando/Takeaway, Wolt, Uber Eats …): Dort steht oft
   „<Person> handelt im Namen von <Betrieb>“, und die E-Mail-Adresse ist die der Plattform, nicht die des Betriebs. */
const PLATTFORM_MAIL = /@(?:[\w-]+\.)*(lieferando|takeaway|thuisbezorgd|justeat|just-eat|wolt|ubereats|uber|deliveroo|foodpanda|pizza\.de|lieferheld)\.[a-z.]+$/i;
function plattform(r, alle) {
  const f = r.felder || {};
  if (f.email && PLATTFORM_MAIL.test(f.email)) {
    delete f.email; if (r.debug) delete r.debug.email;
    if (f.telefon && alle.some(z => /^Fax\b/i.test(z) && z.indexOf(f.telefon) >= 0)) delete f.telefon;
  }
  const zeile = alle.find(z => /\shandelt im Namen von\s/i.test(z));
  if (zeile) {
    const m = zeile.match(/^(.+?)\s+handelt im Namen von\s+(.+?)\.?$/i);
    if (m) {
      const wer = m[1].trim(), fuer = m[2].trim();
      if (!f.firma || /handelt im Namen/i.test(f.firma)) f.firma = fuer;
      if (!(f.vertreter && f.vertreter.length)) { const p = person(wer); if (p) f.vertreter = [Object.assign(p, { funktion: p.funktion || '' })]; }
      if (r.debug) r.debug.firma = zeile;
    }
  }
  return r;
}

/* Straße zu einer gefundenen Postleitzahl: davor in derselben Zeile oder in der Zeile darüber */
function strasseZu(lines, o) {
  const davor = o.zeile.slice(0, o.pos).replace(/[\s,;|·•–-]+$/, '');
  if (davor) {
    const teile = davor.split(/\s*[,|·•]\s*/);
    const str = strasseAus(teile[teile.length - 1]);
    return str ? { o, str, strIdx: o.i, vor: teile.slice(0, -1).join(', ') } : null;
  }
  for (let j = o.i - 1; j >= Math.max(0, o.i - 2); j--) {
    const teile = lines[j].split(/\s*[,|·•]\s*/);
    const str = strasseAus(teile[teile.length - 1]);
    if (str) return { o, str, strIdx: j, vor: teile.slice(0, -1).join(', ') };
    if (!/^(c\/o|Postfach|\d+\.\s?(OG|Etage|Stock))/i.test(lines[j])) break;
  }
  return null;
}
const gleich = s => String(s || '').toLowerCase().replace(/[^\p{L}\d]+/gu, '');

function ausFenster(zeilen) {
  let lines = zeilen;
  /* --- Anschrift --- */
  let orte = plzOrte(lines), adr = null;
  for (const o of orte) { adr = strasseZu(lines, o); if (adr) break; }
  if (adr) {
    /* Impressum mit mehreren Firmen: nur der erste Block zählt. Schnitt vor dem nächsten Block mit anderem Firmennamen. */
    const n1 = nameAus(lines, adr.strIdx, adr.vor);
    for (const o of orte) {
      if (o.i <= adr.o.i) continue;
      const a2 = strasseZu(lines, o);
      const n2 = a2 && a2.strIdx > adr.o.i ? nameAus(lines, a2.strIdx, a2.vor) : null;
      if (n2 && n2.i > adr.o.i && rechtsformAus(n2.name) && gleich(n2.name) !== gleich(n1 && n1.name)) { lines = lines.slice(0, n2.i); orte = plzOrte(lines); break; }
    }
  }
  if (!adr && orte.length) adr = { o: orte[0], str: null, strIdx: orte[0].i, vor: '' };
  const felder = {}, debug = {};
  const ganz = lines.join('\n');
  let nameInfo = null;
  if (adr) {
    felder.plz = adr.o.plz; felder.ort = adr.o.ort; debug.plz = debug.ort = kurz(adr.o.zeile);
    if (adr.str) {
      felder.strasse = adr.str.strasse; felder.hausnr = adr.str.hausnr; debug.strasse = debug.hausnr = kurz(lines[adr.strIdx]);
      nameInfo = nameAus(lines, adr.strIdx, adr.vor);
    }
  }
  /* kein Name über der Straße: erste Zeile mit einer Rechtsform */
  if (!nameInfo) {
    for (let i = 0; i < Math.min(lines.length, 40); i++) {
      const z = lines[i].replace(NAME_LABEL, '').trim();
      LABEL.lastIndex = 0;
      const lm = LABEL.exec(lines[i]);
      if (lm && lm.index < 3) continue;
      if (z.length <= 90 && !/[.!?]$/.test(z.replace(/(e\.\s?K|e\.\s?V|Co|Kfm)\.$/, '')) && !/@|https?:|www\./i.test(z) && rechtsformAus(z)) { nameInfo = { name: z.split(/\s*[,|·•]\s*/)[0], zeile: lines[i], i }; if (!rechtsformAus(nameInfo.name)) nameInfo.name = z; break; }
    }
  }
  if (nameInfo && nameInfo.name) {
    felder.firma = nameInfo.name; debug.firma = kurz(nameInfo.zeile);
    const r = rechtsformAus(nameInfo.name);
    if (r) { felder.rechtsform = r.code; felder.rechtsformText = r.text; debug.rechtsform = kurz(nameInfo.zeile); }
  }

  /* „Einzelunternehmen“ nur, wenn es wörtlich dasteht */
  if (!felder.rechtsform) {
    const em = /\bEinzelunterneh(?:men|mer|merin)\b|\bEinzelfirma\b/.exec(ganz);
    if (em) { felder.rechtsform = 'einzel'; felder.rechtsformText = em[0]; debug.rechtsform = kurz(em[0]); }
  }

  /* --- Register --- */
  const regRe = /\b(HR\s?[AB]|GnR|VR|PR|GsR)\b\s*[-.]?\s*(?:(?:Nr|Nummer)\.?)?\s*:?\s*(\d{1,6})(?!\d)(?:\s?((?!AG\b)[A-Z]{1,2})\b(?![a-zäöü.]))?/;
  let regIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const m = regRe.exec(lines[i]);
    if (!m) continue;
    felder.registerNr = m[1].replace(/\s/g, '') + ' ' + m[2] + (m[3] ? ' ' + m[3] : '');
    debug.registerNr = kurz(lines[i]); regIdx = i; break;
  }
  if (regIdx < 0) {
    const m = /Handelsregister[^\n]{0,40}?\bAbt(?:eilung|\.)\s*([AB])\b[^\n\d]{0,40}?(\d{1,6})(?!\d)/i.exec(ganz);
    if (m) { felder.registerNr = 'HR' + m[1].toUpperCase() + ' ' + m[2]; debug.registerNr = kurz(m[0]); regIdx = ganz.slice(0, m.index).split('\n').length - 1; }
  }
  const gerichtEnde = '(?=\\s*(?:$|[,;:|\\n]|\\bHR\\s?[AB]\\b|\\bVR\\b|\\bGnR\\b|\\bunter\\b|\\bRegister|\\bNr\\b|\\bNummer|\\bAbt|\\bHandelsregister|\\bUSt|\\bUmsatz|\\bSteuer|\\bSitz\\b|-\\s*HR|–|\\/))';
  const gRe = new RegExp('(?:Amtsgericht(?:e?s)?|Registergericht(?:[ ]*:)?(?:[ ]*(?:ist[ ]+)?(?:das[ ]+)?Amtsgericht)?)[ ]*:?[ ]*\\n?[ ]*(\\p{Lu}[\\p{L}.\\-() ]{1,40}?)' + gerichtEnde, 'gmu');
  let gm = null, gx;
  while ((gx = gRe.exec(ganz))) {
    if (!/^(Register|Handels|Amtsgericht|Nr|Nummer|HR[AB]|Sitz|USt|Umsatz|Steuer)/i.test(gx[1])) { gm = gx; break; }
    gRe.lastIndex = gx.index + 8;
  }
  if (gm) {
    felder.registerGericht = 'Amtsgericht ' + gm[1].replace(/[\s.,(]+$/, '').replace(/\s+/g, ' ');
    debug.registerGericht = kurz(gm[0]);
  } else if (regIdx >= 0) {
    /* Abkürzung „AG München, HRB 12345“ – nur in der Zeile der Registernummer */
    const m = /\bAG\s+(\p{Lu}\p{Ll}+(?:[- ]\p{Lu}\p{Ll}+)?(?:\s(?:am|an der|i\.|im)\s\p{Lu}\p{Ll}+)?)/u.exec(lines[regIdx]);
    if (m) { felder.registerGericht = 'Amtsgericht ' + m[1]; debug.registerGericht = kurz(lines[regIdx]); }
  }

  /* --- USt-IdNr. --- */
  const um = /\b(?:USt|Umsatzst|VAT|UID)[\s\S]{0,120}?\bDE[\s-]?((?:\d[ ]?){9})(?!\d)/i.exec(ganz);
  if (um) { felder.ustId = 'DE' + um[1].replace(/\s/g, ''); debug.ustId = kurz(um[0]); }

  /* --- Telefon --- */
  const NUM = '((?:\\(?\\+|\\(?0)[\\d\\s\\/().\\-–]{4,24}\\d)';
  const telRe = new RegExp('(?:^|[\\s,;|(•·])(?:Tel(?:efon)?(?:nummer)?|Tel\\.?-?\\s?Nr|Fon|Phone|Ruf(?:nummer)?|T)\\s*\\.?\\s*(?:\\([^)]{1,12}\\))?\\s*[:.]?\\s*' + NUM, 'i');
  const mobRe = new RegExp('(?:^|[\\s,;|(•·])(?:Mobil(?:telefon)?|Handy|Mobile)\\s*\\.?\\s*[:.]?\\s*' + NUM, 'i');
  const nurNum = new RegExp('^' + NUM + '$');
  const telOk = t => { const d = t.replace(/\D/g, ''); return d.length >= 6 && d.length <= 16; };
  const telSauber = t => t.replace(/[–]/g, '-').replace(/\s+/g, ' ').replace(/[\s\/.(\-]+$/, '').trim();
  const sucheTel = (re, labelAllein) => {
    for (let i = 0; i < lines.length; i++) {
      if (/^(Tele)?fax\b/i.test(lines[i])) continue;
      const m = re.exec(lines[i]);
      if (m && telOk(m[1])) return { v: telSauber(m[1]), z: lines[i] };
      /* Bezeichnung allein in der Zeile, Nummer in der nächsten */
      if (labelAllein.test(lines[i]) && lines[i + 1]) {
        const n = nurNum.exec(lines[i + 1]);
        if (n && telOk(n[1])) return { v: telSauber(n[1]), z: lines[i] + ' ' + lines[i + 1] };
      }
    }
    return null;
  };
  const tel = sucheTel(telRe, /^(?:Tel(?:efon)?(?:nummer)?|Fon|Phone)\s*\.?\s*:?$/i) || sucheTel(mobRe, /^(?:Mobil(?:telefon)?|Handy)\s*\.?\s*:?$/i);
  if (tel) { felder.telefon = tel.v; debug.telefon = kurz(tel.z); }

  /* --- E-Mail --- */
  const klar = z => z.replace(/\s*[(\[{]\s*(?:at|ät|a|@)\s*[)\]}]\s*/gi, '@').replace(/\s*[(\[{]\s*(?:dot|punkt|\.)\s*[)\]}]\s*/gi, '.').replace(/\s+@\s+/g, '@');
  const mailRe = /[A-Za-z0-9][A-Za-z0-9._%+\-]*@[A-Za-z0-9äöü][A-Za-z0-9äöü.\-]*\.[A-Za-z]{2,}/;
  const mailOk = e => !/\.(png|jpe?g|gif|webp|svg)$/i.test(e);
  let mail = null;
  for (const nurLabel of [true, false]) {
    for (let i = 0; i < lines.length && !mail; i++) {
      if (nurLabel && !/E-?Mail|\bMail\b/i.test(lines[i]) && !(i > 0 && /^E-?Mail\s*:?$/i.test(lines[i - 1]))) continue;
      const m = mailRe.exec(klar(lines[i]));
      if (m && mailOk(m[0])) mail = { v: m[0].replace(/\.$/, ''), z: lines[i] };
    }
    if (mail) break;
  }
  if (mail) { felder.email = mail.v; debug.email = kurz(mail.z); }

  /* --- Vertretungsberechtigte --- */
  const v = vertreterAus(lines);
  if (!v.liste.length && nameInfo) {
    /* Einzelunternehmen ohne Bezeichnung „Inhaber“: Person im Anschriftenblock */
    const pz = nameInfo.personZeile ? nameInfo.personZeile.name : (!felder.rechtsform ? nameInfo.name : '');
    const p = pz ? person(pz) : null;
    if (p) { v.liste.push({ anrede: p.anrede, vorname: p.vorname, nachname: p.nachname, funktion: '' }); v.dbg.push(kurz(pz)); }
  }
  if (v.liste.length) { felder.vertreter = v.liste; debug.vertreter = v.dbg; }

  return { felder, debug };
}

function guete(f) {
  let n = 0;
  if (f.plz && f.ort) n += 2;
  ['strasse', 'firma', 'registerNr', 'ustId', 'telefon', 'email'].forEach(k => { if (f[k]) n++; });
  if (f.vertreter && f.vertreter.length) n++;
  return n;
}

/* ======================= Ablauf ======================= */

/* Skripte derselben Seite nach einem hinterlegten Impressum-Text durchsuchen (JSON-Zeichenkette mit „Angaben gemäß § 5 …“ o. ä.) */
export function impressumAusSkript(js) {
  const re = /"((?:[^"\\\n]|\\.){40,20000})"/g;
  let m, best = null;
  while ((m = re.exec(js))) {
    let t; try { t = JSON.parse('"' + m[1] + '"'); } catch (e) { continue; }
    if (!/(Angaben\s+gem(?:\.|ä(?:ß|ss))\s*§\s*5|§\s*5\s*(?:DDG|TMG)|Impressum|Verantwortlich\s+(?:i\.\s*S\.\s*d\.|für den Inhalt))/i.test(t)) continue;
    if (!/\b\d{5}\b/.test(t)) continue;                                    // ohne Postleitzahl kein Impressum
    if (/<[a-z][^>]*>/i.test(t)) t = htmlZuText(t);
    /* Datenschutz-/AGB-Texte enthalten oft auch Adressen: kurze Texte mit „§ 5“ bevorzugen */
    const s = (/Angaben\s+gem|§\s*5\s*(?:DDG|TMG)/i.test(t) ? 0 : 1) * 1e6 + t.length;
    if (!best || s < best.s) best = { s, t };
  }
  return best ? best.t : null;
}
async function ausSkripten(home, f, opt, frist) {
  const basis = new URL(home.url), srcs = [];
  const re = /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(home.html))) {
    let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), basis); } catch (e) { continue; }
    if (u.origin !== basis.origin) continue;
    if (!srcs.includes(u.href)) srcs.push(u.href);
  }
  srcs.sort((a, b) => (/config|settings|shop|data/i.test(b) ? 1 : 0) - (/config|settings|shop|data/i.test(a) ? 1 : 0));
  for (const u of srcs.slice(0, 3)) {
    if (Date.now() > frist - 1000) break;
    let seite; try { seite = await holeSeite(u, f, opt, frist, true); } catch (e) { continue; }
    const t = impressumAusSkript(seite.html);
    if (!t) continue;
    const r = extrahiere(t);
    if (guete(r.felder) >= 2) return r;
  }
  return null;
}

const MELDUNG = {
  eingabe: 'Das sieht nicht nach einer Webadresse aus. Bitte so eintragen: www.ihr-betrieb.de',
  gesperrt: 'Diese Adresse können wir nicht abrufen. Bitte tragen Sie die Angaben selbst ein.',
  nicht_erreichbar: 'Wir konnten die Webseite gerade nicht erreichen. Bitte prüfen Sie die Adresse – oder tragen Sie die Angaben selbst ein.',
  blockiert: 'Die Webseite lässt keine automatische Abfrage zu. Bitte tragen Sie die Angaben selbst ein.',
  kein_impressum: 'Auf der Webseite haben wir kein Impressum gefunden. Bitte tragen Sie die Angaben selbst ein.',
  nichts_gefunden: 'Im Impressum konnten wir keine Angaben automatisch lesen, zum Beispiel weil es als Bild hinterlegt ist oder erst im Browser geladen wird. Bitte tragen Sie die Angaben selbst ein.'
};
const fehler = code => ({ ok: false, fehler: code, meldung: MELDUNG[code] || MELDUNG.nicht_erreichbar });

/* url: Eingabe des Kunden. fetchImpl: fetch-Funktion. opt.hostPruefung(host) → false sperrt den Abruf (Prüfung der Namensauflösung).
   opt.debug: zusätzlich die Zeilen zurückgeben, aus denen die Felder stammen.
   opt.gesamtMs: kürzere Gesamtfrist als die üblichen 26 Sekunden (mindestens 3 Sekunden), falls die Serverfunktion früher antworten muss. */
export async function leseImpressum(eingabe, fetchImpl, opt) {
  const f = fetchImpl || globalThis.fetch;
  const n = normalisiere(eingabe);
  if (!n) return fehler('eingabe');
  const gesamt = opt && opt.gesamtMs > 0 ? Math.max(3000, Math.min(GESAMT_MS, +opt.gesamtMs)) : GESAMT_MS;
  const frist = Date.now() + gesamt;

  /* Startseite: https, dann mit www., zuletzt http */
  const hosts = [n.host];
  if (!/^www\./.test(n.host)) hosts.push('www.' + n.host);
  const versuche = [];
  hosts.forEach(h => versuche.push((n.schema || 'https:') + '//' + h + '/'));
  if (n.schema !== 'http:') versuche.push('http://' + n.host + '/');
  let home = null, letzter = null;
  for (const v of versuche) {
    try { home = await holeSeite(v, f, opt, frist); break; } catch (e) { letzter = e; if (e.code === 'gesperrt') break; }
  }
  if (!home) {
    if (letzter && letzter.code === 'gesperrt') return fehler('gesperrt');
    if (letzter && letzter.code === 'status' && /^(401|403|406|429|503)$/.test(letzter.info)) return fehler('blockiert');
    return fehler('nicht_erreichbar');
  }

  const basis = new URL(home.url);
  const kandidaten = [];
  const dazu = (u, art) => { if (u && !kandidaten.some(k => k.url === u)) kandidaten.push({ url: u, art }); };
  if (n.pfad && /impressum|imprint|legal|kontakt/i.test(n.pfad)) dazu(new URL(n.pfad, basis.origin).href, /kontakt/i.test(n.pfad) ? 'kontakt' : 'impressum');
  const links = impressumLinks(home.html, home.url);
  links.forEach(u => dazu(u, 'link'));
  ['/impressum', '/impressum.html', '/imprint'].forEach(p => dazu(basis.origin + p, 'impressum'));
  dazu(basis.origin + '/kontakt', 'kontakt');

  let bestes = null, impressumGesehen = links.length > 0;
  const pruefe = (seite, art) => {
    const text = htmlZuText(seite.html);
    const r = extrahiere(text);
    if (art === 'start' && !r.verankert) return false;          // Startseite nur, wenn dort wirklich ein Impressum steht
    if (art !== 'kontakt' && /impressum|imprint/i.test(text)) impressumGesehen = true;
    const g = guete(r.felder);
    if (g >= 2 && (!bestes || g > bestes.g)) bestes = { g, r, quelle: seite.url, art };
    return g >= 4;
  };
  for (let i = 0; i < kandidaten.length && i < 8; i++) {
    const k = kandidaten[i];
    if (k.url === home.url) { if (pruefe(home, 'start')) break; continue; }
    if (k.art === 'kontakt' && bestes) break;                    // Kontaktseite nur, wenn sonst nichts gefunden wurde
    if (Date.now() > frist - 1000) break;
    let seite = null;
    try { seite = await holeSeite(k.url, f, opt, frist); } catch (e) { continue; }
    if (seite.url === home.url && k.art !== 'link') continue;    // unbekannter Pfad führt zurück zur Startseite
    if (pruefe(seite, k.art === 'kontakt' ? 'kontakt' : 'impressum')) break;
  }
  if (!bestes) pruefe(home, 'start');
  /* Shop-Seiten, die erst im Browser aufgebaut werden (z. B. Bestellsysteme für Restaurants): Das Impressum steckt dort
     oft als Text in einer Konfigurationsdatei. Nur Skripte derselben Seite, höchstens drei, je höchstens 600 KB. */
  if (!bestes && Date.now() < frist - 1500) {
    const r = await ausSkripten(home, f, opt, frist);
    if (r) { impressumGesehen = true; const g = guete(r.felder); if (g >= 2) bestes = { g, r, quelle: home.url, art: 'skript' }; }
  }
  if (!bestes) return fehler(impressumGesehen ? 'nichts_gefunden' : 'kein_impressum');

  const felder = bestes.r.felder, hinweise = [];
  if (bestes.art === 'kontakt') hinweise.push('Kein Impressum gefunden. Die Angaben stammen von der Kontaktseite.');
  if (bestes.art === 'start') hinweise.push('Das Impressum steht auf der Startseite.');
  if (bestes.art === 'skript') hinweise.push('Die Seite wird erst im Browser aufgebaut. Die Angaben stammen aus dem dort hinterlegten Impressum – bitte besonders sorgfältig prüfen.');
  if (felder.firma && !felder.rechtsform) hinweise.push('Die Rechtsform steht nicht im Namen des Betriebs.');
  if (felder.vertreter && felder.vertreter.length > 1) hinweise.push('Im Impressum stehen mehrere Vertretungsberechtigte: ' + felder.vertreter.map(p => p.vorname + ' ' + p.nachname).join(', ') + '.');
  if (felder.vertreter && felder.vertreter.length && !felder.vertreter[0].funktion) hinweise.push('Die Funktion der genannten Person steht nicht im Impressum.');
  const antwort = { ok: true, quelle: bestes.quelle, felder, hinweise };
  if (opt && opt.debug) antwort.debug = bestes.r.debug;          // Textausschnitte der Seite: nur auf ausdrücklichen Wunsch (&debug=1)
  return antwort;
}
