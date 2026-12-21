/* DCC · Bereich für Betriebe – Sprachschicht (Deutsch bleibt die Quellsprache des Formulars).
   Die Oberfläche wird beim Anzeigen ins Vietnamesische übertragen: Wörterbuch + Muster aus vi.js und viberufe.js,
   angewandt auf Textknoten und auf placeholder / title / aria-label. Gespeicherte Daten und Eingabefelder bleiben unberührt.

   Sprache wählen (in dieser Reihenfolge):  ?lang=de  oder  ?lang=vi  in der Adresse  >  Wahl in diesem Tab (sessionStorage)
   >  Browser auf Vietnamesisch → Vietnamesisch  >  sonst Deutsch.
   Bei „de“ tut diese Datei nichts außer den Umschalter im Kopf zu bedienen. */
(function () {
  'use strict';
  var V = window.DCCB = window.DCCB || {};
  var STANDARD = 'de';              /* Standardsprache, wenn weder Adresse, Tab noch Browser etwas anderes sagen */
  var KEY = 'dcc-dn-sprache';       /* bewusst NICHT mit „dcc-dn-betriebe“ beginnend (app.js lauscht auf diesen Präfix) */

  function browserVi() {
    var l = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']);
    return /^vi\b/i.test(String(l[0] || ''));
  }
  function wahl() {
    var m = /[?&]lang=(de|vi)\b/.exec(location.search), s = null;
    if (m) { try { sessionStorage.setItem(KEY, m[1]); } catch (e) { /* ohne Speicher */ } return m[1]; }
    try { s = sessionStorage.getItem(KEY); } catch (e) { s = null; }
    if (s === 'de' || s === 'vi') return s;
    return browserVi() ? 'vi' : STANDARD;
  }
  var lang = wahl(), aktiv = lang === 'vi';
  var VI = V.VI || {}, TXT = VI.text || {}, MU = VI.muster || [], ORT = VI.ort || [];
  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var SP = V.sprache = { lang: lang, aktiv: aktiv, standard: STANDARD };

  /* ---------- Umschalter VI | DE im Kopf ---------- */
  function wechsel(neu) {
    try { sessionStorage.setItem(KEY, neu); } catch (e) { /* ohne Speicher */ }
    /* ?leer, ?neu und ?beispiel würden beim Neuladen die Eingaben überschreiben – sie werden entfernt */
    var q = location.search.replace(/^\?/, '').split('&').filter(function (p) {
      return p && !/^(lang|leer|neu|beispiel)(=|$)/.test(p);
    });
    q.push('lang=' + neu);
    location.href = location.pathname + '?' + q.join('&') + location.hash;
  }
  SP.wechsel = wechsel;
  function schalter() {
    var b = document.querySelector('[data-sprache]');
    if (!b) return;
    /* auf schmalen Bildschirmen steht nur die jeweils andere Sprache (app.css: .nur-breit) */
    b.innerHTML = aktiv ? '<span class="nur-breit"><b>VI</b> | </span>DE' : 'VI<span class="nur-breit"> | <b>DE</b></span>';
    b.setAttribute('aria-label', aktiv ? 'Ngôn ngữ: tiếng Việt. Bấm để chuyển sang tiếng Đức' : 'Sprache: Deutsch. Zu Vietnamesisch wechseln');
    b.title = aktiv ? 'Chuyển sang tiếng Đức (Deutsch)' : 'Zu Vietnamesisch wechseln';
    b.addEventListener('click', function () { wechsel(aktiv ? 'de' : 'vi'); });
  }

  /* ---------- Suche: ohne Akzente, damit „dau bep“ wie „đầu bếp“ findet ---------- */
  function ohneAkzent(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
      .replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  if (!aktiv) {
    SP.t = function (s) { return s; };
    SP.norm = function (s) { return V.norm(s); };
    SP.treffer = function () { return false; };
    SP.sync = function () { };
    SP.fehlend = function () { return []; };
    schalter();
    return;
  }

  /* ---------- Berufe, Fachrichtungen, Helfertätigkeiten: „Tiếng Việt (Deutsch)“ ---------- */
  var NAME = {}, TAET = {}, SUCH = {}, VB = V.VI_BERUFE || { n: {}, t: {}, f: {} };
  var mitDe = function (vi, de) { return vi + ' (' + de + ')'; };
  (V.BERUFE || []).forEach(function (b) {
    var n = VB.n[b.id], t = VB.t[b.id];
    if (n) { NAME[b.n] = mitDe(n, b.n); SUCH[b.n] = n; }
    if (t && b.t) TAET[b.t.replace(/\s+/g, ' ').trim()] = t;
  });
  Object.keys(VB.f || {}).forEach(function (f) { if (!has(NAME, f) && !has(TXT, f)) NAME[f] = mitDe(VB.f[f], f); SUCH[f] = VB.f[f]; });
  Object.keys(VI.helfer || {}).forEach(function (n) {
    var h = VI.helfer[n];
    NAME[n] = mitDe(h[0], n); SUCH[n] = h[0];
  });
  Object.keys(V.HELFER || {}).forEach(function (g) {
    V.HELFER[g].forEach(function (x) { var h = (VI.helfer || {})[x.n]; if (h && h[1]) TAET[x.t.replace(/\s+/g, ' ').trim()] = h[1]; });
  });
  SP.zahlen = { text: Object.keys(TXT).length, muster: MU.length, berufe: Object.keys(VB.n).length, taetigkeiten: Object.keys(TAET).length, fach: Object.keys(VB.f || {}).length };

  /* ---------- Übersetzen einer Zeichenkette; null = keine Übersetzung bekannt ---------- */
  var cache = Object.create(null), fehlt = Object.create(null);
  function fuelle(tpl, m, el, d) {
    if (typeof tpl === 'function') return tpl(m, function (x) { return teil(x, el, d); });
    return tpl.replace(/\{(t?)(\d)\}/g, function (_, t, i) { var x = m[+i] == null ? '' : m[+i]; return t ? teil(x, el, d) : x; });
  }
  function teil(x, el, d) { var r = tr(x, el, (d || 0) + 1); return r == null ? x : r; }
  function stuecke(s, sep, el, d, nurErste) {
    var i = s.indexOf(sep);
    if (i < 0) return null;
    var p = nurErste ? [s.slice(0, i), s.slice(i + sep.length)] : s.split(sep), hit = false;
    var out = p.map(function (x) { var r = tr(x, el, d + 1); if (r != null) { hit = true; return r; } return x; });
    return hit ? out.join(sep) : null;
  }
  function tr(s, el, d) {
    d = d || 0;
    if (d > 5 || !s || !/[A-Za-zÄÖÜäöüß]/.test(s)) return null;
    var i, m, r;
    if (el && el.closest) for (i = 0; i < ORT.length; i++) if (has(ORT[i][1], s) && el.closest(ORT[i][0])) return ORT[i][1][s];
    if (has(cache, s)) return cache[s];
    r = null;
    if (has(TXT, s)) r = TXT[s];
    else if (has(NAME, s)) r = NAME[s];
    else if (has(TAET, s)) r = TAET[s];
    else {
      for (i = 0; i < MU.length && r == null; i++) { m = MU[i][0].exec(s); if (m) r = fuelle(MU[i][1], m, el, d); }
      /* „Text (§ 3 ArbZG)“ → Kern übersetzen, Fundstelle stehen lassen */
      if (r == null && (m = /^(.+) \((§§? [^()]+|Art\. [^()]+)\)$/.exec(s))) { r = tr(m[1], el, d + 1); if (r != null) r += ' (' + m[2] + ')'; }
      if (r == null && s.length > 2 && s.charAt(s.length - 1) === '.') { r = tr(s.slice(0, -1), el, d + 1); if (r != null) r += '.'; }
      if (r == null) r = stuecke(s, ' · ', el, d);
      if (r == null) r = stuecke(s, ': ', el, d, true);
      if (r == null) r = stuecke(s, ' – ', el, d);
      if (r == null) r = stuecke(s, ' / ', el, d);
      if (r == null) r = stuecke(s, ', ', el, d);
    }
    cache[s] = r;
    return r;
  }
  SP.t = function (s) { var r = tr(String(s == null ? '' : s).trim()); return r == null ? s : r; };
  /* mehrzeilige Texte (E-Mail): nur ganze, bekannte Texte */
  SP.tLang = function (s) {
    var L = VI.lang || [], i, m;
    for (i = 0; i < L.length; i++) { m = L[i][0].exec(s); if (m) return fuelle(L[i][1], m, null, 0); }
    return s;
  };

  /* ---------- Berufssuche in beiden Sprachen ---------- */
  var heu = Object.create(null);
  function heuhaufen(b) {
    var k = b.id || b.n;
    if (heu[k]) return heu[k];
    var de = b.n + ' ' + (b.f || []).join(' ');
    var vi = (SUCH[b.n] || '') + ' ' + (b.f || []).map(function (f) { return SUCH[f] || ''; }).join(' ');
    return (heu[k] = ' ' + V.norm(de) + ' ' + ohneAkzent(de) + ' ' + ohneAkzent(vi) + ' ');
  }
  SP.norm = function (q) { return ohneAkzent(q); };
  SP.treffer = function (b, q) {
    var h = heuhaufen(b), a = ohneAkzent(q).split(' '), c = V.norm(q).split(' ');
    var alle = function (t) { return t.length > 0 && t.every(function (x) { return x && h.indexOf(x) >= 0; }); };
    /* die deutsche Schreibweise (ä → ae) nur, wenn die Eingabe rein deutsch ist */
    return alle(a) || (!/[^\x00-\x7fäöüßÄÖÜ]/.test(q) && alle(c));
  };

  /* ---------- Anwenden auf die Seite ---------- */
  var ATTR = ['placeholder', 'title', 'aria-label', 'alt'];
  var AUS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, svg: 1, SVG: 1 };
  var gesetzt = typeof WeakMap === 'function' ? new WeakMap() : null;
  function merke(s) { if (/[A-Za-zÄÖÜäöüß]{3}/.test(s)) fehlt[s] = 1; }
  function textKnoten(n) {
    var raw = n.nodeValue;
    if (!raw || (gesetzt && gesetzt.get(n) === raw)) return;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw), kern = m[2].replace(/\s+/g, ' ');
    if (!kern) return;
    var r = tr(kern, n.parentNode, 0);
    if (r == null) { merke(kern); if (gesetzt) gesetzt.set(n, raw); return; }
    n.nodeValue = m[1] + r + m[3];
    if (gesetzt) gesetzt.set(n, n.nodeValue);
  }
  function attribute(el) {
    for (var i = 0; i < ATTR.length; i++) {
      var a = ATTR[i], v = el.getAttribute(a);
      if (!v) continue;
      var k = v.replace(/\s+/g, ' ').trim(), r = tr(k, el, 0);
      if (r != null && r !== v) el.setAttribute(a, r);
      else if (r == null && el.getAttribute('data-vi-' + a) !== v) { merke(k); }
      if (r != null) el.setAttribute('data-vi-' + a, r);
    }
  }
  function gehe(n) {
    if (n.nodeType === 3) { textKnoten(n); return; }
    if (n.nodeType !== 1) return;
    if (n.hasAttribute('data-notr')) return;
    attribute(n);
    if (AUS[n.tagName]) return;
    for (var c = n.firstChild, nx; c; c = nx) { nx = c.nextSibling; gehe(c); }
  }
  /* Aufgabenbeschreibung: Das Feld bleibt deutsch (der Text geht in die deutschen Unterlagen); darunter steht die Bedeutung */
  function glossen() {
    var list = document.querySelectorAll('textarea[data-f="st.taetigkeit"]');
    for (var i = 0; i < list.length; i++) {
      var ta = list[i], v = ta.value.replace(/\s+/g, ' ').trim(), vi = has(TAET, v) ? TAET[v] : (has(TXT, v) ? TXT[v] : '');
      var p = ta.parentNode.querySelector('[data-vi-glosse]');
      if (!vi) { if (p) p.parentNode.removeChild(p); continue; }
      var txt = (VI.glosse || 'Nghĩa tiếng Việt: ') + vi;
      if (!p) { p = document.createElement('p'); p.className = 'hint'; p.setAttribute('data-vi-glosse', ''); p.setAttribute('data-notr', ''); ta.parentNode.insertBefore(p, ta.nextSibling); }
      if (p.textContent !== txt) p.textContent = txt;
    }
  }
  var mo = null, laeuft = false;
  var OPT = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR };
  function arbeite(fn) {
    if (laeuft) return;
    laeuft = true;
    if (mo) mo.disconnect();
    try { fn(); glossen(); } finally {
      if (mo) { mo.takeRecords(); mo.observe(document.body, OPT); }
      laeuft = false;
    }
  }
  SP.sync = function () { arbeite(function () { gehe(document.body); }); };
  SP.fehlend = function () { return Object.keys(fehlt); };

  document.documentElement.lang = 'vi';
  if (VI.titel) document.title = VI.titel;
  schalter();
  if (typeof MutationObserver === 'function') {
    mo = new MutationObserver(function (recs) {
      arbeite(function () {
        for (var i = 0; i < recs.length; i++) {
          var r = recs[i];
          if (r.type === 'childList') { for (var j = 0; j < r.addedNodes.length; j++) if (r.addedNodes[j].isConnected !== false) gehe(r.addedNodes[j]); }
          else if (r.type === 'characterData') textKnoten(r.target);
          else if (r.type === 'attributes') attribute(r.target);
        }
      });
    });
  }
  SP.sync();
  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.tagName === 'TEXTAREA') arbeite(function () { });
  });
})();
