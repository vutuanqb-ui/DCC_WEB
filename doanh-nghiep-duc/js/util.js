/* DCC · Bereich für Betriebe – Hilfsfunktionen (Datum, Zahlen, Speicher) */
(function () {
  'use strict';
  var V = window.DCCB = window.DCCB || {};

  V.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  V.pad = function (n) { return String(n).padStart(2, '0'); };

  /* ---------- Datum: intern immer 'JJJJ-MM-TT' ---------- */
  V.iso = function (y, m, d) { return y + '-' + V.pad(m) + '-' + V.pad(d); };
  V.parts = function (iso) {
    var a = String(iso).split('-');
    return { y: +a[0], m: +a[1], d: +a[2] };
  };
  V.daysIn = function (y, m) { return new Date(y, m, 0).getDate(); };
  V.today = function () {
    var t = new Date();
    return V.iso(t.getFullYear(), t.getMonth() + 1, t.getDate());
  };
  V.isIso = function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); };
  V.fmtDate = function (iso) {
    if (!V.isIso(iso)) return '';
    var p = V.parts(iso);
    return V.pad(p.d) + '.' + V.pad(p.m) + '.' + p.y;
  };
  V.MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  V.MON_K = ['Jan', 'Feb', 'März', 'Apr', 'Mai', 'Juni', 'Juli', 'Aug', 'Sept', 'Okt', 'Nov', 'Dez'];
  V.fmtDateLang = function (iso) {
    if (!V.isIso(iso)) return '';
    var p = V.parts(iso);
    return p.d + '. ' + V.MON[p.m - 1] + ' ' + p.y;
  };
  /* "1.3.2027", "01.03.27", "01032027" → ISO oder '' */
  V.parseDate = function (str) {
    var s = String(str || '').trim();
    var m = /^(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})$/.exec(s) || /^(\d{2})(\d{2})(\d{4})$/.exec(s);
    if (!m) return '';
    var d = +m[1], mo = +m[2], y = +m[3];
    if (m[3].length === 2) y += y < 50 ? 2000 : 1900;
    if (mo < 1 || mo > 12 || d < 1 || d > V.daysIn(y, mo) || y < 1900 || y > 2100) return '';
    return V.iso(y, mo, d);
  };
  /* Eingabemaske TT.MM.JJJJ: nur Ziffern, Punkte automatisch */
  V.maskDate = function (str) {
    var d = String(str || '').replace(/\D/g, '').slice(0, 8);
    if (d.length > 4) return d.slice(0, 2) + '.' + d.slice(2, 4) + '.' + d.slice(4);
    if (d.length > 2) return d.slice(0, 2) + '.' + d.slice(2);
    return d;
  };
  V.addMonths = function (iso, n) {
    var p = V.parts(iso), mi = (p.m - 1) + n;
    var y = p.y + Math.floor(mi / 12), m = ((mi % 12) + 12) % 12 + 1;
    return V.iso(y, m, Math.min(p.d, V.daysIn(y, m)));
  };
  V.addDays = function (iso, n) {
    var p = V.parts(iso), dt = new Date(p.y, p.m - 1, p.d + n);
    return V.iso(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
  };
  /* Ende eines Zeitraums von n Monaten ab Start (letzter Tag) */
  V.endAfter = function (start, n) { return V.addDays(V.addMonths(start, n), -1); };
  /* volle Monate zwischen zwei Daten (Ende inklusive) */
  V.monthsBetween = function (a, b) {
    if (!V.isIso(a) || !V.isIso(b)) return 0;
    var n = 0;
    while (n < 600 && V.endAfter(a, n + 1) <= b) n++;
    return n;
  };
  V.firstOfNextMonth = function (offset) {
    var p = V.parts(V.today()), mi = (p.m - 1) + 1 + (offset || 0);
    return V.iso(p.y + Math.floor(mi / 12), (mi % 12) + 1, 1);
  };

  /* ---------- Zahlen ---------- */
  V.parseNum = function (str) {
    if (typeof str === 'number') return isFinite(str) ? str : null;
    var s = String(str == null ? '' : str).replace(/[€\s ]/g, '');
    if (!s || !/^[\d.,]+$/.test(s)) return null;
    if (s.indexOf(',') >= 0) {
      s = s.replace(/\./g, '');
      if (s.split(',').length > 2) return null;
      s = s.replace(',', '.');
    } else if (s.indexOf('.') >= 0) {
      var a = s.split('.');
      if (!(a.length === 2 && a[1].length !== 3)) s = a.join('');
    }
    var n = Number(s);
    return isFinite(n) ? n : null;
  };
  V.fmtNum = function (n, dec) {
    if (n == null || !isFinite(n)) return '';
    return Number(n).toLocaleString('de-DE', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
  };
  V.fmtEur = function (n, dec) {
    if (n == null || !isFinite(n)) return '';
    return V.fmtNum(n, dec == null ? 2 : dec) + ' €';
  };
  /* Betrag ohne unnötige Nachkommastellen: 2.900 € / 14,50 € */
  V.fmtEurKurz = function (n) {
    if (n == null || !isFinite(n)) return '';
    return V.fmtEur(n, Math.abs(n - Math.round(n)) < 0.005 ? 0 : 2);
  };
  V.round2 = function (n) { return Math.round(n * 100) / 100; };

  /* ---------- Sonstiges ---------- */
  V.isEmail = function (s) {
    return /^[^\s@]+@[^\s@]+\.[a-zA-ZäöüÄÖÜ]{2,}$/.test(String(s || '').trim());
  };
  V.isPhone = function (s) {
    var t = String(s || '').trim();
    return /^[+\d][\d\s/()\-.]*$/.test(t) && t.replace(/\D/g, '').length >= 6;
  };
  V.uid = function () { return 's' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); };
  V.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  V.norm = function (s) {
    return String(s || '').toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  };
  V.plural = function (n, one, many) { return n === 1 ? one : many; };

  /* ---------- Speicher (nur dieses Gerät) ---------- */
  var KEY = 'dcc-dn-betriebe:v1';
  V.store = {
    load: function () {
      try { var t = localStorage.getItem(KEY); return t ? JSON.parse(t) : null; } catch (e) { return null; }
    },
    save: function (state) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
    },
    clear: function () { try { localStorage.removeItem(KEY); } catch (e) { /* ohne Speicher weiterarbeiten */ } }
  };
  /* ?still in der Adresse schaltet alle Bewegungen ab (für Tests und Bildschirmfotos) */
  if (/[?&]still\b/.test(location.search)) document.documentElement.classList.add('still');
  V.reduceMotion = function () {
    return document.documentElement.classList.contains('still') ||
      !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
})();
