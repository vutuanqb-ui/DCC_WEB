/* DCC · Bereich für Betriebe – Stammdaten: Länder, Rechtsformen, Branchen, Helfertätigkeiten, Testbetrieb */
(function () {
  'use strict';
  var V = window.DCCB;

  V.LAENDER = [
    { v: 'BW', l: 'Baden-Württemberg' }, { v: 'BY', l: 'Bayern' }, { v: 'BE', l: 'Berlin' },
    { v: 'BB', l: 'Brandenburg' }, { v: 'HB', l: 'Bremen' }, { v: 'HH', l: 'Hamburg' },
    { v: 'HE', l: 'Hessen' }, { v: 'MV', l: 'Mecklenburg-Vorpommern' }, { v: 'NI', l: 'Niedersachsen' },
    { v: 'NW', l: 'Nordrhein-Westfalen' }, { v: 'RP', l: 'Rheinland-Pfalz' }, { v: 'SL', l: 'Saarland' },
    { v: 'SN', l: 'Sachsen' }, { v: 'ST', l: 'Sachsen-Anhalt' }, { v: 'SH', l: 'Schleswig-Holstein' },
    { v: 'TH', l: 'Thüringen' }
  ];
  V.landName = function (c) {
    for (var i = 0; i < V.LAENDER.length; i++) if (V.LAENDER[i].v === c) return V.LAENDER[i].l;
    return '';
  };

  /* PLZ-Leitregion (2 Ziffern) → mögliche Bundesländer.
     Vorschlag nur, wenn die Leitregion vollständig in EINEM Land liegt; sonst wählt der Betrieb selbst. */
  var PLZ2 = {
    '01': ['SN', 'BB'], '02': ['SN'], '03': ['BB'], '04': ['SN', 'TH', 'BB', 'ST'], '06': ['ST', 'TH'],
    '07': ['TH', 'SN', 'ST'], '08': ['SN', 'TH'], '09': ['SN'],
    '10': ['BE'], '12': ['BE'], '13': ['BE'], '14': ['BB', 'BE'], '15': ['BB'], '16': ['BB'],
    '17': ['MV', 'BB'], '18': ['MV'], '19': ['MV', 'BB', 'NI'],
    '20': ['HH'], '21': ['NI', 'HH', 'SH'], '22': ['HH', 'SH'], '23': ['SH', 'MV'], '24': ['SH'], '25': ['SH'],
    '26': ['NI'], '27': ['NI', 'HB', 'SH'], '28': ['HB', 'NI'], '29': ['NI', 'ST'],
    '30': ['NI'], '31': ['NI'], '32': ['NW'], '33': ['NW'], '34': ['HE', 'NI', 'NW'], '35': ['HE'],
    '36': ['HE', 'TH'], '37': ['NI', 'HE', 'TH', 'NW'], '38': ['NI', 'ST'], '39': ['ST'],
    '40': ['NW'], '41': ['NW'], '42': ['NW'], '44': ['NW'], '45': ['NW'], '46': ['NW'], '47': ['NW'],
    '48': ['NW', 'NI'], '49': ['NI', 'NW'],
    '50': ['NW'], '51': ['NW', 'RP'], '52': ['NW'], '53': ['NW', 'RP'], '54': ['RP'], '55': ['RP', 'HE'],
    '56': ['RP'], '57': ['NW', 'RP'], '58': ['NW'], '59': ['NW'],
    '60': ['HE'], '61': ['HE'], '63': ['HE', 'BY'], '64': ['HE'], '65': ['HE', 'RP'], '66': ['SL', 'RP'],
    '67': ['RP'], '68': ['BW', 'HE'], '69': ['BW', 'HE'],
    '70': ['BW'], '71': ['BW'], '72': ['BW'], '73': ['BW'], '74': ['BW'], '75': ['BW'], '76': ['BW', 'RP'],
    '77': ['BW'], '78': ['BW'], '79': ['BW'],
    '80': ['BY'], '81': ['BY'], '82': ['BY'], '83': ['BY'], '84': ['BY'], '85': ['BY'], '86': ['BY'],
    '87': ['BY'], '88': ['BW', 'BY'], '89': ['BY', 'BW'],
    '90': ['BY'], '91': ['BY'], '92': ['BY'], '93': ['BY'], '94': ['BY'], '95': ['BY'], '96': ['BY', 'TH'],
    '97': ['BY', 'BW'], '98': ['TH'], '99': ['TH']
  };
  V.plzLaender = function (plz) {
    var s = String(plz || '');
    return /^\d{5}$/.test(s) ? (PLZ2[s.slice(0, 2)] || null) : null;
  };

  /* reg: Art des Registers. '' = kein Register */
  V.RECHTSFORMEN = [
    { v: 'einzel', l: 'Einzelunternehmen (Inhaber/in)', reg: '', fkt: ['Inhaber/in'] },
    { v: 'ek', l: 'e. K. (eingetragene/r Kaufmann/Kauffrau)', reg: 'HRA', fkt: ['Inhaber/in'] },
    { v: 'gbr', l: 'GbR oder eGbR', reg: 'GsR', fkt: ['Gesellschafter/in'] },
    { v: 'ohg', l: 'OHG', reg: 'HRA', fkt: ['Gesellschafter/in'] },
    { v: 'kg', l: 'KG', reg: 'HRA', fkt: ['Komplementär/in'] },
    { v: 'gmbh', l: 'GmbH', reg: 'HRB', fkt: ['Geschäftsführer/in'] },
    { v: 'ug', l: 'UG (haftungsbeschränkt)', reg: 'HRB', fkt: ['Geschäftsführer/in'] },
    { v: 'gmbhcokg', l: 'GmbH & Co. KG', reg: 'HRA', fkt: ['Geschäftsführer/in'] },
    { v: 'ag', l: 'AG', reg: 'HRB', fkt: ['Vorstand'] },
    { v: 'eg', l: 'eG (Genossenschaft)', reg: 'GnR', fkt: ['Vorstand'] },
    { v: 'ev', l: 'e. V. (Verein)', reg: 'VR', fkt: ['Vorstand'] },
    { v: 'sonst', l: 'Andere Rechtsform', reg: '?', fkt: ['Geschäftsleitung'] }
  ];
  V.rechtsform = function (v) {
    for (var i = 0; i < V.RECHTSFORMEN.length; i++) if (V.RECHTSFORMEN[i].v === v) return V.RECHTSFORMEN[i];
    return null;
  };

  /* Branchen = Gruppen der Berufsliste */
  V.BRANCHEN = [
    { v: 'gastro', l: 'Gastronomie und Hotellerie' },
    { v: 'lebensmittel', l: 'Bäckerei, Konditorei, Fleischerei, Lebensmittel' },
    { v: 'gesundheit', l: 'Gesundheit, Pflege und Soziales' },
    { v: 'bau', l: 'Bau und Ausbau' },
    { v: 'gebaeudetechnik', l: 'Elektro, Sanitär, Heizung, Klima' },
    { v: 'metall', l: 'Metall, Maschinen und Fahrzeuge' },
    { v: 'produktion', l: 'Industrie und Produktion' },
    { v: 'logistik', l: 'Logistik, Verkehr und Lager' },
    { v: 'handel', l: 'Handel und Verkauf' },
    { v: 'buero', l: 'Büro, Verwaltung, Finanzen und Recht' },
    { v: 'it_medien', l: 'IT, Medien und Druck' },
    { v: 'gruen', l: 'Landwirtschaft, Garten, Forst und Tiere' },
    { v: 'dienst', l: 'Reinigung, Körperpflege und Dienstleistungen' },
    { v: 'gestaltung', l: 'Gestaltendes Handwerk' }
  ];
  V.brancheName = function (v) {
    for (var i = 0; i < V.BRANCHEN.length; i++) if (V.BRANCHEN[i].v === v) return V.BRANCHEN[i].l;
    return '';
  };

  /* Häufig gesuchte Berufe je Branche (Reihenfolge der Schnellauswahl; Namen wie in der Berufsliste) */
  V.TOP = {
    gastro: ['Koch/Köchin', 'Fachkraft Küche', 'Fachkraft für Gastronomie',
      'Fachmann/Fachfrau für Restaurants und Veranstaltungsgastronomie', 'Hotelfachmann/Hotelfachfrau',
      'Fachmann/Fachfrau für Systemgastronomie', 'Kaufmann/Kauffrau für Hotelmanagement'],
    lebensmittel: ['Bäcker/Bäckerin', 'Konditor/Konditorin', 'Fachverkäufer/Fachverkäuferin im Lebensmittelhandwerk',
      'Fleischer/Fleischerin', 'Fachkraft für Lebensmitteltechnik'],
    gesundheit: ['Pflegefachmann/Pflegefachfrau', 'Medizinischer Fachangestellter/Medizinische Fachangestellte',
      'Zahnmedizinischer Fachangestellter/Zahnmedizinische Fachangestellte'],
    bau: ['Maurer/Maurerin', 'Zimmerer/Zimmerin', 'Dachdecker/Dachdeckerin', 'Maler und Lackierer/Malerin und Lackiererin',
      'Fliesen-, Platten- und Mosaikleger/Fliesen-, Platten- und Mosaiklegerin', 'Straßenbauer/Straßenbauerin', 'Tischler/Tischlerin'],
    gebaeudetechnik: ['Elektroniker/Elektronikerin', 'Anlagenmechaniker/Anlagenmechanikerin für Sanitär-, Heizungs- und Klimatechnik',
      'Mechatroniker/Mechatronikerin für Kältetechnik'],
    metall: ['Kraftfahrzeugmechatroniker/Kraftfahrzeugmechatronikerin', 'Industriemechaniker/Industriemechanikerin',
      'Metallbauer/Metallbauerin', 'Zerspanungsmechaniker/Zerspanungsmechanikerin', 'Mechatroniker/Mechatronikerin',
      'Feinwerkmechaniker/Feinwerkmechanikerin'],
    logistik: ['Fachkraft für Lagerlogistik', 'Fachlagerist/Fachlageristin', 'Berufskraftfahrer/Berufskraftfahrerin',
      'Kaufmann/Kauffrau für Spedition und Logistikdienstleistung'],
    handel: ['Verkäufer/Verkäuferin', 'Kaufmann/Kauffrau im Einzelhandel', 'Kaufmann/Kauffrau für Groß- und Außenhandelsmanagement'],
    buero: ['Kaufmann/Kauffrau für Büromanagement', 'Industriekaufmann/Industriekauffrau', 'Steuerfachangestellter/Steuerfachangestellte'],
    it_medien: ['Fachinformatiker/Fachinformatikerin', 'Kaufmann/Kauffrau für IT-System-Management', 'Mediengestalter/Mediengestalterin Digital und Print'],
    gruen: ['Gärtner/Gärtnerin', 'Landwirt/Landwirtin', 'Tierwirt/Tierwirtin', 'Florist/Floristin'],
    dienst: ['Gebäudereiniger/Gebäudereinigerin', 'Friseur/Friseurin', 'Hauswirtschafter/Hauswirtschafterin']
  };

  /* Tätigkeiten ohne Berufsabschluss (für Saisonkräfte), je Branche */
  V.HELFER = {
    gastro: [
      { n: 'Küchenhilfe', t: 'Vorbereiten von Zutaten, Unterstützen der Köche, Spülen, Reinigen der Küche nach Hygieneplan.' },
      { n: 'Servicekraft', t: 'Bedienen der Gäste, Aufnehmen von Bestellungen, Servieren von Speisen und Getränken, Abräumen und Eindecken.' },
      { n: 'Eisverkäufer/Eisverkäuferin', t: 'Verkauf von Speiseeis an der Theke, Portionieren, Kassieren, Auffüllen der Vitrine, Reinigen des Verkaufsbereichs.' },
      { n: 'Hilfskraft in der Eisherstellung', t: 'Mithilfe bei der Herstellung von Speiseeis, Abwiegen der Zutaten, Bedienen der Eismaschinen, Reinigen nach Hygieneplan.' },
      { n: 'Spülkraft', t: 'Spülen von Geschirr und Kochgeschirr, Bedienen der Spülmaschine, Reinigen der Arbeitsbereiche.' },
      { n: 'Theken- und Barkraft', t: 'Zubereiten und Ausgeben von Getränken, Bedienen an der Theke, Kassieren, Auffüllen und Reinigen.' },
      { n: 'Zimmerreinigung (Housekeeping)', t: 'Reinigen und Herrichten der Gästezimmer, Wechseln der Wäsche, Auffüllen der Verbrauchsartikel.' }
    ],
    lebensmittel: [
      { n: 'Hilfskraft in der Backstube', t: 'Mithilfe in der Backstube, Vorbereiten von Teigen und Blechen, Bestücken der Öfen nach Anweisung, Reinigen.' },
      { n: 'Verkaufshilfe Bäckerei/Konditorei', t: 'Verkauf von Backwaren, Bedienen der Kunden, Kassieren, Auffüllen der Theke, Reinigen des Verkaufsraums.' },
      { n: 'Hilfskraft in der Lebensmittelherstellung', t: 'Mithilfe in der Herstellung, Abfüllen, Verpacken und Etikettieren der Ware, Reinigen der Anlagen.' }
    ],
    gruen: [
      { n: 'Hilfskraft im Gartenbau', t: 'Pflanzen, Pflegen und Ernten der Kulturen, Bewässern, Vorbereiten der Ware für den Verkauf.' },
      { n: 'Hilfskraft in der Tierhaltung', t: 'Füttern und Versorgen der Tiere, Reinigen der Ställe, Mithilfe bei der täglichen Betreuung.' }
    ],
    logistik: [
      { n: 'Lagerhilfskraft', t: 'Annehmen, Einlagern und Kommissionieren von Waren, Verpacken, Be- und Entladen.' }
    ],
    produktion: [
      { n: 'Produktionshilfskraft', t: 'Bestücken und Bedienen von Maschinen nach Anweisung, Sichtkontrolle, Verpacken der Produkte.' }
    ],
    metall: [
      { n: 'Produktionshilfskraft', t: 'Bestücken und Bedienen von Maschinen nach Anweisung, Sichtkontrolle, Verpacken der Produkte.' }
    ],
    bau: [
      { n: 'Bauhilfskraft', t: 'Unterstützen der Fachkräfte auf der Baustelle, Transport von Material, einfache Vor- und Nacharbeiten.' }
    ],
    handel: [
      { n: 'Verkaufshilfe', t: 'Auffüllen der Regale, Bedienen der Kunden, Kassieren, Kontrolle der Ware.' }
    ],
    dienst: [
      { n: 'Reinigungskraft', t: 'Unterhaltsreinigung von Räumen und Flächen, Entsorgen von Abfall, Auffüllen von Verbrauchsmaterial.' }
    ]
  };

  /* ---------- Arbeitgeberverbände je Branche und Land (Vorschläge) ----------
     Quelle: dehoga.de (Struktur), Seiten der Bäckerinnungsverbände; gelesen am 09.12.2026.
     Nur Länder mit eindeutiger Zuordnung. tv = beschreibende Bezeichnung, kein amtlicher Titel. */
  var DEHOGA = {
    BW: 'DEHOGA Baden-Württemberg', BY: 'DEHOGA Bayern', BE: 'DEHOGA Berlin', BB: 'DEHOGA Brandenburg',
    HB: 'DEHOGA Bremen', HH: 'DEHOGA Hamburg', HE: 'DEHOGA Hessen', MV: 'DEHOGA Mecklenburg-Vorpommern',
    NI: 'DEHOGA Niedersachsen', NW: 'DEHOGA Nordrhein-Westfalen', RP: 'DEHOGA Rheinland-Pfalz', SL: 'DEHOGA Saarland',
    SN: 'DEHOGA Sachsen', ST: 'DEHOGA Sachsen-Anhalt', SH: 'DEHOGA Schleswig-Holstein', TH: 'DEHOGA Thüringen'
  };
  var BAECKER = {
    SH: 'Landesinnungsverband des Bäckerhandwerks Schleswig-Holstein', HH: 'Bäcker-Innung Hamburg',
    MV: 'Landesinnungsverband des Bäcker- und Konditorenhandwerks Mecklenburg-Vorpommern',
    NI: 'Bäckerinnungs-Verband Niedersachsen/Bremen', HB: 'Bäckerinnungs-Verband Niedersachsen/Bremen',
    NW: 'Bäckerinnungsverband WEST', HE: 'Bäckerinnungsverband Südwest', BW: 'Bäckerinnungsverband Baden-Württemberg',
    BY: 'Landes-Innungsverband für das bayerische Bäckerhandwerk',
    BE: 'Bäcker- und Konditoren Landesverband Berlin-Brandenburg', BB: 'Bäcker- und Konditoren Landesverband Berlin-Brandenburg',
    SN: 'Mitteldeutscher Bäckerinnungsverband', ST: 'Landesinnungsverband des Bäckerhandwerks Sachsen-Anhalt'
  };
  V.VERBAND = { gastro: {}, lebensmittel: {} };
  Object.keys(DEHOGA).forEach(function (k) {
    V.VERBAND.gastro[k] = { verband: DEHOGA[k], tv: 'Tarifverträge für das Hotel- und Gaststättengewerbe in ' + V.landName(k), fuer: '' };
  });
  Object.keys(BAECKER).forEach(function (k) {
    V.VERBAND.lebensmittel[k] = { verband: BAECKER[k], tv: 'Tarifverträge für das Bäckerhandwerk in ' + V.landName(k), fuer: 'für Bäckereien' };
  });

  /* ---------- Suchliste der Arbeitgeberverbände und Tarifverträge (web/js/verbaende.js, erzeugt mit tools/verbaende-bauen.mjs) ----------
     Branche der Liste → [Branche des Formulars (V.BRANCHEN), Bezeichnung für Anzeige und Suche] */
  V.TARIF_BRANCHE = {
    gastro: ['gastro', 'Hotel- und Gaststättengewerbe'], baecker: ['lebensmittel', 'Bäckerhandwerk'], konditor: ['lebensmittel', 'Konditorenhandwerk'],
    fleischer: ['lebensmittel', 'Fleischerhandwerk'], pflege: ['gesundheit', 'Pflege und Gesundheit'], reinigung: ['dienst', 'Gebäudereinigung'],
    bau: ['bau', 'Bau, Maler, Dachdecker, Elektro'], metall: ['metall', 'Metall- und Elektroindustrie, Metallhandwerk'], kfz: ['metall', 'Kfz-Gewerbe'],
    shk: ['gebaeudetechnik', 'Sanitär, Heizung, Klima'], friseur: ['dienst', 'Friseurhandwerk'], handel: ['handel', 'Einzelhandel und Großhandel'],
    logistik: ['logistik', 'Spedition und Logistik'], gruen: ['gruen', 'Landwirtschaft, Gartenbau, Floristik'], sonst: ['', '']
  };
  V.verbandById = function (id) {
    var L = (V.VERBAENDE && V.VERBAENDE.liste) || [];
    if (!id) return null;
    for (var i = 0; i < L.length; i++) if (L[i].i === id) return L[i];
    return null;
  };
  /* ohne Akzente und Umlaute: „backer“ findet „Bäcker“ (V.norm schreibt dagegen ä → ae) */
  V.ohneAkzent = function (s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
  };
  V.verbandLaender = function (e) {
    return e.l === 'DE' ? 'bundesweit' : e.l.split(',').map(function (c) { return V.landName(c); }).join(', ');
  };
  function heuhaufen(e) {
    if (e._h) return e._h;
    var tb = V.TARIF_BRANCHE[e.b] || ['', ''];
    var txt = [e.n, e.k, e.s, tb[1], V.verbandLaender(e), e.y === 'v' ? 'Arbeitgeberverband Verband Innung' : 'Tarifvertrag', e.a ? 'allgemeinverbindlich' : ''].join(' ');
    return (e._h = ' ' + V.norm(txt) + ' ' + V.ohneAkzent(txt) + ' ');
  }
  /* Suche in Name, Kurzname, Suchwörtern, Branche und Bundesland; Groß-/Kleinschreibung, Umlaute und Akzente spielen keine Rolle.
     o: { land, branchen: [Branchen des Formulars], wahl: 'verband' | 'ave' }. Zuerst das eigene Bundesland und die Branche der Stellen.
     Ohne Suchwort: nur Einträge für Land (oder bundesweit) UND Branche. Rückgabe: { treffer: [...], gesamt } */
  V.tarifSuche = function (q, o) {
    o = o || {};
    var L = (V.VERBAENDE && V.VERBAENDE.liste) || [], land = o.land || '', br = o.branchen || [], max = o.max || 8;
    var a = V.norm(q).split(' ').filter(Boolean), b = V.ohneAkzent(q).split(' ').filter(Boolean), out = [];
    var alle = function (h, t) { return t.length > 0 && t.every(function (x) { return h.indexOf(x) >= 0; }); };
    L.forEach(function (e) {
      var laender = e.l.split(','), imLand = !!land && laender.indexOf(land) >= 0, bund = e.l === 'DE';
      var inBranche = br.indexOf((V.TARIF_BRANCHE[e.b] || [''])[0]) >= 0, p = 0;
      if (a.length || b.length) {
        var h = heuhaufen(e);
        if (!alle(h, a) && !alle(h, b)) return;
        /* Suchwort am Anfang des (Kurz-)Namens oder eines Wortes darin – in beiden Schreibweisen (ä → ae und ä → a) */
        var i = (' ' + V.norm(e.k || e.n)).indexOf(' ' + a[0]), j = (' ' + V.ohneAkzent(e.k || e.n)).indexOf(' ' + b[0]);
        p += i === 0 || j === 0 ? 8 : i > 0 || j > 0 ? 4 : 0;
      } else {
        /* Ohne Suchwort: Land UND Branche; fehlt eines von beiden, reicht das andere (Rangfolge sortiert) */
        if (!land && !br.length) return;
        if (br.length && !inBranche) return;
        if (land && !(imLand || bund)) return;
        if (o.wahl === 'ave' && !e.a) return;
      }
      p += imLand ? 40 : bund ? 15 : land ? -20 : 0;
      if (inBranche) p += 30;
      if (o.wahl === 'ave') { if (e.a) p += 25; } else if (e.y === 'v') p += 6;
      if (laender.length > 1) p -= 2;
      if (e.x) p -= 3;
      if (e.b === 'sonst') p += 45;   /* „Haustarifvertrag“ gehört zu keiner Branche und zu keinem Land – bei einem Treffer weit oben */
      out.push({ e: e, p: p });
    });
    out.sort(function (x, y) { return (y.p - x.p) || (x.e.y === y.e.y ? 0 : x.e.y === 'v' ? -1 : 1) || x.e.n.localeCompare(y.e.n, 'de'); });
    return { treffer: out.slice(0, max).map(function (x) { return x.e; }), gesamt: out.length };
  };

  /* Allgemeinverbindliche Tarifverträge im Hotel- und Gaststättengewerbe laut Verzeichnis des BMAS.
     'mtv' = nur Manteltarifvertrag, 'entgelt' = Entgelttarifvertrag. Länder ohne Eintrag: kein AVE-Tarifvertrag. */
  V.AVE = {
    stand: '01.10.2026',
    gastro: { BW: 'mtv', HB: 'mtv', NI: 'mtv', NW: 'mtv', SH: 'mtv', RP: 'entgelt' },
    /* bundesweit allgemeinverbindlich seit 01.03.2025: Tarifvertrag Ausbildungsvergütungen im Bäckerhandwerk */
    baeckerAzubi: ['baecker-baeckerin', 'fachverkaeufer-fachverkaeuferin-im-lebensmittelhandwerk']
  };

  /* ---------- Testbetrieb (frei erfunden) ---------- */
  V.demoBetrieb = function () {
    return {
      v: 1, szenario: 'demo', vorbereitet: true,
      firma: {
        name: 'Gasthaus Musterhof GmbH', rechtsform: 'gmbh',
        strasse: 'Musterstraße', hausnr: '12', plz: '80331', ort: 'München', land: 'BY',
        registerGericht: 'Amtsgericht München', registerNr: 'HRB 999999',
        gruendJahr: 2014, gruendMonat: null, branche: 'gastro',
        /* jung: Antwort auf „in den letzten 24 Monaten gegründet?“ ('' | 'ja' | 'nein'), nur ohne Gründungsjahr gefragt.
           brancheAuto: Branche aus dem Beruf der ersten Stelle abgeleitet */
        jung: '', brancheAuto: false,
        /* Arbeitsstätte, wenn die Angaben aus dem Impressum (Hauptsitz) stammen: standort '' | 'gleich' | 'anders' */
        standort: '', stName: '', stStrasse: '', stPlz: '', stOrt: '', stTelefon: '', stEmail: ''
      },
      lohn: { modus: 'eingabe', bnr: '', beschaeftigte: null },
      /* wahl: die drei Knöpfe der Frage „Sind Sie tarifgebunden?“ ('verband' | 'ave' | 'nein'); gilt und grund folgen daraus.
         id: Eintrag der Suchliste (verbaende.js), aus dem der Name stammt; '' = Name selbst eingetragen (auch alle älteren Stände) */
      tarif: { wahl: '', gilt: '', grund: '', name: '', verband: '', id: '' },
      personen: {
        u: [{ anrede: 'Frau', vorname: 'Erika', nachname: 'Mustermann', funktion: 'Geschäftsführer/in', email: 'erika.mustermann@musterhof.example', telefon: '089 99998 120' }],
        allein: true, kontaktGleich: true,
        kontakt: { name: '', funktion: '', telefon: '', email: '' },
        rechnungEmail: '', ustId: ''
      },
      stellen: [],
      /* leiharbeit: Standard „nein“ (wird nicht gefragt); rueckstaende ist freiwillig. datenschutz = Einwilligung in die Übermittlung an das DCC in Vietnam */
      erkl: { leiharbeit: 'nein', rueckstaende: '', rueckGrund: '', richtig: false, datenschutz: false },
      /* Kurzanfrage „Gespräch vereinbaren“ */
      hen: { firma: '', berufe: '', telefon: '', email: '', website: '', ansprechpartner: '', nachricht: '', einwilligung: false, gesendet: '' },
      /* Übernahme aus dem Impressum der Firmenwebseite (nur Neukunden). status: '' = noch nicht gefragt, 'ok' = übernommen,
         'manuell' = Betrieb trägt selbst ein, 'fehler' = Abfrage ohne Ergebnis. felder: Pfade der übernommenen Angaben. */
      web: { url: '', status: '', quelle: '', am: '', felder: [], hinweise: [], meldung: '' },
      ui: { done: {}, gesendet: '' }
    };
  };
  V.leererBetrieb = function () {
    var s = V.demoBetrieb();
    s.szenario = 'leer'; s.vorbereitet = false;
    s.firma = { name: '', rechtsform: '', strasse: '', hausnr: '', plz: '', ort: '', land: '', registerGericht: '', registerNr: '', gruendJahr: null, gruendMonat: null, branche: '', jung: '', brancheAuto: false, standort: '', stName: '', stStrasse: '', stPlz: '', stOrt: '', stTelefon: '', stEmail: '' };
    s.personen.u = [{ anrede: '', vorname: '', nachname: '', funktion: '', email: '', telefon: '' }];
    s.personen.allein = true;   /* Standard: unterschreibt allein; sonst im Block „Weitere Angaben zum Betrieb“ */
    return s;
  };
})();
