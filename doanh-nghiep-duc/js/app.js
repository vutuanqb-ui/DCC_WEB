/* DCC · Bereich für Betriebe – Anwendung: Zustand, Seiten, Prüfungen */
(function () {
  'use strict';
  const V = window.DCCB, F = V.F, R = V.recht, esc = V.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  let S = null;                                   // gespeicherter Zustand
  const UI = { err: {}, raw: {}, edit: {}, zeig: {}, touched: {}, mehr: {}, wahl: false, fokus: '', pick: { q: '', alle: false, offen: false }, tv: { q: '', offen: false, frei: false, i: -1 }, startFrei: {}, neu: '', imp: null };

  /* ================= Zustand ================= */
  function route() {
    const a = location.hash.replace(/^#\/?/, '').split('/');
    return { name: a[0] || 'start', arg: a[1] || '' };
  }
  function go(name, arg) {
    const h = '#/' + name + (arg ? '/' + arg : '');
    if (location.hash === h) render(); else location.hash = h;
  }
  const stelleById = id => S.stellen.find(s => s.id === id) || null;
  const cur = () => { const r = route(); return r.name === 'stelle' ? stelleById(r.arg) : null; };

  function resolve(path) {
    const parts = String(path).split('.');
    let o = S;
    if (parts[0] === 'st') { o = cur(); parts.shift(); }
    return { o, parts };
  }
  V.get = function (path) {
    const r = resolve(path); let o = r.o;
    for (let i = 0; i < r.parts.length; i++) { if (o == null) return undefined; o = o[r.parts[i]]; }
    return o;
  };
  V.set = function (path, val) {
    const r = resolve(path); let o = r.o;
    if (o == null) return;
    for (let i = 0; i < r.parts.length - 1; i++) {
      const k = r.parts[i];
      if (o[k] == null) o[k] = /^\d+$/.test(r.parts[i + 1]) ? [] : {};
      o = o[k];
    }
    o[r.parts[r.parts.length - 1]] = val;
  };
  V.err = path => UI.err[path];
  V.raw = path => (Object.prototype.hasOwnProperty.call(UI.raw, path) ? UI.raw[path] : null);

  let saveT = 0, savedT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      if (!V.store.save(S)) return;
      const el = $('#saved');
      if (!el) return;
      el.textContent = 'Gespeichert';
      el.classList.add('on');
      clearTimeout(savedT);
      savedT = setTimeout(() => el.classList.remove('on'), 1800);
    }, 180);
  }
  const leer = o => Object.keys(o).length === 0;

  /* Standardwerte je Art der Stelle (papier/kurz.py, Kasten „Das setzen wir als Standard“).
     Diese Angaben werden nicht gefragt; der Betrieb ändert sie nur im Block „Nur ausfüllen, wenn es bei Ihnen anders ist“. */
  function standardWerte(art) {
    return {
      befristet: false, ende: '', ort: 'sitz', umfang: 'vollzeit', tage: 5, urlaub: R.urlaubMin(5),
      probezeit: art === 'fachkraft' ? 6 : art === 'azubi' ? 4 : 1,
      ueberstunden: 'nein', ueStunden: null, ueAusgleich: '',
      kuendigung: 'gesetz', kuendigungText: '', faellig: 'monatsende', faelligText: '',
      deutsch: art === 'fachkraft' ? 'B1' : art === 'saison' ? 'keine' : '',
      unterkunft: 'nein', unterkunftKosten: '', miete: null,
      weg: 'ausbildung', reisekosten: art === 'saison'
    };
  }
  function neueStelle() {
    return {
      id: V.uid(), art: '', berufId: '', beruf: '', berufFrei: false, berufRecht: '', berufB: '', fachListe: [], fach: '',
      regl: false, taetigkeit: '', taetAuto: '', anzahl: 1,
      start: '', befristet: false, ende: '', saisonMonate: 8, dauerMonate: 36,
      ort: 'sitz', ortStrasse: '', ortPlz: '', ortOrt: '', ortText: '',
      umfang: 'vollzeit', stunden: 40, tage: 5, urlaub: R.urlaubMin(5), ueberstunden: 'nein', ueStunden: null, ueAusgleich: '', probezeit: null,
      lohnArt: 'monat', lohn: null, entgeltgruppe: '', azv: [null, null, null, null],
      unterkunft: 'nein', unterkunftKosten: '', miete: null, leist: {}, wuensche: '',
      ausbilderWie: 'u0', ausbilder: { anrede: '', vorname: '', nachname: '' }, ausbilderGeb: '',
      ausbilderQuali: '', ausbilderEignung: '',
      bildetAus: '', fachkraefte: null, azubisAktuell: null, kammerArt: '', kammerNr: '', schule: '',
      reisekosten: false, zehnMonate: false, ernte: '', vorSaison: '', vorMonate: null,
      weg: 'ausbildung', erlaubnis: '', erlaubnisText: '',
      kuendigung: 'gesetz', kuendigungText: '', faellig: 'monatsende', faelligText: '', deutsch: '',
      /* Vorbelegung aus dem Tarif (recht.js: tarifVorgabe). Gesetzt, solange das Feld noch den unveränderten Tarifwert hält:
         vorLohn { eur, art, land, ab, status, nachwirkung } · vorGruppe = vorbelegte Tarifgruppe · vorAzv { azv: [...], land, ab, status, nachwirkung } */
      vorLohn: null, vorGruppe: '', vorAzv: null
    };
  }
  /* § 15d BeschV: Reisekosten trägt der Betrieb (Standard); „höchstens 10 von 12 Monaten“ folgt aus der Antwort des Betriebs */
  function saisonFolgen(st) {
    if (st.art !== 'saison') return;
    st.reisekosten = true;
    st.zehnMonate = st.vorSaison === 'nein' ||
      (st.vorSaison === 'ja' && st.vorMonate > 0 && st.vorMonate + (st.saisonMonate || 0) <= V.RECHT.s15d.betriebMonate);
  }
  /* ---------- Vorbelegung aus dem Tarif ----------
     Tarifgebundener Betrieb + Beruf des Gastgewerbes + Tarifwert für Land und Beginn → Lohn (und Tarifgruppe) bzw. Ausbildungsvergütung
     werden eingesetzt. Regeln: Ein Wert, den der Betrieb eingetragen hat, wird nie überschrieben. Ein unveränderter vorbelegter Wert folgt
     Änderungen von Land, Beginn, Tarifantwort und Beruf; entfällt die Grundlage, wird er wieder geleert. Sobald der Betrieb das Feld
     ändert (onInput), ist es sein Wert – die Marke (vorLohn, vorGruppe, vorAzv) wird gelöscht. */
  const vorLohnAktiv = st => !!st.vorLohn && st.lohn === st.vorLohn.eur && st.lohnArt === st.vorLohn.art;
  const vorAzvAktiv = st => !!st.vorAzv && Array.isArray(st.vorAzv.azv) && Array.isArray(st.azv) && st.vorAzv.azv.every((x, i) => st.azv[i] === x);
  function vorbelegen(st) {
    if (!st) return false;
    const vorher = JSON.stringify([st.lohn, st.lohnArt, st.entgeltgruppe, st.azv, st.vorLohn, st.vorGruppe, st.vorAzv]);
    const w = R.tarifVorgabe(st, S), marke = w ? { land: w.land, ab: w.ab, status: w.status, nachwirkung: w.nachwirkung } : null;
    if (st.art === 'fachkraft') {
      const frei = vorLohnAktiv(st);
      const o = w ? null : R.fkOrientierung(st, S);
      if (w && (frei || !(st.lohn > 0))) { st.lohn = w.eur; st.lohnArt = w.art; st.vorLohn = Object.assign({ eur: w.eur, art: w.art }, marke); }
      else if (o && (frei || !(st.lohn > 0))) { st.lohn = o.eur; st.lohnArt = 'monat'; st.vorLohn = o; }
      else if (frei) { st.lohn = null; st.vorLohn = null; }
      else st.vorLohn = null;
      /* Tarifgruppe: wird zusammen mit dem Lohn vorbelegt; eine unveränderte vorbelegte Gruppe bleibt, solange der Tarif des Landes gilt */
      const gFrei = !!st.vorGruppe && st.entgeltgruppe === st.vorGruppe, soll = w ? w.gruppe : '';
      if (soll && (gFrei || (st.vorLohn && !String(st.entgeltgruppe || '').trim()))) { st.entgeltgruppe = soll; st.vorGruppe = soll; }
      else if (gFrei) { st.entgeltgruppe = ''; st.vorGruppe = ''; }
      else st.vorGruppe = '';
      st.vorAzv = null;
    } else if (st.art === 'azubi') {
      const frei = vorAzvAktiv(st), leerAlle = !(st.azv || []).some(x => x > 0);
      if (w && (frei || leerAlle)) { st.azv = [0, 1, 2, 3].map(i => (w.azv[i] > 0 ? w.azv[i] : null)); st.vorAzv = Object.assign({ azv: w.azv.slice() }, marke); }
      else if (frei || leerAlle) {
        /* kein Tarifwert: mit dem niedrigsten Betrag vorbelegen, der Gesetz und Visum genügt */
        const m = R.azvMindestVorschlag(st, S);
        if (m) { st.azv = m.azv.slice(); st.vorAzv = m; } else { if (frei) st.azv = [null, null, null, null]; st.vorAzv = null; }
      }
      else st.vorAzv = null;
      st.vorLohn = null; st.vorGruppe = '';
    } else if (st.art === 'saison') {
      /* Saisonkräfte: keine Fachkraft-Löhne. Vorbelegt wird der gesetzliche Mindestlohn je Stunde zum Beginn – der Tarif kann mehr vorsehen. */
      const ml = R.mindestlohn(st.start), frei = vorLohnAktiv(st);
      if (ml > 0 && (frei || !(st.lohn > 0))) { st.lohn = ml; st.lohnArt = 'stunde'; st.vorLohn = { eur: ml, art: 'stunde', quelle: 'mindestlohn', ab: V.isIso(st.start) ? st.start : V.today() }; }
      else if (!frei) st.vorLohn = null;
      st.vorGruppe = ''; st.vorAzv = null;
    } else { st.vorLohn = null; st.vorGruppe = ''; st.vorAzv = null; }
    return vorher !== JSON.stringify([st.lohn, st.lohnArt, st.entgeltgruppe, st.azv, st.vorLohn, st.vorGruppe, st.vorAzv]);
  }
  /* alle Stellen; true, wenn sich an der gerade angezeigten Stelle etwas geändert hat (dann müssen deren Felder neu gezeichnet werden) */
  function vorbelegenAlle() {
    if (!S || !Array.isArray(S.stellen)) return false;
    const c = cur();
    let sichtbar = false;
    S.stellen.forEach(st => {
      if (!vorbelegen(st) || st !== c) return;
      sichtbar = true;
      ['st.lohn', 'st.azv.0', 'st.azv.1', 'st.azv.2', 'st.azv.3'].forEach(p => { delete UI.raw[p]; delete UI.err[p]; delete UI.touched[p]; });
    });
    return sichtbar;
  }
  const STATUS_TEXT = { gelesen: 'im Tarifvertrag gelesen', sekundaer: 'aus einer Zusammenfassung gelesen', berechnet: 'berechnet' };
  /* Zeile am Feld: woher der vorbelegte Wert stammt */
  function vorHinweis(v) {
    if (!v) return '';
    if (v.quelle === 'pflege') return '<p class="vor">' + F.icon('edit') + '<span><b>Mit dem Ausbildungsentgelt nach TVAöD-Pflege vorbelegt – bitte prüfen</b><i>' +
      esc('Tarif des öffentlichen Dienstes, gültig ab ' + V.fmtDate(v.ab) + ' · Viele Pflegeeinrichtungen zahlen danach; ohne Tarifbindung muss die Vergütung angemessen sein (§ 19 PflBG)') + '</i></span></p>';
    if (v.quelle === 'pflegemindest') return '<p class="vor">' + F.icon('edit') + '<span><b>Mit dem Pflegemindestlohn vorbelegt – bitte prüfen</b><i>' +
      esc((v.fk ? 'Pflegefachkräfte' : 'Qualifizierte Pflegehilfskräfte') + ': ' + V.fmtEur(v.stunde) + ' je Stunde ab ' + V.fmtDate(v.ab) + ' · gilt in der Altenpflege; Kliniken zahlen meist nach TVöD-P und damit mehr') + '</i></span></p>';
    if (v.quelle === 'orientierung') return '<p class="vor">' + F.icon('edit') + '<span><b>Mit dem Tariflohn für Fachkräfte vorbelegt – bitte prüfen</b><i>' +
      esc('Tarif Gastgewerbe ' + V.landName(v.land) + ', Einstieg Fachkraft' + (v.alt ? ' (bisherige Tabelle)' : '') + ' · Ohne Tarifbindung prüft die Bundesagentur für Arbeit, ob der Lohn dem vergleichbarer Fachkräfte entspricht – der Tariflohn ist dafür der sichere Maßstab') + '</i></span></p>';
    if (v.quelle === 'mindest') return '<p class="vor">' + F.icon('edit') + '<span><b>Mit dem Mindestbetrag vorbelegt – bitte prüfen</b><i>' +
      esc(['Höchster Wert aus: Mindestausbildungsvergütung', 'Lebensunterhalt für das Visum (' + V.fmtEur(v.visum, 0) + ' brutto im Monat)']
        .concat((v.grund || []).indexOf('tarif') >= 0 ? [(v.tarifVoll ? 'Tarif Gastgewerbe ' : '80 % des Tarifs Gastgewerbe ') + V.landName(v.land)] : []).join(' · ') +
        ((v.grund || []).indexOf('tarif') >= 0 && v.tarifAlt ? ' · bisherige Tariftabelle, die neuen Beträge sind noch nicht veröffentlicht und liegen höher' : '') + ' · Sie können mehr zahlen') + '</i>' +
        (v.tarifVoll ? '' : '<i>Die Vergütung steigt jedes Ausbildungsjahr, wie es das Gesetz verlangt – im gleichen Verhältnis wie die gesetzliche Mindestvergütung (2. Jahr +18 %, 3. Jahr +35 %, 4. Jahr +40 %).</i>') + '</span></p>';
    if (v.quelle === 'mindestlohn') return '<p class="vor">' + F.icon('edit') + '<span><b>Mit dem gesetzlichen Mindestlohn vorbelegt – bitte prüfen</b><i>' +
      esc('Gilt ab ' + V.fmtDate(v.ab) + ' · Ihr Tarifvertrag kann einen höheren Stundenlohn vorsehen') + '</i></span></p>';
    const zus = [v.status === 'berechnet' ? 'berechneter Wert, die neue Tabelle ist noch nicht veröffentlicht' : '', v.nachwirkung ? 'Tarifvertrag in Nachwirkung' : ''].filter(Boolean);
    return '<p class="vor">' + F.icon('edit') + '<span><b>Nach Tarif vorbelegt – bitte prüfen</b><i>' +
      esc(['Tarif Gastgewerbe ' + V.landName(v.land) + ', gültig ab ' + V.fmtDate(v.ab)].concat(zus).join(' · ')) + '</i></span></p>';
  }
  const vorKurz = v => (v && v.quelle === 'pflege' ? ' · nach TVAöD-Pflege vorbelegt' : v && v.quelle === 'pflegemindest' ? ' · mit dem Pflegemindestlohn vorbelegt' : v && v.quelle === 'orientierung' ? ' · mit dem Tariflohn für Fachkräfte vorbelegt' : v && v.quelle === 'mindest' ? ' · mit dem Mindestbetrag vorbelegt' : v && v.quelle === 'mindestlohn' ? ' · mit dem gesetzlichen Mindestlohn vorbelegt' : v ? ' · nach Tarif vorbelegt' + (v.status === 'berechnet' ? ' (berechneter Wert)' : '') : '');
  const vorDaten = v => (v && v.quelle === 'pflege' ? 'nein – Ausbildungsentgelt nach TVAöD-Pflege als Orientierung vorbelegt' : v && v.quelle === 'pflegemindest' ? 'nein – mit dem Pflegemindestlohn vorbelegt' : v && v.quelle === 'orientierung' ? 'nein – mit dem Tariflohn für Fachkräfte als Orientierung vorbelegt (Tarif Gastgewerbe ' + V.landName(v.land) + ')' : v && v.quelle === 'mindest' ? 'nein – mit dem Mindestbetrag vorbelegt (Gesetz, Visum' + ((v.grund || []).indexOf('tarif') >= 0 ? (v.tarifVoll ? ', Tarif' : ', 80 % Tarif') + (v.tarifAlt ? ' nach bisheriger Tabelle' : '') : '') + ')' : v ? ['ja', 'Tarif Gastgewerbe ' + V.landName(v.land) + ', gültig ab ' + V.fmtDate(v.ab), 'Status: ' + (STATUS_TEXT[v.status] || v.status)].concat(v.nachwirkung ? ['Tarifvertrag in Nachwirkung'] : []).join(' · ') : 'nein');
  /* Art einer Stelle festlegen (erste Auswahl): setzt alle Standardwerte dieser Art */
  function artSetzen(st, art) {
    const war = st.art || st.__art || '';   /* „Andere Art wählen“ leert st.art – die alte Art steht dann in __art */
    if (war !== art && (art === 'saison' || war === 'saison')) {
      st.berufId = ''; st.beruf = ''; st.berufFrei = false; st.fachListe = []; st.fach = ''; st.taetigkeit = ''; st.taetAuto = ''; st.regl = false; st.berufRecht = ''; st.berufB = '';
    }
    /* Art gewechselt: Lohnangaben der alten Art passen nicht mehr (Ausbildungsvergütung ≠ Monatslohn ≠ Stundenlohn) */
    if (war && war !== art) { st.lohn = null; st.vorLohn = null; st.entgeltgruppe = ''; st.vorGruppe = ''; st.azv = [null, null, null, null]; st.vorAzv = null; ['st.lohn', 'st.azv.0', 'st.azv.1', 'st.azv.2', 'st.azv.3', 'st.entgeltgruppe'].forEach(p => { delete UI.raw[p]; delete UI.err[p]; delete UI.touched[p]; }); }
    Object.assign(st, standardWerte(art));
    st.art = art; st.__art = art;
    st.lohnArt = art === 'saison' ? 'stunde' : 'monat';
    if (!(st.stunden > 0) || (art === 'saison' && st.stunden < V.RECHT.s15d.minStunden)) st.stunden = 40;
    if (art === 'azubi') {
      st.erlaubnis = ''; st.erlaubnisText = '';
      const b = V.BERUFE.find(x => x.id === st.berufId);
      st.regelMonate = b ? b.d : 36; st.dauerMonate = st.regelMonate;
      const g = R.probeGrenzen(st);
      if (g.min === g.max) st.probezeit = g.min;
    } else st.erlaubnis = st.regl ? 'ja' : 'nein';
    saisonFolgen(st);
    vorbelegen(st);
    UI.pick = { q: '', alle: false, offen: false };
  }
  /* Ältere gespeicherte Stände: fehlende Felder mit den Vorgaben füllen, damit nichts abstürzt */
  function migrate() {
    if (!S || typeof S !== 'object') return;
    const b = V.demoBetrieb();
    if (!S.web || typeof S.web !== 'object') {
      /* Stände von vor der Impressum-Abfrage: Wer schon Angaben hat, wird nicht noch einmal nach der Webseite gefragt */
      const f = S.firma || {};
      const begonnen = !!(S.vorbereitet || f.name || f.strasse || f.plz || (S.ui && S.ui.done && S.ui.done['betrieb:firma']));
      S.web = Object.assign({}, b.web, { status: begonnen ? 'manuell' : '' });
    }
    const altTarif = !!(S.tarif && typeof S.tarif === 'object' && S.tarif.wahl === undefined);
    ['firma', 'lohn', 'tarif', 'personen', 'erkl', 'web', 'ui'].forEach(k => {
      if (!S[k] || typeof S[k] !== 'object') S[k] = b[k];
      else Object.keys(b[k]).forEach(f => { if (S[k][f] === undefined) S[k][f] = b[k][f]; });
    });
    if (!Array.isArray(S.personen.u) || !S.personen.u.length) S.personen.u = b.personen.u;
    if (!S.personen.kontakt || typeof S.personen.kontakt !== 'object') S.personen.kontakt = b.personen.kontakt;
    if (S.personen.allein == null) S.personen.allein = true;
    if (S.personen.kontaktGleich == null) S.personen.kontaktGleich = true;
    if (!S.ui.done || typeof S.ui.done !== 'object') S.ui.done = {};
    if (!Array.isArray(S.web.felder)) S.web.felder = [];
    if (!Array.isArray(S.web.hinweise)) S.web.hinweise = [];
    if (['', 'ok', 'manuell', 'fehler'].indexOf(S.web.status) < 0) S.web.status = 'manuell';
    /* Tarifbindung: drei Knöpfe statt „gilt“ und „Grund“ */
    if (altTarif || ['', 'verband', 'ave', 'nein'].indexOf(S.tarif.wahl) < 0) {
      const t = S.tarif;
      t.wahl = t.gilt === 'ja' ? (t.grund === 'verband' || t.grund === 'haus' ? 'verband' : t.grund === 'ave' ? 'ave' : '') : t.gilt === 'nein' ? 'nein' : '';
    }
    if (!S.erkl.leiharbeit) S.erkl.leiharbeit = 'nein';
    /* Betriebsnummer: selbst eintragen, später nachreichen oder noch keine */
    if (['eingabe', 'spaeter', 'keine'].indexOf(S.lohn.modus) < 0) S.lohn.modus = S.lohn.modus ? 'spaeter' : 'eingabe';
    /* Kurzanfrage „Gespräch vereinbaren“ */
    const hl = henLeer();
    if (!S.hen || typeof S.hen !== 'object') S.hen = hl;
    else Object.keys(hl).forEach(k => { if (S.hen[k] === undefined) S.hen[k] = hl[k]; });
    if (!Array.isArray(S.stellen)) S.stellen = [];
    const d = neueStelle();
    S.stellen.forEach(st => {
      Object.keys(d).forEach(k => { if (k !== 'id' && st[k] === undefined) st[k] = d[k] == null ? d[k] : V.clone(d[k]); });
      if (!st.id) st.id = V.uid();
      if (!st.leist || typeof st.leist !== 'object') st.leist = {};
      if (!Array.isArray(st.azv)) st.azv = [null, null, null, null];
      if (!st.ausbilder || typeof st.ausbilder !== 'object') st.ausbilder = { anrede: '', vorname: '', nachname: '' };
      if (st.art) {
        /* nicht mehr gefragte Angaben: leere Werte bekommen den Standard der Art */
        const w = standardWerte(st.art);
        ['ort', 'umfang', 'ueberstunden', 'kuendigung', 'faellig', 'unterkunft', 'weg'].forEach(k => { if (!st[k]) st[k] = w[k]; });
        if (!st.tage) st.tage = 5;
        if (st.urlaub == null) st.urlaub = R.urlaubMin(st.tage);
        if (st.probezeit == null) { const g = R.probeGrenzen(st); st.probezeit = g.min === g.max ? g.min : w.probezeit; }
        if (!(st.stunden > 0)) st.stunden = 40;
        if (st.art !== 'azubi') {
          if (!st.erlaubnis) st.erlaubnis = st.regl ? 'ja' : 'nein';
          if (!st.deutsch) st.deutsch = w.deutsch;
        }
        saisonFolgen(st);
      }
      st.__art = st.art;
    });
    if (typeof S.tarif.id !== 'string' || (S.tarif.id && !V.verbandById(S.tarif.id))) S.tarif.id = '';
    /* unveränderte Vorbelegungen folgen einer neuen Tariftabelle; abgesendete Stände bleiben, wie sie sind */
    if (!S.ui.gesendet) vorbelegenAlle();
  }

  /* ================= Texte und kleine Helfer ================= */
  /* Die drei Wege (papier/kurz.py: Formular A, B, C). block/lead: Überschrift und Zeile der Karte */
  const ART = {
    azubi: { l: 'Auszubildende/r', sub: 'Berufsausbildung im Betrieb · § 16a Aufenthaltsgesetz', block: 'Der Ausbildungsplatz', lead: 'Berufsschule und Kammer ermitteln wir.' },
    fachkraft: { l: 'Fachkraft', sub: 'Qualifizierte Beschäftigung · § 18a und § 18b Aufenthaltsgesetz', block: 'Die Stelle', lead: 'Die Aufgabenbeschreibung erstellen wir nach dem Berufsbild.' },
    saison: { l: 'Saisonkraft', sub: 'Kurzzeitige kontingentierte Beschäftigung bis 8 Monate · § 15d Beschäftigungsverordnung', block: 'Der Einsatz', lead: 'Höchstens 8 Monate je Person.' }
  };
  const ARTEN = ['azubi', 'fachkraft', 'saison'];
  const BEREICH = {
    'IH': 'Industrie und Handel', 'Hw': 'Handwerk', 'IH/Hw': 'Industrie und Handel oder Handwerk', 'Lw': 'Landwirtschaft',
    'ÖD': 'Öffentlicher Dienst', 'FB': 'Freie Berufe', 'Hausw': 'Hauswirtschaft', 'See': 'Seeschifffahrt', 'Pfl': 'Pflegeschule'
  };
  const KAMMER = {
    'IH': 'Industrie- und Handelskammer (IHK)', 'Hw': 'Handwerkskammer', 'Lw': 'Landwirtschaftskammer oder zuständige Landesbehörde',
    'ÖD': 'zuständige Stelle des öffentlichen Dienstes', 'FB': 'Kammer des jeweiligen freien Berufs',
    'Hausw': 'zuständige Stelle für Hauswirtschaft', 'See': 'Berufsbildungsstelle Seeschifffahrt', 'Pfl': 'Pflegeschule und Träger der praktischen Ausbildung'
  };
  const LEIST = [
    { k: 'verpflegung', l: 'Verpflegung', per: 'Wert pro Monat' },
    { k: 'fahrt', l: 'Fahrtkosten oder Ticket', per: 'Wert pro Monat' },
    { k: 'sonder', l: 'Urlaubs- oder Weihnachtsgeld', per: 'Betrag pro Jahr' },
    { k: 'sonst', l: 'Sonstiges', per: 'Wert pro Monat' }
  ];
  /* Weg der Qualifikation (nur Fachkraft) */
  const WEG = [
    { v: 'ausbildung', l: 'Berufsausbildung, in Deutschland anerkannt', sub: '§ 18a AufenthG', k: 'Berufsausbildung, anerkannt (§ 18a AufenthG)' },
    { v: 'studium', l: 'Hochschulabschluss', sub: '§ 18b AufenthG', k: 'Hochschulabschluss (§ 18b AufenthG)' },
    { v: 'erfahrung', l: 'Berufserfahrung ohne anerkannten deutschen Abschluss', sub: '§ 19c Abs. 2 AufenthG, § 6 BeschV', k: 'Berufserfahrung (§ 19c Abs. 2 AufenthG, § 6 BeschV)' },
    { v: 'anerkennung', l: 'Anerkennung wird in Deutschland nachgeholt', sub: 'Anerkennungspartnerschaft, § 16d Abs. 3 AufenthG', k: 'Anerkennungspartnerschaft (§ 16d Abs. 3 AufenthG)' }
  ];
  const wegText = st => (WEG.find(w => w.v === (st.weg || 'ausbildung')) || WEG[0]).k;
  const DEUTSCH = [{ v: 'keine', l: 'Keine Vorgabe' }, { v: 'A1', l: 'A1' }, { v: 'A2', l: 'A2' }, { v: 'B1', l: 'B1' }, { v: 'B2', l: 'B2' }, { v: 'C1', l: 'C1' }];
  const deutschText = st => st.deutsch === 'keine' ? 'keine Vorgabe' : (st.deutsch || '');
  const kuendText = st => st.kuendigung === 'gesetz' ? 'gesetzliche Fristen (§ 622 BGB)' : st.kuendigung === 'tarif' ? 'nach Tarifvertrag' : (st.kuendigungText || '');
  const faelligText = st => st.faellig === 'monatsende' ? 'zum Monatsende' : st.faellig === 'folgemonat' ? 'bis zum 15. des Folgemonats' : (st.faelligText || '');
  const QUALI = [
    { v: 'abschluss', l: 'Abschluss im Ausbildungsberuf', sub: 'Gesellen- oder Abschlussprüfung' },
    { v: 'meister', l: 'Meisterprüfung', sub: 'auch Industriemeister/in oder Techniker/in' },
    { v: 'studium', l: 'Hochschulabschluss in der Fachrichtung' },
    { v: 'andere', l: 'Andere Qualifikation', sub: 'zum Beispiel langjährige Berufserfahrung' }
  ];
  const EIGNUNG = [{ v: 'kammer', l: 'Bei der Kammer bereits eingetragen' }, { v: 'aevo', l: 'Ausbildereignungsprüfung (AEVO)' }, { v: 'meister4', l: 'Meisterprüfung Teil IV' }, { v: 'nein', l: 'Noch nicht' }];
  const optText = (list, v) => { const o = list.find(x => x.v === v); return o ? o.l : ''; };
  /* Ausbildereignung nach AEVO: nicht in der Pflege (§ 63 PflBG) und nicht bei freien Berufen (§ 1 Satz 2 AEVO) */
  const aevoGilt = st => !st.berufRecht && st.berufB !== 'FB';
  /* Gesamtzahl der Beschäftigten: Pflicht nur bei Ausbildung nach BBiG/HwO */
  const beschPflicht = () => S.stellen.some(st => st.art === 'azubi' && !st.berufRecht);
  const nameU = u => [u.vorname, u.nachname].filter(Boolean).join(' ').trim();
  const anredeText = u => (u.anrede === 'Frau' || u.anrede === 'Herr') ? u.anrede + ' ' + u.nachname : nameU(u);
  const rf = () => V.rechtsform(S.firma.rechtsform);
  const brauchtAllein = () => { const v = S.firma.rechtsform; return !!v && v !== 'einzel' && v !== 'ek'; };
  const jahrJetzt = () => V.parts(V.today()).y;
  /* Jünger als 24 Monate? Aus dem Gründungsjahr, wenn bekannt; sonst die Antwort des Betriebs (firma.jung) */
  function betriebJung() {
    const f = S.firma, t = V.parts(V.today());
    if (f.gruendJahr >= 1700 && f.gruendJahr <= t.y) return (t.y - f.gruendJahr) * 12 + (t.m - (f.gruendMonat || 1)) < 24;
    return f.jung === 'ja' ? true : f.jung === 'nein' ? false : null;
  }
  const gruendText = () => { const f = S.firma; return f.gruendJahr ? ((f.gruendMonat ? V.MON[f.gruendMonat - 1] + ' ' : '') + f.gruendJahr) : ''; };
  /* ---------- Tarifvertrag oder Arbeitgeberverband: Suchfeld über die Liste in verbaende.js ---------- */
  /* Branchen des Betriebs: die Berufe seiner Stellen und die Branche des Betriebs (für die Reihenfolge der Treffer) */
  function tvBranchen() {
    const out = [];
    const add = g => { if (g && out.indexOf(g) < 0) out.push(g); };
    S.stellen.forEach(st => {
      const b = V.BERUFE.find(x => x.id === st.berufId);
      if (b) add(b.g);
      else if (st.art === 'saison') Object.keys(V.HELFER).forEach(g => { if (V.HELFER[g].some(x => 'h:' + x.n === st.berufId)) add(g); });
    });
    add(S.firma.branche);
    return out;
  }
  const tvSuche = () => V.tarifSuche(UI.tv.q, { land: S.firma.land, branchen: tvBranchen(), wahl: S.tarif.wahl });
  function tvMeta(e) {
    const laender = e.l.split(',');
    return [e.y === 'v' ? 'Arbeitgeberverband' : 'Tarifvertrag', (V.TARIF_BRANCHE[e.b] || [])[1] || '',
      e.l === 'DE' ? 'bundesweit' : laender.length > 3 ? 'mehrere Bundesländer' : V.verbandLaender(e), e.a ? 'allgemeinverbindlich' : ''].filter(Boolean).join(' · ');
  }
  /* Treffer als Liste von Optionen; die letzte Zeile „selbst eintragen“ steht immer da. Namen bleiben deutsch (data-notr). */
  function tvResults() {
    const q = UI.tv.q.trim();
    let r = tvSuche(), h = '', n = 0;
    /* „allgemeinverbindlich“ gewählt, aber für Land und Branche keiner bekannt: das sagen und die Verbände/Tarifverträge zeigen */
    if (!q && !r.treffer.length && S.tarif.wahl === 'ave' && (S.firma.land || tvBranchen().length)) {
      h += '<p class="pk-none">Für Ihr Bundesland und Ihre Branche ist uns kein allgemeinverbindlicher Tarifvertrag bekannt. Bitte wählen Sie Ihren Tarifvertrag aus der Liste oder tragen Sie ihn selbst ein.</p>';
      r = V.tarifSuche('', { land: S.firma.land, branchen: tvBranchen(), wahl: 'verband' });
    }
    const opt = (cls, attr, inner) => '<button type="button" class="' + cls + ' tv-o' + (n === UI.tv.i ? ' is-akt' : '') + '" role="option" id="tvo_' + n + '" aria-selected="' + (n++ === UI.tv.i) + '" ' + attr + '>' + inner + '</button>';
    if (!q && r.treffer.length) h += '<p class="pk-t">' + (S.firma.land && tvBranchen().length ? 'Vorschläge für Ihr Bundesland und Ihre Branche' : S.firma.land ? 'Vorschläge für Ihr Bundesland' : 'Vorschläge für Ihre Branche') + '</p>';
    if (q && !r.treffer.length) h += '<p class="pk-none">Kein Treffer in der Liste.</p>';
    if (!q && !r.treffer.length) h += '<p class="pk-none">Tippen Sie den Namen oder die Branche, zum Beispiel „DEHOGA“, „Bäcker“ oder „Friseur“.</p>';
    if (r.treffer.length) h += '<div class="pk-list">' + r.treffer.map(e => opt('pk', 'data-act="tv-pick" data-id="' + esc(e.i) + '"', '<b data-notr>' + esc(e.n) + '</b><i>' + esc(tvMeta(e)) + '</i>')).join('') + '</div>';
    if (r.gesamt > r.treffer.length) h += '<p class="pk-more">' + (r.gesamt - r.treffer.length) + ' weitere Treffer – bitte genauer eingeben.</p>';
    return h + opt('sug', 'data-act="tv-frei"', 'Anderer Tarifvertrag / anderer Verband – Namen selbst eintragen');
  }
  function tvFeld() {
    const t = S.tarif, e = UI.err['tarif.name'], gew = V.verbandById(t.id), L = 'Name des Tarifvertrags oder des Arbeitgeberverbands';
    /* eigener Name: neu gewählt („selbst eintragen“) oder aus einem älteren Stand ohne Kennung */
    if (!UI.tv.offen && (UI.tv.frei || (String(t.name || '').trim() && !gew))) {
      return F.text('tarif.name', {
        label: L, placeholder: 'z. B. Entgelttarifvertrag Hotel- und Gaststättengewerbe', maxlength: 240,
        hint: 'Auch ein Haustarifvertrag zählt – bitte hier nennen.',
        below: '<p class="alts"><button type="button" class="lnk" data-act="tv-open">Aus der Liste wählen</button></p>'
      });
    }
    let h = '<div class="fld' + (e ? ' has-err' : '') + '" data-fld="tarif.name">';
    if (gew && !UI.tv.offen) {
      h += '<p class="lbl">' + L + '</p><div class="picked"><div><b data-notr>' + esc(t.name) + '</b><i>' + esc(tvMeta(gew)) + '</i></div><button type="button" class="lnk" data-act="tv-open">Ändern</button></div>';
    } else {
      h += '<label class="lbl" for="tvQ">' + L + '</label><div class="pick"><div class="inp-w pick-s">' + F.icon('search') +
        '<input class="inp" id="tvQ" data-tv="q" type="search" role="combobox" aria-expanded="true" aria-controls="tvRes" aria-autocomplete="list" enterkeyhint="search"' +
        ' placeholder="Suchen, z. B. DEHOGA, Bäcker, Friseur" value="' + esc(UI.tv.q) + '" autocomplete="off" autocapitalize="none" spellcheck="false"></div>' +
        '<div id="tvRes" role="listbox" aria-label="Treffer">' + tvResults() + '</div></div>';
    }
    h += '<p class="err" role="alert">' + (e ? F.icon('err') + '<span>' + esc(e) + '</span>' : '') + '</p>';
    if (!gew || UI.tv.offen) h += '<p class="hint">Auch ein Haustarifvertrag zählt – Sie finden ihn in der Liste.</p>';
    /* Mitgliedschaft im Verband heißt nicht immer Tarifbindung – nur ein ruhiger Hinweis, keine weitere Frage */
    else if (gew.y === 'v') h += F.note('Mitglied ohne Tarifbindung (OT)? Dann gilt der Tarifvertrag für Ihren Betrieb nicht automatisch – wählen Sie in diesem Fall oben „Nein“.');
    return h + '</div>';
  }
  /* Eintrag der Liste übernehmen */
  function tvSetzen(e) {
    const t = S.tarif, br = (V.TARIF_BRANCHE[e.b] || [])[0];
    t.id = e.i; t.name = e.n; t.verband = e.y === 'v' ? (e.k || e.n) : '';
    if (t.gilt === 'ja' && t.grund !== 'ave') t.grund = e.i === 'sonst-haustarif' ? 'haus' : 'verband';
    /* Der gewählte Tarifvertrag legt die Branche fest (stärker als die Ableitung aus dem Beruf) */
    if (br && (!S.firma.branche || S.firma.brancheAuto)) { S.firma.branche = br; S.firma.brancheAuto = false; }
    UI.tv = { q: '', offen: false, frei: false, i: -1 };
    vorbelegenAlle();
  }
  function stTitel(st) {
    return (st.anzahl > 1 ? st.anzahl + ' × ' : '') + (st.beruf || 'Neue Stelle');
  }
  function stEnde(st) {
    if (!V.isIso(st.start)) return '';
    if (st.art === 'saison') return st.saisonMonate ? V.endAfter(st.start, st.saisonMonate) : '';
    if (st.art === 'azubi') return st.dauerMonate ? V.endAfter(st.start, st.dauerMonate) : '';
    return st.befristet ? st.ende : '';
  }
  function lohnText(st) {
    if (st.art === 'azubi') {
      const a = (st.azv || []).slice(0, R.jahreAusbildung(st)).filter(x => x > 0);
      return a.length ? a.map(x => V.fmtEurKurz(x)).join(' / ') : '';
    }
    return st.lohn > 0 ? V.fmtEurKurz(st.lohn) + (st.lohnArt === 'stunde' ? ' je Stunde' : ' im Monat') : '';
  }
  function ortText(st) {
    if (st.ort === 'andere') return [st.ortStrasse, [st.ortPlz, st.ortOrt].filter(Boolean).join(' ')].filter(Boolean).join(', ') || 'andere Adresse';
    if (st.ort === 'wechselnd') return 'wechselnde Einsatzorte' + (st.ortText ? ': ' + st.ortText : '');
    if (st.ort === 'sitz' && standortText()) return standortText();
    return 'am Firmensitz';
  }
  function ausbilderName(st) {
    if (st.ausbilderWie === 'u0') return nameU(S.personen.u[0]);
    return nameU(st.ausbilder);
  }
  const ck = (s, t, p) => '<p class="ck s-' + s + '">' + F.icon(s === 'ok' ? 'check' : s === 'err' ? 'err' : s === 'warn' ? 'warn' : 'info') +
    '<span>' + esc(t) + (p ? ' <small>' + esc(p) + '</small>' : '') + '</span></p>';

  /* ================= Abschnitte ================= */
  const SEC = {};
  const aendern = key => '<p class="alts"><button type="button" class="lnk" data-act="edit" data-k="' + key + '">' + F.icon('edit') + 'Ändern</button></p>';
  /* Vorbereitete Angaben stehen als Übersicht da; „Ändern“ zeigt die Felder. Bestätigt werden muss nichts. */
  const fest = key => !!S.vorbereitet && !UI.edit[key];
  /* Ein Block der Seite. Alle Blöcke sind immer offen – es gibt keine Reihenfolge und keine Freigabe. */
  function block(id, nr, titel, body) {
    return '<section class="sec is-open" data-sec="' + id + '" id="sec_' + id + '"><header class="sec-h"><span class="sec-n">' + nr + '</span>' +
      '<div class="sec-tt"><h3>' + esc(titel) + '</h3></div></header><div class="sec-b">' + body + '</div></section>';
  }

  /* ---------- Betrieb: Angaben aus dem Impressum der Firmenwebseite (nur Neukunden) ---------- */
  const webFrage = () => !S.vorbereitet && S.web.status === '';
  const ausWeb = path => S.web.status === 'ok' && S.web.felder.indexOf(path) >= 0;
  const webQuelle = () => {
    const q = String(S.web.quelle || '');
    if (!/^https?:\/\//i.test(q)) return esc(S.web.url);
    return '<a href="' + esc(q) + '" target="_blank" rel="noopener noreferrer">' + esc(q.replace(/^https?:\/\//i, '').replace(/\/$/, '')) + '</a>';
  };
  /* Hinweise der Abfrage: die zu Personen gehören in den Abschnitt „Vertretung und Kontakt“ */
  const webHinweise = personen => S.web.hinweise.filter(t => /Vertretungsberechtigte|Funktion/.test(t) === personen).map(t => ck('info', t)).join('');
  const webNote = () => F.note('Gelesen aus Ihrem Impressum' + (V.isIso(S.web.am) ? ' am ' + esc(V.fmtDate(S.web.am)) : '') + ': ' + webQuelle() +
    '. Bitte prüfen Sie jede Angabe. Was dort nicht stand, haben wir leer gelassen.');
  /* Das Impressum nennt den Betreiber der Webseite (oft den Hauptsitz). Viele Inhaber haben mehrere Betriebe oder Filialen:
     dann gibt der Betrieb die Arbeitsstätte selbst an – Anschrift, Telefon und E-Mail. */
  function standortFrage() {
    const f = S.firma;
    let h = '<p class="grp-t">Wo arbeiten die neuen Beschäftigten?</p>' +
      F.note('Die Angaben oben stammen von Ihrer Webseite – das ist meist der Hauptsitz. Arbeiten die neuen Beschäftigten in einer Filiale oder einem anderen Betrieb mit anderer Anschrift, anderer Telefonnummer oder E-Mail, tragen Sie diese Arbeitsstätte bitte selbst ein. Die Webseite allein reicht dafür nicht.') +
      F.chips('firma.standort', { label: 'Arbeiten die Beschäftigten an der oben genannten Anschrift?', options: [{ v: 'gleich', l: 'Ja, an dieser Anschrift' }, { v: 'anders', l: 'Nein, in einer Filiale oder einem anderen Betrieb' }] });
    if (f.standort === 'anders') {
      h += F.text('firma.stName', { label: 'Name der Filiale oder des Betriebs', placeholder: 'z. B. Restaurant am Markt', maxlength: 160 }) +
        F.text('firma.stStrasse', { label: 'Straße und Nr.' }) +
        '<div class="grid g-13">' + F.text('firma.stPlz', { label: 'PLZ', k: 'plz' }) + F.text('firma.stOrt', { label: 'Ort' }) + '</div>' +
        '<div class="grid g-11">' + F.text('firma.stTelefon', { label: 'Telefon der Arbeitsstätte', k: 'tel' }) + F.text('firma.stEmail', { label: 'E-Mail der Arbeitsstätte', k: 'email' }) + '</div>' +
        '<p class="hint">Die Betriebsnummer gehört zur Arbeitsstätte. Hat die Filiale eine eigene, tragen Sie bitte diese ein.</p>';
    }
    return h;
  }
  const standortText = () => { const f = S.firma; return f.standort === 'anders' ? [f.stName, f.stStrasse, [f.stPlz, f.stOrt].filter(Boolean).join(' ')].filter(x => String(x || '').trim()).join(', ') : ''; };
  function webPanel() {
    const laedt = !!UI.imp;
    return '<p class="sec-lead">Hat Ihr Betrieb eine Webseite? Dann übernehmen wir Firma, Anschrift und Kontaktdaten aus Ihrem Impressum. Sie prüfen die Angaben nur noch.</p>' +
      F.text('web.url', { label: 'Webseite Ihres Betriebs', k: 'url', placeholder: 'www.gasthaus-xyz.de', autocomplete: 'url', maxlength: 200 }) +
      '<div role="status" aria-live="polite">' + (laedt ? ck('info', 'Wir lesen Ihr Impressum. Das dauert meist nur wenige Sekunden.') : '') + '</div>' +
      '<div class="sec-f">' + '<button type="button" class="lnk" data-act="imp-manuell">Lieber selbst eintragen</button>' +
      F.btn(laedt ? 'Wird gelesen …' : 'Daten übernehmen', 'imp-holen', laedt ? { kind: 'btn-p is-soft', disabled: true } : { icon: 'arrow' }) + '</div>';
  }
  const kurzText = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
  /* Antwort der Abfrage in den Zustand schreiben. Nur geprüfte Werte, nichts wird ergänzt. Gibt die Zahl der übernommenen Angaben zurück. */
  function webUebernehmen(d, eingabe) {
    const fe = (d && typeof d.felder === 'object' && d.felder) || {}, f = S.firma, u = S.personen.u[0], got = [];
    const setze = (obj, key, path, val) => { if (val) { obj[key] = val; got.push(path); } };
    setze(f, 'name', 'firma.name', kurzText(fe.firma, 120));
    if (V.rechtsform(fe.rechtsform)) { f.rechtsform = fe.rechtsform; got.push('firma.rechtsform'); afterSet('firma.rechtsform', fe.rechtsform); }
    setze(f, 'strasse', 'firma.strasse', kurzText(fe.strasse, 80));
    setze(f, 'hausnr', 'firma.hausnr', kurzText(fe.hausnr, 10));
    if (/^\d{5}$/.test(fe.plz || '')) {
      f.plz = fe.plz; got.push('firma.plz');
      const c = V.plzLaender(fe.plz);
      if (c && c.length === 1) { f.land = c[0]; f.landAuto = true; vorbelegenAlle(); }
    }
    setze(f, 'ort', 'firma.ort', kurzText(fe.ort, 60));
    setze(f, 'registerGericht', 'firma.registerGericht', kurzText(fe.registerGericht, 80));
    setze(f, 'registerNr', 'firma.registerNr', kurzText(fe.registerNr, 30));
    const ust = kurzText(fe.ustId, 14).replace(/\s/g, '').toUpperCase();
    if (/^DE\d{9}$/.test(ust)) { S.personen.ustId = ust; got.push('personen.ustId'); }
    const tel = kurzText(fe.telefon, 30), mail = kurzText(fe.email, 120);
    if (V.isPhone(tel)) { u.telefon = tel; got.push('personen.u.0.telefon'); }
    if (V.isEmail(mail)) { u.email = mail; got.push('personen.u.0.email'); }
    const v = Array.isArray(fe.vertreter) && fe.vertreter[0] && typeof fe.vertreter[0] === 'object' ? fe.vertreter[0] : null;
    const vn = v ? kurzText(v.vorname, 60) : '', nn = v ? kurzText(v.nachname, 60) : '';
    if (vn && nn) {
      u.vorname = vn; u.nachname = nn; got.push('personen.u.0.vorname', 'personen.u.0.nachname');
      if (v.anrede === 'Frau' || v.anrede === 'Herr') { u.anrede = v.anrede; got.push('personen.u.0.anrede'); }
      const r = rf(), erlaubt = r ? r.fkt : ['Inhaber/in', 'Geschäftsführer/in'];
      if (erlaubt.indexOf(v.funktion) >= 0) { u.funktion = v.funktion; got.push('personen.u.0.funktion'); }
    }
    if (!got.some(p => p.indexOf('firma.') === 0)) return 0;
    S.web = {
      url: eingabe, status: 'ok', quelle: /^https?:\/\//i.test(d.quelle || '') ? String(d.quelle).slice(0, 300) : '', am: V.today(), felder: got,
      hinweise: (Array.isArray(d.hinweise) ? d.hinweise : []).filter(t => typeof t === 'string').slice(0, 5).map(t => kurzText(t, 300)), meldung: ''
    };
    return got.length;
  }
  function webErgebnis(d, eingabe) {
    const da = route().name === 'betrieb';
    if (d && d.ok === true && webUebernehmen(d, eingabe)) {
      V.store.save(S);
      if (da) { UI.err = {}; UI.neu = 'firma'; repaint(); scrollToSec('firma'); }
      return;
    }
    const code = d && d.ok === true ? 'nichts_gefunden' : (d && d.fehler) || 'dienst';
    const text = d && d.ok !== true ? kurzText(d.meldung, 300) : '';
    if ((code === 'eingabe' || code === 'nicht_erreichbar') && da && webFrage()) {
      /* vermutlich ein Tippfehler: im Feld bleiben */
      UI.err['web.url'] = text || 'Wir konnten die Webseite gerade nicht erreichen. Bitte prüfen Sie die Adresse – oder tragen Sie die Angaben selbst ein.';
      repaint('#' + F.id('web.url'));
      return;
    }
    S.web.status = 'fehler';
    S.web.meldung = code === 'nichts_gefunden' && !text ? 'Im Impressum konnten wir keine Angaben automatisch lesen. Bitte tragen Sie die Angaben selbst ein.'
      : (code === 'dienst' || !text) ? 'Die automatische Übernahme steht gerade nicht zur Verfügung. Bitte tragen Sie die Angaben selbst ein.' : text;
    V.store.save(S);
    if (da) { UI.err = {}; UI.neu = 'firma'; repaint('#' + F.id('firma.name')); }
  }
  function webHolen() {
    if (UI.imp) return;
    const roh = String(S.web.url || '').trim();   // keine Endung ergänzen: der Betrieb gibt seine Adresse vollständig ein (Wunsch des Auftraggebers)
    if (!/^\S+\.\S{2,}$/.test(roh)) {
      UI.err['web.url'] = roh ? 'Das sieht nicht nach einer Webadresse aus. Bitte so eintragen: www.ihr-betrieb.de' : 'Bitte die Adresse Ihrer Webseite eintragen – oder „Lieber selbst eintragen“ wählen.';
      repaint('#' + F.id('web.url'));
      return;
    }
    const lauf = UI.imp = {};
    UI.err = {}; repaint();
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    const t = setTimeout(() => { if (ac) ac.abort(); }, 35000);
    const ende = d => { clearTimeout(t); if (UI.imp !== lauf) return; UI.imp = null; webErgebnis(d, roh); };
    let anfrage;
    try {
      anfrage = fetch('/api/impressum?url=' + encodeURIComponent(roh), { headers: { Accept: 'application/json' }, credentials: 'omit', cache: 'no-store', signal: ac ? ac.signal : undefined });
    } catch (e) { ende({ ok: false, fehler: 'dienst' }); return; }
    /* Ohne Dienst (rein statisch ausgeliefert) kommt eine HTML-Seite oder 404 zurück: dann still zur eigenen Eingabe */
    anfrage.then(res => (/json/i.test(res.headers.get('content-type') || '') ? res.json() : { ok: false, fehler: 'dienst' }))
      .then(d => ende(d && typeof d === 'object' ? d : { ok: false, fehler: 'dienst' }), () => ende({ ok: false, fehler: 'dienst' }));
  }

  /* ---------- Betrieb: Firma und Anschrift ---------- */
  function landOptions() {
    const c = V.plzLaender(S.firma.plz);
    if (!c || c.length < 2) return V.LAENDER;
    const first = V.LAENDER.filter(l => c.indexOf(l.v) >= 0).sort((a, b) => c.indexOf(a.v) - c.indexOf(b.v));
    return first.concat([{ sep: true }], V.LAENDER.filter(l => c.indexOf(l.v) < 0));
  }
  /* Rechtsform aus dem Firmennamen ableiten (nur solange keine gewählt ist) */
  function rfAusName(name) {
    const n = ' ' + String(name || '') + ' ';
    const T = [[/GmbH\s*&\s*Co\.?\s*KG/i, 'gmbhcokg'], [/\bg?GmbH\b/, 'gmbh'], [/\bUG\b/, 'ug'], [/\bAG\b/, 'ag'], [/\be\.\s?K(fm|fr)?\./, 'ek'],
      [/\bOHG\b/, 'ohg'], [/\bKG\b/, 'kg'], [/\be?GbR\b/, 'gbr'], [/\beG\b/, 'eg'], [/\be\.\s?V\./, 'ev']];
    for (let i = 0; i < T.length; i++) if (T[i][0].test(n)) return T[i][1];
    return '';
  }
  /* Eingabefelder der Stammdaten. a(pfad) = true: Angabe steht schon oben (aus dem Impressum) und wird nicht noch einmal gefragt */
  function stammFelder(a, ohneLand) {
    const paar = (cls, x, y) => (x && y ? '<div class="grid ' + cls + '">' + x + y + '</div>' : x + y);
    return (a('firma.name') ? '' : F.text('firma.name', { label: 'Name des Betriebs', hint: 'Wie in der Gewerbeanmeldung oder im Handelsregister.', autocomplete: 'organization' })) +
      (a('firma.rechtsform') ? '' : F.select('firma.rechtsform', { label: 'Rechtsform', options: V.RECHTSFORMEN })) +
      paar('g-31', a('firma.strasse') ? '' : F.text('firma.strasse', { label: 'Straße', autocomplete: 'address-line1' }), a('firma.hausnr') ? '' : F.text('firma.hausnr', { label: 'Nr.', maxlength: 10 })) +
      paar('g-13', a('firma.plz') ? '' : F.text('firma.plz', { label: 'PLZ', k: 'plz', autocomplete: 'postal-code' }), a('firma.ort') ? '' : F.text('firma.ort', { label: 'Ort', autocomplete: 'address-level2' })) +
      (ohneLand ? '' : '<div data-d="landFeld">' + D.landFeld() + '</div>');
  }
  SEC.firma = {
    id: 'firma', titel: 'Firma und Anschrift',
    rows() {
      const f = S.firma, r = rf();
      return [
        ['Betrieb', f.name], ['Rechtsform', r ? r.l : ''],
        ['Anschrift', [[f.strasse, f.hausnr].filter(Boolean).join(' '), [f.plz, f.ort].filter(Boolean).join(' ')].filter(Boolean).join(', ')],
        ['Bundesland', V.landName(f.land)],
        (r && r.reg && (f.registerNr || f.registerGericht)) ? ['Register', [f.registerGericht, f.registerNr].filter(Boolean).join(', ')] : null,
        gruendText() ? ['Gegründet', gruendText()] : null,
        f.branche ? ['Branche', V.brancheName(f.branche)] : null
      ];
    },
    body() {
      if (fest('firma')) return '<p class="sec-lead">Diese Angaben haben wir für Sie vorbereitet.</p>' + F.rows(this.rows()) + aendern('firma');
      if (webFrage()) return webPanel();
      if (S.web.status === 'ok' && !UI.edit.firma && S.web.felder.some(p => p.indexOf('firma.') === 0)) return this.ausWeb();
      const kopf = S.vorbereitet ? ''
        : S.web.status === 'fehler' ? F.note(esc(S.web.meldung) + ' <button type="button" class="lnk" data-act="imp-neu">Andere Webadresse versuchen</button>')
          : S.web.status === 'manuell' ? '<p class="alts"><button type="button" class="lnk" data-act="imp-neu">Doch aus der Webseite übernehmen</button></p>'
            : (S.web.felder.some(p => p.indexOf('firma.') === 0) ? webNote() : '');
      return kopf + stammFelder(() => false, false);
    },
    /* Angaben aus dem Impressum zum Prüfen; darunter nur die Felder, die dort nicht standen. Bestätigen muss der Betrieb nichts. */
    ausWeb() {
      const f = S.firma, r = rf(), a = ausWeb;
      const landKlar = !!f.land && !!f.landAuto && a('firma.plz');
      const reg = a('firma.registerGericht') || a('firma.registerNr');
      const rows = [
        a('firma.name') ? ['Betrieb', f.name] : null,
        a('firma.rechtsform') ? ['Rechtsform', r ? r.l : ''] : null,
        (a('firma.strasse') || a('firma.plz') || a('firma.ort')) ? ['Anschrift', [[f.strasse, f.hausnr].filter(Boolean).join(' '), [f.plz, f.ort].filter(Boolean).join(' ')].filter(Boolean).join(', ')] : null,
        landKlar ? ['Bundesland', V.landName(f.land) + ' (nach der Postleitzahl)'] : null,
        reg && (!r || r.reg) ? ['Register', [f.registerGericht, f.registerNr].filter(Boolean).join(', ')] : null,
        a('personen.ustId') ? ['USt-IdNr.', S.personen.ustId] : null
      ];
      const rest = stammFelder(a, landKlar);
      return '<p class="sec-lead">Diese Angaben haben wir aus Ihrem Impressum gelesen. Stimmt alles?</p>' + F.rows(rows) + webNote() + webHinweise(false) +
        standortFrage() + (rest ? '<p class="grp-t">Das stand nicht im Impressum</p>' + rest : '') + aendern('firma');
    },
    val() {
      const e = {}, f = S.firma, y = jahrJetzt();
      if (webFrage()) { e['web.url'] = 'Bitte die Webseite eintragen – oder die Anschrift selbst angeben.'; return e; }
      if (S.web.status === 'ok') {
        if (!f.standort) e['firma.standort'] = 'Bitte angeben, ob an der Anschrift aus dem Impressum gearbeitet wird.';
        else if (f.standort === 'anders') {
          if (!String(f.stStrasse || '').trim()) e['firma.stStrasse'] = 'Bitte Straße und Nr. der Arbeitsstätte eintragen.';
          if (!/^\d{5}$/.test(String(f.stPlz || ''))) e['firma.stPlz'] = 'Bitte die Postleitzahl eintragen (5 Ziffern).';
          if (!String(f.stOrt || '').trim()) e['firma.stOrt'] = 'Bitte den Ort eintragen.';
          if (!V.isPhone(f.stTelefon)) e['firma.stTelefon'] = 'Bitte die Telefonnummer der Arbeitsstätte eintragen.';
          if (!V.isEmail(f.stEmail)) e['firma.stEmail'] = 'Bitte die E-Mail-Adresse der Arbeitsstätte eintragen.';
        }
      }
      if (!f.name || f.name.trim().length < 2) e['firma.name'] = 'Bitte den Namen des Betriebs eintragen.';
      if (!f.rechtsform) e['firma.rechtsform'] = 'Bitte die Rechtsform wählen.';
      if (!String(f.strasse || '').trim()) e['firma.strasse'] = 'Bitte die Straße eintragen.';
      if (!String(f.hausnr || '').trim()) e['firma.hausnr'] = 'Bitte die Hausnummer eintragen.';
      if (!/^\d{5}$/.test(f.plz || '')) e['firma.plz'] = 'Bitte die Postleitzahl eintragen (5 Ziffern).';
      else if (!f.land) e['firma.land'] = 'Bitte das Bundesland wählen.';
      if (!String(f.ort || '').trim()) e['firma.ort'] = 'Bitte den Ort eintragen.';
      /* Gründungsjahr ist freiwillig; ist es eingetragen, muss es stimmen */
      if (f.gruendJahr != null && f.gruendJahr !== '') {
        if (!(f.gruendJahr >= 1700 && f.gruendJahr <= y)) e['firma.gruendJahr'] = 'Bitte das Jahr vierstellig eintragen.';
        else if (f.gruendJahr >= y - 2 && !f.gruendMonat) e['firma.gruendMonat'] = 'Bitte den Monat wählen.';
      }
      return e;
    }
  };

  /* ---------- Betrieb: Unterschrift und Kontakt ---------- */
  function personFelder(i) {
    const p = 'personen.u.' + i + '.';
    return '<div class="sub-card"><div class="sub-h"><b>' + (i + 1) + '. Person</b><button type="button" class="lnk" data-act="u-del" data-i="' + i + '">Entfernen</button></div>' +
      F.chips(p + 'anrede', { label: 'Anrede', options: [{ v: 'Frau', l: 'Frau' }, { v: 'Herr', l: 'Herr' }, { v: 'ohne', l: 'Ohne Anrede' }] }) +
      '<div class="grid g-11">' + F.text(p + 'vorname', { label: 'Vorname' }) + F.text(p + 'nachname', { label: 'Nachname' }) + '</div>' +
      F.text(p + 'email', { label: 'E-Mail', k: 'email' }) + '</div>';
  }
  SEC.personen = {
    id: 'personen', titel: 'Vertretung und Kontakt',
    rows() {
      const p = S.personen, u = p.u[0];
      return [
        ['Vertreten durch', nameU(u) + (u.funktion ? ', ' + u.funktion : '')],
        ['E-Mail', u.email], ['Telefon', u.telefon],
        p.rechnungEmail ? ['E-Mail für Rechnungen', p.rechnungEmail] : null,
        brauchtAllein() ? ['Vertretung', p.allein === false ? 'gemeinsam mit ' + p.u.slice(1).map(nameU).join(', ') : 'unterschreibt allein'] : null,
        ['Ansprechperson', p.kontaktGleich ? 'dieselbe Person' : [p.kontakt.name, p.kontakt.telefon, p.kontakt.email].filter(Boolean).join(', ')]
      ];
    },
    body() {
      if (fest('personen')) return '<p class="sec-lead">Diese Person vertritt den Betrieb. Über sie halten wir Kontakt.</p>' + F.rows(this.rows()) + aendern('personen');
      const r = rf();
      const fkt = (r ? r.fkt : ['Inhaber/in', 'Geschäftsführer/in']).concat(['Prokurist/in', 'Bevollmächtigte/r']);
      const ausImp = S.web.status === 'ok' && S.web.felder.some(q => q.indexOf('personen.u.') === 0);
      return '<p class="sec-lead">Wer vertritt den Betrieb und unterschreibt später die Verträge?</p>' +
        (ausImp ? ck('info', 'Aus Ihrem Impressum übernommen. Bitte prüfen Sie, ob diese Person den Betrieb vertritt.') + webHinweise(true) : '') +
        '<div class="grid g-11">' + F.text('personen.u.0.vorname', { label: 'Vorname', autocomplete: 'given-name' }) + F.text('personen.u.0.nachname', { label: 'Nachname', autocomplete: 'family-name' }) + '</div>' +
        F.chips('personen.u.0.funktion', { label: 'Funktion', options: fkt.map(v => ({ v, l: v })) }) +
        '<div class="grid g-11">' + F.text('personen.u.0.telefon', { label: 'Telefon', k: 'tel', autocomplete: 'tel' }) +
        F.text('personen.u.0.email', { label: 'E-Mail', k: 'email', autocomplete: 'email', hint: 'Über diese Adresse melden wir uns bei Ihnen.' }) + '</div>' +
        (ausImp && ausWeb('personen.u.0.email') ? ck('info', 'Die E-Mail-Adresse stammt aus dem Impressum. Ist es ein allgemeines Postfach, tragen Sie bitte die persönliche Adresse ein.') : '');
    },
    val() {
      const e = {}, p = S.personen, u = p.u[0];
      if (!String(u.vorname || '').trim()) e['personen.u.0.vorname'] = 'Vorname fehlt.';
      if (!String(u.nachname || '').trim()) e['personen.u.0.nachname'] = 'Nachname fehlt.';
      if (!u.funktion) e['personen.u.0.funktion'] = 'Bitte die Funktion wählen.';
      if (!V.isPhone(u.telefon)) e['personen.u.0.telefon'] = 'Bitte eine Telefonnummer eintragen.';
      if (!V.isEmail(u.email)) e['personen.u.0.email'] = 'Bitte eine gültige E-Mail-Adresse eintragen.';
      if (brauchtAllein() && p.allein === false) {
        for (let i = 1; i < p.u.length; i++) {
          const q = 'personen.u.' + i + '.', w = p.u[i];
          if (!String(w.vorname || '').trim()) e[q + 'vorname'] = 'Vorname fehlt.';
          if (!String(w.nachname || '').trim()) e[q + 'nachname'] = 'Nachname fehlt.';
          if (!V.isEmail(w.email)) e[q + 'email'] = 'Bitte eine gültige E-Mail-Adresse eintragen.';
        }
        if (p.u.length < 2) e['personen.allein'] = 'Bitte mindestens eine weitere Person eintragen.';
      }
      if (!p.kontaktGleich) {
        if (!String(p.kontakt.name || '').trim()) e['personen.kontakt.name'] = 'Name fehlt.';
        if (!V.isPhone(p.kontakt.telefon)) e['personen.kontakt.telefon'] = 'Bitte eine Telefonnummer eintragen.';
        if (!V.isEmail(p.kontakt.email)) e['personen.kontakt.email'] = 'Bitte eine gültige E-Mail-Adresse eintragen.';
      }
      if (p.rechnungEmail && !V.isEmail(p.rechnungEmail)) e['personen.rechnungEmail'] = 'Bitte eine gültige E-Mail-Adresse eintragen.';
      if (p.ustId && !/^DE\d{9}$/.test(String(p.ustId).replace(/\s/g, '').toUpperCase())) e['personen.ustId'] = 'Format: DE und 9 Ziffern.';
      return e;
    }
  };
  /* Freiwillige Angaben zum Betrieb: nichts davon hält den Betrieb auf. Was fehlt, klären wir selbst oder leiten es ab. */
  const MEHR_BETRIEB = /^(personen\.(allein|kontakt|ustId|u\.[1-9]|u\.0\.anrede)|firma\.(gruend|register|branche))/;
  const mehrOffen = (key, re) => !!UI.mehr[key] || Object.keys(UI.err).some(k => re.test(k));
  function betriebMehr() {
    const p = S.personen, r = rf();
    let h = '<details class="more" data-mehr="betrieb"' + (mehrOffen('betrieb', MEHR_BETRIEB) ? ' open' : '') + '><summary>Weitere Angaben zum Betrieb <span class="opt">optional</span></summary>' +
      '<p class="hint">Nur, wenn Sie es gleich angeben möchten. Sonst klären wir diese Punkte selbst.</p>' +
      F.chips('personen.u.0.anrede', { label: 'Anrede der Person, die unterschreibt', options: [{ v: 'Frau', l: 'Frau' }, { v: 'Herr', l: 'Herr' }, { v: 'ohne', l: 'Ohne Anrede' }] });
    if (brauchtAllein()) {
      h += F.chips('personen.allein', {
        label: 'Unterschreibt diese Person allein?',
        options: [{ v: true, l: 'Ja, allein' }, { v: false, l: 'Nein, gemeinsam mit weiteren Personen' }],
        hint: 'Im Handelsregister steht dafür „einzelvertretungsberechtigt“.'
      });
      if (p.allein === false) {
        for (let i = 1; i < p.u.length; i++) h += personFelder(i);
        if (p.u.length < 4) h += '<button type="button" class="add" data-act="u-add">' + F.icon('plus') + 'Weitere Person</button>';
      }
    }
    h += '<p class="grp-t">Wer ist unsere Ansprechperson im Alltag?</p>' +
      F.chips('personen.kontaktGleich', { options: [{ v: true, l: 'Dieselbe Person' }, { v: false, l: 'Jemand anderes' }] });
    if (!p.kontaktGleich) {
      h += '<div class="grid g-11">' + F.text('personen.kontakt.name', { label: 'Vor- und Nachname' }) + F.text('personen.kontakt.funktion', { label: 'Funktion', optional: true }) + '</div>' +
        '<div class="grid g-11">' + F.text('personen.kontakt.telefon', { label: 'Telefon', k: 'tel' }) + F.text('personen.kontakt.email', { label: 'E-Mail', k: 'email' }) + '</div>';
    }
    h += '<p class="grp-t">Register, Gründung und Branche</p>' +
      F.text('personen.ustId', { label: 'USt-IdNr.', placeholder: 'DE123456789', maxlength: 14, optional: true }) +
      (r && r.reg ? '<div class="grid g-11">' +
        F.text('firma.registerGericht', { label: 'Registergericht', optional: true, placeholder: 'Amtsgericht …' }) +
        F.text('firma.registerNr', { label: 'Registernummer', optional: true, placeholder: r.reg === '?' ? 'z. B. HRB 12345' : r.reg + ' 12345' }) + '</div>' : '') +
      '<div class="grid g-11">' + F.text('firma.gruendJahr', { label: 'Gegründet im Jahr', k: 'int', maxlength: 4, placeholder: 'JJJJ', optional: true }) +
      '<div data-d="gruendMonat">' + D.gruendMonat() + '</div></div>' +
      F.select('firma.branche', { label: 'Branche', options: V.BRANCHEN, optional: true, hint: 'Sonst leiten wir sie aus dem Beruf Ihrer ersten Stelle ab.' });
    return h + '</details>';
  }

  /* ---------- Betrieb: Betriebsnummer ---------- */
  /* Aktuelle Beschäftigtenzahl. Kein amtliches Formular fragt nach Vorjahreswerten; Handwerkskammern fragen bei Ausbildungsverträgen
     nach der „Gesamtzahl der Beschäftigten einschl. Inhaber, ohne Auszubildende“ (daten/quet-2026-12-10/3-ausbildung-HWK-IHK.md, 1.2).
     Gefragt wird nur in der Karte einer Ausbildungsstelle. */
  function beschFeld() {
    const pflicht = beschPflicht();
    return F.stepper('lohn.beschaeftigte', {
      label: 'Beschäftigte im Betrieb, aktuell', min: 0, max: 9999, optional: !pflicht,
      hint: 'Einschließlich Inhaber/in, ohne Auszubildende. ' + (pflicht
        ? 'Handwerkskammern fragen bei der Eintragung des Ausbildungsvertrags nach dieser Zahl.'
        : 'Hilft uns bei Rückfragen der Arbeitsagentur, wenn ein Betrieb im Verhältnis zur Belegschaft viele Personen neu einstellt.')
    });
  }
  SEC.lohn = {
    id: 'lohn', titel: 'Betriebsnummer',
    rows() {
      const l = S.lohn, j = betriebJung();
      return [
        ['Betriebsnummer', l.modus === 'eingabe' ? l.bnr : l.modus === 'spaeter' ? 'reichen wir später nach' : 'noch keine'],
        ['In den letzten 24 Monaten gegründet', j == null ? '' : j ? 'ja' : 'nein'],
        l.beschaeftigte != null ? ['Beschäftigte aktuell (ohne Auszubildende)', l.beschaeftigte] : null
      ];
    },
    body() {
      const l = S.lohn;
      const NAMEN = { eingabe: 'Nummer selbst eintragen', spaeter: 'Reichen wir später nach', keine: 'Wir haben noch keine' };
      const alts = vor => '<p class="alts">' + (vor || '') + Object.keys(NAMEN).filter(m => m !== l.modus).map(m =>
        '<button type="button" class="lnk" data-act="lohn-modus" data-m="' + m + '">' + NAMEN[m] + '</button>').join('') + '</p>';
      let h = '';
      if (l.modus === 'eingabe') {
        h += F.text('lohn.bnr', {
          label: 'Betriebsnummer', k: 'bnr', placeholder: '8 Ziffern',
          hint: 'Steht auf jeder Lohnabrechnung. Die Arbeitsagentur verlangt sie für jeden Antrag.',
          below: alts('Nicht zur Hand? ')
        });
      } else if (l.modus === 'spaeter') {
        h += F.note('Gut – die Betriebsnummer brauchen wir erst für die Anträge. Sie können die Angaben trotzdem absenden.') + alts('Oder: ');
      } else {
        h += F.note('Die Betriebsnummer vergibt der Betriebsnummern-Service der Bundesagentur für Arbeit. Ohne sie ist kein Antrag möglich – wir melden uns dazu bei Ihnen.', 'warn') +
          alts('Oder: ');
      }
      return h + '<div data-d="jungFrage">' + D.jungFrage() + '</div>';
    },
    val() {
      const e = {}, l = S.lohn;
      if (l.modus === 'eingabe' && !/^\d{8}$/.test(l.bnr || '')) e['lohn.bnr'] = 'Die Betriebsnummer hat 8 Ziffern.';
      if (betriebJung() == null) e['firma.jung'] = 'Bitte wählen, ob der Betrieb in den letzten 24 Monaten gegründet wurde.';
      return e;
    }
  };

  /* ---------- Betrieb: Tarifbindung ---------- */
  SEC.tarif = {
    id: 'tarif', titel: 'Tarifbindung',
    sum() {
      const t = S.tarif;
      if (t.gilt === 'nein') return 'Kein Tarifvertrag';
      if (t.gilt === 'unklar') return 'Klären wir gemeinsam';
      if (t.gilt !== 'ja') return '';
      const g = { verband: 'Mitglied im Arbeitgeberverband', haus: 'Haustarifvertrag', ave: 'allgemeinverbindlich', freiwillig: 'freiwillige Anwendung' }[t.grund] || '';
      return esc(t.name || 'Tarifvertrag') + (g ? ' · ' + g : '');
    },
    body() {
      const t = S.tarif, saison = S.stellen.some(st => st.art === 'saison');
      let h = F.chips('tarif.wahl', {
        label: 'Sind Sie tarifgebunden?',
        options: [
          { v: 'verband', l: 'Ja, Verbandsmitglied', sub: 'zum Beispiel DEHOGA oder eine Innung' },
          { v: 'ave', l: 'Ja, allgemeinverbindlich', sub: 'gilt für alle Betriebe der Branche' },
          { v: 'nein', l: 'Nein' }
        ],
        hint: saison ? 'Für Saisonkräfte ist die Tarifbindung Voraussetzung (§ 15d BeschV).' : ''
      });
      if (t.gilt === 'ja') {
        h += tvFeld();
        if (t.grund === 'ave' && S.firma.branche === 'gastro' && S.firma.land) {
          const a = V.AVE.gastro[S.firma.land], land = V.landName(S.firma.land), q = 'Im Verzeichnis des Bundesarbeitsministeriums (Stand ' + V.AVE.stand + ') steht für das Gastgewerbe in ' + land + ' ';
          h += a === 'entgelt' ? F.note(q + 'ein allgemeinverbindlicher Entgelttarifvertrag.')
            : a === 'mtv' ? F.note(q + 'nur der Manteltarifvertrag als allgemeinverbindlich, nicht der Entgelttarifvertrag. Wir klären das mit Ihnen.', 'warn')
              : F.note(q + 'kein allgemeinverbindlicher Tarifvertrag. Bitte prüfen Sie die Angabe – wir klären das gern mit Ihnen.', 'warn');
        }
      } else if (t.gilt === 'nein') {
        h += F.note('Die Arbeitsagentur prüft dann, ob die Arbeitsbedingungen nicht ungünstiger sind als bei vergleichbaren inländischen Beschäftigten (§ 39 AufenthG).');
      }
      return h;
    },
    val() {
      const e = {}, t = S.tarif;
      if (['verband', 'ave', 'nein'].indexOf(t.wahl) < 0) e['tarif.wahl'] = 'Bitte wählen, ob Ihr Betrieb tarifgebunden ist.';
      else if (t.gilt === 'ja' && !String(t.name || '').trim()) e['tarif.name'] = 'Bitte den Tarifvertrag nennen. Der Name steht meist im Arbeitsvertrag.';
      return e;
    }
  };
  const valBetrieb = () => Object.assign({}, SEC.firma.val(), SEC.personen.val(), SEC.lohn.val(), SEC.tarif.val());

  /* ---------- Stelle: Beruf ---------- */
  const jahreText = m => (m / 12).toLocaleString('de-DE') + ' ' + (m === 12 ? 'Jahr' : 'Jahre');
  function berufMeta(b, art, kurz) {
    if (!b) return '';
    if (art === 'azubi' && !b.helfer) return jahreText(b.d) + ' · ' + (BEREICH[b.b] || '');
    return kurz ? '' : V.brancheName(b.g);
  }
  function berufListe(st) {
    if (st.art === 'saison') {
      const own = S.firma.branche, out = [], seen = {};
      const order = [own].concat(Object.keys(V.HELFER).filter(k => k !== own));
      order.forEach(g => (V.HELFER[g] || []).forEach(x => {
        if (seen[x.n]) return; seen[x.n] = 1;
        out.push({ id: 'h:' + x.n, n: x.n, t: x.t, g: g, helfer: true });
      }));
      return out;
    }
    return V.BERUFE;
  }
  const TOP_ALLG = ['Koch/Köchin', 'Fachkraft für Gastronomie', 'Hotelfachmann/Hotelfachfrau', 'Fachmann/Fachfrau für Restaurants und Veranstaltungsgastronomie',
    'Bäcker/Bäckerin', 'Konditor/Konditorin', 'Fachverkäufer/Fachverkäuferin im Lebensmittelhandwerk', 'Pflegefachmann/Pflegefachfrau'];
  function berufSchnell(st) {
    const list = berufListe(st), g = S.firma.branche;
    if (st.art === 'saison') return (g && list.some(b => b.g === g) ? list.filter(b => b.g === g) : list).slice(0, 8);
    const names = V.TOP[g] || (g ? [] : TOP_ALLG), out = [];
    names.forEach(n => { const b = list.find(x => x.n === n); if (b) out.push(b); });
    if (g && out.length < 4) list.filter(b => b.g === g && out.indexOf(b) < 0).slice(0, 8 - out.length).forEach(b => out.push(b));
    return out;
  }
  function pickItem(b, st, kurz) {
    const m = berufMeta(b, st.art, kurz);
    return '<button type="button" class="pk" data-act="pick" data-id="' + esc(b.id) + '"><b>' + esc(b.n) + '</b>' + (m ? '<i>' + esc(m) + '</i>' : '') + '</button>';
  }
  function pickResults(st) {
    /* vi: Bei vietnamesischer Oberfläche sucht sprache.js zusätzlich in den vietnamesischen Namen (mit und ohne Akzente) */
    const vi = !!(V.sprache && V.sprache.aktiv);
    const list = berufListe(st), q = vi ? V.sprache.norm(UI.pick.q) : V.norm(UI.pick.q);
    if (q) {
      const toks = q.split(' ');
      const hits = list.filter(b => { if (vi) return V.sprache.treffer(b, UI.pick.q); const n = V.norm(b.n + ' ' + (b.f || []).join(' ')); return toks.every(t => n.indexOf(t) >= 0); });
      const pos = b => { const i = V.norm(b.n).indexOf(toks[0]); return i < 0 ? 999 : i; };
      hits.sort((a, b) => (pos(a) - pos(b)) || a.n.localeCompare(b.n, 'de'));
      return (hits.length ? '<div class="pk-list">' + hits.slice(0, 12).map(b => pickItem(b, st)).join('') + '</div>' +
        (hits.length > 12 ? '<p class="pk-more">' + (hits.length - 12) + ' weitere Treffer – bitte genauer eingeben.</p>' : '')
        : '<p class="pk-none">Kein Treffer in der Liste.</p>') +
        '<button type="button" class="sug" data-act="pick-frei">„' + esc(UI.pick.q.trim()) + '“ als eigene Bezeichnung übernehmen</button>';
    }
    const sch = berufSchnell(st);
    let h = sch.length ? '<p class="pk-t">' + (S.firma.branche && sch.some(b => b.g === S.firma.branche) ? 'Häufig in ' + esc(V.brancheName(S.firma.branche)) : 'Häufig gesucht') + '</p><div class="pk-list">' + sch.map(b => pickItem(b, st, true)).join('') + '</div>' : '';
    if (UI.pick.alle) {
      const groups = V.BRANCHEN.map(g => ({ g, items: list.filter(b => b.g === g.v) })).filter(x => x.items.length);
      const zu = '<button type="button" class="sug" data-act="pick-zu">Liste einklappen</button>';
      h += zu + '<div class="pk-all">' + groups.map(x =>
        '<details' + (x.g.v === S.firma.branche ? ' open' : '') + '><summary>' + esc(x.g.l) + ' <span>' + x.items.length + '</span></summary><div class="pk-list">' +
        x.items.map(b => pickItem(b, st, true)).join('') + '</div></details>').join('') + '</div>' + zu;
    } else {
      h += '<button type="button" class="sug" data-act="pick-alle">Alle ' + list.length + ' ' + (st.art === 'saison' ? 'Tätigkeiten' : 'Berufe') + ' nach Bereich anzeigen</button>';
    }
    return h;
  }
  function pickerHtml(st) {
    const e = UI.err['st.beruf'];
    let h = '<div class="fld' + (e ? ' has-err' : '') + '" data-fld="st.beruf"><p class="lbl">' + (st.art === 'saison' ? 'Tätigkeit' : st.art === 'azubi' ? 'Ausbildungsberuf' : 'Beruf') + '</p>';
    if (st.berufFrei) {
      h += '<div class="inp-w"><input class="inp" id="' + F.id('st.beruf') + '" data-f="st.beruf" data-k="text" value="' + esc(st.beruf) + '" placeholder="Berufsbezeichnung" autocomplete="off" maxlength="120"></div>' +
        '<p class="alts"><button type="button" class="lnk" data-act="pick-open">Aus der Liste wählen</button></p>';
    } else if (st.beruf && !UI.pick.offen) {
      const b = berufListe(st).find(x => x.id === st.berufId);
      h += '<div class="picked"><div><b>' + esc(st.beruf) + '</b><i>' + esc(berufMeta(b, st.art)) + '</i></div><button type="button" class="lnk" data-act="pick-open">Ändern</button></div>';
    } else {
      h += '<div class="pick"><div class="inp-w pick-s">' + F.icon('search') +
        '<input class="inp" id="pickQ" data-pick="q" type="search" placeholder="' + (st.art === 'saison' ? 'Tätigkeit suchen, z. B. Küchenhilfe' : 'Beruf suchen, z. B. Koch') + '" value="' + esc(UI.pick.q) + '" autocomplete="off" aria-label="Beruf suchen"></div>' +
        '<div id="pickRes">' + pickResults(st) + '</div></div>';
    }
    return h + '<p class="err" role="alert">' + (e ? F.icon('err') + '<span>' + esc(e) + '</span>' : '') + '</p></div>';
  }
  /* ---------- Stelle: Prüfungen je Bereich. Die Fragen stehen in stelleFragen(), azubiBlock() und stelleAnders(). ---------- */
  const istGruen = st => S.firma.branche === 'gruen' || (V.HELFER.gruen || []).some(x => 'h:' + x.n === st.berufId);
  SEC.beruf = {
    id: 'beruf',
    val(st) {
      const e = {};
      if (!String(st.beruf || '').trim() || String(st.beruf).trim().length < 3) e['st.beruf'] = st.art === 'saison' ? 'Bitte eine Tätigkeit wählen.' : 'Bitte einen Beruf wählen.';
      if (st.fachListe && st.fachListe.length && st.art === 'azubi' && !st.fach) e['st.fach'] = 'Bitte die Fachrichtung wählen.';
      if (!(st.anzahl >= 1 && st.anzahl <= 99)) e['st.anzahl'] = 'Bitte die Anzahl eintragen.';
      return e;
    }
  };
  function startImRaster(st) {
    if (!V.isIso(st.start)) return true;
    const first = V.firstOfNextMonth(0), last = V.addMonths(first, 11);
    return V.parts(st.start).d === 1 && st.start >= first && st.start <= last;
  }
  function dauerOptionen(st) {
    const r = st.regelMonate || 36;
    if (st.berufRecht) return [r];
    return [r - 12, r - 6, r].filter(n => n >= 18);
  }
  SEC.zeit = {
    id: 'zeit',
    val(st) {
      const e = {}, heute = V.today();
      if (!V.isIso(st.start)) e['st.start'] = UI.raw['st.start'] ? 'Bitte ein gültiges Datum eintragen (TT.MM.JJJJ).' : 'Bitte den Beginn wählen.';
      else if (st.start < heute) e['st.start'] = 'Der Beginn liegt in der Vergangenheit.';
      else if (st.start > V.addMonths(heute, 36)) e['st.start'] = 'Der Beginn liegt mehr als 3 Jahre in der Zukunft.';
      if (st.art === 'fachkraft' && st.befristet) {
        if (!V.isIso(st.ende)) e['st.ende'] = 'Bitte ein gültiges Datum eintragen (TT.MM.JJJJ).';
        else if (V.isIso(st.start) && st.ende <= st.start) e['st.ende'] = 'Das Ende muss nach dem Beginn liegen.';
      }
      if (st.art === 'saison' && !(st.saisonMonate >= 1 && st.saisonMonate <= V.RECHT.s15d.maxMonate)) e['st.saisonMonate'] = '1 bis ' + V.RECHT.s15d.maxMonate + ' Monate (§ 15d BeschV).';
      if (st.art === 'azubi' && !(st.dauerMonate >= 12)) e['st.dauerMonate'] = 'Bitte wählen.';
      if (!st.ort) e['st.ort'] = 'Bitte wählen.';
      if (st.ort === 'andere') {
        if (!String(st.ortStrasse || '').trim()) e['st.ortStrasse'] = 'Bitte Straße und Nr. eintragen.';
        if (!/^\d{5}$/.test(st.ortPlz || '')) e['st.ortPlz'] = '5 Ziffern.';
        if (!String(st.ortOrt || '').trim()) e['st.ortOrt'] = 'Bitte den Ort eintragen.';
      }
      if (st.ort === 'wechselnd' && String(st.ortText || '').trim().length < 3) e['st.ortText'] = 'Bitte die Orte oder die Region nennen.';
      return e;
    }
  };
  SEC.arbeit = {
    id: 'arbeit',
    val(st) {
      const e = {}, RC = V.RECHT, g = R.probeGrenzen(st), umin = R.urlaubMin(st.tage);
      if (!(st.stunden > 0)) e['st.stunden'] = 'Bitte die Wochenstunden eintragen.';
      else if (st.stunden > RC.azMaxWoche) e['st.stunden'] = 'Mehr als ' + RC.azMaxWoche + ' Stunden je Woche sind nicht zulässig (§ 3 ArbZG).';
      else if (st.art === 'saison' && st.stunden < RC.s15d.minStunden) e['st.stunden'] = 'Für Saisonkräfte mindestens ' + RC.s15d.minStunden + ' Stunden je Woche (§ 15d BeschV).';
      if (!st.tage) e['st.tage'] = 'Bitte wählen.';
      if (st.urlaub == null) e['st.urlaub'] = 'Bitte die Urlaubstage eintragen.';
      else if (st.tage && st.urlaub < umin) e['st.urlaub'] = 'Gesetzlicher Mindesturlaub: ' + umin + ' Arbeitstage (§ 3 BUrlG).';
      else if (st.urlaub > 60) e['st.urlaub'] = 'Bitte die Urlaubstage prüfen.';
      if (st.art !== 'azubi') {
        if (!st.ueberstunden) e['st.ueberstunden'] = 'Bitte wählen.';
        if (st.ueberstunden === 'ja') {
          if (!(st.ueStunden > 0)) e['st.ueStunden'] = 'Bitte die Stunden eintragen.';
          if (!st.ueAusgleich) e['st.ueAusgleich'] = 'Bitte wählen.';
        }
      }
      if (st.probezeit == null) e['st.probezeit'] = 'Bitte die Probezeit eintragen.';
      else if (st.probezeit < g.min || st.probezeit > g.max) e['st.probezeit'] = g.min + ' bis ' + g.max + ' Monate zulässig.';
      if (st.art !== 'azubi') {
        if (['gesetz', 'andere'].concat(S.tarif.gilt === 'ja' ? ['tarif'] : []).indexOf(st.kuendigung) < 0) e['st.kuendigung'] = 'Bitte wählen.';
        else if (st.kuendigung === 'andere' && String(st.kuendigungText || '').trim().length < 3) e['st.kuendigungText'] = 'Bitte die Frist nennen.';
      }
      return e;
    }
  };
  SEC.geld = {
    id: 'geld',
    val(st) {
      const e = {};
      if (st.art === 'azubi') {
        const n = R.jahreAusbildung(st), m = R.mav(st.start), azv = st.azv || [];
        let alle = true;
        for (let i = 0; i < n; i++) if (!(azv[i] > 0)) { e['st.azv.' + i] = 'Bitte die Vergütung für jedes Ausbildungsjahr eintragen.'; alle = false; }
        if (alle && !st.berufRecht) {
          for (let i = 0; i < n; i++) {
            if (i > 0 && !(azv[i] > azv[i - 1])) e['st.azv.' + i] = 'Muss höher sein als im Vorjahr (§ 17 Abs. 1 BBiG).';
            else if (m.werte[i] != null && azv[i] + 0.004 < m.werte[i] && !R.tarifNach3(S)) e['st.azv.' + i] = 'Mindestens ' + V.fmtEur(m.werte[i], 0) + ' (§ 17 Abs. 2 BBiG).';
          }
        }
      } else {
        if (!st.lohnArt) e['st.lohnArt'] = 'Bitte wählen.';
        const ml = R.mindestlohn(st.start);
        if (!(st.lohn > 0)) e['st.lohn'] = 'Bitte den Bruttolohn eintragen.';
        else if (R.unterMindestlohn(st)) e['st.lohn'] = 'Unter dem gesetzlichen Mindestlohn von ' + V.fmtEur(ml) + ' je Stunde (§ 1 MiLoG).';
        else if (st.lohnArt === 'stunde' && st.lohn > 200) e['st.lohn'] = 'Bitte den Stundenlohn prüfen.';
        else if (st.lohnArt === 'monat' && st.lohn > 50000) e['st.lohn'] = 'Bitte den Monatslohn prüfen.';
        else if (R.hatFehler(st, S, ['schwelle'])) {
          const gs = V.RECHT.berufserfahrene;
          e['st.lohn'] = 'Für Berufserfahrene (§ 6 BeschV) reicht dieser Lohn nicht. Es gibt zwei Wege: Sie zahlen mindestens ' + V.fmtEur(gs.jahr / 12) + ' im Monat (' + V.fmtEur(gs.jahr, 0) + ' im Jahr, Stand ' + gs.stand + ') – oder Ihr Betrieb ist tarifgebunden und zahlt nach Tarif.';
        }
        if (['monatsende', 'folgemonat', 'andere'].indexOf(st.faellig) < 0) e['st.faellig'] = 'Bitte wählen.';
        else if (st.faellig === 'andere' && String(st.faelligText || '').trim().length < 3) e['st.faelligText'] = 'Bitte kurz angeben.';
        if (!DEUTSCH.some(d => d.v === st.deutsch)) e['st.deutsch'] = 'Bitte wählen.';
      }
      if (!st.unterkunft || (st.unterkunft === 'teilweise' && !(st.anzahl > 1))) e['st.unterkunft'] = 'Bitte wählen.';
      if (st.unterkunft === 'ja' || st.unterkunft === 'teilweise') {
        if (!st.unterkunftKosten) e['st.unterkunftKosten'] = 'Bitte wählen.';
        if (st.unterkunftKosten === 'miete' && !(st.miete > 0)) e['st.miete'] = 'Bitte die Miete eintragen.';
      }
      if (st.leist.sonst && st.leist.sonst.an && !String(st.leist.sonst.text || '').trim()) e['st.leist.sonst.text'] = 'Bitte die Leistung nennen.';
      return e;
    }
  };
  /* Ausbildung im Betrieb. Steht die Ausbilderin oder der Ausbilder schon bei der Kammer, entfallen Geburtsdatum und Abschluss. */
  const beiKammer = st => aevoGilt(st) && st.ausbilderEignung === 'kammer';
  SEC.azubi = {
    id: 'extra',
    val(st) {
      const e = {}, u0 = S.personen.u[0];
      if (!st.bildetAus) e['st.bildetAus'] = 'Bitte wählen, ob Sie in diesem Beruf schon ausbilden.';
      if (!st.berufRecht && beschPflicht() && S.lohn.beschaeftigte == null) e['lohn.beschaeftigte'] = 'Bitte die Zahl der Beschäftigten eintragen. Eine Schätzung genügt.';
      if (st.fachkraefte == null) e['st.fachkraefte'] = 'Bitte die Zahl der Fachkräfte eintragen.';
      else if (!st.berufRecht && S.lohn.beschaeftigte != null && st.fachkraefte > S.lohn.beschaeftigte) e['st.fachkraefte'] = 'Kann nicht höher sein als die Zahl der Beschäftigten (' + S.lohn.beschaeftigte + ').';
      if (st.azubisAktuell == null) e['st.azubisAktuell'] = 'Bitte die Zahl der Auszubildenden eintragen (0, wenn es keine gibt).';
      if (!nameU(u0) || st.ausbilderWie === 'andere') {
        if (!String(st.ausbilder.vorname || '').trim()) e['st.ausbilder.vorname'] = 'Vorname der Ausbilderin oder des Ausbilders fehlt.';
        if (!String(st.ausbilder.nachname || '').trim()) e['st.ausbilder.nachname'] = 'Nachname der Ausbilderin oder des Ausbilders fehlt.';
      }
      if (!st.berufRecht) {
        if (aevoGilt(st) && !EIGNUNG.some(q => q.v === st.ausbilderEignung)) e['st.ausbilderEignung'] = 'Bitte die Ausbildereignung wählen.';
        if (!beiKammer(st)) {
          if (!V.isIso(st.ausbilderGeb)) e['st.ausbilderGeb'] = 'Bitte das Geburtsdatum eintragen (TT.MM.JJJJ).';
          else {
            const alter = jahrJetzt() - V.parts(st.ausbilderGeb).y;
            if (st.ausbilderGeb > V.today() || alter < 18 || alter > 95) e['st.ausbilderGeb'] = 'Bitte das Geburtsdatum prüfen.';
          }
          if (!QUALI.some(q => q.v === st.ausbilderQuali)) e['st.ausbilderQuali'] = 'Bitte den Berufsabschluss der Ausbilderin oder des Ausbilders wählen.';
        }
      }
      return e;
    }
  };
  SEC.saison = {
    id: 'extra',
    val(st) {
      const e = {};
      if (st.vorSaison !== 'ja' && st.vorSaison !== 'nein') e['st.vorSaison'] = 'Bitte wählen, ob Sie schon Saisonkräfte nach § 15d BeschV beschäftigt haben.';
      else if (st.vorSaison === 'ja' && !(st.vorMonate >= 1 && st.vorMonate <= 12)) e['st.vorMonate'] = 'Bitte die Zahl der Monate eintragen (1 bis 12).';
      if (istGruen(st) && !st.ernte) e['st.ernte'] = 'Bitte wählen.';
      return e;
    }
  };
  const secsStelle = st => {
    const a = [SEC.beruf, SEC.zeit, SEC.arbeit, SEC.geld];
    if (st.art === 'azubi') a.push(SEC.azubi);
    if (st.art === 'saison') a.push(SEC.saison);
    return a;
  };
  /* Alle offenen oder unzulässigen Angaben einer Stelle: Feldprüfungen plus blockierende Rechtsprüfungen (recht.js) */
  const CHECK_FELD = { zeit: 'st.stunden', urlaub: 'st.urlaub', probe: 'st.probezeit', dauer: 'st.saisonMonate', schwelle: 'st.lohn' };
  function valStelle(st) {
    if (!st.art) return { 'st.art': 'Bitte wählen, wen Sie einstellen möchten.' };
    const e = {};
    secsStelle(st).forEach(sec => Object.assign(e, sec.val(st)));
    R.checks(st, S).forEach(c => {
      if (c.s !== 'err') return;
      const lohn = c.k === 'lohn', p = lohn ? (st.art === 'azubi' ? 'st.azv.0' : 'st.lohn') : CHECK_FELD[c.k];
      if (p && !Object.keys(e).some(k => k === p || (lohn && k.indexOf('st.azv.') === 0))) e[p] = c.t + '.';
    });
    return e;
  }
  function valErkl() {
    const e = {}, k = S.erkl;
    if (!k.richtig) e['erkl.richtig'] = 'Bitte bestätigen, dass die Angaben richtig sind.';
    if (!k.datenschutz) e['erkl.datenschutz'] = 'Ohne Ihre Einwilligung können wir die Angaben nicht entgegennehmen.';
    if (k.rueckstaende === 'ja' && String(k.rueckGrund || '').trim().length < 5) e['erkl.rueckGrund'] = 'Bitte kurz erläutern.';
    return e;
  }
  /* „Erledigt“ heißt nur noch: Die Prüfung dieses Bereichs hat nichts zu beanstanden. Es gibt keine Bestätigungsschritte mehr. */
  function done(key) {
    const a = String(key).split(':');
    if (a[0] === 'betrieb') return !!SEC[a[1]] && leer(SEC[a[1]].val());
    if (a[0] === 'st') {
      const st = stelleById(a[1]);
      if (!st || !st.art) return false;
      const sec = a[2] === 'extra' ? (st.art === 'azubi' ? SEC.azubi : st.art === 'saison' ? SEC.saison : null) : SEC[a[2]];
      return !sec || leer(sec.val(st));
    }
    return false;
  }
  const betriebFertig = () => leer(valBetrieb());
  const stFertig = st => leer(valStelle(st));
  const stellenFertig = () => S.stellen.length > 0 && S.stellen.every(stFertig);

  /* ---------- Stelle: die wenigen Fragen, die nur der Betrieb beantworten kann ---------- */
  function beginnFeld(st) {
    const frei = UI.startFrei[st.id] || !startImRaster(st), az = st.art === 'azubi';
    if (frei) {
      return F.text('st.start', {
        label: az ? 'Beginn der Ausbildung' : 'Beginn', k: 'date',
        below: '<p class="alts"><button type="button" class="lnk" data-act="start-raster">Monat auswählen</button></p>'
      });
    }
    return F.monat('st.start', {
      label: az ? 'Beginn der Ausbildung' : 'Beginn', hint: 'Jeweils zum 1. des Monats.',
      below: '<p class="alts"><button type="button" class="lnk" data-act="start-frei">Anderer Tag</button></p>'
    });
  }
  function lohnFelder(st) {
    if (st.art === 'azubi') {
      const n = R.jahreAusbildung(st);
      let h = '<p class="lbl">Ausbildungsvergütung brutto im Monat</p><div class="grid g-n' + n + '">';
      for (let i = 0; i < n; i++) h += F.text('st.azv.' + i, { label: (i + 1) + '. Jahr', k: 'money', suffix: '€' });
      return h + '</div><div data-d="azvInfo">' + D.azvInfo() + '</div>';
    }
    const saison = st.art === 'saison';
    let h = F.chips('st.lohnArt', { label: saison ? 'Bruttolohn nach Tarif' : 'Bezahlung brutto', options: [{ v: 'monat', l: 'pro Monat' }, { v: 'stunde', l: 'pro Stunde' }] }) +
      F.text('st.lohn', { label: st.lohnArt === 'stunde' ? 'Stundenlohn' : 'Monatslohn', k: 'money', dec: st.lohnArt === 'stunde', suffix: '€ brutto', below: '<div data-d="lohnInfo">' + D.lohnInfo() + '</div>' });
    if (S.tarif.gilt === 'ja' && !saison) {
      h += F.text('st.entgeltgruppe', {
        label: 'Tarifgruppe', optional: !(saison && S.tarif.gilt === 'ja'), placeholder: 'z. B. Entgeltgruppe 4', maxlength: 60,
        hint: saison ? 'Die Bezahlung nach Tarif ist Voraussetzung (§ 15d BeschV).' : 'Steht im Tarifvertrag oder auf der Lohnabrechnung vergleichbarer Beschäftigter.'
      });
    }
    return h;
  }
  /* Ausführliche Aufgabenbeschreibung (Gastgewerbe, § 18a/18b): automatisch nach Beruf und Art der Küche – nur die Küche ist wählbar */
  const taetText = st => { const a = V.aufgaben ? V.aufgaben(st, S) : null; return a ? a.text : String(st.taetigkeit || '').trim(); };
  function aufgabenFeld(st) {
    const a = V.aufgaben ? V.aufgaben(st, S) : null;
    if (!a) return '';
    return '<div class="fld aufg"><p class="lbl">Tätigkeitsbeschreibung</p><p class="hint">Automatisch erstellt nach dem Berufsbild. Sie wird dem Arbeitsvertrag und der Erklärung zum Beschäftigungsverhältnis als gesondertes Blatt beigefügt.</p>' +
      '<div class="aufg-b"><p class="aufg-h">1. Aufgabenprofil</p><p>' + esc(a.einleitung) + '</p><p>' + esc(a.profil) + '</p>' +
      '<p class="aufg-h">2. Aufgaben</p>' + a.bereiche.map(x => '<p class="aufg-t">' + esc(x.titel) + '</p><ul>' + x.saetze.map(z => '<li>' + esc(z) + '</li>').join('') + '</ul>').join('') +
      '<p class="aufg-h">3. Bezug zur fachlichen Vorbildung</p><p>' + esc(a.vorbildung) + '</p>' +
      '<p class="aufg-h">4. Ziel der Tätigkeit</p><p>' + esc(a.ziel) + '</p></div></div>';
  }
  function stelleFragen(st) {
    const az = st.art === 'azubi', saison = st.art === 'saison';
    let h = (saison ? '<div data-d="saisonTarif">' + D.saisonTarif() + '</div>' : '') + pickerHtml(st);
    if (st.beruf && (!UI.pick.offen || st.berufFrei) && st.fachListe && st.fachListe.length) {
      h += st.fachListe.length > 5
        ? F.select('st.fach', { label: 'Fachrichtung', options: st.fachListe.map(f => ({ v: f, l: f })), optional: !az })
        : F.chips('st.fach', { label: 'Fachrichtung', cols: 1, options: st.fachListe.map(f => ({ v: f, l: f })) });
    }
    h += F.stepper('st.anzahl', { label: 'Wie viele Personen?', min: 1, max: 50 }) + beginnFeld(st);
    if (saison) {
      h += F.stepper('st.saisonMonate', { label: 'Wie lange?', min: 1, max: 8, unit: 'Monate', hint: 'Höchstens 8 Monate innerhalb von 12 Monaten (§ 15d BeschV).' }) +
        '<div data-d="endeInfo">' + D.endeInfo() + '</div>';
    } else if (az) h += '<div data-d="endeInfo">' + D.endeInfo() + '</div>';
    h += lohnFelder(st);
    if (!az) h += F.stepper('st.stunden', {   // Ausbildung: 40 Stunden sind Standard und stehen im Block „Nur ausfüllen, wenn es bei Ihnen anders ist“
        label: 'Stunden pro Woche', min: 5, max: 48, dec: true, unit: 'Stunden',
        hint: saison ? 'Mindestens ' + V.RECHT.s15d.minStunden + ' Stunden je Woche.' : '', below: '<div data-d="stundenInfo">' + D.stundenInfo() + '</div>'
      });
    if (st.art === 'fachkraft') {
      h += aufgabenFeld(st);
      h += F.area('st.wuensche', { label: 'Besondere Aufgaben oder Anforderungen', optional: true, rows: 2, maxlength: 400, placeholder: 'z. B. Führerschein Klasse B' });
    }
    if (saison) {
      h += F.chips('st.vorSaison', {
        label: 'Haben Sie in den letzten 12 Monaten schon Saisonkräfte nach § 15d BeschV beschäftigt?',
        options: [{ v: 'nein', l: 'Nein' }, { v: 'ja', l: 'Ja' }],
        hint: 'Je Betrieb sind höchstens ' + V.RECHT.s15d.betriebMonate + ' von 12 Monaten erlaubt.'
      });
      if (st.vorSaison === 'ja') {
        h += F.stepper('st.vorMonate', { label: 'In insgesamt wie vielen Monaten?', min: 1, max: 12, unit: 'Monate' }) + '<div data-d="zehnInfo">' + D.zehnInfo() + '</div>';
      }
      if (istGruen(st)) {
        h += F.chips('st.ernte', { label: 'Geht es um Erntehelfer in der Landwirtschaft?', options: [{ v: 'nein', l: 'Nein' }, { v: 'ja', l: 'Ja' }] });
        if (st.ernte === 'ja') h += F.note('Erntehelfer in der Landwirtschaft fallen nicht unter § 15d BeschV. Wir klären mit Ihnen, welcher Weg passt.', 'warn');
      }
    }
    return h;
  }
  function azubiBlock(st) {
    const u0 = S.personen.u[0], hatU = !!nameU(u0);
    let h = '<p class="sec-lead">Diese Angaben verlangen Kammer und Arbeitsagentur. Bitte nennen Sie die aktuellen Zahlen.</p>' +
      F.chips('st.bildetAus', { label: 'Bilden Sie in diesem Beruf schon aus?', options: [{ v: 'ja', l: 'Ja' }, { v: 'nein', l: 'Nein, zum ersten Mal' }] });
    if (st.bildetAus === 'nein') h += F.note('Vor dem ersten Vertrag prüft die zuständige Stelle kurz, ob Betrieb und Ausbilder/in geeignet sind (§§ 27 bis 30 BBiG). Das ist üblich und kein Hindernis – wir melden uns bei Ihnen und begleiten Sie dabei.');
    if (!st.berufRecht) h += beschFeld();
    h += F.stepper('st.fachkraefte', {
      label: st.berufRecht ? 'Pflegefachkräfte im Betrieb' : 'Fachkräfte im Ausbildungsberuf (einschließlich Meister/in, Ausbilder/in)', min: 0, max: 999,
      hint: st.berufRecht ? 'Zählen Sie Personen, nicht Vollzeitstellen.' : 'Zählen Sie Personen, nicht Vollzeitstellen: alle mit Abschluss in diesem Beruf oder langer Berufserfahrung darin.'
    }) +
      F.stepper('st.azubisAktuell', { label: 'Bereits bestehende Ausbildungsverhältnisse in diesem Beruf', min: 0, max: 999, hint: 'Ohne die neuen Auszubildenden dieser Stelle.' }) +
      '<div data-d="quoteInfo">' + D.quoteInfo() + '</div>' +
      '<p class="grp-t">Wer bildet aus?</p>';
    if (hatU) h += F.chips('st.ausbilderWie', { options: [{ v: 'u0', l: nameU(u0) }, { v: 'andere', l: 'Andere Person' }] });
    if (!hatU || st.ausbilderWie === 'andere') {
      h += '<div class="grid g-11">' + F.text('st.ausbilder.vorname', { label: 'Vorname' }) + F.text('st.ausbilder.nachname', { label: 'Nachname' }) + '</div>';
    }
    if (st.berufRecht) return h + F.note('Zuständig: ' + KAMMER.Pfl + '.');
    if (aevoGilt(st)) {
      h += F.chips('st.ausbilderEignung', {
        label: 'Ausbildereignung', cols: 1, options: EIGNUNG,
        hint: 'Führt die Kammer die Person schon als Ausbilder/in, brauchen wir keine weiteren Angaben zu ihr.'
      });
      if (st.ausbilderEignung === 'nein') h += F.note('Die zuständige Stelle kann auf Antrag vom Nachweis befreien (§ 6 Abs. 4 AEVO). Wir klären das mit Ihnen.');
    }
    if (!beiKammer(st)) {
      h += F.text('st.ausbilderGeb', { label: 'Geburtsdatum der Ausbilderin oder des Ausbilders', k: 'date', hint: 'Die Kammer verlangt es im Ausbildungsvertrag.' }) +
        F.chips('st.ausbilderQuali', { label: 'Berufliche Qualifikation der Ausbilderin oder des Ausbilders', cols: 1, options: QUALI });
      if (st.ausbilderQuali === 'andere') h += F.note('Die fachliche Eignung kann dann auf Antrag zuerkannt werden (§ 30 Abs. 6 BBiG). Wir klären das mit Ihnen.');
    }
    return h;
  }

  /* ---------- Stelle: „Nur ausfüllen, wenn es bei Ihnen anders ist“ – alles ist mit dem Standard vorbelegt ---------- */
  const MEHR_STELLE = /^st\.(befristet|ende|ort|tage|urlaub|probezeit|kuendigung|ueberstunden|ueStunden|ueAusgleich|faellig|deutsch|unterkunft|miete|leist|dauerMonate)/;
  function leistFelder(st) {
    let h = '<div class="fld"><p class="lbl">Weitere Leistungen <span class="opt">optional</span></p><div class="chips">' +
      LEIST.map(l => {
        const on = !!(st.leist[l.k] && st.leist[l.k].an);
        return '<button type="button" class="chip multi' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-act="leist" data-k="' + l.k + '"><span class="chip-c" aria-hidden="true">' + F.icon('check') + '</span><span class="chip-t"><b>' + l.l + '</b></span></button>';
      }).join('') + '</div><p class="hint">' + (st.art === 'azubi' ? 'Kostenlose Verpflegung wird beim Visum angerechnet.' : 'Die Arbeitsagentur fragt nach Art und Wert dieser Leistungen.') + '</p></div>';
    LEIST.forEach(l => {
      if (!(st.leist[l.k] && st.leist[l.k].an)) return;
      h += '<div class="grid g-11 sub-row">' +
        (l.k === 'sonst' ? F.text('st.leist.sonst.text', { label: 'Welche Leistung?', maxlength: 80 }) : '<p class="sub-l">' + l.l + '</p>') +
        F.text('st.leist.' + l.k + '.wert', { label: l.per, k: 'money', suffix: '€', optional: true }) + '</div>';
    });
    return h;
  }
  function stelleAnders(st) {
    const az = st.art === 'azubi', g = R.probeGrenzen(st), key = 'st:' + st.id;
    let h = '';
    if (st.art === 'fachkraft') {
      h += F.chips('st.befristet', { label: 'Dauer', options: [{ v: false, l: 'Unbefristet' }, { v: true, l: 'Befristet' }] });
      if (st.befristet) {
        h += F.text('st.ende', {
          label: 'Befristet bis', k: 'date',
          below: V.isIso(st.start) ? '<p class="alts"><button type="button" class="lnk" data-act="ende-n" data-n="12">1 Jahr</button><button type="button" class="lnk" data-act="ende-n" data-n="24">2 Jahre</button></p>' : '',
          hint: 'Ohne sachlichen Grund höchstens 2 Jahre (§ 14 Abs. 2 TzBfG).'
        });
      }
    }
    if (az && st.berufFrei) {
      h += F.chips('st.dauerMonate', { label: 'Dauer der Ausbildung', options: [{ v: 24, l: '2 Jahre' }, { v: 36, l: '3 Jahre' }, { v: 42, l: '3,5 Jahre' }] });
    } else if (az && dauerOptionen(st).length > 1) {
      h += F.chips('st.dauerMonate', {
        label: 'Dauer der Ausbildung',
        options: dauerOptionen(st).map(n => ({ v: n, l: jahreText(n) + (n === (st.regelMonate || 36) ? ' (regulär)' : '') })),
        hint: 'Eine kürzere Dauer ist nur mit Zustimmung der Kammer möglich (§ 8 BBiG).'
      });
    }
    if (az) h += F.stepper('st.stunden', {
        label: 'Stunden pro Woche', min: 5, max: 48, dec: true, unit: 'Stunden',
        hint: 'Die Zeit in der Berufsschule ist darin enthalten.', below: '<div data-d="stundenInfo">' + D.stundenInfo() + '</div>'
      });
    h += F.chips('st.ort', {
      label: 'Wo wird gearbeitet?',
      options: [{ v: 'sitz', l: 'Am Firmensitz' }, { v: 'andere', l: 'Andere Adresse' }, { v: 'wechselnd', l: 'Wechselnde Einsatzorte' }]
    });
    if (st.ort === 'andere') {
      h += F.text('st.ortStrasse', { label: 'Straße und Nr.' }) +
        '<div class="grid g-13">' + F.text('st.ortPlz', { label: 'PLZ', k: 'plz' }) + F.text('st.ortOrt', { label: 'Ort' }) + '</div>';
    } else if (st.ort === 'wechselnd') {
      h += F.text('st.ortText', { label: 'Wo? Orte oder Region', placeholder: 'z. B. Filialen in München und Freising' });
    }
    h += F.chips('st.tage', { label: 'Arbeitstage pro Woche', options: [{ v: 4, l: '4' }, { v: 5, l: '5' }, { v: 6, l: '6' }] }) +
      F.stepper('st.urlaub', { label: 'Urlaub pro Jahr', min: 0, max: 45, unit: 'Arbeitstage', below: '<div data-d="urlaubInfo">' + D.urlaubInfo() + '</div>' });
    h += g.min === g.max
      ? F.note('Probezeit: ' + g.min + ' Monate, sofern Ihr Tarifvertrag nichts anderes regelt (' + (st.berufRecht === 'pflbg' ? '§ 20 PflBG' : '§ 18 PflFAssG') + ').')
      : F.stepper('st.probezeit', {
        label: 'Probezeit', min: g.min, max: g.max, unit: 'Monate',
        hint: az ? 'Mindestens 1, höchstens 4 Monate (§ 20 BBiG).'
          : st.art === 'saison' ? 'Bei befristeten Verträgen muss die Probezeit im Verhältnis zur Dauer stehen (§ 15 Abs. 3 TzBfG).'
            : 'Höchstens 6 Monate (§ 622 Abs. 3 BGB).'
      });
    if (!az) {
      const kOpt = [{ v: 'gesetz', l: 'Gesetzliche Fristen', sub: '§ 622 BGB' }];
      if (S.tarif.gilt === 'ja') kOpt.push({ v: 'tarif', l: 'Nach Tarifvertrag' });
      kOpt.push({ v: 'andere', l: 'Andere Regelung' });
      h += F.chips('st.kuendigung', { label: 'Kündigungsfrist', options: kOpt, hint: 'Die Arbeitsagentur prüft auch die Kündigungsfristen.' });
      if (st.kuendigung === 'andere') h += F.text('st.kuendigungText', { label: 'Welche Frist?', maxlength: 120, placeholder: 'z. B. 6 Wochen zum Quartalsende' });
      h += F.chips('st.ueberstunden', {
        label: 'Sind Überstunden im Vertrag vorgesehen?', options: [{ v: 'nein', l: 'Nein' }, { v: 'ja', l: 'Ja' }],
        hint: 'Unsere Empfehlung: keine Pflicht zu Überstunden. Verträge mit Überstundenpflicht lehnen die Botschaften in der Regel ab.'
      });
      if (st.ueberstunden === 'ja') {
        h += F.stepper('st.ueStunden', { label: 'Höchstens wie viele im Monat?', min: 1, max: 40, unit: 'Stunden' }) +
          F.chips('st.ueAusgleich', { label: 'Ausgleich', options: [{ v: 'freizeit', l: 'Freizeit' }, { v: 'bezahlung', l: 'Bezahlung' }, { v: 'beides', l: 'Beides' }] });
      }
      h += F.chips('st.faellig', {
        label: 'Wann wird der Lohn gezahlt?',
        options: [{ v: 'monatsende', l: 'Zum Monatsende' }, { v: 'folgemonat', l: 'Bis zum 15. des Folgemonats' }, { v: 'andere', l: 'Anders' }],
        hint: 'Die Arbeitsagentur prüft auch die Fälligkeit des Entgelts.'
      });
      if (st.faellig === 'andere') h += F.text('st.faelligText', { label: 'Wann?', maxlength: 80, placeholder: 'z. B. zum 10. des Folgemonats' });
      h += F.chips('st.deutsch', {
        label: 'Erforderliche Deutschkenntnisse', options: DEUTSCH,
        hint: st.art === 'fachkraft' ? 'Die deutsche Botschaft in Vietnam verlangt, dass das Stellenangebot die nötigen Sprachkenntnisse nennt.' : 'Kommt in das Stellenangebot und in den Arbeitsvertrag.'
      });
    }
    h += F.chips('st.unterkunft', {
      label: 'Stellen Sie eine Unterkunft?',
      options: st.anzahl > 1 ? [{ v: 'nein', l: 'Nein' }, { v: 'ja', l: 'Ja, für alle' }, { v: 'teilweise', l: 'Für einen Teil' }] : [{ v: 'nein', l: 'Nein' }, { v: 'ja', l: 'Ja' }]
    });
    if (st.unterkunft === 'ja' || st.unterkunft === 'teilweise') {
      h += F.chips('st.unterkunftKosten', { label: 'Kosten für die Beschäftigten', options: [{ v: 'frei', l: 'Kostenlos' }, { v: 'miete', l: 'Gegen Miete' }] });
      if (st.unterkunftKosten === 'miete') h += F.text('st.miete', { label: 'Miete pro Monat', k: 'money', suffix: '€' });
    }
    h += leistFelder(st);
    if (st.art !== 'fachkraft') {
      h += F.area('st.wuensche', { label: 'Weitere Anforderungen an Bewerberinnen und Bewerber', optional: true, rows: 2, maxlength: 400, placeholder: az ? 'z. B. Deutsch B1, Führerschein Klasse B' : 'z. B. Führerschein Klasse B' });
    }
    return '<details class="more" data-mehr="' + key + '"' + (mehrOffen(key, MEHR_STELLE) ? ' open' : '') + '><summary>Nur ausfüllen, wenn es bei Ihnen anders ist</summary>' +
      '<p class="hint">Sonst gilt der Standard oben. Alle Felder sind schon damit ausgefüllt.</p>' + h + '</details>';
  }

  /* ---------- Stelle: Was wir als Standard einsetzen (Sätze aus papier/kurz.py). ab = weicht vom Standard ab ---------- */
  function leistText(st) {
    return LEIST.filter(l => st.leist[l.k] && st.leist[l.k].an).map(l => {
      const x = st.leist[l.k];
      return (l.k === 'sonst' ? (x.text || l.l) : l.l) + (x.wert > 0 ? ' (' + V.fmtEurKurz(x.wert) + (l.k === 'sonder' ? ' im Jahr' : ' im Monat') + ')' : '');
    }).join(', ');
  }
  const unterkunftText = st => ({ ja: st.anzahl > 1 ? 'ja, für alle' : 'ja', teilweise: 'für einen Teil', nein: 'nein' }[st.unterkunft] || '') +
    (st.unterkunftKosten === 'frei' ? ', kostenlos' : st.unterkunftKosten === 'miete' ? ', Miete ' + V.fmtEurKurz(st.miete) : '');
  /* Saisonkräfte (§ 15d BeschV): einfache Tätigkeiten ohne Ausbildung → unterste Gruppe des Tarifvertrags; wird nicht gefragt */
  const gruppeText = st => String(st.entgeltgruppe || '').trim() || (st.art === 'saison' ? 'unterste Entgeltgruppe für Tätigkeiten ohne Berufsausbildung' : '');
  function stdListe(st) {
    const out = [], add = (t, ab) => out.push({ t, ab: !!ab });
    if (!st.art) return out;
    const umin = R.urlaubMin(st.tage), g = R.probeGrenzen(st), mon = n => n + ' ' + V.plural(n, 'Monat', 'Monate');
    const ortAb = st.ort !== 'sitz', tageAb = st.tage !== 5, tz = st.umfang === 'teilzeit';
    const ueber = () => {
      if (st.ueberstunden === 'ja') add('Überstunden: bis ' + (st.ueStunden || 0) + ' Stunden im Monat, Ausgleich: ' + ({ freizeit: 'Freizeit', bezahlung: 'Bezahlung', beides: 'Freizeit und Bezahlung' }[st.ueAusgleich] || 'noch offen'), true);
      else add('Überstunden: keine Pflicht; falls sie anfallen, Vergütung oder Freizeitausgleich');
    };
    const leih = () => {
      if (S.erkl.leiharbeit === 'ja') add('Leiharbeit: ja – dafür erteilt die Arbeitsagentur keine Zustimmung', true);
      else add('Keine Leiharbeit; sozialversicherungspflichtig in Deutschland');
    };
    if (st.art === 'fachkraft') {
      const d = !st.befristet && !ortAb && !tageAb;
      add(d && !tz ? 'Unbefristeter Vollzeitvertrag am Firmensitz, 5 Arbeitstage je Woche'
        : (st.befristet ? 'Befristet' + (V.isIso(st.ende) ? ' bis ' + V.fmtDate(st.ende) : '') : 'Unbefristet') + ', ' + (tz ? 'Teilzeit' : 'Vollzeit') + ', ' + ortText(st) + ', ' + st.tage + ' Arbeitstage je Woche', !d);
      add('Probezeit: ' + mon(st.probezeit), st.probezeit !== 6);
      add(st.urlaub === umin ? 'Urlaub: nach Tarif, sonst gesetzlicher Mindesturlaub (4 Wochen = ' + umin + ' Arbeitstage)' : 'Urlaub: ' + (st.urlaub || 0) + ' Arbeitstage im Jahr', st.urlaub !== umin);
      add(st.kuendigung === 'gesetz' ? 'Kündigungsfrist: gesetzlich (§ 622 BGB)' : 'Kündigungsfrist: ' + kuendText(st), st.kuendigung !== 'gesetz');
      ueber();
      add(st.faellig === 'monatsende' ? 'Lohnzahlung: zum Monatsende per Überweisung' : 'Lohnzahlung: ' + faelligText(st), st.faellig !== 'monatsende');
      add('Pausen und Ruhezeiten: nach Arbeitszeitgesetz');
      leih();
      add('Erforderliche Deutschkenntnisse: ' + deutschText(st), st.deutsch !== 'B1');
      add('Welche Zuwanderungsregel passt (§ 18a, § 18b, § 6 BeschV, § 16d), prüfen wir anhand der Bewerberinnen und Bewerber');
    } else if (st.art === 'azubi') {
      const regel = st.regelMonate || 36, dAb = st.dauerMonate !== (st.berufFrei ? 36 : regel);
      add(st.berufFrei || dAb ? 'Dauer der Ausbildung: ' + jahreText(st.dauerMonate) + (dAb && !st.berufFrei ? ' (verkürzt)' : '') : 'Dauer und Ende der Ausbildung: nach der Ausbildungsordnung des Berufs', dAb);
      const pDef = g.min === g.max ? g.min : 4, pp = st.berufRecht === 'pflbg' ? '§ 20 PflBG' : st.berufRecht === 'pflfassg' ? '§ 18 PflFAssG' : '§ 20 BBiG';
      add('Probezeit: ' + mon(st.probezeit) + ' (' + pp + ')', st.probezeit !== pDef);
      add(st.urlaub === umin ? 'Urlaub: nach Tarif, sonst gesetzlicher Mindesturlaub (4 Wochen; Jugendliche nach § 19 JArbSchG)' : 'Urlaub: ' + (st.urlaub || 0) + ' Arbeitstage im Jahr', st.urlaub !== umin);
      add(!tageAb && st.stunden === 40 ? 'Arbeitszeit: 40 Stunden je Woche an 5 Tagen, Berufsschule eingerechnet, Pausen nach Gesetz' : 'Arbeitszeit: ' + V.fmtNum(st.stunden > 0 ? st.stunden : 40, st.stunden % 1 ? 1 : 0) + ' Stunden je Woche an ' + (st.tage || 5) + ' Tagen, Berufsschule eingerechnet', tageAb || (st.stunden > 0 && st.stunden !== 40));
      if (ortAb) add('Ausbildungsort: ' + ortText(st), true);
      add(st.berufRecht ? 'Überstunden: werden vergütet oder in Freizeit ausgeglichen' : 'Überstunden: werden vergütet oder in Freizeit ausgeglichen (§ 17 Abs. 7 BBiG)');
      add('Vergütung steigt jedes Jahr; Zahlung zum Monatsende per Überweisung');
      add(st.berufRecht === 'pflbg' ? 'Kündigung: nach § 22 PflBG' : st.berufRecht ? 'Kündigung: nach dem Gesetz' : 'Kündigung: nach § 22 BBiG');
      if (!st.berufRecht) add('Ausbildungsnachweis: elektronisch · Ausbildungsplan: nach dem Ausbildungsrahmenplan');
      add('Vertrag gilt, sobald das Visum erteilt ist');
    } else {
      const d = !ortAb && !tageAb, kf = (st.kuendigung === 'gesetz' || st.kuendigung === 'tarif') && st.faellig === 'monatsende';
      add(d && !tz ? 'Vollzeit, 5 Arbeitstage je Woche, am Firmensitz' : (tz ? 'Teilzeit' : 'Vollzeit') + ', ' + st.tage + ' Arbeitstage je Woche, ' + ortText(st), !d);
      add('Lohn und Arbeitsbedingungen nach Ihrem Tarifvertrag');
      add('Tarifgruppe: ' + gruppeText(st), !!String(st.entgeltgruppe || '').trim());
      add(st.urlaub === umin ? 'Urlaub: anteilig für den Zeitraum nach Tarif bzw. Gesetz' : 'Urlaub: ' + (st.urlaub || 0) + ' Arbeitstage im Jahr, anteilig für den Zeitraum', st.urlaub !== umin);
      add('Probezeit: ' + mon(st.probezeit), st.probezeit !== 1);
      add('Reisekosten (An- und Abreise) trägt der Betrieb – gesetzliche Voraussetzung');
      ueber();
      add(kf ? 'Kündigungsfrist: nach Tarif bzw. Gesetz · Lohnzahlung zum Monatsende' : 'Kündigungsfrist: ' + kuendText(st) + ' · Lohnzahlung: ' + faelligText(st), !kf);
      leih();
      add('Deutschkenntnisse: ' + deutschText(st), st.deutsch !== 'keine');
    }
    if (st.unterkunft === 'ja' || st.unterkunft === 'teilweise') add('Unterkunft vom Betrieb: ' + unterkunftText(st), true);
    if (leistText(st)) add('Weitere Leistungen: ' + leistText(st), true);
    return out;
  }
  function stdBox(st, kurz) {
    const l = stdListe(st);
    return '<div class="std"><p class="std-t">' + (kurz ? 'Davon gehen wir aus' : 'Davon gehen wir aus, solange Sie nichts anderes angeben') + '</p>' +
      (kurz ? '' : '<p class="std-s">Entspricht Gesetz bzw. Tarif. Sie müssen nichts tun – ändern Sie nur, was bei Ihnen nicht passt.</p>') +
      '<ul>' + l.map(x => '<li' + (x.ab ? ' class="ab"><b class="std-ab">abweichend</b> ' : '>') + '<span>' + esc(x.t) + '</span></li>').join('') +
      (kurz && st.art !== 'azubi' ? (V.aufgaben && V.aufgaben(st, S) ? '<li><span>Aufgaben: Tätigkeitsbeschreibung nach Berufsbild (siehe Stelle)</span></li>' : '<li><b>Aufgaben:</b> <span>' + esc(String(st.taetigkeit || '').trim() || 'erstellen wir nach dem Berufsbild') + '</span></li>') : '') +
      '</ul></div>';
  }
  /* ---------- Prüfen: Zusammenfassung – oben das Gefragte, darunter abgesetzt der Standard ---------- */
  function stKarte(st, mitAktion) {
    const en = stEnde(st), az = st.art === 'azubi';
    const rows = [
      ['Art', ART[st.art] ? ART[st.art].l : ''],
      st.fach ? ['Fachrichtung', st.fach] : null,
      st.art === 'fachkraft' && st.weg && st.weg !== 'ausbildung' ? ['Qualifikation', wegText(st)] : null,
      ['Zeitraum', V.isIso(st.start) ? 'ab ' + V.fmtDate(st.start) + (en ? ' bis ' + V.fmtDate(en) : ', unbefristet') : ''],
      ['Arbeitszeit', st.stunden > 0 ? V.fmtNum(st.stunden, st.stunden % 1 ? 1 : 0) + ' Stunden je Woche' + (st.umfang === 'teilzeit' ? ' (Teilzeit)' : '') : ''],
      [az ? 'Vergütung je Ausbildungsjahr' : 'Vergütung', lohnText(st) + (st.entgeltgruppe ? ' · ' + st.entgeltgruppe : '') + vorKurz(az ? (vorAzvAktiv(st) ? st.vorAzv : null) : (vorLohnAktiv(st) ? st.vorLohn : null))],
      st.art === 'saison' && st.urlaub != null ? ['Urlaub anteilig', V.fmtNum(R.urlaubAnteil(st.urlaub, st.saisonMonate), R.urlaubAnteil(st.urlaub, st.saisonMonate) % 1 ? 1 : 0) + ' Arbeitstage'] : null,
      !az && R.erlaubnis(st) ? ['Berufsausübungserlaubnis', 'erforderlich' + (st.erlaubnisText ? ': ' + st.erlaubnisText : '')] : null,
      st.wuensche ? [st.art === 'fachkraft' ? 'Besondere Aufgaben oder Anforderungen' : 'Weitere Anforderungen', st.wuensche] : null,
      az ? ['Bildet in diesem Beruf aus', st.bildetAus === 'ja' ? 'ja' : st.bildetAus === 'nein' ? 'nein, zum ersten Mal' : ''] : null,
      az && !st.berufRecht ? ['Beschäftigte aktuell (ohne Auszubildende)', S.lohn.beschaeftigte] : null,
      az ? [st.berufRecht ? 'Pflegefachkräfte / Auszubildende' : 'Fachkräfte im Beruf / bestehende Ausbildungsverhältnisse', st.fachkraefte == null && st.azubisAktuell == null ? '' : (st.fachkraefte == null ? '–' : st.fachkraefte) + ' / ' + (st.azubisAktuell == null ? '–' : st.azubisAktuell)] : null,
      az ? ['Ausbilder/in', ausbilderName(st) + (!st.berufRecht && !beiKammer(st) && V.isIso(st.ausbilderGeb) ? ', geb. ' + V.fmtDate(st.ausbilderGeb) : '')] : null,
      az && !st.berufRecht ? ['Qualifikation Ausbilder/in', beiKammer(st) ? 'bei der Kammer bereits eingetragen' : [optText(QUALI, st.ausbilderQuali), aevoGilt(st) ? (st.ausbilderEignung === 'nein' ? 'Ausbildereignung noch offen' : optText(EIGNUNG, st.ausbilderEignung)) : ''].filter(Boolean).join(' · ')] : null,
      st.art === 'saison' ? ['Saisonkräfte in den letzten 12 Monaten', st.vorSaison === 'ja' ? 'ja, in ' + (st.vorMonate || 0) + ' ' + V.plural(st.vorMonate, 'Monat', 'Monaten') : st.vorSaison === 'nein' ? 'nein' : ''] : null
    ];
    return '<article class="sum-card"><header><h4>' + esc(stTitel(st)) + '</h4>' +
      (mitAktion ? '<button type="button" class="lnk" data-act="st-edit" data-id="' + st.id + '">' + F.icon('edit') + 'Bearbeiten</button>' : '') + '</header>' + F.rows(rows) + stdBox(st, true) + '</article>';
  }
  function unterlagenKarte() {
    const u = R.unterlagen(S);
    if (!u.length) return '';
    return '<article class="sum-card" id="unterlagen"><header><h4>Unterlagen, die wir von Ihnen brauchen</h4></header>' +
      F.rows(u.map(x => [x.t, x.s])) +
      '<p class="hint">Sie müssen jetzt nichts hochladen. Wir fordern die Unterlagen einzeln an' + (S.firma.land ? '; die Liste richtet sich nach Ihren Stellen und nach Ihrem Bundesland (' + esc(V.landName(S.firma.land)) + ')' : '') + '. Die zuständige Behörde kann im Einzelfall Weiteres verlangen.</p></article>';
  }
  function zusammenfassung() {
    const fl = flags();
    return '<article class="sum-card"><header><h4>Ihr Betrieb</h4><button type="button" class="lnk" data-act="step" data-to="betrieb">' + F.icon('edit') + 'Bearbeiten</button></header>' +
      F.rows(SEC.firma.rows().concat(SEC.personen.rows(), SEC.lohn.rows(), [['Tarifbindung', SEC.tarif.sum(), true]])) + '</article>' +
      S.stellen.map(st => stKarte(st, true)).join('') +
      '<button type="button" class="add" data-act="st-neu">' + F.icon('plus') + 'Weitere Stelle hinzufügen</button>' +
      (fl.length ? '<article class="sum-card open-pts"><header><h4>Das klären wir gemeinsam</h4></header><ul>' + fl.map(x => '<li>' + F.icon('warn') + flagKnopf(x, '<span>' + esc(x.t) + (x.p ? ' <small>' + esc(x.p) + '</small>' : '') + (x.h ? '<em class="flag-h">' + esc(x.h) + '</em>' : '') + '</span>') + '</li>').join('') + '</ul><p class="hint">Sie können trotzdem absenden. Wir melden uns zu diesen Punkten.</p></article>' : '') +
      unterlagenKarte();
  }
  /* Was noch fehlt oder nicht zulässig ist – als ruhige Liste mit Sprungzielen. Nur sie hält das Absenden auf. */
  function offenListe() {
    const out = [], add = (wo, to, arg, e) => Object.keys(e).forEach(p => out.push({ wo, to, arg, p, t: e[p] }));
    add('Ihr Betrieb', 'betrieb', '', valBetrieb());
    if (!S.stellen.length) out.push({ wo: 'Ihre Stellen', to: 'stellen', arg: '', p: '', t: 'Bitte mindestens eine Stelle anlegen.' });
    S.stellen.forEach(st => add(st.beruf ? stTitel(st) : (ART[st.art] ? ART[st.art].l : 'Neue Stelle'), 'stelle', st.id, valStelle(st)));
    add('Bestätigung und Datenschutz', 'pruefen', '', valErkl());
    return out;
  }
  const kannSenden = () => offenListe().length === 0;
  /* Einwilligung: das DCC darf die Angaben verwenden, um den Betrieb mit Auszubildenden und Fachkräften zusammenzubringen (anh Vũ 21.12.2026: kein Speicherdienst im Einwilligungstext) */
  const EINW_HO_SO = 'Ich bin einverstanden, dass das Deutsch Connect Center (DCC) diese Angaben verwendet, um mit mir Kontakt aufzunehmen und unseren Betrieb mit passenden Auszubildenden und Fachkräften aus Vietnam zusammenzubringen. Ich kann diese Einwilligung jederzeit widerrufen.';
  const dsKnopf = () => '<p class="ds-l"><button type="button" class="lnk" data-act="ds-hinweis">Datenschutzhinweis lesen</button></p>';
  function erklBlock() {
    const k = S.erkl;
    let h = F.check('erkl.richtig', { html: 'Die Angaben sind richtig und vollständig.' }) +
      F.check('erkl.datenschutz', { html: EINW_HO_SO }) + dsKnopf();
    /* Freiwillig: Leiharbeit steht als Standard auf „nein“; Rückstände klären wir sonst im Gespräch */
    h += '<details class="more" data-mehr="erkl"' + (mehrOffen('erkl', /^erkl\.(leiharbeit|rueck)/) || k.leiharbeit === 'ja' || k.rueckstaende === 'ja' ? ' open' : '') + '><summary>Weitere Angaben <span class="opt">optional</span></summary>' +
      F.chips('erkl.leiharbeit', { label: 'Werden die Beschäftigten an andere Unternehmen überlassen (Leiharbeit)?', options: [{ v: 'nein', l: 'Nein' }, { v: 'ja', l: 'Ja' }] });
    if (k.leiharbeit === 'ja') h += F.note('Für Leiharbeit erteilt die Arbeitsagentur keine Zustimmung (§ 40 Abs. 1 Nr. 2 AufenthG). Wir melden uns bei Ihnen.', 'warn');
    h += F.chips('erkl.rueckstaende', { label: 'Gibt es Rückstände bei Steuern oder Sozialversicherungsbeiträgen?', options: [{ v: 'nein', l: 'Nein' }, { v: 'ja', l: 'Ja' }] });
    if (k.rueckstaende === 'ja') h += F.area('erkl.rueckGrund', { label: 'Bitte kurz erläutern', rows: 2, maxlength: 500 });
    return h + '</details>';
  }

  /* ================= Abgeleitete Anzeigen ================= */
  const D = {
    gruendMonat() {
      const y = S.firma.gruendJahr, cy = jahrJetzt();
      if (!(y >= cy - 2 && y <= cy)) return '';
      return F.select('firma.gruendMonat', { label: 'Monat der Gründung', int: true, options: V.MON.map((m, i) => ({ v: i + 1, l: m })) });
    },
    endeInfo() {
      const st = cur(); if (!st) return '';
      const en = stEnde(st);
      return en ? '<p class="calc">' + (st.art === 'azubi' ? 'Voraussichtliches Ende: ' : 'Ende der Beschäftigung: ') + '<b>' + esc(V.fmtDateLang(en)) + '</b></p>' : '';
    },
    stundenInfo() {
      const st = cur(); if (!st || !(st.stunden > 0)) return '';
      if (st.stunden > V.RECHT.azMaxWoche) return ck('err', 'Mehr als ' + V.RECHT.azMaxWoche + ' Stunden je Woche sind nicht zulässig.', '§ 3 ArbZG');
      if (st.art === 'saison' && st.stunden < V.RECHT.s15d.minStunden) return ck('err', 'Mindestens ' + V.RECHT.s15d.minStunden + ' Stunden je Woche.', '§ 15d BeschV');
      return '';
    },
    urlaubInfo() {
      const st = cur(); if (!st || !st.tage) return '';
      const umin = R.urlaubMin(st.tage);
      let h = st.urlaub != null && st.urlaub < umin
        ? ck('err', 'Weniger als der gesetzliche Mindesturlaub von ' + umin + ' Arbeitstagen.', '§ 3 BUrlG')
        : ck('info', 'Gesetzlicher Mindesturlaub bei ' + st.tage + ' Arbeitstagen pro Woche: ' + umin + ' Tage.', '§ 3 BUrlG');
      if (st.art === 'saison' && st.urlaub != null && st.saisonMonate) {
        const a = R.urlaubAnteil(st.urlaub, st.saisonMonate);
        h += '<p class="calc">Anteilig für ' + st.saisonMonate + ' ' + V.plural(st.saisonMonate, 'Monat', 'Monate') + ': <b>' + V.fmtNum(a, a % 1 ? 1 : 0) + ' Tage</b></p>';
      }
      return h;
    },
    lohnInfo() {
      const st = cur(); if (!st) return '';
      const ml = R.mindestlohn(st.start), h = R.stundenlohn(st), m = R.monatslohn(st), vor = vorLohnAktiv(st) ? vorHinweis(st.vorLohn) : '';
      if (h == null) return ck('info', 'Gesetzlicher Mindestlohn' + (V.isIso(st.start) ? ' ab ' + V.fmtDate(st.start) : '') + ': ' + V.fmtEur(ml) + ' je Stunde.', '§ 1 MiLoG') + D.lohnZusatz(st);
      const um = st.lohnArt === 'stunde'
        ? 'Das sind rund <b>' + V.fmtEur(Math.ceil(m - 1e-6), 0) + ' im Monat</b> bei ' + V.fmtNum(st.stunden, st.stunden % 1 ? 1 : 0) + ' Wochenstunden.'
        : 'Das sind <b>' + V.fmtEur(R.cent(h)) + ' je Stunde</b> bei ' + V.fmtNum(st.stunden, st.stunden % 1 ? 1 : 0) + ' Wochenstunden.';
      return vor + '<p class="calc">' + um + '</p>' + (R.unterMindestlohn(st)
        ? ck('err', 'Unter dem gesetzlichen Mindestlohn von ' + V.fmtEur(ml) + ' je Stunde' + (st.lohnArt === 'monat' ? ' (mindestens ' + V.fmtEur(Math.ceil(ml * st.stunden * 13 / 3), 0) + ' im Monat)' : '') + '.', '§ 1 MiLoG')
        : ck('ok', (R.cent(h) > ml ? 'Über dem' : 'Entspricht dem') + ' gesetzlichen Mindestlohn von ' + V.fmtEur(ml) + '.', '§ 1 MiLoG')) + D.lohnZusatz(st);
    },
    /* Hinweise unter dem Lohnfeld: Gehaltsschwelle (§ 6 BeschV), Tarifwert Gastgewerbe, Mindestgehalt ab 45 Jahren */
    lohnZusatz(st) {
      let h = '';
      if (st.art === 'saison') {
        /* Saisonkräfte sind keine Fachkräfte: Untergrenze ist der gesetzliche Mindestlohn, bezahlt wird nach dem Tarif des Betriebs */
        const ml = R.mindestlohn(st.start), std = st.stunden > 0 ? st.stunden : 40;
        h += ck('info', 'Saisonkräfte: mindestens der gesetzliche Mindestlohn von ' + V.fmtEur(ml) + ' je Stunde' + (V.isIso(st.start) ? ' (ab ' + V.fmtDate(st.start) + ')' : '') + ', das sind rund ' + V.fmtEur(Math.ceil(ml * std * 13 / 3 - 1e-6), 0) + ' im Monat bei ' + V.fmtNum(std, std % 1 ? 1 : 0) + ' Wochenstunden. Gilt für Ihren Betrieb ein höherer Tariflohn, zählt dieser.', '§ 1 MiLoG, § 15d BeschV');
        return h;
      }
      if (st.art !== 'fachkraft') return h;
      R.checks(st, S).filter(x => x.k === 'schwelle' && x.s !== 'open').forEach(x => { h += ck(x.s, x.t + '.', x.p); });
      /* Fachkräfte mit anerkanntem Abschluss: Tarif-Einstieg des Bundeslandes als Monatswert (Gastgewerbe), dazu – nur für Köchinnen und Köche –
         der Median aus dem Entgeltatlas als Orientierung. Der gesetzliche Mindestlohn ist nur die unterste Grenze. Für andere Branchen nennen wir keine Zahl. */
      const weg = st.weg || 'ausbildung', std = st.stunden > 0 ? st.stunden : 40, stdT = V.fmtNum(std, std % 1 ? 1 : 0);
      const land = S.firma.land ? V.landName(S.firma.land) : '', t = R.tarifHinweis(st, S), m = R.monatslohn(st);
      if (weg === 'ausbildung' || weg === 'studium') {
        const ml = R.mindestlohn(st.start), mlM = Math.ceil(ml * std * 13 / 3), tm = R.tarifMonat(st, S);
        let unterT = false;
        if (tm) {
          unterT = m != null && m + 0.004 < tm.eur;
          h += ck(unterT ? 'warn' : 'info', 'Mit anerkanntem Abschluss (§ 18a, § 18b) in ' + land + ': Tarif-Einstieg im Gastgewerbe ' + V.fmtEurKurz(tm.eur) + ' im Monat (' + tm.text + ').', '§ 39 AufenthG');
          if (unterT) h += ck('warn', 'Ihr Lohn liegt unter diesem Tarifwert. Die Arbeitsagentur kann die Zustimmung dann ablehnen.', '');
          h += ck('info', 'Zur Orientierung – ' + t.text, '');
        } else {
          /* Bundesland noch offen oder anderer Beruf. Der Mindestlohn ist nur die unterste Grenze – die Arbeitsagentur verlangt für Fachkräfte
             den tariflichen oder ortsüblichen Lohn. Gastgewerbe ohne Bundesland: Spanne der Tarifwerte; andere Branchen: keine Zahl. */
          const sp = R.tarifSpanne(st, std);
          if (R.istGastro(st, S) && sp) {
            const drunter = m != null && m + 0.004 < sp.min;
            h += ck(drunter ? 'warn' : 'info', 'Mit anerkanntem Abschluss (§ 18a, § 18b): Die Arbeitsagentur stimmt nur zu, wenn der Lohn dem Tarif oder dem ortsüblichen Lohn für Fachkräfte entspricht. Im Gastgewerbe liegen die geprüften Tarifwerte je nach Bundesland zwischen ' + V.fmtEur(sp.min, 0) + ' und ' + V.fmtEur(sp.max, 0) + ' im Monat bei ' + stdT + ' Wochenstunden.', '§ 39 AufenthG');
            if (drunter) h += ck('warn', 'Dieser Lohn liegt unter den Tarifwerten, die wir kennen. Die Arbeitsagentur lehnt dann häufig ab.', '');
          } else {
            h += ck('info', 'Mit anerkanntem Abschluss (§ 18a, § 18b): Die Arbeitsagentur stimmt nur zu, wenn der Lohn dem Tarif oder dem ortsüblichen Lohn für Fachkräfte in diesem Beruf entspricht.', '§ 39 AufenthG');
          }
        }
        /* Entgeltatlas: nur Orientierung. Ob die Arbeitsagentur genau den Median ansetzt, ist nicht belegt – deshalb als Erfahrung formuliert.
           Zahlt ein tarifgebundener Betrieb mindestens den Tarif, entfällt der Hinweis „unter dem mittleren Lohn“. */
        const ea = R.entgeltatlas(st, S);
        if (ea) {
          h += ck('info', 'Orientierung: mittlerer Lohn laut Entgeltatlas der Bundesagentur für Arbeit für Köchinnen und Köche in ' + land + ': ' + V.fmtEur(ea.median, 0) + ' brutto im Monat (Vollzeit, Datenstand ' + ea.stand + '). Die Arbeitsagentur vergleicht Ihr Angebot mit dem, was vergleichbare inländische Beschäftigte am Ort verdienen.', '§ 39 AufenthG');
          if (m != null && std >= 35 && m + 0.004 < ea.median && !(R.tarifgebunden(S) && tm && !unterT)) {
            /* Der Erfahrungssatz stammt aus Ländern mit einem mittleren Lohn um 3.000 € (Schwelle hier: 2.900 €); wo er deutlich darunter liegt, nur der sachliche Hinweis */
            h += ea.median >= 2900
              ? ck('warn', 'Ihr Lohn liegt unter dem mittleren Lohn für Köchinnen und Köche in ' + land + '. Nach unserer Erfahrung werden Anträge in der Praxis häufig erst ab etwa diesem Wert bewilligt; eine feste Grenze ist das nicht.', '')
              : ck('warn', 'Ihr Lohn liegt unter dem mittleren Lohn für Köchinnen und Köche in ' + land + '. Die Arbeitsagentur kann dann nachfragen.', '');
          }
        }
        h += tm
          ? ck('info', 'Der gesetzliche Mindestlohn (' + V.fmtEur(mlM, 0) + ' im Monat bei ' + stdT + ' Wochenstunden) ist nur die unterste Grenze und reicht für Fachkräfte in der Regel nicht.', '§ 1 MiLoG')
          : ck('info', 'Der gesetzliche Mindestlohn (' + V.fmtEur(mlM, 0) + ' im Monat bei ' + stdT + ' Wochenstunden) ist nur die unterste Grenze und reicht für Fachkräfte in der Regel nicht. Den genauen Wert für ' + (land || 'Ihr Bundesland') + ' prüfen wir und melden uns bei Ihnen.', '§ 1 MiLoG');
      } else if (t) h += ck('info', 'Zur Orientierung – ' + t.text, '');
      const a = V.RECHT.ab45, jb = R.jahresbrutto(st);
      if (weg !== 'anerkennung' && (jb == null || jb + 0.004 < a.jahr)) {
        h += ck('info', 'Für Bewerberinnen und Bewerber ab 45 Jahren gilt bei der ersten Erteilung des Aufenthaltstitels: mindestens ' + V.fmtEur(a.jahr, 0) + ' brutto im Jahr (' + V.fmtEur(a.jahr / 12) + ' im Monat, Stand ' + a.stand + ') oder der Nachweis einer angemessenen Altersversorgung.', '§ 18 Abs. 2 Nr. 5 AufenthG');
      }
      /* Die Schwelle für Berufserfahrene ohne anerkannten Abschluss (§ 6 BeschV) erscheint nur, wenn für die Stelle dieser Weg eingestellt ist (Prüfung „schwelle“ oben). */
      return h;
    },
    quoteInfo() {
      const st = cur(); if (!st || st.art !== 'azubi') return '';
      if (st.berufRecht) return st.berufRecht === 'pflbg' ? ck('info', 'Das angemessene Verhältnis von Auszubildenden zu Pflegefachkräften regelt das Landesrecht.', '§ 7 Abs. 5 PflBG') : '';
      const c = R.checks(st, S).find(x => x.k === 'quote');
      if (!c || c.s === 'open') return ck('info', 'Als angemessen gelten in der Regel: 1 bis 2 Fachkräfte = 1 Auszubildende/r, 3 bis 5 = 2, 6 bis 8 = 3, je weitere drei Fachkräfte eine/r mehr.', '§ 27 BBiG, Empfehlung des BIBB');
      return ck(c.s, c.t + '.', c.p);
    },
    azvInfo() {
      const st = cur(); if (!st) return '';
      if (st.berufRecht) {
        let p = (vorAzvAktiv(st) ? vorHinweis(st.vorAzv) : '') + ck('info', 'Die Vergütung muss angemessen sein.', st.berufRecht === 'pflbg' ? '§ 19 PflBG' : '§ 17 PflFAssG');
        R.checks(st, S).filter(x => x.k === 'visum').forEach(x => { p += ck(x.s, x.t + '.', x.p); });
        return p;   /* Tarifhinweis Gastgewerbe gilt nicht für Pflegeberufe */
      }
      const m = R.mav(st.start), n = R.jahreAusbildung(st);
      let h = (vorAzvAktiv(st) ? vorHinweis(st.vorAzv) : '') + ck('info', 'Mindestausbildungsvergütung bei Beginn ' + m.jahr + ': ' + m.werte.slice(0, n).map(x => V.fmtEur(x, 0)).join(' / ') + '.', '§ 17 BBiG');
      const c = R.checks(st, S).filter(x => (x.k === 'lohn' || x.k === 'visum') && x.s !== 'open' && x.s !== 'ok');
      c.forEach(x => { h += ck(x.s, x.t + '.', x.p); });
      if (V.RECHT.azubiVisum && !c.some(x => x.k === 'visum') && !(st.azv[0] > 0)) {
        const vg = R.visumGrenze(S);
        h += ck('info', 'Für das Visum gilt der Lebensunterhalt ab ' + V.fmtEur(vg.brutto, 0) + ' brutto im Monat als gesichert (Stand ' + vg.stand + '; ' + vg.text + '). Eine kostenlose Unterkunft wird angerechnet.', '§ 2 Abs. 3 AufenthG');
      }
      const th = R.tarifHinweis(st, S);
      if (th) {
        h += ck('info', 'Zur Orientierung – ' + th.text, '');
        /* ohne Tarifbindung: höchstens 20 % unter dem Tarif (§ 17 Abs. 4 BBiG) – als Betrag für dieses Bundesland */
        if (!R.tarifgebunden(S) && !th.abgelaufen) h += ck('info', 'Ohne Tarifbindung in ' + V.landName(S.firma.land) + ': mindestens ' + th.eur.slice(0, n).map(x => V.fmtEur(Math.ceil(x * 0.8), 0)).join(' / ') + ' im Monat (80 % des Tarifs).', '§ 17 Abs. 4 BBiG');
      }
      const ohneTh = !th || th.abgelaufen;
      if (V.AVE.baeckerAzubi.indexOf(st.berufId) >= 0 && (st.berufId.indexOf('baecker-') === 0 || st.fach === 'Bäckerei')) {
        h += ck('info', 'Im Bäckerhandwerk ist der Tarifvertrag über Ausbildungsvergütungen bundesweit allgemeinverbindlich. Es gelten mindestens die tariflichen Sätze.', '§ 5 TVG');
      } else if (!R.tarifgebunden(S) && ohneTh) h += ck('info', 'Ohne Tarifbindung darf die Vergütung höchstens 20 % unter dem Tarif der Branche liegen.', '§ 17 Abs. 4 BBiG');
      return h;
    },
    saisonTarif() {
      const t = S.tarif;
      if (R.tarifgebunden(S)) return ck('ok', 'Ihr Betrieb ist tarifgebunden' + (t.name ? ': ' + String(t.name).replace(/\.$/, '') : '') + '.', '§ 15d BeschV');
      return ck('warn', 'Ihr Betrieb ist bisher nicht als tarifgebunden eingetragen. Die Tarifbindung ist Voraussetzung für Saisonkräfte. Wir klären das mit Ihnen.', '§ 15d BeschV');
    },
    /* Bundesland: folgt aus der Postleitzahl; gefragt wird nur, wenn sie zu mehreren Ländern gehören kann */
    landFeld() {
      const f = S.firma, c = V.plzLaender(f.plz);
      if (!/^\d{5}$/.test(f.plz || '')) return '';
      if (c && c.length === 1 && f.land === c[0] && f.landAuto) return '<p class="calc">' + esc('Bundesland nach der Postleitzahl: ' + V.landName(f.land)) + '</p>';
      return F.select('firma.land', { label: 'Bundesland', options: landOptions() });
    },
    /* „In den letzten 24 Monaten gegründet?“ – entfällt, sobald ein Gründungsjahr bekannt ist */
    jungFrage() {
      const f = S.firma, y = jahrJetzt();
      if (f.gruendJahr >= 1700 && f.gruendJahr <= y) return '';
      return F.chips('firma.jung', {
        label: 'Wurde Ihr Betrieb in den letzten 24 Monaten gegründet?', options: [{ v: 'nein', l: 'Nein' }, { v: 'ja', l: 'Ja' }],
        hint: 'Die Arbeitsagentur fragt danach.'
      });
    },
    stdBox() { const st = cur(); return st ? stdBox(st, false) : ''; },
    zehnInfo() {
      const st = cur(); if (!st) return '';
      const c = R.checks(st, S).find(x => x.k === 'zehn' && x.s === 'warn');
      return (c ? ck('warn', c.t + '.', c.p) : '') +
        ck('info', 'So zählt die Regel: Gezählt werden die Kalendermonate, in denen in Ihrem Betrieb mindestens eine Saisonkraft nach § 15d arbeitet – egal wie viele Personen. In jedem Zeitraum von 12 Monaten dürfen das höchstens 10 Monate sein. Beispiel: Saisonkräfte von März bis Juni (4 Monate) und neue Saisonkräfte für 8 Monate ergeben zusammen 12 Monate – das ist zu viel. Die neuen Saisonkräfte dürften dann höchstens 6 Monate bleiben.', '');
    },
    offen() {
      const l = offenListe();
      if (!l.length) return '<p class="ck s-ok" id="offen">' + F.icon('check') + '<span>Alles vollständig. Sie können absenden.</span></p>';
      const gr = [];
      l.forEach(x => {
        let g = gr.find(y => y.to === x.to && y.arg === x.arg && y.wo === x.wo);
        if (!g) gr.push(g = { wo: x.wo, to: x.to, arg: x.arg, items: [] });
        if (!g.items.some(y => y.t === x.t)) g.items.push(x);
      });
      return '<article class="sum-card offen" id="offen"><header><h4>Noch offen</h4></header><ul>' + gr.map(g =>
        '<li><b>' + esc(g.wo) + '</b><div>' + g.items.slice(0, 6).map(x =>
          '<button type="button" class="lnk" data-act="springe" data-to="' + g.to + '" data-arg="' + esc(g.arg) + '" data-f="' + esc(x.p) + '">' + esc(x.t) + '</button>').join('') +
        (g.items.length > 6 ? '<span class="hint">und ' + (g.items.length - 6) + ' weitere</span>' : '') + '</div></li>').join('') +
        '</ul><p class="hint">Die Reihenfolge ist frei. Tippen Sie auf einen Punkt, um ihn zu ergänzen.</p></article>';
    },
    senden() {
      const ok = kannSenden();
      return '<div class="pg-f">' + F.btn('Zurück', 'nav', { kind: 'btn-t', iconL: 'back', data: 'data-to="stellen"' }) +
        F.btn(UI.sendet ? 'Wird übertragen …' : S.ui.gesendet ? 'Erneut absenden' : 'An das DCC senden', 'senden', { icon: 'arrow', disabled: !ok || !!UI.sendet, data: 'id="sendenBtn"' }) + '</div>' +
        (UI.sendFehler ? ck('err', UI.sendFehler) + ck('info', KONTAKT_DIREKT) : '') +
        (ok ? '' : '<p class="hint senden-h">Sie können absenden, sobald unter „Noch offen“ nichts mehr steht. <button type="button" class="lnk" data-act="zu-offen">Zur Liste</button></p>');
    }
  };
  function refreshDerived() {
    $$('[data-d]').forEach(el => {
      const fn = D[el.dataset.d];
      if (!fn) return;
      const h = fn();
      if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
    });
  }

  /* ================= Offene Punkte, Unterlagen, Fortschritt ================= */
  /* Zu welchem Feld gehört ein Punkt unter „Das klären wir gemeinsam“ – damit man von dort direkt hinspringen kann */
  const FLAG_FELD = { zeit: 'st.stunden', urlaub: 'st.urlaub', probe: 'st.probezeit', dauer: 'st.saisonMonate', schwelle: 'st.lohn', visum: 'st.lohn', lohn: 'st.lohn', quote: 'st.fachkraefte', aevo: 'st.ausbilderEignung', quali: 'st.ausbilderQuali', zehn: 'st.vorSaison', untertarif: 'st.lohn' };
  const flagKnopf = (x, innen) => x.z ? '<button type="button" class="flag-go" data-act="springe" data-to="' + x.z.to + '" data-arg="' + esc(x.z.arg) + '" data-f="' + esc(x.z.f) + '" title="Zur zugehörigen Angabe springen">' + innen + '<span class="flag-go-l">Zur Angabe</span></button>' : innen;
  function flags() {
    const out = [], l = S.lohn, t = S.tarif, zb = f => ({ to: 'betrieb', arg: '', f }), zs = (st, f) => ({ to: 'stelle', arg: st.id, f });
    if (l.modus === 'keine') out.push({ t: 'Betriebsnummer beantragen', p: 'Bundesagentur für Arbeit', z: zb('lohn.bnr') });
    if (l.modus === 'spaeter') out.push({ t: 'Betriebsnummer reichen Sie später nach', z: zb('lohn.bnr') });
    if (t.gilt === 'unklar') out.push({ t: 'Tarifbindung klären', p: '§§ 3, 5 TVG', z: zb('tarif.gilt') });
    S.stellen.forEach(st => {
      if (!st.art) return;
      const n = stTitel(st);
      R.checks(st, S).filter(c => c.s === 'warn').forEach(c => out.push({ t: n + ': ' + c.t, p: c.p, z: c.k === 'tarif' ? zb('tarif.gilt') : zs(st, FLAG_FELD[c.k] ? (st.art === 'azubi' && (c.k === 'lohn' || c.k === 'schwelle' || c.k === 'visum') ? 'st.azv.0' : FLAG_FELD[c.k]) : '') }));
      if (st.art === 'azubi' && st.bildetAus === 'nein') out.push({ t: n + ': Eignung als Ausbildungsbetrieb feststellen lassen', p: '§ 27 BBiG', z: zs(st, 'st.bildetAus'), h: 'Das heißt nicht, dass Sie keine Auszubildenden aufnehmen dürfen. Die Kammer prüft das nur kurz – wir melden uns bei Ihnen und begleiten Sie dabei.' });
      if (R.erlaubnis(st)) out.push({ t: n + ': Berufsausübungserlaubnis erforderlich' + (st.erlaubnisText ? ' (' + st.erlaubnisText + ')' : ''), p: '§ 39 Abs. 4 AufenthG', z: zs(st, '') });
      if (st.art !== 'azubi' && st.ueberstunden === 'ja') out.push({ t: n + ': Pflicht zu Überstunden – Botschaften lehnen das häufig ab', z: zs(st, 'st.ueberstunden') });
      if (st.art === 'fachkraft' && st.befristet && V.isIso(st.start) && V.isIso(st.ende) && st.ende > V.endAfter(st.start, V.RECHT.befristungOhneGrundMonate)) out.push({ t: n + ': Befristung über 2 Jahre braucht einen sachlichen Grund', p: '§ 14 TzBfG', z: zs(st, 'st.ende') });
      if (st.art !== 'azubi' && st.berufFrei && st.beruf && !String(st.taetigkeit || '').trim()) out.push({ t: n + ': Aufgabenbeschreibung erstellen wir nach dem Berufsbild und stimmen sie mit Ihnen ab', z: zs(st, '') });
    });
    if (betriebJung() === true) out.push({ t: 'Betrieb jünger als 24 Monate – die Arbeitsagentur kann weitere Nachweise verlangen', z: zb('firma.jung') });
    if (S.erkl.leiharbeit === 'ja') out.push({ t: 'Leiharbeit: keine Zustimmung der Arbeitsagentur möglich', p: '§ 40 Abs. 1 Nr. 2 AufenthG', z: { to: 'pruefen', arg: '', f: 'erkl.leiharbeit' } });
    if (S.erkl.rueckstaende === 'ja') out.push({ t: 'Rückstände bei Steuern oder Sozialversicherung', z: { to: 'pruefen', arg: '', f: 'erkl.rueckstaende' } });
    return out;
  }
  /* Stand der Angaben (Seitenleiste): je Bereich ein Ring; ein Klick springt zur ersten offenen Angabe */
  function stand() {
    const out = [], erst = e => Object.keys(e || {})[0] || '';
    const vb = valBetrieb(), bt = ['firma', 'personen', 'lohn', 'tarif'].map(id => done('betrieb:' + id));
    out.push({ t: 'Ihr Betrieb', s: S.firma.name || 'Anschrift, Kontakt, Tarif', pct: 100 * bt.filter(Boolean).length / bt.length, ziel: leer(vb) ? null : { to: 'betrieb', arg: '', f: erst(vb) } });
    if (!S.stellen.length) out.push({ t: 'Ihre Stellen', s: 'Noch keine Stelle angelegt', pct: 0, ziel: { to: 'wahl', arg: '', f: '' } });
    S.stellen.forEach((st, i) => {
      if (!ART[st.art]) { out.push({ t: 'Stelle ' + (i + 1), s: 'Art noch nicht gewählt', pct: 0, ziel: { to: 'stelle', arg: st.id, f: '' } }); return; }
      const ss = secsStelle(st), ok = ss.filter(sec => done('st:' + st.id + ':' + sec.id)).length, e = valStelle(st);
      out.push({ t: stTitel(st), s: ART[st.art].l, pct: ss.length ? 100 * ok / ss.length : 0, ziel: leer(e) ? null : { to: 'stelle', arg: st.id, f: erst(e) } });
    });
    const ve = valErkl();
    out.push({ t: 'Bestätigung und Datenschutz', s: 'vor dem Absenden', pct: leer(ve) ? 100 : 0, ziel: leer(ve) ? null : { to: 'pruefen', arg: '', f: erst(ve) } });
    return out;
  }
  function fortschritt() {
    if (S.ui.gesendet) return 100;
    let total = 4, ok = ['firma', 'personen', 'lohn', 'tarif'].filter(id => done('betrieb:' + id)).length;
    if (!S.stellen.length) total += 4;
    S.stellen.forEach(st => { const ss = secsStelle(st); total += ss.length; ok += ss.filter(sec => done('st:' + st.id + ':' + sec.id)).length; });
    total += 1; ok += leer(valErkl()) ? 1 : 0;
    return Math.round(100 * ok / total);
  }

  /* ================= Seiten ================= */
  /* Die erste Auswahl: Was sollen wir vorbereiten? Jede weitere Stelle beginnt wieder hier. */
  function wegWahl(titel, id, aktiv) {
    return '<div class="fld weg"><p class="lbl">' + esc(titel) + '</p><div class="chips big cols-3">' + ARTEN.map(k =>
      '<button type="button" class="chip has-sub' + (aktiv === k ? ' on' : '') + '" data-act="weg" data-art="' + k + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + ' aria-pressed="' + (aktiv === k) + '">' +
      (aktiv ? '<span class="chip-c" aria-hidden="true">' + F.icon('check') + '</span>' : '') +
      '<span class="chip-t"><b>' + ART[k].l + '</b><i>' + ART[k].sub + '</i></span></button>').join('') + '</div></div>';
  }
  /* Erste Seite: zwei Wege – kurz ein Gespräch anfragen oder Gehalt und Voraussetzungen unverbindlich prüfen */
  function pageStart() {
    const n = S.stellen.length;
    return '<div class="dn-start">' +
      '<p class="eye">Für Betriebe in Deutschland</p>' +
      '<h1 class="h-xl">Auszubildende und Fachkräfte aus Vietnam – sprachlich vorbereitet, persönlich begleitet.</h1>' +
      '<p class="lead">Das Deutsch Connect Center (DCC) unterrichtet in Vietnam Deutsch von A1 bis B2 und bereitet Bewerberinnen und Bewerber auf Ausbildung und Arbeit in Deutschland vor. Sie sprechen direkt mit dem Zentrum, das die Menschen unterrichtet und kennt.</p>' +
      '<div class="lanes">' +
      '<article class="lane lane-a"><span class="lane-ic" aria-hidden="true">' + F.icon('chat') + '</span>' +
        '<h2>Gespräch vereinbaren</h2>' +
        '<p>Sie nennen uns Betrieb, Berufe und Kontakt. Wir melden uns und besprechen mit Ihnen, welche Bewerberinnen und Bewerber passen.</p>' +
        '<ul class="lane-l"><li>' + F.icon('check') + 'Fünf Angaben, etwa zwei Minuten</li><li>' + F.icon('check') + 'Unverbindlich</li></ul>' +
        F.btn('Gespräch vereinbaren', 'nav', { icon: 'arrow', data: 'data-to="hen"' }) + '</article>' +
      '<article class="lane lane-b"><span class="lane-ic" aria-hidden="true">' + F.icon('scale') + '</span>' +
        '<h2>Gehalt und Voraussetzungen prüfen</h2>' +
        '<p>Für Auszubildende, Fachkräfte und Saisonkräfte: Sie sehen sofort, welche Vergütung die Behörden erwarten und was sonst gilt.</p>' +
        '<ul class="lane-l"><li>' + F.icon('check') + 'Tarif- und Mindestwerte für alle 16 Länder</li><li>' + F.icon('check') + 'Bleibt in Ihrem Browser, bis Sie absenden</li></ul>' +
        F.btn('Jetzt prüfen', 'nav', { kind: 'btn-s', icon: 'arrow', data: 'data-to="wahl"' }) +
        (n ? '<p class="alts"><button type="button" class="lnk" data-act="start">Weitermachen, wo Sie aufgehört haben</button></p>' : '') + '</article>' +
      '</div>' +
      '<p class="hint legal">Unverbindliche Orientierung, keine Rechtsberatung. Stand 12/2026. Über Zustimmung und Visum entscheiden allein die deutschen Behörden.</p></div>';
  }
  /* Gehalt und Voraussetzungen prüfen: Was sollen wir vorbereiten? Jede weitere Stelle beginnt wieder hier. */
  function pageWahl() {
    const u = S.personen.u[0], hat = !!(u && u.nachname), n = S.stellen.length;
    const gruss = hat ? 'Guten Tag, ' + esc(anredeText(u)) + '.' : 'Guten Tag.';
    return '<div class="start">' +
      '<p class="eye">Gehalt und Voraussetzungen prüfen' + (S.firma.name ? ' · ' + esc(S.firma.name) : '') + '</p>' +
      '<h2 class="h-xl">' + gruss + '</h2>' +
      '<p class="lead">Unverbindliche Orientierung: Sie sehen sofort, welche Vergütung und welche Voraussetzungen gelten. Ihre Angaben bleiben in Ihrem Browser, bis Sie sie absenden – Sie können also auch nur ausprobieren.</p>' +
      (n ? '<div class="pg-f one">' + F.btn('Weitermachen', 'start', { icon: 'arrow' }) + '</div>' : '') +
      (n === 1 && !UI.weitere
        ? wegWahl('Wen möchten Sie einstellen?', S.stellen[0].id, S.stellen[0].art) +
          '<p class="hint">Falsch gewählt? Tippen Sie einfach die richtige Art an – Ihre Angaben zum Betrieb bleiben erhalten.</p>' +
          '<p class="alts"><button type="button" class="lnk" data-act="weg-weitere">Weitere Stelle hinzufügen</button></p>'
        : wegWahl(n ? 'Weitere Stelle hinzufügen' : 'Wen möchten Sie einstellen?')) +
      '<ul class="facts"><li>' + F.icon('check') + 'Etwa 5 Minuten für eine Stelle</li><li>' + F.icon('check') + 'Wird nur auf diesem Gerät gespeichert – Sie können jederzeit unterbrechen</li><li>' + F.icon('check') + 'Hilfreich: Ihre Betriebsnummer (steht auf jeder Lohnabrechnung)</li></ul>' +
      '<p class="alts"><button type="button" class="lnk" data-act="nav" data-to="start">' + F.icon('back') + 'Zurück zur Auswahl</button></p></div>';
  }
  /* ---------- Gespräch vereinbaren: Kurzanfrage ---------- */
  const henLeer = () => ({ firma: '', berufe: '', telefon: '', email: '', website: '', ansprechpartner: '', nachricht: '', einwilligung: false, gesendet: '' });
  const HEN_TAGS = ['Koch/Köchin', 'Restaurant/Service', 'Hotel', 'Pflege', 'Bäckerei', 'Verkauf', 'Handwerk/Technik'];
  const henListe = () => String(S.hen.berufe || '').split(/\s*[,;]\s*/).map(x => x.trim()).filter(Boolean);
  const henHat = t => henListe().some(x => x.toLowerCase() === t.toLowerCase());
  const EINW_HEN = 'Ich bin einverstanden, dass das Deutsch Connect Center (DCC) meine Angaben verwendet, um mit mir Kontakt aufzunehmen und unseren Betrieb mit passenden Auszubildenden und Fachkräften aus Vietnam zusammenzubringen. Ich kann diese Einwilligung jederzeit widerrufen.';
  function valHen() {
    const e = {}, h = S.hen, t = x => String(x || '').trim();
    if (!t(h.firma)) e['hen.firma'] = 'Bitte den Namen Ihres Betriebs eintragen.';
    if (t(h.berufe).length < 2) e['hen.berufe'] = 'Bitte mindestens einen Beruf oder eine Branche nennen.';
    if (t(h.telefon) && !V.isPhone(h.telefon)) e['hen.telefon'] = 'Diese Telefonnummer sieht unvollständig aus.';
    if (!V.isEmail(h.email)) e['hen.email'] = 'Bitte eine gültige E-Mail-Adresse eintragen.';
    if (t(h.website) && !/^\S+\.\S{2,}$/.test(t(h.website))) e['hen.website'] = 'Das sieht nicht nach einer Webadresse aus. Bitte so eintragen: www.ihr-betrieb.de';
    if (!h.einwilligung) e['hen.einwilligung'] = 'Ohne Ihre Einwilligung können wir die Anfrage nicht entgegennehmen.';
    return e;
  }
  function pageHen() {
    const h = S.hen;
    const tags = '<div class="hen-tags" role="group" aria-label="Häufige Berufe">' + HEN_TAGS.map(t => {
      const on = henHat(t);
      return '<button type="button" class="tag' + (on ? ' on' : '') + '" data-act="hen-tag" data-v="' + esc(t) + '" aria-pressed="' + on + '">' + F.icon(on ? 'check' : 'plus') + '<span>' + esc(t) + '</span></button>';
    }).join('') + '</div>';
    return '<div class="pg-h"><p class="eye">Gespräch vereinbaren</p><h2>Lernen wir uns kennen</h2>' +
      '<p class="lead">Fünf Angaben genügen. Wir melden uns per E-Mail oder Telefon und vereinbaren mit Ihnen einen Termin für ein Gespräch.</p></div>' +
      (h.gesendet ? F.note('Ihre Anfrage vom ' + V.fmtDate(h.gesendet) + ' ist bei uns angekommen. Sie können Ihre Angaben ergänzen und erneut senden.') : '') +
      '<section class="sec is-open hen" id="sec_hen"><div class="sec-b frei">' +
      F.text('hen.firma', { label: 'Firma', autocomplete: 'organization', maxlength: 160, placeholder: 'z. B. Gasthaus Linde GmbH' }) +
      F.area('hen.berufe', { label: 'In welchen Berufen oder Branchen möchten Sie Auszubildende oder Fachkräfte aufnehmen?', rows: 2, maxlength: 400, placeholder: 'z. B. Koch/Köchin, Hotelfachleute', below: '<p class="hint">Häufige Berufe – antippen zum Hinzufügen:</p>' + tags }) +
      '<div class="grid g-11">' + F.text('hen.telefon', { label: 'Telefon', k: 'tel', autocomplete: 'tel', optional: true }) +
      F.text('hen.email', { label: 'E-Mail', k: 'email', autocomplete: 'email' }) + '</div>' +
      F.text('hen.website', { label: 'Website', k: 'url', autocomplete: 'url', optional: true, placeholder: 'www.ihr-betrieb.de', maxlength: 200 }) +
      '<details class="more" data-mehr="hen"' + (mehrOffen('hen', /^hen\.(ansprechpartner|nachricht)/) || h.ansprechpartner || h.nachricht ? ' open' : '') + '><summary>Ansprechpartner/in und Nachricht <span class="opt">optional</span></summary>' +
      F.text('hen.ansprechpartner', { label: 'Ansprechpartner/in', autocomplete: 'name', optional: true, maxlength: 120 }) +
      F.area('hen.nachricht', { label: 'Ihre Nachricht', optional: true, rows: 3, maxlength: 1500, placeholder: 'z. B. gewünschter Beginn, Anzahl, Fragen' }) + '</details>' +
      '<div class="hp" aria-hidden="true"><label for="henHp">Bitte dieses Feld leer lassen</label><input type="text" id="henHp" name="hp" tabindex="-1" autocomplete="off"></div>' +
      F.check('hen.einwilligung', { html: EINW_HEN }) + dsKnopf() +
      '</div></section>' +
      '<div class="pg-f">' + F.btn('Zurück', 'nav', { kind: 'btn-t', iconL: 'back', data: 'data-to="start"' }) +
      F.btn(UI.henSendet ? 'Wird gesendet …' : h.gesendet ? 'Erneut senden' : 'Gespräch anfragen', 'hen-senden', { icon: 'arrow', disabled: !!UI.henSendet, data: 'id="henBtn"' }) + '</div>' +
      (UI.henFehler ? ck('err', UI.henFehler) + ck('info', KONTAKT_DIREKT) : '');
  }
  const KONTAKT_DIREKT = 'Oder erreichen Sie uns direkt über Telefon oder Zalo: +84 767 78 78 79.';
  const okBadge = '<div class="ok-badge" aria-hidden="true"><svg viewBox="0 0 80 80" width="88" height="88"><circle cx="40" cy="40" r="34" class="okb-c"/><path d="M25 41l10.5 10.5L56 30" class="okb-p"/></svg></div>';
  function pageHenDanke() {
    return '<div class="fertig">' + okBadge +
      '<h2 class="h-xl">Vielen Dank.</h2><p class="lead">Ihre Anfrage ist bei uns angekommen.</p>' +
      '<p class="grp-t">Nächste Schritte</p>' +
      '<ol class="next"><li><span>1</span><div><b>Wir melden uns bei Ihnen</b><i>per E-Mail oder Telefon und schlagen einen Termin für ein Gespräch vor.</i></div></li>' +
      '<li><span>2</span><div><b>Im Gespräch klären wir Ihren Bedarf</b><i>Berufe, Beginn, Vergütung und Unterkunft – und welche Bewerberinnen und Bewerber passen.</i></div></li>' +
      '<li><span>3</span><div><b>Wir stellen passende Bewerberinnen und Bewerber vor</b><i>Die Unterlagen für das Visumverfahren bereiten wir gemeinsam vor.</i></div></li></ol>' +
      '<div class="panel"><p class="panel-t">Schon jetzt wissen, welche Vergütung gilt?</p><p class="panel-s">Prüfen Sie unverbindlich Gehalt und Voraussetzungen für Ausbildung, Fachkräfte oder Saisonkräfte.</p>' +
      '<div class="btn-row">' + F.btn('Gehalt und Voraussetzungen prüfen', 'nav', { kind: 'btn-s', icon: 'arrow', data: 'data-to="wahl"' }) + '</div></div>' +
      '<div class="pg-f">' + F.btn('Zur Auswahl', 'nav', { kind: 'btn-t', iconL: 'back', data: 'data-to="start"' }) + F.btn('Angaben ansehen oder ändern', 'nav', { kind: 'btn-s', data: 'data-to="hen"' }) + '</div></div>';
  }
  function pageBetrieb() {
    return '<div class="pg-h"><h2>Ihr Betrieb</h2><p class="lead">' + (S.vorbereitet ? 'Bitte prüfen Sie, was wir vorbereitet haben, und ergänzen Sie den Rest.' : 'Anschrift und Register übernehmen wir aus Ihrem Impressum.') + '</p></div>' +
      block('firma', 1, SEC.firma.titel, SEC.firma.body()) +
      block('personen', 2, SEC.personen.titel, SEC.personen.body()) +
      block('lohn', 3, SEC.lohn.titel, SEC.lohn.body()) +
      block('tarif', 4, SEC.tarif.titel, SEC.tarif.body()) +
      '<section class="sec" id="sec_mehr"><div class="sec-b frei">' + betriebMehr() + '</div></section>' +
      '<div class="pg-f">' + F.btn('Zurück', 'nav', { kind: 'btn-t', iconL: 'back', data: 'data-to="wahl"' }) + F.btn('Weiter', 'weiter', { icon: 'arrow' }) + '</div>';
  }
  function stCard(st, i) {
    const fertig = stFertig(st), ss = secsStelle(st), ok = ss.filter(sec => done('st:' + st.id + ':' + sec.id)).length, n = Object.keys(valStelle(st)).length;
    const en = stEnde(st), w = R.checks(st, S).filter(c => c.s === 'warn').length;
    const meta = [ART[st.art] ? ART[st.art].l : null, V.isIso(st.start) ? 'ab ' + V.fmtDate(st.start) : null, st.art && V.isIso(st.start) ? (en ? 'bis ' + V.fmtDate(en) : 'unbefristet') : null, lohnText(st) || null].filter(Boolean).join(' · ');
    return '<article class="st-card' + (fertig ? ' ok' : '') + '" style="--i:' + i + '">' +
      '<button type="button" class="st-main" data-act="st-edit" data-id="' + st.id + '">' +
      '<span class="st-ic">' + (fertig ? F.icon('check') : F.ring(100 * ok / ss.length, 38)) + '</span>' +
      '<span class="st-tx"><b>' + esc(stTitel(st)) + '</b><i>' + esc(meta || 'Noch keine Angaben') + '</i>' +
      '<em class="' + (fertig ? 'ok' : 'todo') + '">' + (fertig ? 'Vollständig' + (w ? ' · ' + w + ' ' + V.plural(w, 'offener Punkt', 'offene Punkte') : '') : 'Noch ' + n + ' ' + V.plural(n, 'Angabe', 'Angaben') + ' offen') + '</em></span></button>' +
      '<div class="st-act"><button type="button" class="ic-b" data-act="st-kopie" data-id="' + st.id + '" title="Ähnliche Stelle anlegen">' + F.icon('copy') + '<span>Kopieren</span></button>' +
      '<button type="button" class="ic-b" data-act="st-del" data-id="' + st.id + '" title="Stelle löschen">' + F.icon('trash') + '<span>Löschen</span></button></div></article>';
  }
  function pageStellen() {
    const list = S.stellen;
    let h = '<div class="pg-h"><h2>Ihre offenen Stellen</h2><p class="lead">Eine Karte je Stelle. Gleiche Stellen fassen Sie zusammen, zum Beispiel „2 Köche“.</p></div>';
    if (!list.length) h += wegWahl('Wen möchten Sie einstellen?');
    else {
      h += '<div class="st-list">' + list.map(stCard).join('') + '</div>' +
        (UI.wahl ? wegWahl('Weitere Stelle hinzufügen') : '<button type="button" class="add" data-act="st-neu">' + F.icon('plus') + 'Weitere Stelle hinzufügen</button>');
    }
    return h + '<div class="pg-f">' + F.btn('Zurück', 'nav', { kind: 'btn-t', iconL: 'back', data: 'data-to="betrieb"' }) +
      F.btn('Weiter zur Prüfung', 'nav', { icon: 'arrow', data: 'data-to="pruefen"' }) + '</div>';
  }
  function pageStelle() {
    const st = cur(), nr = S.stellen.indexOf(st) + 1, a = ART[st.art];
    const fuss = '<div class="pg-f">' + F.btn('Zur Übersicht', 'nav', { kind: 'btn-t', iconL: 'back', data: 'data-to="stellen"' });
    if (!a) {
      return '<div class="pg-h"><p class="eye">Stelle ' + nr + ' von ' + S.stellen.length + '</p><h2>Neue Stelle</h2></div>' + wegWahl('Wen möchten Sie einstellen?', st.id) + fuss + '</div>';
    }
    return '<div class="pg-h"><p class="eye">Stelle ' + nr + ' von ' + S.stellen.length + '</p><h2>' + esc(st.beruf ? stTitel(st) : a.l) + '</h2>' +
      '<p class="lead"><span>' + a.sub + '</span> <button type="button" class="lnk" data-act="art-neu">Andere Art wählen</button></p></div>' +
      block('stelle', 1, a.block, '<p class="sec-lead">' + a.lead + '</p>' + stelleFragen(st)) +
      (st.art === 'azubi' ? block('extra', 2, 'Ihr Betrieb als Ausbildungsbetrieb', azubiBlock(st)) : '') +
      '<section class="sec" id="sec_std"><div class="sec-b frei"><div data-d="stdBox">' + D.stdBox() + '</div>' + stelleAnders(st) + '</div></section>' +
      fuss + F.btn('Weiter zur Prüfung', 'weiter', { icon: 'arrow' }) + '</div>';
  }
  function pagePruefen() {
    return '<div class="pg-h"><h2>Prüfen und absenden</h2><p class="lead">Bitte prüfen Sie Ihre Angaben. Auf dieser Grundlage melden wir uns und bereiten mit Ihnen die Unterlagen für das Visumverfahren vor.</p></div>' +
      (S.ui.gesendet ? F.note('Abgesendet am ' + V.fmtDate(S.ui.gesendet) + '. Wenn Sie etwas ändern, senden Sie die Angaben bitte erneut ab.') : '') +
      '<div data-d="offen">' + D.offen() + '</div>' +
      zusammenfassung() +
      '<div class="sec-f">' + F.btn('Drucken oder als PDF speichern', 'print', { kind: 'btn-s' }) + '</div>' +
      block('erkl', F.icon('check'), 'Bestätigung und Datenschutz', erklBlock()) +
      '<div data-d="senden">' + D.senden() + '</div>';
  }
  function pageFertig() {
    const u = S.personen.u[0], fl = flags();
    return '<div class="fertig">' + okBadge +
      '<h2 class="h-xl">Vielen Dank' + (u.nachname ? ', ' + esc(anredeText(u)) : '') + '.</h2>' +
      '<p class="lead">Ihre Angaben sind bei uns angekommen.</p>' +
      '<p class="grp-t">Nächste Schritte</p>' +
      '<ol class="next"><li><span>1</span><div><b>Wir melden uns bei Ihnen</b><i>' + (V.isEmail(u.email) ? 'per E-Mail an ' + esc(u.email) + ' oder telefonisch.' : 'per E-Mail oder telefonisch.') + '</i></div></li>' +
      '<li><span>2</span><div><b>Wir klären offene Punkte</b><i>' + (fl.length ? fl.length + ' ' + V.plural(fl.length, 'Punkt besprechen wir', 'Punkte besprechen wir') + ' mit Ihnen.' : 'und beantworten Ihre Fragen.') + '</i></div></li>' +
      '<li><span>3</span><div><b>Wir stellen passende Bewerberinnen und Bewerber vor</b><i>Die Unterlagen für das Visumverfahren bereiten wir gemeinsam vor.</i></div></li></ol>' +
      '<p class="hint legal">Unverbindliche Orientierung, keine Rechtsberatung. Über Zustimmung und Visum entscheiden allein die deutschen Behörden.</p>' +
      '<div class="pg-f">' + F.btn('Angaben ansehen oder ändern', 'nav', { kind: 'btn-s', data: 'data-to="pruefen"' }) + F.btn('Zusammenfassung drucken', 'print-sum', { kind: 'btn-s' }) + '</div></div>';
  }
  function datenZeilen() {
    const rows = [];
    const add = (bereich, feld, wert, ezb, crm) => rows.push([bereich, feld, wert == null || wert === '' ? '–' : String(wert), ezb || '', crm || 'neu']);
    const f = S.firma, p = S.personen, u = p.u[0], l = S.lohn, t = S.tarif;
    add('Betrieb', 'Firma', f.name, '10', 'Konto · Firma');
    add('Betrieb', 'Rechtsform', (rf() || {}).l, '', 'neu');
    if (S.web.status === 'ok') add('Betrieb', 'Stammdaten gelesen aus dem Impressum', S.web.quelle || S.web.url, '', 'neu');
    if (S.firma.standort === 'anders') {
      add('Betrieb', 'Arbeitsstätte (abweichend vom Impressum)', standortText(), '', 'neu');
      add('Betrieb', 'Telefon der Arbeitsstätte', S.firma.stTelefon, '', 'neu');
      add('Betrieb', 'E-Mail der Arbeitsstätte', S.firma.stEmail, '', 'neu');
    }
    add('Betrieb', 'Anschrift', [f.strasse + ' ' + f.hausnr, f.plz + ' ' + f.ort].join(', '), '11–14', 'Konto · Adresse');
    add('Betrieb', 'Bundesland', V.landName(f.land), '', 'Konto · Bundesland');
    add('Betrieb', 'Register', [f.registerGericht, f.registerNr].filter(Boolean).join(', '), '', 'Konto · Amtsgericht, Handelsregister-/Vereinsregister-Nr');
    add('Betrieb', 'Gründung', gruendText(), '20', 'Konto · Gründungsjahr');
    add('Betrieb', 'Jünger als 24 Monate', betriebJung() == null ? '' : (betriebJung() ? 'ja' : 'nein') + (gruendText() ? '' : ' (Angabe des Betriebs)'), '20', 'neu');
    add('Betrieb', 'Branche', V.brancheName(f.branche) + (f.branche && f.brancheAuto ? ' (aus dem Beruf abgeleitet)' : ''), '', 'neu');
    add('Betrieb', 'Betriebsnummer', l.modus === 'eingabe' ? l.bnr : l.modus, '19', 'Konto · Betriebsnummer');
    add('Betrieb', 'Beschäftigte aktuell (' + jahrJetzt() + ', einschl. Inhaber/in, ohne Auszubildende)', l.beschaeftigte, '', 'Konto · Anzahl der Mitarbeiter');
    add('Betrieb', 'Tarifbindung (§ 3 / § 5 TVG)', R.tarifgebunden(S) ? 'ja' : (t.gilt || ''), '42', 'Abschluss · Tarifvertrag vorhanden?');
    add('Betrieb', 'Grundlage', t.grund, '42', 'neu');
    add('Betrieb', 'Name des Tarifvertrags', t.name, '44', 'Abschluss · Name des Tarifvertrags');
    add('Betrieb', 'Kennung in der Liste der Tarifverträge und Verbände', t.id || (t.name ? 'selbst eingetragen' : ''), '', 'neu');
    add('Betrieb', 'Arbeitgeberverband', t.verband, '', 'Fulfillment · Arbeitgeberverband');
    add('Person', 'Unterzeichner/in', nameU(u) + ', ' + u.funktion, '15, 59', 'Kontakt');
    add('Person', 'Anrede', u.anrede, '', 'Konto · Geschlecht GF');
    add('Person', 'E-Mail / Telefon', u.email + ' / ' + u.telefon, '16–17', 'Kontakt');
    add('Person', 'Vertretung', brauchtAllein() ? (p.allein === false ? 'gemeinsam (' + p.u.length + ')' : 'allein') : 'Inhaber/in', '', 'neu (Vertretungsregelung)');
    add('Person', 'Ansprechperson', p.kontaktGleich ? 'identisch' : p.kontakt.name, '15', 'Kontakt');
    add('Person', 'Rechnungs-E-Mail / USt-IdNr.', [p.rechnungEmail, p.ustId].filter(Boolean).join(' / '), '', 'Konto · Ust-ID');
    S.stellen.forEach((st, i) => {
      const b = 'Stelle ' + (i + 1), en = stEnde(st), h = R.stundenlohn(st), m = R.monatslohn(st);
      add(b, 'Beschäftigungsart', ART[st.art] ? ART[st.art].l : '', '', 'Personalbedarf · Beschäftigungsart');
      if (st.art === 'fachkraft') add(b, 'Weg der Qualifikation', wegText(st), st.weg === 'anerkennung' ? 'Zusatzblatt A' : '', 'neu');
      add(b, 'Beruf', st.beruf + (st.fach ? ' – ' + st.fach : ''), '25', 'Personalbedarf · Genaue Stellenbezeichnung');
      if (st.art !== 'azubi') add(b, 'Tätigkeit', taetText(st), '25', 'neu');
      add(b, 'Anzahl', st.anzahl, '', 'Personalbedarf · Anzahl an Vermittlungen');
      add(b, 'Beginn', V.fmtDate(st.start), '21', 'Personalbedarf · Gewünschter Arbeitsbeginn');
      add(b, 'Befristung', en ? 'bis ' + V.fmtDate(en) : 'unbefristet', '22', 'Abschluss · Befristet bis');
      add(b, 'Arbeitsort', ortText(st), '24', 'Fulfillment · Arbeitsortangaben');
      add(b, 'Umfang / Wochenstunden', st.umfang + ' / ' + st.stunden, '37', 'Personalbedarf · Wöchentliche Arbeitszeit');
      add(b, 'Arbeitstage je Woche', st.tage, '', 'Fulfillment · Arbeitstage die Woche');
      add(b, 'Urlaub (Arbeitstage)', st.urlaub, '41', 'Personalbedarf · Urlaubstage');
      if (st.art !== 'azubi') {
        add(b, 'Überstunden', st.ueberstunden === 'ja' ? st.ueStunden + ' Std./Monat, ' + st.ueAusgleich : 'nein', '38–40', 'Abschluss · Überstunden / neu (Ausgleich)');
        add(b, 'Stundenlohn', h != null ? V.fmtEur(h) : '', '46', 'Personalbedarf · Stundenlohn (in brutto)');
        add(b, 'Monatslohn', m != null ? V.fmtEur(m) : '', '46', 'Personalbedarf · Monatsgehalt (brutto)');
        add(b, 'Tarifgruppe', gruppeText(st), '45', 'Abschluss · Entgeltgruppe');
        if (st.art === 'fachkraft') add(b, 'Lohn aus dem Tarif vorbelegt', vorDaten(vorLohnAktiv(st) ? st.vorLohn : null), '', 'neu');
        if (st.art === 'fachkraft') add(b, 'Jahresbrutto (Monatslohn × 12)', R.jahresbrutto(st) != null ? V.fmtEur(R.jahresbrutto(st), 0) : '', '46', 'neu');
        add(b, 'Fälligkeit des Entgelts', faelligText(st), '56', 'neu');
        add(b, 'Kündigungsfrist', kuendText(st), '56', 'neu');
        add(b, 'Erforderliche Deutschkenntnisse', deutschText(st), '', 'neu');
      } else {
        add(b, 'Ausbildungsvergütung', lohnText(st), '46', 'Personalbedarf · Vergütung 1.–3. Ausbildungsjahr');
        add(b, 'Ausbildungsvergütung aus dem Tarif vorbelegt', vorDaten(vorAzvAktiv(st) ? st.vorAzv : null), '', 'neu');
        add(b, 'Ausbilder/in', ausbilderName(st), '', 'Personalbedarf · Name des Ausbilders');
        add(b, 'Geburtsdatum Ausbilder/in', beiKammer(st) ? '' : V.fmtDate(st.ausbilderGeb), '', 'Personalbedarf · Geburtstag des Ausbilders');
        if (!st.berufRecht) {
          add(b, 'Berufliche Qualifikation Ausbilder/in', beiKammer(st) ? '' : optText(QUALI, st.ausbilderQuali), '', 'neu');
          if (aevoGilt(st)) add(b, 'Ausbildereignung', optText(EIGNUNG, st.ausbilderEignung), '', 'neu');
        }
        add(b, 'Bildet bereits aus', st.bildetAus, '', 'neu');
        add(b, st.berufRecht ? 'Pflegefachkräfte im Betrieb' : 'Fachkräfte im Ausbildungsberuf (einschl. Meister/in, Ausbilder/in)', st.fachkraefte, '', 'neu');
        add(b, 'Bestehende Ausbildungsverhältnisse in diesem Beruf', st.azubisAktuell, '', 'neu');
        if (!st.berufRecht && st.fachkraefte != null) add(b, 'Angemessen laut BIBB-Empfehlung (höchstens)', R.azubiMax(st.fachkraefte) + ' Auszubildende', '', 'neu');
        add(b, st.berufRecht ? 'Pflegeschule' : 'Berufsschule', st.schule, '', 'neu');
        add(b, 'Kammer', (st.kammerArt || st.berufB) + (st.kammerNr ? ' ' + st.kammerNr : ''), '', 'Konto · IHK-/HWK-Nummer');
      }
      add(b, 'Probezeit (Monate)', st.probezeit, '', 'neu');
      add(b, 'Unterkunft', st.unterkunft + (st.unterkunftKosten ? ', ' + st.unterkunftKosten : '') + (st.miete ? ' ' + V.fmtEurKurz(st.miete) : ''), '47–49', 'Fulfillment · Wohnung gestellt?');
      add(b, 'Geldwerte Leistungen', leistText(st), '47–49', 'Fulfillment · Höhe der geldwerten Leistungen');
      add(b, 'Abweichungen vom Standard', stdListe(st).filter(x => x.ab).length ? stdListe(st).filter(x => x.ab).map(x => x.t).join(' · ') : 'keine', '', 'neu');
      if (st.art !== 'azubi') add(b, 'Berufsausübungserlaubnis nötig', R.erlaubnis(st) ? 'ja' + (st.erlaubnisText ? ': ' + st.erlaubnisText : '') : 'nein', '35–36', 'neu');
      if (st.art === 'saison') {
        add(b, 'Saisonkräfte nach § 15d in den letzten 12 Monaten', st.vorSaison === 'ja' ? 'ja, ' + (st.vorMonate || 0) + ' ' + V.plural(st.vorMonate, 'Monat', 'Monate') : st.vorSaison, 'Zusatzblatt D, 8', 'neu');
        add(b, 'Reisekosten trägt Betrieb', st.reisekosten ? 'ja' : 'nein', 'Zusatzblatt D, 9', 'neu');
        add(b, 'Höchstens 10 von 12 Monaten im Betrieb', st.zehnMonate ? 'ja' : 'nein', 'Zusatzblatt D, 8', 'neu');
        add(b, 'Erntehelfer Landwirtschaft', st.ernte === 'ja' ? 'ja' : 'nein', 'Zusatzblatt D, 6', 'neu');
      }
    });
    R.unterlagen(S).forEach(u => add('Unterlagen', u.t, u.s, '', 'neu'));
    add('Erklärung', 'Leiharbeit', S.erkl.leiharbeit, '23', 'neu');
    add('Erklärung', 'Rückstände Steuern/SV', S.erkl.rueckstaende + (S.erkl.rueckGrund ? ': ' + S.erkl.rueckGrund : ''), '', 'Konto · Steuer-/SV-Rückstände');
    add('Erklärung', 'Einwilligung zur Verwendung der Angaben durch das DCC', S.erkl.datenschutz ? 'ja' : 'nein', '', 'neu');
    return rows;
  }
  function mailSenden(an) {
    const f = S.firma, zeilen = datenZeilen().filter(r => r[2] !== '–').map(r => r[0] + ' – ' + r[1] + ': ' + r[2]);
    const text = 'Unternehmensdaten ' + (f.name || '') + '\n\n' + zeilen.join('\n');
    const href = 'mailto:' + encodeURIComponent(an) + '?subject=' + encodeURIComponent('Unternehmensdaten ' + (f.name || '')) + '&body=' + encodeURIComponent(text.slice(0, 1800));
    try { window.location.href = href; } catch (e) { /* kein E-Mail-Programm */ }
  }
  /* ================= Rahmen: Schritte, Seitenleiste ================= */
  const OHNE_SCHRITTE = ['start', 'hen', 'hen-danke'];
  const OHNE_LEISTE = ['start', 'wahl', 'hen', 'hen-danke'];
  const STEPS = [{ to: 'betrieb', l: 'Ihr Betrieb' }, { to: 'stellen', l: 'Ihre Stellen' }, { to: 'pruefen', l: 'Prüfen und absenden' }];
  function stepIndex(name) { return name === 'betrieb' ? 0 : (name === 'stellen' || name === 'stelle') ? 1 : (name === 'pruefen') ? 2 : name === 'fertig' ? 3 : -1; }
  function renderSteps() {
    const r = route(), ix = stepIndex(r.name), el = $('#steps'), pct = fortschritt();
    const kp = $('#kopfProg'), ohne = OHNE_SCHRITTE.indexOf(r.name) >= 0;
    if (kp) { kp.style.width = (ohne ? 0 : pct) + '%'; kp.parentNode.classList.toggle('an', !ohne); }
    if (ohne) { el.innerHTML = ''; el.hidden = true; return; }
    el.hidden = false;
    /* Alle Schritte sind jederzeit frei wählbar; der Haken zeigt nur, dass dort nichts mehr offen ist */
    const ok = [betriebFertig(), stellenFertig(), !!S.ui.gesendet];
    el.innerHTML = '<ol class="stp-l">' + STEPS.map((s, i) => {
      const cls = i === ix ? 'is-cur' : (ok[i] ? 'is-done' : 'is-todo');
      return '<li class="stp ' + cls + '"><button type="button" data-act="step" data-to="' + s.to + '"' + (i === ix ? ' aria-current="step"' : '') + '>' +
        '<span class="stp-n">' + (ok[i] && i !== ix ? F.icon('check') : (i + 1)) + '</span><span class="stp-t">' + s.l + '</span></button></li>';
    }).join('') + '</ol>' +
      (r.name === 'wahl' || r.name === 'fertig' ? '' : '<button type="button" class="strip" data-act="sheet">' + F.ring(pct, 30) + '<span>Stand Ihrer Angaben</span><b>' + pct + ' %</b></button>');
  }
  function asideInner() {
    const r = route(), d = stand(), st = cur();
    let h = '<div class="as-card"><h2>Stand Ihrer Angaben</h2><p class="as-sub">Tippen Sie auf einen Punkt, um ihn zu ergänzen.</p><ul class="docs">' +
      d.map(x => x.ziel
        ? '<li><button type="button" class="doc-go" data-act="springe" data-to="' + x.ziel.to + '" data-arg="' + esc(x.ziel.arg) + '" data-f="' + esc(x.ziel.f) + '" title="Zur fehlenden Angabe springen">' + F.ring(x.pct, 44) + '<div><b>' + esc(x.t) + '</b><i>' + esc(x.s) + '</i><span class="doc-go-l">Fehlende Angabe ergänzen</span></div></button></li>'
        : '<li>' + F.ring(x.pct, 44) + '<div><b>' + esc(x.t) + '</b><i>' + esc(x.s) + '</i></div></li>').join('') + '</ul></div>';
    if (r.name === 'stelle' && st && st.art) {
      const c = R.checks(st, S);
      h += '<div class="as-card"><h2>Prüfung dieser Stelle</h2><p class="as-sub">nach deutschem Arbeits- und Aufenthaltsrecht</p><ul class="cks">' +
        c.map(x => '<li class="s-' + x.s + '">' + F.icon(x.s === 'ok' ? 'check' : x.s === 'err' ? 'err' : x.s === 'warn' ? 'warn' : 'open') + '<div><b>' + esc(x.t) + '</b><i>' + esc(x.p) + '</i></div></li>').join('') + '</ul></div>';
    } else {
      const fl = flags();
      if (fl.length) {
        h += '<div class="as-card"><h2>Das klären wir gemeinsam</h2><ul class="cks">' +
          fl.map(x => '<li class="s-warn">' + F.icon('warn') + flagKnopf(x, '<div><b>' + esc(x.t) + '</b>' + (x.p ? '<i>' + esc(x.p) + '</i>' : '') + (x.h ? '<em class="flag-h">' + esc(x.h) + '</em>' : '') + '</div>') + '</li>').join('') + '</ul></div>';
      }
    }
    h += '<div class="as-card as-dcc"><h2>Fragen?</h2><p class="as-sub">Deutsch Connect Center, Vietnam</p><p class="as-kt"><span>Telefon und Zalo</span><a href="tel:+84767787879" data-notr>+84 767 78 78 79</a></p>' +
      '<button type="button" class="lnk" data-act="nav" data-to="hen">Gespräch vereinbaren</button></div>' +
      '<p class="as-foot">Rechtsstand ' + esc(V.RECHT.stand) + ' · unverbindliche Orientierung</p>';
    return h;
  }
  let asideT = 0;
  function renderAside() {
    const el = $('#aside'), r = route();
    $('#wrap').dataset.seite = r.name;
    if (OHNE_LEISTE.indexOf(r.name) >= 0) { el.innerHTML = ''; el.classList.add('off'); $('#wrap').classList.add('solo'); return; }
    el.classList.remove('off'); $('#wrap').classList.remove('solo');
    el.innerHTML = asideInner();
  }
  function refreshSoon() {
    clearTimeout(asideT);
    asideT = setTimeout(() => { renderAside(); renderSteps(); const sh = $('#sheetBody'); if (sh) sh.innerHTML = asideInner(); }, 90);
  }
  /* ================= Rendern ================= */
  /* Es gibt keine Sperren zwischen den Schritten. Umgeleitet wird nur, wenn es die Seite nicht gibt. */
  function guard() {
    const r = route();
    const known = ['start', 'wahl', 'hen', 'hen-danke', 'betrieb', 'stellen', 'stelle', 'pruefen', 'fertig'];
    if (known.indexOf(r.name) < 0) return 'start';
    if (r.name === 'hen-danke' && !S.hen.gesendet) return 'hen';
    if (r.name === 'stelle' && !cur()) return 'stellen';
    if (r.name === 'fertig' && !S.ui.gesendet) return 'pruefen';
    return null;
  }
  /* Hinweise am Feld: nur bei Feldern, die der Betrieb schon berührt hat – oder überall, wenn er aus der Liste „Noch offen“ kommt
     oder die Seite schon einmal mit „Weiter“ verlassen hat. Eigene Meldungen (Abfrage der Webseite) bleiben stehen. */
  const EIGEN = ['web.url'];
  function seitenFehler() {
    const r = route();
    if (r.name === 'betrieb') return { key: 'betrieb', e: valBetrieb() };
    if (r.name === 'stelle' && cur() && cur().art) return { key: 'st:' + cur().id, e: valStelle(cur()) };
    if (r.name === 'pruefen') return { key: 'pruefen', e: valErkl() };
    if (r.name === 'hen') return { key: 'hen', e: valHen() };
    return null;
  }
  function fehlerSetzen() {
    const sf = seitenFehler();
    if (!sf) return;
    const e = {};
    Object.keys(sf.e).forEach(p => { if (UI.zeig[sf.key] || UI.touched[p]) e[p] = sf.e[p]; });
    EIGEN.forEach(p => { if (UI.err[p]) e[p] = UI.err[p]; });
    UI.err = e;
  }
  let lastRoute = '', lastFocusRoute = false;
  function paint() {
    const r = route(), pg = $('#page');
    fehlerSetzen();
    const SEITEN = { start: pageStart, wahl: pageWahl, hen: pageHen, 'hen-danke': pageHenDanke, betrieb: pageBetrieb, stellen: pageStellen, stelle: pageStelle, pruefen: pagePruefen, fertig: pageFertig };
    const h = (SEITEN[r.name] || pageStart)();
    pg.innerHTML = h;
    pg.dataset.page = r.name;
    $$('[data-d]', pg).forEach(el => { el.__h = el.innerHTML; });
    renderSteps(); renderAside();
    if (V.sprache) V.sprache.sync();   /* Sprachschicht: sofort übertragen, damit Positionen und Fokus stimmen (bei Deutsch ohne Wirkung) */
  }
  /* Zu einem Feld springen (aus der Liste „Noch offen“): Block öffnen, in die Mitte holen, Fokus setzen */
  function fokusFeld(path) {
    const w = path ? $('[data-fld="' + path + '"]') : null;
    if (!w) return;
    const d = w.closest('details');
    if (d && !d.open) d.open = true;
    const top = w.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top: Math.max(0, top), behavior: V.reduceMotion() ? 'auto' : 'smooth' });
    const el = $('input:not([type="file"]),select,textarea,button', w);
    if (el) el.focus({ preventScroll: true });
  }
  function render() {
    const g = guard();
    if (g) { location.replace('#/' + g); return; }
    const key = location.hash;
    const neu = key !== lastRoute;
    if (neu) { UI.err = {}; UI.raw = {}; UI.touched = {}; UI.wahl = false; UI.pick = { q: '', alle: false, offen: false }; UI.tv = { q: '', offen: false, frei: false, i: -1 }; UI.henFehler = ''; UI.sendFehler = ''; }
    lastRoute = key;
    const run = () => {
      paint();
      if (neu) {
        window.scrollTo(0, 0);
        const pg = $('#page');
        pg.classList.remove('enter'); void pg.offsetWidth; pg.classList.add('enter');
        if (lastFocusRoute) pg.focus({ preventScroll: true });
        lastFocusRoute = true;
      }
      if (UI.fokus) { const p = UI.fokus; UI.fokus = ''; setTimeout(() => fokusFeld(p), 80); }
    };
    if (neu && document.startViewTransition && !V.reduceMotion() && document.visibilityState === 'visible') {
      const vt = document.startViewTransition(run);
      const still = () => { /* abgebrochene Übergänge sind unkritisch */ };
      if (vt && vt.ready) vt.ready.catch(still);
      if (vt && vt.finished) vt.finished.catch(still);
      if (vt && vt.updateCallbackDone) vt.updateCallbackDone.catch(still);
    } else run();
  }
  /* Neu zeichnen ohne Seitenwechsel; Fokus und Position bleiben */
  function repaint(focusSel) {
    const y = window.scrollY;
    $('#page').classList.remove('enter');
    paint();
    window.scrollTo(0, y);
    if (focusSel) { const el = $(focusSel); if (el) el.focus({ preventScroll: true }); }
    UI.neu = '';
  }
  function scrollToSec(id) {
    const el = id ? $('#sec_' + id) : $('.pg-f');
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 16;
    window.scrollTo({ top: Math.max(0, top), behavior: V.reduceMotion() ? 'auto' : 'smooth' });
  }
  function clearErr(path) {
    delete UI.touched[path];
    if (!UI.err[path]) return;
    delete UI.err[path];
    const w = $('[data-fld="' + path + '"]');
    if (w) { w.classList.remove('has-err'); const e = $('.err', w); if (e) e.innerHTML = ''; const i = $('[aria-invalid]', w); if (i) i.removeAttribute('aria-invalid'); }
  }
  /* Hinweis an einem einzelnen Feld einblenden, ohne die Seite neu zu zeichnen (nach dem Verlassen des Feldes) */
  function zeigeErr(path) {
    const sf = seitenFehler(), msg = sf && sf.e[path];
    if (!msg) return;
    UI.err[path] = msg;
    const w = $('[data-fld="' + path + '"]');
    if (!w) return;
    w.classList.add('has-err');
    const e = $('.err', w);
    if (e) e.innerHTML = F.icon('err') + '<span>' + esc(msg) + '</span>';
  }
  function focusFirstErr() {
    const w = $('.fld.has-err');
    if (!w) return;
    const el = $('input,select,textarea,button', w);
    const top = w.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: Math.max(0, top), behavior: V.reduceMotion() ? 'auto' : 'smooth' });
    if (el) el.focus({ preventScroll: true });
  }

  /* ================= Folgen einer Änderung ================= */
  function setBeruf(st, b) {
    st.berufId = b.id; st.beruf = b.n; st.berufFrei = false;
    st.berufRecht = b.r || ''; st.berufB = b.b || ''; st.regl = !!b.regl;
    st.erlaubnis = st.art === 'azubi' ? '' : (b.regl ? 'ja' : 'nein'); st.erlaubnisText = '';
    st.fachListe = (b.f || []).slice(); st.fach = '';
    if (st.art === 'azubi') { st.regelMonate = b.d || 36; st.dauerMonate = b.d || 36; }
    /* Aufgaben: immer die Standardbeschreibung des Berufs – sie wird nicht gefragt */
    st.taetigkeit = b.t || ''; st.taetAuto = b.t || '';
    if (st.art === 'azubi') { const g = R.probeGrenzen(st); st.probezeit = g.min === g.max ? g.min : Math.min(Math.max(st.probezeit || 4, g.min), g.max); }
    /* Branche des Betriebs: folgt aus dem Beruf, solange der Betrieb sie nicht selbst gewählt hat */
    if (b.g && (!S.firma.branche || S.firma.brancheAuto)) { S.firma.branche = b.g; S.firma.brancheAuto = true; }
    UI.pick = { q: '', alle: false, offen: false };
    vorbelegen(st);
  }
  function afterSet(path, val) {
    const st = cur();
    if (path === 'firma.name' && !S.firma.rechtsform) {
      const g = rfAusName(val);
      if (g) { S.firma.rechtsform = g; const sel = $('#' + F.id('firma.rechtsform')); if (sel) sel.value = g; clearErr('firma.rechtsform'); afterSet('firma.rechtsform', g); }
    }
    if (path === 'firma.plz' && /^\d{5}$/.test(val || '')) {
      const c = V.plzLaender(val);
      if (c && c.length === 1) { S.firma.land = c[0]; S.firma.landAuto = true; clearErr('firma.land'); }
      else if (S.firma.landAuto) { S.firma.land = ''; S.firma.landAuto = false; }
    }
    if (path === 'firma.land') S.firma.landAuto = false;
    if (path === 'firma.branche') S.firma.brancheAuto = false;
    if (path === 'firma.rechtsform') {
      const r = rf(), u = S.personen.u[0];
      if (!brauchtAllein()) { S.personen.allein = true; S.personen.u.length = 1; }
      if (r && u && u.funktion && r.fkt.concat(['Prokurist/in', 'Bevollmächtigte/r']).indexOf(u.funktion) < 0) u.funktion = '';
    }
    if (path === 'firma.gruendJahr') { const y = jahrJetzt(); if (!(val >= y - 2 && val <= y)) S.firma.gruendMonat = null; }
    if (path === 'personen.allein') {
      if (val === true) S.personen.u.length = 1;
      else if (S.personen.u.length < 2) S.personen.u.push({ anrede: '', vorname: '', nachname: '', funktion: '', email: '', telefon: '' });
    }
    if (path === 'tarif.wahl') {
      const t = S.tarif;
      if (val === 'nein') { t.gilt = 'nein'; t.grund = ''; }
      else { t.gilt = 'ja'; t.grund = val === 'ave' ? 'ave' : (t.grund === 'haus' ? 'haus' : 'verband'); }
      if (t.gilt !== 'ja') S.stellen.forEach(x => { if (x.kuendigung === 'tarif') x.kuendigung = 'gesetz'; });
      if (t.id === 'sonst-haustarif' && t.gilt === 'ja' && t.grund !== 'ave') t.grund = 'haus';
    }
    /* eigener Name statt eines Eintrags der Liste */
    if (path === 'tarif.name') S.tarif.id = '';
    /* Vorbelegung aus dem Tarif folgt Land, Tarifantwort, Tarifname, Beginn und Ausbildungsdauer; die Lohnart zu wechseln macht den Wert zum eigenen */
    if (path === 'st.lohnArt' && st) st.vorLohn = null;
    if (['firma.plz', 'firma.land', 'tarif.wahl', 'tarif.name', 'st.start', 'st.dauerMonate', 'st.stunden'].indexOf(path) >= 0) UI.vorNeu = vorbelegenAlle() || UI.vorNeu;
    if (!st) return;
    if (path === 'st.stunden' && val > 0) st.umfang = val < 35 ? 'teilzeit' : 'vollzeit';
    if (path === 'st.tage') { const m = R.urlaubMin(val); if (st.urlaub == null || st.urlaub < m || [16, 20, 24].indexOf(st.urlaub) >= 0) st.urlaub = m; }
    if (path === 'st.lohnArt' && st.lohn > 0 && st.stunden > 0) {
      const alt = val === 'stunde' ? 'monat' : 'stunde';
      const tmp = { lohn: st.lohn, lohnArt: alt, stunden: st.stunden };
      /* Umrechnen nie nach unten runden – sonst rutscht der Lohn unter Mindestlohn oder Tarif (13,90 € × 40 Std. = 2.409,33 € → 2.410 €) */
      const hx = R.stundenlohn(tmp), ml = R.mindestlohn(st.start);
      st.lohn = val === 'stunde' ? (V.round2(hx) >= ml || hx < ml ? V.round2(hx) : ml) : Math.ceil(R.monatslohn(tmp) - 1e-6);
      delete UI.raw['st.lohn'];
    }
    if (path === 'st.befristet' && val === false) { st.ende = ''; delete UI.raw['st.ende']; }
    if (path === 'st.unterkunft' && val === 'nein') { st.unterkunftKosten = ''; st.miete = null; }
    if (path === 'st.unterkunftKosten' && val !== 'miete') st.miete = null;
    if (path === 'st.ueberstunden' && val === 'nein') { st.ueStunden = null; st.ueAusgleich = ''; }
    if (path === 'st.kuendigung' && val !== 'andere') st.kuendigungText = '';
    if (path === 'st.faellig' && val !== 'andere') st.faelligText = '';
    if (path === 'st.ausbilderQuali' && val === 'meister' && !st.ausbilderEignung) st.ausbilderEignung = 'meister4';
    if (path === 'st.start') { delete UI.raw['st.start']; }
    if (path === 'st.anzahl' && !(val > 1) && st.unterkunft === 'teilweise') st.unterkunft = 'ja';
    if (path === 'st.vorSaison' && val !== 'ja') st.vorMonate = null;
    if (path === 'st.vorSaison' || path === 'st.vorMonate' || path === 'st.saisonMonate') saisonFolgen(st);
  }

  /* ================= Fenster: Dialog, Hinweis ================= */
  function modal(html, cls) {
    const root = $('#modal');
    root.innerHTML = '<div class="mdl-bg" data-act="mdl-close"></div><div class="mdl ' + (cls || '') + '" role="dialog" aria-modal="true">' +
      '<button type="button" class="mdl-x" data-act="mdl-close" aria-label="Schließen">' + F.icon('close') + '</button>' + html + '</div>';
    root.classList.add('on');
    document.body.classList.add('no-scroll');
    const f = $('.mdl button:not(.mdl-x), .mdl a, .mdl input', root);
    if (f) f.focus({ preventScroll: true });
  }
  function closeModal() {
    const root = $('#modal');
    root.classList.remove('on'); root.innerHTML = '';
    document.body.classList.remove('no-scroll');
  }
  let toastT = 0;
  function toast(t) {
    const el = $('#toast');
    el.textContent = t; el.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => el.classList.remove('on'), 2600);
  }


  /* ================= Beispiel vollständig ausfüllen (nur für die Prüfprogramme: ?beispiel) ================= */
  function beispielAusfuellen() {
    S = V.demoBetrieb();
    S.lohn.bnr = '12345678'; S.lohn.beschaeftigte = 14;
    const vb = V.verbandById('gastro-dehoga-by');
    S.tarif = { wahl: 'verband', gilt: 'ja', grund: 'verband', name: vb ? vb.n : 'DEHOGA Bayern', verband: 'DEHOGA Bayern', id: vb ? vb.i : '' };
    const t = V.parts(V.today());
    const sep = (t.m < 7 ? t.y : t.y + 1) + '-09-01', apr = (t.m < 2 ? t.y : t.y + 1) + '-04-01';
    const mk = (art, name, extra) => {
      const st = neueStelle(); artSetzen(st, art);
      const b = (art === 'saison' ? berufListe(st) : V.BERUFE).find(x => x.n === name);
      if (b) setBeruf(st, b);
      else { st.beruf = name; st.berufFrei = true; }
      Object.assign(st, extra);
      saisonFolgen(st);
      vorbelegen(st);
      return st;
    };
    const m = R.mav(sep).werte;
    S.stellen = [
      mk('fachkraft', 'Koch/Köchin', { anzahl: 2, start: V.firstOfNextMonth(2), unterkunft: 'teilweise', unterkunftKosten: 'miete', miete: 350, urlaub: 26, leist: { verpflegung: { an: true, wert: 120 } } }),
      mk('azubi', 'Fachkraft für Gastronomie', { fach: 'Restaurantservice', anzahl: 2, start: sep, azv: [Math.max(1100, m[0] + 50), Math.max(1200, m[1] + 50), null, null], unterkunft: 'ja', unterkunftKosten: 'frei', ausbilderWie: 'u0', ausbilderGeb: '1978-05-12', ausbilderQuali: 'abschluss', ausbilderEignung: 'aevo', bildetAus: 'ja', fachkraefte: 6, azubisAktuell: 1 }),
      mk('saison', 'Eisverkäufer/Eisverkäuferin', { anzahl: 3, start: apr, saisonMonate: 8, lohnArt: 'stunde', lohn: 15.2, entgeltgruppe: 'Entgeltgruppe 2', vorSaison: 'nein' })
    ];
    /* Die Fachkraft-Stelle zeigt die Vorbelegung: tarifgebundener Betrieb in Bayern, Lohn und Tarifgruppe kommen aus der Tariftabelle */
    vorbelegenAlle();
    if (!(S.stellen[0].lohn > 0)) { S.stellen[0].lohn = 3200; S.stellen[0].lohnArt = 'monat'; S.stellen[0].entgeltgruppe = 'Tarifgruppe 3 04'; }
  }

  /* ================= Übermittlung an das DCC ================= */
  /* Vorschau auf dem eigenen Rechner (127.0.0.1, localhost): nichts verlässt das Gerät, außer die Adresse enthält ?gui (Vereinbarung der DCC-Webseite) */
  const XEM_THU = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname) && !/[?&]gui\b/.test(location.search);
  const spracheJetzt = () => (V.sprache && V.sprache.lang) || 'de';
  function sendeDcc(goi) {
    if (XEM_THU) { window.__dccDnGui = goi; (window.__dccDnGuiAlle = window.__dccDnGuiAlle || []).push(goi); return Promise.resolve(); }
    const url = (V.SENDEN && V.SENDEN.url) || '/api/doanh-nghiep';
    const ac = typeof AbortController === 'function' ? new AbortController() : null, t = setTimeout(() => { if (ac) ac.abort(); }, 25000);
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit', body: JSON.stringify(goi), signal: ac ? ac.signal : undefined })
      .then(r => { clearTimeout(t); if (!r.ok) throw new Error('HTTP ' + r.status); return r; }, e => { clearTimeout(t); throw e; });
  }
  const DS_HINWEIS = '<h3>Datenschutzhinweis</h3>' +
    '<p><b>Verantwortlich</b></p><p>Deutsch Connect Center (DCC), Quảng Trị, Vietnam<br>Telefon und Zalo: +84 767 78 78 79<br>Website: deutschconnectcenter.com</p>' +
    '<p><b>Solange Sie nichts absenden</b></p><p>Ihre Angaben bleiben in Ihrem Browser auf diesem Gerät. Nur wenn Sie die Adresse Ihrer Webseite eintragen, ruft unser Server das öffentliche Impressum dieser Webseite ab.</p>' +
    '<p><b>Wenn Sie absenden</b></p><p>Ihre Angaben werden an das Deutsch Connect Center (DCC) in Vietnam übermittelt, und unser Team erhält eine kurze Benachrichtigung mit Ihren Kontaktangaben. Wir verwenden die Angaben nur, um mit Ihnen Kontakt aufzunehmen und Ihren Betrieb mit passenden Auszubildenden und Fachkräften aus Vietnam zusammenzubringen.</p>' +
    '<p><b>Übermittlung außerhalb der EU</b></p><p>Das DCC hat seinen Sitz in Vietnam, also außerhalb der EU; das Datenschutzniveau kann dort niedriger sein als in der EU. Ihre Angaben werden deshalb nur mit Ihrer Einwilligung übermittelt. Für den Betrieb dieser Seite nutzen wir außerdem technische Dienstleister, die Daten ebenfalls außerhalb der EU verarbeiten können.</p>' +
    '<p><b>Ihre Rechte</b></p><p>Sie können Ihre Einwilligung jederzeit widerrufen und Auskunft, Berichtigung oder Löschung verlangen. Eine kurze Nachricht an uns genügt. „Alle Angaben löschen“ unten auf der Seite entfernt die Angaben von diesem Gerät.</p>' +
    '<div class="mdl-f"><button type="button" class="btn btn-s" data-act="mdl-close">Schließen</button></div>';

  /* ================= Aktionen ================= */
  const A = {
    start() { const st = S.stellen.find(s => !stFertig(s)); if (!betriebFertig()) go('betrieb'); else if (st) go('stelle', st.id); else go(S.stellen.length ? 'pruefen' : 'stellen'); },
    nav(el) { go(el.dataset.to); },
    step(el) { go(el.dataset.to); },
    /* Erste Auswahl: Art der Stelle. Legt die Stelle mit allen Standardwerten an. */
    weg(el) {
      const art = el.dataset.art, von = route().name;
      if (ARTEN.indexOf(art) < 0) return;
      let st = el.dataset.id ? stelleById(el.dataset.id) : null;
      if (!st) { st = neueStelle(); S.stellen.push(st); }
      artSetzen(st, art);
      UI.wahl = false; UI.weitere = false;
      V.store.save(S);
      if ((von === 'wahl' || von === 'start') && !betriebFertig()) go('betrieb'); else go('stelle', st.id);
    },
    'weg-weitere'() { UI.weitere = true; repaint(); },
    'art-neu'() { const st = cur(); if (!st) return; st.art = ''; save(); repaint(); window.scrollTo(0, 0); },
    /* „Weiter“ geht einfach weiter. Was fehlt, steht im letzten Schritt unter „Noch offen“. */
    weiter() {
      const r = route();
      if (r.name === 'betrieb') {
        UI.zeig.betrieb = true;
        const st = S.stellen.find(s => !stFertig(s));
        if (st) go('stelle', st.id); else go(S.stellen.length ? 'pruefen' : 'stellen');
      } else if (r.name === 'stelle') { UI.zeig['st:' + r.arg] = true; go('pruefen'); }
    },
    edit(el) { UI.edit[el.dataset.k] = true; repaint(); },
    springe(el) {
      const to = el.dataset.to, arg = el.dataset.arg || '', f = el.dataset.f || '';
      if (el.closest && el.closest('#modal')) closeModal();   // aus dem Blatt „Ihre Unterlagen“ (Handy): erst schließen, dann springen
      UI.zeig[to === 'stelle' ? 'st:' + arg : to] = true;
      /* das Ziel kann in einem zugeklappten Block liegen: aufklappen */
      if (to === 'stelle' && f && (MEHR_STELLE.test(f) || f === 'st.stunden')) UI.mehr['st:' + arg] = true;
      if (to === 'betrieb' && f && typeof MEHR_BETRIEB !== 'undefined' && MEHR_BETRIEB.test(f)) UI.mehr.betrieb = true;
      if (to === 'pruefen' && /^erkl\.(leiharbeit|rueck)/.test(f)) UI.mehr.erkl = true;
      /* vorbereitete Angaben stehen als Übersicht da: zum Ändern die Felder zeigen */
      if (to === 'betrieb' && f) { UI.edit.firma = UI.edit.firma || /^firma\./.test(f); UI.edit.personen = UI.edit.personen || /^personen\./.test(f); }
      if (to === 'pruefen' && route().name === 'pruefen') { repaint(); fokusFeld(f); return; }   // schon im letzten Schritt: nur hinrollen; sonst erst dorthin wechseln (unten)
      UI.fokus = f;
      go(to, arg);
    },
    'zu-offen'() { const el = $('#offen'); if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 16), behavior: V.reduceMotion() ? 'auto' : 'smooth' }); },
    senden() {
      if (!kannSenden()) { UI.zeig.pruefen = true; repaint(); A['zu-offen'](); return; }
      if (UI.sendet) return;
      const cfg = V.SENDEN || {}, o = V.clone(S); delete o.ui; delete o.hen;
      const goi = { loai: 'ho-so', sprache: spracheJetzt(), quelle: 'dcc-doanh-nghiep-duc', gesendet: new Date().toISOString(),
        felder: datenZeilen().map(r => ({ bereich: r[0], angabe: r[1], wert: r[2], ezb: r[3], crm: r[4] })), datensatz: o };
      UI.sendet = true; UI.sendFehler = ''; repaint();
      sendeDcc(goi).then(() => {
        UI.sendet = false; S.ui.gesendet = V.today(); V.store.save(S);
        if (cfg.email) mailSenden(cfg.email);
        go('fertig');
      }, () => { UI.sendet = false; UI.sendFehler = 'Die Angaben konnten gerade nicht übertragen werden. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.'; repaint(); });
    },
    /* Gespräch vereinbaren */
    'hen-tag'(el) {
      const t = el.dataset.v, l = henListe(), i = l.findIndex(x => x.toLowerCase() === t.toLowerCase());
      if (i >= 0) l.splice(i, 1); else l.push(t);
      S.hen.berufe = l.join(', '); clearErr('hen.berufe'); save();
      repaint('[data-act="hen-tag"][data-v="' + t.replace(/"/g, '') + '"]');
    },
    'hen-senden'() {
      const e = valHen();
      if (!leer(e)) { UI.zeig.hen = true; UI.err = e; repaint(); focusFirstErr(); return; }
      if (UI.henSendet) return;
      const h = S.hen, t = x => String(x || '').trim(), hp = $('#henHp');
      const goi = { loai: 'hen', firma: t(h.firma), berufe: t(h.berufe), telefon: t(h.telefon), email: t(h.email), website: t(h.website),
        ansprechpartner: t(h.ansprechpartner), nachricht: t(h.nachricht), sprache: spracheJetzt(), einwilligung: true, hp: hp ? hp.value : '' };
      UI.henSendet = true; UI.henFehler = ''; repaint();
      sendeDcc(goi).then(() => { UI.henSendet = false; S.hen.gesendet = V.today(); V.store.save(S); go('hen-danke'); },
        () => { UI.henSendet = false; UI.henFehler = 'Ihre Anfrage konnte gerade nicht übertragen werden. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut. Ihre Angaben bleiben erhalten.'; repaint(); });
    },
    'ds-hinweis'() { modal(DS_HINWEIS); },
    'imp-holen'() { webHolen(); },
    'imp-manuell'() { UI.imp = null; S.web.status = 'manuell'; S.web.meldung = ''; UI.err = {}; save(); repaint('#' + F.id('firma.name')); },
    'imp-neu'() { S.web.status = ''; S.web.meldung = ''; UI.err = {}; UI.edit.firma = false; save(); repaint('#' + F.id('web.url')); },
    'u-add'() { if (S.personen.u.length < 4) S.personen.u.push({ anrede: '', vorname: '', nachname: '', funktion: '', email: '', telefon: '' }); UI.mehr.betrieb = true; save(); repaint(); },
    'u-del'(el) { const i = +el.dataset.i; if (i > 0) S.personen.u.splice(i, 1); if (S.personen.u.length < 2) S.personen.allein = true; UI.err = {}; save(); repaint(); },
    'lohn-modus'(el) { S.lohn.modus = el.dataset.m; UI.err = {}; save(); repaint(); },
    'tv-pick'(el) {
      const e = V.verbandById(el.dataset.id);
      if (!e) return;
      tvSetzen(e); clearErr('tarif.name'); save(); repaint('[data-fld="tarif.name"] .lnk');
    },
    'tv-open'() { UI.tv = { q: '', offen: true, frei: false, i: -1 }; repaint('#tvQ'); },
    /* letzte Zeile der Suche: Namen selbst eintragen (das Suchwort wird übernommen) */
    'tv-frei'() {
      const q = UI.tv.q.trim();
      S.tarif.id = ''; S.tarif.name = q; S.tarif.verband = '';
      if (S.tarif.grund === 'haus') S.tarif.grund = 'verband';
      UI.tv = { q: '', offen: false, frei: true, i: -1 };
      vorbelegenAlle(); save(); repaint('#' + F.id('tarif.name'));
    },
    'st-neu'() { if (route().name !== 'stellen') { go('stellen'); setTimeout(() => { UI.wahl = true; repaint(); }, 60); return; } UI.wahl = true; repaint(); const w = $('.weg'); if (w) w.scrollIntoView({ block: 'center' }); },
    'st-edit'(el) { go('stelle', el.dataset.id); },
    'st-kopie'(el) {
      const src = stelleById(el.dataset.id); if (!src) return;
      const st = V.clone(src); st.id = V.uid();
      S.stellen.splice(S.stellen.indexOf(src) + 1, 0, st);
      save(); repaint(); toast('Kopie angelegt. Bitte anpassen.');
    },
    'st-del'(el) {
      const st = stelleById(el.dataset.id); if (!st) return;
      modal('<h3>Stelle löschen?</h3><p>„' + esc(stTitel(st)) + '“ wird entfernt.</p><div class="mdl-f">' +
        F.btn('Abbrechen', 'mdl-close', { kind: 'btn-s' }) + F.btn('Löschen', 'st-del-ja', { kind: 'btn-p danger', data: 'data-id="' + st.id + '"' }) + '</div>', 'small');
    },
    'st-del-ja'(el) {
      const id = el.dataset.id;
      S.stellen = S.stellen.filter(s => s.id !== id);
      delete UI.zeig['st:' + id];
      save(); closeModal(); repaint();
    },
    pick(el) {
      const st = cur(), b = berufListe(st).find(x => x.id === el.dataset.id);
      if (!b) return;
      setBeruf(st, b); clearErr('st.beruf'); save(); repaint('[data-fld="st.beruf"] .lnk');
    },
    'pick-frei'() {
      const st = cur(), q = UI.pick.q.trim();
      st.berufId = ''; st.berufFrei = true; st.beruf = q.charAt(0).toUpperCase() + q.slice(1);
      st.fachListe = []; st.fach = ''; st.berufRecht = ''; st.berufB = ''; st.regl = false;
      st.erlaubnis = st.art === 'azubi' ? '' : 'nein'; st.erlaubnisText = '';
      st.taetigkeit = ''; st.taetAuto = '';
      if (st.art === 'azubi') { st.regelMonate = 36; st.dauerMonate = 36; }
      UI.pick = { q: '', alle: false, offen: false };
      vorbelegen(st);
      clearErr('st.beruf'); save(); repaint('#' + F.id('st.beruf'));
    },
    'pick-open'() { const st = cur(); st.berufFrei = false; UI.pick = { q: '', alle: false, offen: true }; repaint('#pickQ'); },
    'pick-alle'() { UI.pick.alle = true; const st = cur(); const r = $('#pickRes'); if (r) r.innerHTML = pickResults(st); },
    'pick-zu'() {
      UI.pick.alle = false; const st = cur(), r = $('#pickRes'); if (!r) return;
      r.innerHTML = pickResults(st);
      const top = r.getBoundingClientRect().top; if (top < 0) window.scrollBy({ top: top - 90, behavior: 'smooth' });
    },
    'start-frei'() { const st = cur(); UI.startFrei[st.id] = true; repaint('#' + F.id('st.start')); },
    'start-raster'() { const st = cur(); UI.startFrei[st.id] = false; if (!startImRaster(st)) st.start = ''; delete UI.raw['st.start']; clearErr('st.start'); vorbelegen(st); save(); repaint(); },
    'ende-n'(el) { const st = cur(); if (V.isIso(st.start)) { st.ende = V.endAfter(st.start, +el.dataset.n); delete UI.raw['st.ende']; clearErr('st.ende'); save(); repaint(); } },
    leist(el) {
      const st = cur(), k = el.dataset.k;
      if (!st.leist[k]) st.leist[k] = { an: false, wert: null, text: '' };
      st.leist[k].an = !st.leist[k].an;
      save(); repaint('[data-act="leist"][data-k="' + k + '"]');
    },
    print() { window.print(); },
    'print-sum'() { go('pruefen'); setTimeout(() => window.print(), 500); },
    sheet() { modal('<div id="sheetBody" class="sheet-b">' + asideInner() + '</div>', 'sheet'); },
    'mdl-close'() { closeModal(); },
    /* Alles auf diesem Gerät löschen und von vorn beginnen – z. B. wenn am selben Rechner ein anderer Betrieb ausfüllt */
    'alles-loeschen'() {
      modal('<h3>Alle Angaben löschen?</h3><p>Alle Angaben, die auf diesem Gerät gespeichert sind, werden gelöscht. Das Formular beginnt wieder leer. Das lässt sich nicht rückgängig machen.</p>' +
        '<div class="mdl-f"><button type="button" class="btn btn-s" data-act="mdl-close">Abbrechen</button><button type="button" class="btn btn-p danger" data-act="alles-loeschen-ja">Ja, alles löschen</button></div>');
    },
    'alles-loeschen-ja'() { S = V.leererBetrieb(); migrate(); resetUi(); V.store.save(S); closeModal(); go('start'); toast('Alle Angaben wurden gelöscht.'); }
  };
  function resetUi() { UI.err = {}; UI.raw = {}; UI.edit = {}; UI.zeig = {}; UI.touched = {}; UI.mehr = {}; UI.wahl = false; UI.fokus = ''; UI.startFrei = {}; UI.imp = null; UI.pick = { q: '', alle: false, offen: false }; UI.tv = { q: '', offen: false, frei: false, i: -1 }; lastRoute = ''; }

  /* ================= Ereignisse ================= */
  function onInput(el) {
    const path = el.dataset.f, k = el.dataset.k;
    let v = el.value, val;
    if (k === 'int' || k === 'plz' || k === 'bnr') {
      const d = v.replace(/\D/g, '');
      if (d !== v) el.value = v = d;
      val = k === 'int' ? (d === '' ? null : parseInt(d, 10)) : d;
    } else if (k === 'money') {
      const c = v.replace(/[^\d.,]/g, '');
      if (c !== v) el.value = v = c;
      val = V.parseNum(c); UI.raw[path] = c;
    } else if (k === 'date') {
      const m = V.maskDate(v);
      if (m !== v) el.value = v = m;
      val = V.parseDate(m); UI.raw[path] = m;
    } else val = v;
    V.set(path, val);
    /* Der Betrieb ändert ein vorbelegtes Feld: Ab jetzt ist es sein Wert */
    const stI = cur();
    if (stI) {
      if (path === 'st.lohn') stI.vorLohn = null;
      else if (path === 'st.entgeltgruppe') stI.vorGruppe = '';
      else if (path.indexOf('st.azv.') === 0) stI.vorAzv = null;
    }
    clearErr(path);
    UI.vorNeu = false;
    afterSet(path, val);
    save();
    /* Die Vorbelegung hat Felder dieser Seite geändert (z. B. Beginn von Hand eingetragen): nur deren Werte nachziehen –
       kein Neuzeichnen, damit das Feld, in dem gerade geschrieben wird, unberührt bleibt */
    if (UI.vorNeu && stI) {
      UI.vorNeu = false;
      const zeig = (p, n, dec) => { const i = $('#' + F.id(p)); if (i && i !== el) i.value = n == null || n === '' ? '' : (typeof n === 'number' ? V.fmtNum(n, Math.abs(n - Math.round(n)) < 0.005 && !dec ? 0 : 2) : n); };
      zeig('st.lohn', stI.lohn, stI.lohnArt === 'stunde');
      zeig('st.entgeltgruppe', stI.entgeltgruppe);
      [0, 1, 2, 3].forEach(i => zeig('st.azv.' + i, (stI.azv || [])[i]));
    }
    refreshDerived(); refreshSoon();
  }
  function onBlur(el) {
    const path = el.dataset.f, k = el.dataset.k;
    if (k === 'money') {
      const n = V.get(path);
      if (n != null) {
        delete UI.raw[path];
        const stundenlohn = path === 'st.lohn' && (cur() || {}).lohnArt === 'stunde';
        if (!el.classList.contains('step-i')) el.value = V.fmtNum(n, Math.abs(n - Math.round(n)) < 0.005 && !stundenlohn ? 0 : 2);
      }
    } else if (k === 'date') {
      const iso = V.get(path);
      if (V.isIso(iso)) { delete UI.raw[path]; el.value = V.fmtDate(iso); }
    } else if (k === 'text' || k === 'email' || k === 'tel' || k === 'url') {
      const t = el.value.trim();
      if (t !== el.value && el.tagName !== 'TEXTAREA') { el.value = t; V.set(path, t); save(); }
    }
    /* Hinweis erst, wenn der Betrieb das Feld mit Inhalt verlässt – leere Felder bleiben ruhig */
    /* verzögert: Der Hinweis verschiebt die Seite; ein gerade begonnener Klick auf einen Knopf darunter soll erst ankommen */
    if (path === 'web.url' && String(el.value || '').trim() !== '') setTimeout(() => { if (webFrage() && !UI.imp && String(S.web.url || '').trim() !== '') webHolen(); }, 320);
    if (String(el.value || '').trim() !== '' && path !== 'web.url') { UI.touched[path] = true; setTimeout(() => { if (UI.touched[path]) zeigeErr(path); }, 280); }
  }
  document.addEventListener('input', ev => {
    const el = ev.target;
    if (el.dataset && el.dataset.f) onInput(el);
    else if (el.dataset && el.dataset.pick === 'q') { UI.pick.q = el.value; const r = $('#pickRes'); if (r) r.innerHTML = pickResults(cur()); }
    else if (el.dataset && el.dataset.tv === 'q') { UI.tv.q = el.value; UI.tv.i = -1; el.removeAttribute('aria-activedescendant'); const r = $('#tvRes'); if (r) r.innerHTML = tvResults(); }
  });
  document.addEventListener('focusout', ev => { const el = ev.target; if (el.dataset && el.dataset.f) onBlur(el); });
  document.addEventListener('change', ev => {
    const el = ev.target;
    if (!el.dataset) return;
    if (el.dataset.sel) {
      const path = el.dataset.sel, val = el.dataset.int ? parseInt(el.value, 10) : el.value;
      V.set(path, val); clearErr(path); afterSet(path, val); save();
      repaint('#' + el.id);
    } else if (el.dataset.chk) {
      V.set(el.dataset.chk, el.checked); clearErr(el.dataset.chk);
      el.closest('.chk').classList.toggle('on', el.checked);
      save(); refreshDerived(); refreshSoon();
    } else if (el.dataset.upl) {
      const f = el.files && el.files[0];
      if (f) {
        if (f.size > 15 * 1024 * 1024) { UI.err[el.dataset.upl] = 'Die Datei ist größer als 15 MB.'; }
        else { V.set(el.dataset.upl, { name: f.name, size: f.size, type: f.type }); delete UI.err[el.dataset.upl]; }
        save(); repaint();
      }
    }
  });
  /* Aufgeklappte Zusatzblöcke bleiben beim Neuzeichnen offen */
  document.addEventListener('toggle', ev => { const d = ev.target; if (d && d.dataset && d.dataset.mehr) UI.mehr[d.dataset.mehr] = d.open; }, true);
  document.addEventListener('click', ev => {
    const chip = ev.target.closest('[data-chip]');
    if (chip) {
      const path = chip.dataset.chip, t = chip.dataset.t;
      let val = chip.dataset.v;
      if (t === 'bool') val = val === 'true'; else if (t === 'num') val = Number(val);
      V.set(path, val); clearErr(path); afterSet(path, val); save();
      repaint('[data-chip="' + path + '"][data-v="' + chip.dataset.v + '"]');
      return;
    }
    const stp = ev.target.closest('[data-step]');
    if (stp) {
      const path = stp.dataset.step, d = Number(stp.dataset.d), min = Number(stp.dataset.min), max = Number(stp.dataset.max);
      let v = V.get(path);
      v = v == null ? (d > 0 ? Math.max(min, min === 0 ? 1 : min) : min) : v + d;
      v = Math.min(max, Math.max(min, Math.round(v * 2) / 2));
      V.set(path, v); delete UI.raw[path]; clearErr(path); afterSet(path, v); save();
      const inp = $('#' + F.id(path));
      if (inp) { inp.value = V.fmtNum(v, v % 1 ? 1 : 0); inp.classList.remove('bump'); void inp.offsetWidth; inp.classList.add('bump'); }
      refreshDerived(); refreshSoon();
      return;
    }
    const act = ev.target.closest('[data-act]');
    if (act && A[act.dataset.act]) {
      if (act.disabled) return;
      if (act.tagName === 'A') ev.preventDefault();
      A[act.dataset.act](act, ev);
    }
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && $('#modal').classList.contains('on')) { closeModal(); return; }
    const el = ev.target;
    /* Suchfeld Tarifvertrag/Verband: Pfeiltasten wählen, Eingabe übernimmt, Escape leert bzw. schließt */
    if (el.dataset && el.dataset.tv === 'q') {
      const opts = $$('#tvRes .tv-o');
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (!opts.length) return;
        UI.tv.i = ev.key === 'ArrowDown' ? (UI.tv.i + 1) % opts.length : (UI.tv.i <= 0 ? opts.length - 1 : UI.tv.i - 1);
        opts.forEach((o, i) => { o.classList.toggle('is-akt', i === UI.tv.i); o.setAttribute('aria-selected', String(i === UI.tv.i)); });
        el.setAttribute('aria-activedescendant', opts[UI.tv.i].id);
        if (opts[UI.tv.i].scrollIntoView) opts[UI.tv.i].scrollIntoView({ block: 'nearest' });
        return;
      }
      if (ev.key === 'Enter') {
        ev.preventDefault();
        const o = UI.tv.i >= 0 ? opts[UI.tv.i] : (el.value.trim() ? opts[0] : null);
        if (o) o.click();
        return;
      }
      if (ev.key === 'Escape') {
        ev.preventDefault();
        if (el.value) { el.value = ''; UI.tv.q = ''; UI.tv.i = -1; el.removeAttribute('aria-activedescendant'); const r = $('#tvRes'); if (r) r.innerHTML = tvResults(); }
        else if (UI.tv.offen && String(S.tarif.name || '').trim()) { UI.tv = { q: '', offen: false, frei: false, i: -1 }; repaint('[data-fld="tarif.name"] .lnk, #' + F.id('tarif.name')); }
        return;
      }
    }
    if (ev.key === 'Enter' && el.tagName === 'INPUT' && el.type !== 'checkbox' && el.type !== 'file') {
      if (el.dataset.pick) { ev.preventDefault(); const first = $('#pickRes .pk'); if (first) first.click(); return; }
      const sec = el.closest('.sec-b');
      const btn = sec && $('[data-act="imp-holen"]', sec);
      if (btn && el.dataset.f === 'web.url') { ev.preventDefault(); el.blur(); btn.click(); }
    }
  });
  /* Lichtpunkt folgt dem Zeiger (nur Geräte mit Maus) */
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches && !V.reduceMotion()) {
    document.addEventListener('pointermove', ev => {
      const c = $('#card');
      if (!c) return;
      const b = c.getBoundingClientRect();
      c.style.setProperty('--mx', (ev.clientX - b.left) + 'px');
      c.style.setProperty('--my', (ev.clientY - b.top) + 'px');
    }, { passive: true });
  }
  window.addEventListener('hashchange', render);
  window.addEventListener('storage', ev => {
    if (ev.key && ev.key.indexOf('dcc-dn-betriebe') === 0) { const n = V.store.load(); if (n) { S = n; migrate(); repaint(); } }
  });

  /* ================= Start ================= */
  function init() {
    const q = location.search;
    S = V.store.load();
    if (/[?&]beispiel\b/.test(q)) { beispielAusfuellen(); V.store.save(S); if (!location.hash || location.hash === '#/start') location.hash = '#/pruefen'; }
    else if (/[?&]leer\b/.test(q)) { S = V.leererBetrieb(); V.store.save(S); }
    else if (/[?&]neu\b/.test(q)) { S = V.demoBetrieb(); V.store.save(S); }
    /* Ohne Zusatz in der Adresse beginnt das Formular IMMER leer. Testdaten (Beispielbetrieb, ausgefülltes Beispiel) werden nie
       mitgenommen – wer den Link bekommt, darf keine fremden Angaben sehen. Eigene, echte Eingaben auf diesem Gerät bleiben erhalten. */
    else if (!/[?&](lang|testlv)=/.test(q) && S && (S.szenario === 'demo' || S.szenario === 'beispiel' || S.vorbereitet)) { S = V.leererBetrieb(); V.store.save(S); }   // Umschalten der Sprache (?lang=) lädt neu und behält den Stand
    if (!S || S.v !== 1) { S = V.leererBetrieb(); V.store.save(S); }
    migrate();
    render();
    document.documentElement.classList.add('ready');
  }
  V.debug = {
    state: () => S, ui: UI, flags, stand, valHen, zeilen: datenZeilen, checks: st => R.checks(st, S), offen: offenListe, kannSenden, standard: stdListe, standardWerte,
    fehler: () => ({ betrieb: [valBetrieb()], stellen: S.stellen.map(st => [valStelle(st)]) })
  };
  init();
})();
