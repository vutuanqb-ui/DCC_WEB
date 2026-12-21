/* DCC · Bereich für Betriebe – Formularbausteine (geben HTML zurück) */
(function () {
  'use strict';
  var V = window.DCCB, esc = V.esc;
  var F = V.F = {};

  F.id = function (path) { return 'f_' + String(path).replace(/[^a-zA-Z0-9]+/g, '_'); };

  var ICON = {
    check: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4.5 10.5l3.6 3.6L15.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    warn: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 3.2l7.2 12.6H2.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 8.2v3.6M10 14.1v.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    err: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="7.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 6.2v4.6M10 13.4v.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    open: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="7.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 3.2"/></svg>',
    info: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="7.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M10 9.2v4.4M10 6.4v.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    plus: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 10h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    arrow: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 10h11M11 5.5l4.5 4.5-4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M16 10H5M9 5.5L4.5 10 9 14.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    edit: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 16l.6-3.2L13.4 4a1.5 1.5 0 012.1 0l.5.5a1.5 1.5 0 010 2.1L7.2 15.4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    copy: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><rect x="7" y="7" width="9" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13 4.6V4.5A1.5 1.5 0 0011.5 3h-7A1.5 1.5 0 003 4.5v7A1.5 1.5 0 004.5 13h.1" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    trash: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 6h12M8 6V4.5h4V6M6 6l.7 9.5h6.6L14 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    file: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5.5 3h6l3.5 3.5V17h-9.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M11.5 3v3.5H15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    search: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="5.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M13 13l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4.5 5.5h15a1.5 1.5 0 011.5 1.5v8.5a1.5 1.5 0 01-1.5 1.5H10l-4.5 3.5V17h-1A1.5 1.5 0 013 15.5V7a1.5 1.5 0 011.5-1.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.5 10h9M7.5 13h5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    scale: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 3.5v16.5M7 20h10M5 7h14M12 5.5l-7 1.5M12 5.5l7 1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 7l-2.8 6.2a2.8 2.8 0 005.6 0zM19 7l-2.8 6.2a2.8 2.8 0 005.6 0z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    doc: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5.5 3h6l3.5 3.5V17h-9.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 10h4.5M8 13h4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };
  F.icon = function (n) { return ICON[n] || ''; };

  function wrap(path, o, inner) {
    var e = V.err(path);
    return '<div class="fld' + (e ? ' has-err' : '') + (o.cls ? ' ' + o.cls : '') + '" data-fld="' + esc(path) + '">' +
      inner +
      '<p class="err" id="' + F.id(path) + '_e" role="alert">' + (e ? ICON.err + '<span>' + esc(e) + '</span>' : '') + '</p>' +
      (o.hint ? '<p class="hint" id="' + F.id(path) + '_h">' + o.hint + '</p>' : '') +
      (o.below || '') +
      '</div>';
  }
  function lab(path, o, forInput) {
    if (!o.label) return '';
    var t = esc(o.label) + (o.optional ? ' <span class="opt">optional</span>' : '');
    return forInput === false
      ? '<p class="lbl" id="' + F.id(path) + '_l">' + t + '</p>'
      : '<label class="lbl" for="' + F.id(path) + '">' + t + '</label>';
  }
  function describedBy(path, o) {
    return ' aria-describedby="' + F.id(path) + '_e' + (o.hint ? ' ' + F.id(path) + '_h' : '') + '"';
  }

  /* Wert für die Anzeige: Rohtext während der Eingabe, sonst formatiert */
  function shown(path, o) {
    var raw = V.raw(path);
    if (raw != null) return raw;
    var v = V.get(path);
    if (v == null || v === '') return '';
    if (o.k === 'money') return V.fmtNum(v, Math.abs(v - Math.round(v)) < 0.005 && !o.dec ? 0 : 2);
    if (o.k === 'date') return V.fmtDate(v);
    return String(v);
  }

  /* Textfeld. o.k: text | int | money | date | plz | bnr | email | tel | url */
  F.text = function (path, o) {
    o = o || {};
    var k = o.k || 'text', type = 'text', mode = '', extra = '';
    if (k === 'int' || k === 'plz' || k === 'bnr') { mode = 'numeric'; extra += ' pattern="[0-9]*"'; }
    if (k === 'money') mode = 'decimal';
    if (k === 'date') { mode = 'numeric'; if (!o.placeholder) o.placeholder = 'TT.MM.JJJJ'; }
    if (k === 'email') { type = 'email'; mode = 'email'; }
    if (k === 'tel') { type = 'tel'; mode = 'tel'; }
    if (k === 'url') mode = 'url';
    if (k === 'plz') o.maxlength = 5;
    if (k === 'bnr') o.maxlength = 8;
    if (k === 'date') o.maxlength = 10;
    var inp = '<input class="inp" type="' + type + '" id="' + F.id(path) + '" data-f="' + esc(path) + '" data-k="' + k + '"' +
      ' value="' + esc(shown(path, o)) + '"' +
      (mode ? ' inputmode="' + mode + '"' : '') + extra +
      (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '') +
      (o.maxlength ? ' maxlength="' + o.maxlength + '"' : '') +
      (o.autocomplete ? ' autocomplete="' + o.autocomplete + '"' : ' autocomplete="off"') +
      (k === 'email' || k === 'url' ? ' autocapitalize="none" spellcheck="false"' : '') +
      (V.err(path) ? ' aria-invalid="true"' : '') + describedBy(path, o) + '>';
    var box = '<div class="inp-w' + (o.suffix ? ' has-suf' : '') + '">' + inp +
      (o.suffix ? '<span class="suf" aria-hidden="true">' + esc(o.suffix) + '</span>' : '') + '</div>';
    return wrap(path, o, lab(path, o) + box);
  };

  F.area = function (path, o) {
    o = o || {};
    var v = V.get(path);
    var ta = '<textarea class="inp area" id="' + F.id(path) + '" data-f="' + esc(path) + '" data-k="text" rows="' + (o.rows || 3) + '"' +
      (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '') +
      (o.maxlength ? ' maxlength="' + o.maxlength + '"' : '') +
      (V.err(path) ? ' aria-invalid="true"' : '') + describedBy(path, o) + '>' + esc(v == null ? '' : v) + '</textarea>';
    return wrap(path, o, lab(path, o) + ta);
  };

  F.select = function (path, o) {
    var v = V.get(path);
    var opts = '<option value=""' + (v ? '' : ' selected') + ' disabled>' + esc(o.placeholder || 'Bitte wählen') + '</option>' +
      o.options.map(function (op) {
        if (op.sep) return '<option disabled>──────────</option>';
        return '<option value="' + esc(op.v) + '"' + (String(v) === String(op.v) ? ' selected' : '') + '>' + esc(op.l) + '</option>';
      }).join('');
    var sel = '<div class="inp-w sel-w"><select class="inp sel" id="' + F.id(path) + '" data-sel="' + esc(path) + '"' +
      (o.int ? ' data-int="1"' : '') +
      (V.err(path) ? ' aria-invalid="true"' : '') + describedBy(path, o) + '>' + opts + '</select></div>';
    return wrap(path, o, lab(path, o) + sel);
  };

  /* Auswahl mit einem Tipp (Radio). options: [{v,l,sub}] */
  F.chips = function (path, o) {
    var v = V.get(path);
    var btns = o.options.map(function (op) {
      var on = v === op.v;
      return '<button type="button" class="chip' + (on ? ' on' : '') + (op.sub ? ' has-sub' : '') + '" role="radio" aria-checked="' + on + '" aria-label="' + esc(op.l) + '"' +
        ' data-chip="' + esc(path) + '" data-v="' + esc(String(op.v)) + '"' + (typeof op.v === 'boolean' ? ' data-t="bool"' : (typeof op.v === 'number' ? ' data-t="num"' : '')) + '>' +
        '<span class="chip-c" aria-hidden="true">' + ICON.check + '</span>' +
        '<span class="chip-t"><b>' + esc(op.l) + '</b>' + (op.sub ? '<i>' + esc(op.sub) + '</i>' : '') + '</span></button>';
    }).join('');
    var grp = '<div class="chips' + (o.big ? ' big' : '') + (o.cols ? ' cols-' + o.cols : '') + '" role="radiogroup" aria-labelledby="' + F.id(path) + '_l" id="' + F.id(path) + '">' + btns + '</div>';
    return wrap(path, o, lab(path, o, false) + grp);
  };

  /* Zahl mit Plus/Minus */
  F.stepper = function (path, o) {
    var v = V.get(path);
    var inp = '<div class="step" id="' + F.id(path) + '_w">' +
      '<button type="button" class="step-b" data-step="' + esc(path) + '" data-d="-' + (o.step || 1) + '" data-min="' + o.min + '" data-max="' + o.max + '" aria-label="weniger">' + ICON.minus + '</button>' +
      '<input class="step-i" id="' + F.id(path) + '" data-f="' + esc(path) + '" data-k="' + (o.dec ? 'money' : 'int') + '" inputmode="' + (o.dec ? 'decimal' : 'numeric') + '" value="' + esc(v == null ? '' : (o.dec ? V.fmtNum(v, v % 1 ? 1 : 0) : v)) + '" maxlength="5" autocomplete="off"' + describedBy(path, o) + (V.err(path) ? ' aria-invalid="true"' : '') + '>' +
      '<button type="button" class="step-b" data-step="' + esc(path) + '" data-d="' + (o.step || 1) + '" data-min="' + o.min + '" data-max="' + o.max + '" aria-label="mehr">' + ICON.plus + '</button>' +
      (o.unit ? '<span class="step-u">' + esc(o.unit) + '</span>' : '') +
      '</div>';
    return wrap(path, o, lab(path, o) + inp);
  };

  /* Monatsraster: Beginn am 1. eines Monats */
  F.monat = function (path, o) {
    var v = V.get(path), first = o.from || V.firstOfNextMonth(0), n = o.count || 12, html = '', lastY = null;
    for (var i = 0; i < n; i++) {
      var d = V.addMonths(first, i), p = V.parts(d), on = v === d;
      var hl = o.highlight && o.highlight.indexOf(p.m) >= 0;
      html += '<button type="button" class="mon' + (on ? ' on' : '') + (hl ? ' hl' : '') + '" role="radio" aria-checked="' + on + '" aria-label="1. ' + V.MON[p.m - 1] + ' ' + p.y + '" data-chip="' + esc(path) + '" data-v="' + d + '">' +
        '<b>' + V.MON_K[p.m - 1] + '</b><i>' + (lastY !== p.y || i === 0 ? p.y : '&nbsp;') + '</i></button>';
      lastY = p.y;
    }
    var grp = '<div class="mons" role="radiogroup" aria-labelledby="' + F.id(path) + '_l" id="' + F.id(path) + '">' + html + '</div>';
    return wrap(path, o, lab(path, o, false) + grp);
  };

  F.check = function (path, o) {
    var v = !!V.get(path);
    var box = '<label class="chk' + (v ? ' on' : '') + '" for="' + F.id(path) + '">' +
      '<input type="checkbox" id="' + F.id(path) + '" data-chk="' + esc(path) + '"' + (v ? ' checked' : '') + (V.err(path) ? ' aria-invalid="true"' : '') + describedBy(path, {}) + '>' +
      '<span class="chk-b" aria-hidden="true">' + ICON.check + '</span>' +
      '<span class="chk-t">' + o.html + '</span></label>';
    return wrap(path, { cls: 'fld-chk' }, box);
  };

  F.upload = function (path, o) {
    var v = V.get(path);
    var inner = v && v.name
      ? '<div class="upl done">' + ICON.file + '<span class="upl-n">' + esc(v.name) + '</span><button type="button" class="lnk" data-act="upl-del" data-p="' + esc(path) + '">Entfernen</button></div>'
      : '<label class="upl" for="' + F.id(path) + '">' + ICON.file + '<span>' + esc(o.cta || 'Datei auswählen oder Foto aufnehmen') + '</span>' +
        '<input type="file" class="vh" id="' + F.id(path) + '" data-upl="' + esc(path) + '" accept="' + esc(o.accept || 'image/*,application/pdf') + '"></label>';
    return wrap(path, o, lab(path, o, false) + inner);
  };

  /* Hinweiszeile mit Paragraf (kurz, sachlich) */
  F.note = function (html, kind) {
    return '<p class="note' + (kind ? ' ' + kind : '') + '">' + (kind === 'warn' ? ICON.warn : ICON.info) + '<span>' + html + '</span></p>';
  };

  F.btn = function (label, act, o) {
    o = o || {};
    return '<button type="button" class="btn ' + (o.kind || 'btn-p') + '" data-act="' + act + '"' +
      (o.data ? ' ' + o.data : '') + (o.disabled ? ' disabled' : '') + '>' +
      (o.iconL ? ICON[o.iconL] : '') + '<span>' + esc(label) + '</span>' + (o.icon ? ICON[o.icon] : '') + '</button>';
  };

  /* Tabelle „Bezeichnung – Wert" für Zusammenfassungen */
  F.rows = function (list) {
    return '<dl class="rows">' + list.filter(Boolean).map(function (r) {
      return '<div class="row"><dt>' + esc(r[0]) + '</dt><dd>' + (r[2] ? r[1] : esc(r[1] == null || r[1] === '' ? '–' : r[1])) + '</dd></div>';
    }).join('') + '</dl>';
  };

  F.ring = function (pct, size) {
    var s = size || 44, p = Math.max(0, Math.min(100, Math.round(pct)));
    return '<svg class="ring' + (p >= 100 ? ' full' : '') + '" viewBox="0 0 44 44" width="' + s + '" height="' + s + '" role="img" aria-label="' + p + ' Prozent">' +
      '<circle class="ring-bg" cx="22" cy="22" r="18"/>' +
      '<circle class="ring-fg" cx="22" cy="22" r="18" pathLength="100" style="stroke-dashoffset:' + (100 - p) + '"/>' +
      (p >= 100
        ? '<path class="ring-ok" d="M15 22.5l4.6 4.6L29 17.5"/>'
        : '<text class="ring-t" x="22" y="26" text-anchor="middle">' + p + '</text>') +
      '</svg>';
  };
})();
