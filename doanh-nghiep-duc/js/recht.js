/* DCC · Bereich für Betriebe – gesetzliche Werte und Prüfregeln.
   Alle Zahlen stehen NUR hier. Bei Gesetzesänderung genügt es, diese Datei anzupassen. */
(function () {
  'use strict';
  var V = window.DCCB;

  V.RECHT = {
    stand: '11.12.2026',
    /* § 1 MiLoG, Mindestlohnanpassungsverordnung: brutto je Zeitstunde */
    mindestlohn: [{ ab: '2026-01-01', eur: 13.90 }, { ab: '2027-01-01', eur: 14.60 }],
    /* § 17 Abs. 2 BBiG: Mindestvergütung je Ausbildungsjahr, nach Jahr des Ausbildungsbeginns */
    /* Pflege (gelesen 11.12.2026):
       azubiTvaoed = Ausbildungsentgelt TVAöD – Besonderer Teil Pflege (§ 1 Abs. 1 Buchst. b), 1.–3. Jahr; Quelle: oeffentlichen-dienst.de, Stadt Dresden (TVAöD-Pflege), +75 € je Stufe ab 01.05.2026.
       mindest = Pflegemindestlohn nach der Pflegearbeitsbedingungenverordnung (Altenpflege), € je Stunde: h = Pflegehilfskraft, qh = qualifizierte Pflegehilfskraft, fk = Pflegefachkraft;
       Quelle: Bundesregierung, „Mehr Geld für Pflegekräfte“ (Stufen 01.07.2026 und 01.07.2027). */
    pflege: {
      azubiTvaoed: [{ ab: '2025-04-01', eur: [1415.69, 1477.07, 1578.38] }, { ab: '2026-05-01', eur: [1490.69, 1552.07, 1653.38] }],
      mindest: [{ ab: '2025-07-01', h: 16.10, qh: 17.35, fk: 20.50 }, { ab: '2026-07-01', h: 16.52, qh: 17.80, fk: 21.03 }, { ab: '2027-07-01', h: 16.95, qh: 18.26, fk: 21.58 }]
    },
    mav: { 2026: [724, 854, 977, 1014], 2027: [764, 902, 1031, 1070] },
    /* Visum zur Ausbildung (§ 16a AufenthG): gesicherter Lebensunterhalt, brutto je Monat */
    azubiVisum: {
      brutto: 1048, netto: 822, stand: '2026', abzugUnterkunft: 380,
      /* Abweichende Beträge in Checklisten der Länder zum § 16a AufenthG (brutto je Monat, Stand 2026).
         HE: ZFEH Hessen, Checkliste § 16a („derzeit mindestens 1.090,– € brutto monatlich [Stand: 2026]“), rp-darmstadt.hessen.de
         NW: ZFE NRW, Checkliste § 16a („mindestens 1.090,- € brutto monatlich [Stand: 2026]“), bezreg-koeln.nrw.de
         HH: Hamburg Welcome Center, Tabelle „Mindestgehälter im Aufenthaltsrecht“, Stand Juli 2026 (Bruttogehalt 1.075,00 Euro)
         SH: Checkliste § 16a des Landesamts für Zuwanderung und Flüchtlinge („unter 1.033,00 EUR pro Monat“)
         Gelesen am 10.12.2026, Einzelheiten: daten/quet-2026-12-10/2-visa-auslaenderbehoerde.md, Abschnitt 1.8.
         Die App rechnet mit dem höheren Wert aus Botschaft und Land. */
      laender: {
        HE: { brutto: 1090, quelle: 'Checkliste der Zentralen Stelle für Fachkräfteeinwanderung Hessen' },
        NW: { brutto: 1090, quelle: 'Checkliste der Zentralstelle Fachkräfteeinwanderung NRW' },
        HH: { brutto: 1075, quelle: 'Tabelle des Hamburg Welcome Center' },
        SH: { brutto: 1033, quelle: 'Checkliste des Landes Schleswig-Holstein' }
      }
    },
    /* § 19c Abs. 2 AufenthG, § 6 Abs. 1 BeschV (Berufserfahrene): mindestens 45 % der Beitragsbemessungsgrenze der
       allgemeinen Rentenversicherung = 45.630 € brutto im Jahr 2026; entfällt bei Tarifbindung (§§ 3, 5 TVG) und Bezahlung nach Tarif.
       Quelle: Make it in Germany, „Lebensunterhaltssicherung nach Aufenthaltszwecken“ (Stand Januar 2026); Merkblatt der Botschaft Hanoi (Stand 2026);
       BA, Fachliche Weisungen Rn. 19c.6.5. Der Wert für 2027 war am 10.12.2026 noch nicht im Bundesanzeiger veröffentlicht. */
    berufserfahrene: { jahr: 45630, stand: '2026' },
    /* § 18 Abs. 2 Nr. 5 AufenthG, § 1 Abs. 2 BeschV: ab 45 Jahren bei erstmaliger Erteilung mindestens 55 % der
       Beitragsbemessungsgrenze = 55.770 € brutto im Jahr 2026, sonst Nachweis einer angemessenen Altersversorgung.
       Quelle: wie oben (Make it in Germany, Stand Januar 2026; Tabelle Hamburg Welcome Center, Stand Juli 2026). 2027 noch nicht veröffentlicht. */
    ab45: { jahr: 55770, stand: '2026' },
    /* Tarifentgelte im Hotel- und Gaststättengewerbe (DEHOGA – NGG), alle 16 Länder. Stand der Recherche: 11.12.2026.
       fk = Einstiegsgruppe Fachkraft nach dreijähriger Ausbildung (einheit monat: brutto je Monat bei tariflicher Vollzeit; stunde: brutto je Stunde),
       azubi = 1./2./3. Ausbildungsjahr. kurz = Bezeichnung der Gruppe für das Feld „Tarifgruppe“ ('' = Nummer nicht belegt).
       wstd / mstd = tarifliche Vollzeit (Wochenstunden bzw. Stunden im Monat), auf die sich der Monatswert bezieht.
       status JEDES Wertes (am Land, abweichend an der einzelnen Stufe):
         'gelesen'   = im Tarifvertrag oder im Tarifregister des Landes gelesen
         'sekundaer' = in einer Zusammenfassung gelesen (BMAS-Tarifdatenblatt, WSI, IHK, Flugblatt NGG/DEHOGA)
         'berechnet' = bisherige Tabelle × vereinbarte Erhöhung; die neue Tabelle ist noch nicht veröffentlicht (Rundung unbekannt).
       Ein berechneter Wert steht hier NIE ohne status: 'berechnet'. nachwirkung: Tarifvertrag beendet, wirkt nach (§ 4 Abs. 5 TVG).
       bis: Wert gilt nur bis zu diesem Tag (danach neuer Abschluss, Betrag noch unbekannt) – wird dann nicht mehr vorbelegt.
       Fundstellen je Wert: daten/quet-2026-12-10/4-luong-theo-bang.md (BW, BE, NW, RP, SN) und daten/quet-2026-12-11/luong-gastgewerbe-11-bang.md.
       Aktualisieren: neue Stufe als { ab, eur, status } anhängen; wird aus einem berechneten Wert ein gelesener, status ändern. Danach node tools/test-recht.js. */
    tarifGastro: {
      BW: {
        gruppe: 'Tarifgruppe 3 Ziff. 1 (erstes Jahr nach dreijähriger Ausbildung)', kurz: 'Tarifgruppe 3 Ziff. 1', einheit: 'monat', wstd: 39, status: 'sekundaer',
        fk: [{ ab: '2026-04-01', eur: 2903 }, { ab: '2027-01-01', eur: 3005 }, { ab: '2027-09-01', eur: 3065 }],
        azubi: [{ ab: '2026-04-01', eur: [1087, 1242, 1366] }, { ab: '2027-01-01', eur: [1125, 1285, 1414] }, { ab: '2027-09-01', eur: [1148, 1311, 1442] }],
        zusatz: ''
      },
      BY: {
        gruppe: 'Tarifgruppe 3 04 / 4 04 (Ecklohn: Koch, Kellner; unterste Gruppe für Beschäftigte mit dreijähriger Ausbildung)', kurz: 'Tarifgruppe 3 04 / 4 04', einheit: 'monat', wstd: 39, status: 'sekundaer',
        fk: [{ ab: '2025-08-01', eur: 3016 }, { ab: '2026-12-01', eur: 3109.5, status: 'berechnet' }, { ab: '2027-12-01', eur: 3205.89, status: 'berechnet' }],
        /* neue Ausbildungsvergütungen ab 01.12.2026 („im gleichen Rahmen“ erhöht) sind nicht veröffentlicht – deshalb bis */
        azubi: [{ ab: '2025-08-01', bis: '2026-11-30', eur: [1160, 1260, 1360] }],
        zusatz: 'Neuer Abschluss vom 04.12.2026: plus 3,1 % ab 01.12.2026 und ab 01.12.2027, Laufzeit bis 31.10.2028.'
      },
      BE: {
        gruppe: 'Bewertungsgruppe 5 (Fachkräfte mit dreijähriger Ausbildung im Tätigkeitsberuf)', kurz: 'Bewertungsgruppe 5', einheit: 'monat', wstd: 38, status: 'gelesen',
        fk: [{ ab: '2026-07-01', eur: 3027 }],
        azubi: [{ ab: '2026-08-01', eur: [1200, 1350, 1450] }],
        zusatz: 'Laufzeit des Tarifvertrags bis 30.06.2027.'
      },
      BB: {
        gruppe: 'Bewertungsgruppe 5 (Fachkräfte mit abgeschlossener 3-jähriger Ausbildung)', kurz: 'Bewertungsgruppe 5', einheit: 'monat', wstd: 38, status: 'berechnet',
        /* 2.712 € (Tarifregister Berlin-Brandenburg, Tabelle ab 01.01.2025) × 1,035 je Stufe; Endwert 3.007 € nennt die NGG */
        fk: [{ ab: '2026-10-01', eur: 2807 }, { ab: '2027-07-01', eur: 2905 }, { ab: '2028-07-01', eur: 3007, status: 'sekundaer' }],
        azubi: [{ ab: '2025-01-01', eur: [1100, 1300, 1400], status: 'sekundaer' }, { ab: '2027-07-01', eur: [1150, 1350, 1450] }, { ab: '2028-07-01', eur: [1200, 1400, 1500] }],
        zusatz: 'Abschluss vom Oktober 2026: plus 3,5 % ab 01.10.2026, ab 01.07.2027 und ab 01.07.2028; kündbar zum 31.12.2028.'
      },
      HB: {
        gruppe: 'Entgeltgruppe V (Fachkräfte mit dreijähriger Ausbildung im 1. Berufsjahr)', kurz: 'Entgeltgruppe V', einheit: 'monat', mstd: 169, status: 'gelesen',
        fk: [{ ab: '2026-02-01', eur: 2715.83 }],
        azubi: [{ ab: '2026-02-01', eur: [1030, 1130, 1280] }],
        zusatz: 'Der Tarifvertrag ist seit 30.06.2026 kündbar; ein neuer Abschluss ist nicht veröffentlicht.'
      },
      HH: {
        gruppe: 'Bewertungsgruppe 3 (Fachkräfte mit abgeschlossener Berufsausbildung ab 1. Berufsjahr)', kurz: 'Bewertungsgruppe 3', einheit: 'monat', mstd: 173, status: 'gelesen',
        fk: [{ ab: '2026-01-01', eur: 2905 }],
        azubi: [{ ab: '2026-01-01', eur: [1200, 1300, 1400] }],
        zusatz: 'Der Tarifvertrag ist erstmals zum 31.12.2026 kündbar; für 2027 ist noch kein neuer Abschluss veröffentlicht.'
      },
      HE: {
        gruppe: 'Bewertungsgruppe 5 (Fachkräfte mit abgeschlossener Berufsausbildung)', kurz: 'Bewertungsgruppe 5', einheit: 'monat', mstd: 168, status: 'sekundaer',
        /* 3.000 € (NGG-Flugblätter 21.06.2024, 24.02.2026) × 1,04 je Stufe (NGG 01.10.2026, DEHOGA Hessen 29.09.2026) */
        fk: [{ ab: '2025-03-01', eur: 3000 }, { ab: '2026-11-01', eur: 3120, status: 'berechnet' }, { ab: '2027-11-01', eur: 3244.8, status: 'berechnet' }],
        azubi: [{ ab: '2025-03-01', eur: [1125, 1294, 1462] }, { ab: '2026-11-01', eur: [1170, 1345.76, 1520.48], status: 'berechnet' }, { ab: '2027-11-01', eur: [1216.8, 1399.59, 1581.3], status: 'berechnet' }],
        zusatz: 'Neuer Abschluss vom 28.09.2026: plus 4 % ab 01.11.2026 und ab 01.11.2027, Laufzeit bis 30.06.2028.'
      },
      MV: {
        gruppe: 'Bewertungsgruppe 3 (Fachkräfte mit abgeschlossener Berufsausbildung im Tätigkeitsberuf ab 1. Berufsjahr nach der Ausbildung)', kurz: 'Bewertungsgruppe 3', einheit: 'monat', mstd: 173, status: 'gelesen',
        fk: [{ ab: '2026-09-01', eur: 2747 }],
        azubi: [{ ab: '2025-09-01', eur: [950, 1050, 1150] }],
        zusatz: 'Der Tarifvertrag ist erstmals zum 31.03.2027 kündbar.'
      },
      NI: {
        /* 2.844 € (BMAS-Tarifdatenblatt „Eckentgelt“, ab 01.05.2025) × 1,03, × 1,029 (DEHOGA Niedersachsen 25.03.2026). Die Stufe der
           Entgeltgruppe 3 ist nicht bestätigt. Die Ausbildungsvergütungen sind gelesen (DEHOGA Niedersachsen, Stand Juli 2026). */
        gruppe: 'Eckentgelt laut BMAS-Tarifdatenblatt (Entgeltgruppe 3, Stufe nicht bestätigt)', kurz: 'Entgeltgruppe 3', einheit: 'monat', wstd: 39, status: 'berechnet',
        fk: [{ ab: '2026-05-01', eur: 2929.32 }, { ab: '2027-05-01', eur: 3014.27 }],
        azubi: [{ ab: '2026-05-01', eur: [1030, 1133, 1288], status: 'gelesen' }, { ab: '2027-05-01', eur: [1060, 1166, 1325], status: 'gelesen' }],
        zusatz: 'Laufzeit des Tarifvertrags bis 30.04.2028. Für Weser-Ems und die Ostfriesischen Inseln gelten eigene Tarifverträge.'
      },
      NW: {
        gruppe: 'Einstieg nach Ausbildung (Fachkräfte mit dreijähriger Regelausbildung)', kurz: '', einheit: 'stunde', status: 'gelesen',
        fk: [{ ab: '2026-10-01', eur: 16.51 }, { ab: '2027-01-01', eur: 16.94 }, { ab: '2028-01-01', eur: 17.31 }],
        azubi: [{ ab: '2026-10-01', eur: [1220, 1320, 1420] }, { ab: '2027-08-01', eur: [1240, 1340, 1440] }],
        zusatz: ''
      },
      RP: {
        gruppe: 'Bewertungsgruppe 3.1 (Fachkräfte mit abgeschlossener Berufsausbildung, 1. und 2. Beschäftigungsjahr)', kurz: 'Bewertungsgruppe 3.1', einheit: 'monat', mstd: 169, status: 'gelesen', nachwirkung: true,
        fk: [{ ab: '2024-04-01', eur: 2704 }],
        azubi: [{ ab: '2024-04-01', eur: [1100, 1200, 1300] }],
        zusatz: 'Der Tarifvertrag ist gekündigt und wirkt nach; einen neuen Abschluss gibt es noch nicht.'
      },
      SL: {
        /* Zuordnung des BMAS-„Eckentgelts“ zur Bewertungsgruppe 3 aus NGG-Flugblättern abgeleitet, nicht in der Tabelle gelesen */
        gruppe: 'Bewertungsgruppe 3 (Eckentgelt: Fachkräfte direkt nach der Ausbildung)', kurz: 'Bewertungsgruppe 3', einheit: 'monat', wstd: 40, status: 'sekundaer',
        fk: [{ ab: '2025-09-01', eur: 2855 }],
        azubi: [{ ab: '2025-08-01', eur: [1000, 1100, 1200] }],
        zusatz: 'Der Tarifvertrag ist seit 30.09.2026 kündbar; ein neuer Abschluss ist nicht bekannt.'
      },
      SN: {
        gruppe: 'Bewertungsgruppe 3.1 (abgeschlossene Berufsausbildung im Tätigkeitsberuf)', kurz: 'Bewertungsgruppe 3.1', einheit: 'monat', wstd: 40, status: 'sekundaer',
        fk: [{ ab: '2026-06-01', eur: 2798 }],
        azubi: [{ ab: '2026-08-01', eur: [1055, 1155, 1255] }],
        zusatz: 'Für 2027 gibt es noch keinen neuen Abschluss.'
      },
      ST: {
        gruppe: 'Bewertungsgruppe 5.1 (Fachkräfte mit abgeschlossener 3-jähriger Berufsausbildung im Gastgewerbe ab dem 1. Berufsjahr nach der Ausbildung)', kurz: 'Bewertungsgruppe 5.1', einheit: 'monat', wstd: 40, status: 'gelesen', nachwirkung: true,
        fk: [{ ab: '2026-03-01', eur: 2634 }],
        azubi: [{ ab: '2025-08-01', eur: [1050, 1150, 1250] }],
        zusatz: 'Die Laufzeit des Tarifvertrags endete am 31.07.2026; er wirkt nach, einen neuen Abschluss gibt es noch nicht.'
      },
      SH: {
        gruppe: 'Lohn- und Gehaltsgruppe 4 (Fachtätigkeiten mit dreijähriger Berufsausbildung ab dem 1. Berufsjahr nach der Ausbildung)', kurz: 'Lohn- und Gehaltsgruppe 4', einheit: 'monat', mstd: 169, status: 'gelesen', nachwirkung: true,
        fk: [{ ab: '2025-05-01', eur: 2700 }],
        azubi: [{ ab: '2025-05-01', eur: [1080, 1180, 1380] }],
        zusatz: 'Der Tarifvertrag ist zum 30.06.2026 gekündigt und wirkt nach; über einen neuen Abschluss wird seit Juli 2026 verhandelt.'
      },
      TH: {
        /* Nummer der Gruppe nicht gefunden; die Pressemeldung des DEHOGA Thüringen nennt 2.869 €, die Stundenlöhne ergeben 2.860 € */
        gruppe: 'Ecklohn (Einstiegslohn für Fachkräfte nach der Ausbildung)', kurz: '', einheit: 'monat', wstd: 40, status: 'sekundaer',
        fk: [{ ab: '2026-07-01', eur: 2860 }],
        azubi: [{ ab: '2026-08-01', eur: [1055, 1155, 1255] }],
        zusatz: 'Der Tarifvertrag ist erstmals zum 30.04.2027 kündbar.'
      }
    },
    /* Entgeltatlas der Bundesagentur für Arbeit – NUR ZUR ORIENTIERUNG, keine amtliche Mindestgrenze.
       Median des Bruttomonatsentgelts in Vollzeit, Berufsgattung „Köche/Köchinnen (ohne Spezialisierung) – fachlich ausgerichtete Tätigkeiten“
       (Anforderungsniveau Fachkraft), alle Branchen, alle Altersgruppen. Gelesen am 11.12.2026 auf web.arbeitsagentur.de/entgeltatlas/beruf/3722,
       Fußzeile „Datenstand: Entgeltatlas 2025“. In den Fachlichen Weisungen der BA (Stand 12/2024, Rn. 39.0.10–39.0.13) kommt der Entgeltatlas
       nicht vor; ob die Arbeitsagentur den Median oder einen anderen Wert als „ortsüblich“ ansetzt, ist NICHT belegt.
       Einzelheiten: daten/quet-2026-12-11/luong-gastgewerbe-11-bang.md, Abschnitt 0.3. */
    entgeltatlasKoch: {
      stand: '2025', gelesen: '11.12.2026', berufe: ['koch-koechin'], DE: 3018,
      laender: { BW: 3131, BY: 3180, BE: 2946, BB: 2760, HB: 3034, HH: 3025, HE: 3156, MV: 2728, NI: 3028, NW: 3079, RP: 3059, SL: 2993, SN: 2673, ST: 2691, SH: 3043, TH: 2730 }
    },
    azMaxWoche: 48,            /* § 3 ArbZG: 8 Std. werktäglich = 48 Std. je Woche */
    urlaubWochen: 4,           /* § 3 BUrlG: 24 Werktage bei 6-Tage-Woche = 4 Wochen */
    probeArbeitMax: 6,         /* § 622 Abs. 3 BGB */
    probeAusbMin: 1, probeAusbMax: 4,  /* § 20 BBiG */
    probePflege: 6,            /* § 20 PflBG */
    probePflegeAssistenz: 4,   /* § 18 PflFAssG, in Kraft ab 01.01.2027 */
    befristungOhneGrundMonate: 24,     /* § 14 Abs. 2 TzBfG */
    /* § 15d BeschV: mind. 30 Std./Woche; je Person höchstens 8 von 12 Monaten; im Einsatzbetrieb höchstens 10 von 12 Monaten */
    s15d: { minStunden: 30, maxMonate: 8, betriebMonate: 10 }
  };
  var R = V.recht = {};

  R.mindestlohn = function (iso) {
    var list = V.RECHT.mindestlohn, d = V.isIso(iso) ? iso : V.today(), eur = list[0].eur;
    for (var i = 0; i < list.length; i++) if (d >= list[i].ab) eur = list[i].eur;
    return eur;
  };
  /* Mindestausbildungsvergütung: Werte des Beginnjahres; fehlt das Jahr, das letzte bekannte davor */
  R.mav = function (iso) {
    var y = V.isIso(iso) ? V.parts(iso).y : V.parts(V.today()).y, jahre = Object.keys(V.RECHT.mav).map(Number).sort();
    var use = jahre[0];
    for (var i = 0; i < jahre.length; i++) if (jahre[i] <= y) use = jahre[i];
    return { jahr: use, exakt: use === y, werte: V.RECHT.mav[use] };
  };
  R.urlaubMin = function (tage) { return V.RECHT.urlaubWochen * (tage || 5); };
  /* anteiliger Urlaub bei befristeter Saison: 1/12 je vollem Monat, ab halbem Tag aufrunden (§ 5 BUrlG) */
  R.urlaubAnteil = function (urlaub, monate) {
    if (urlaub == null || !monate) return null;
    var x = urlaub * Math.min(monate, 12) / 12, f = x - Math.floor(x);
    return f >= 0.5 ? Math.ceil(x) : Math.round(x * 10) / 10;
  };
  var WOCHEN_JE_MONAT = 13 / 3;   /* 52 Wochen / 12 Monate */
  R.stundenlohn = function (st) {
    if (st.lohn == null || !(st.lohn > 0)) return null;
    if (st.lohnArt === 'stunde') return st.lohn;
    if (!(st.stunden > 0)) return null;
    return st.lohn / (st.stunden * WOCHEN_JE_MONAT);
  };
  R.monatslohn = function (st) {
    if (st.lohn == null || !(st.lohn > 0)) return null;
    if (st.lohnArt !== 'stunde') return st.lohn;
    if (!(st.stunden > 0)) return null;
    return st.lohn * st.stunden * WOCHEN_JE_MONAT;
  };
  /* auf volle Cent abgerundet – so wird ein Betrag knapp unter der Grenze nicht schöngerechnet */
  R.cent = function (x) { return Math.floor(x * 100 + 1e-6) / 100; };
  R.unterMindestlohn = function (st) {
    var h = R.stundenlohn(st);
    return h != null && h + 1e-9 < R.mindestlohn(st.start);
  };
  R.jahreAusbildung = function (st) { return Math.max(1, Math.ceil((st.dauerMonate || 36) / 12)); };
  /* Vorbelegung der Ausbildungsvergütung ohne Tarifwert: der höchste Mindestbetrag je Jahr aus
     (1) Mindestausbildungsvergütung des Beginnjahres (§ 17 Abs. 2 BBiG), (2) Lebensunterhalt für das Visum (§ 16a AufenthG, Botschaft/Land),
     (3) ohne Tarifbindung: 80 % des Tarifs Gastgewerbe im Bundesland (§ 17 Abs. 4 BBiG), soweit bekannt. */
  R.azvMindestVorschlag = function (st, S) {
    if (!st || st.art !== 'azubi') return null;
    var n = Math.min(4, R.jahreAusbildung(st)), m = R.mav(st.start), vg = R.visumGrenze(S).brutto, th = R.tarifHinweis(st, S);
    /* Tarif des Landes (auch eine abgelaufene Tabelle: der neue Abschluss liegt nicht darunter).
       Tarifgebunden: voller Tarif; sonst 80 % (§ 17 Abs. 4 BBiG). */
    /* Pflegefachfrau/-mann (PflBG): keine Mindestvergütung nach BBiG – Orientierung ist das Ausbildungsentgelt nach TVAöD-Pflege */
    if (st.berufRecht === 'pflbg') {
      var pt = stufe(V.RECHT.pflege.azubiTvaoed, V.isIso(st.start) ? st.start : V.today());
      if (pt) {
        var pz = [null, null, null, null];
        for (var j = 0; j < n; j++) pz[j] = Math.ceil(Math.max(vg, pt.eur[Math.min(j, 2)]) - 1e-6);
        return { azv: pz, quelle: 'pflege', ab: pt.ab, visum: vg, land: (S.firma || {}).land || '' };
      }
    }
    var geb = R.tarifgebunden(S), te = th && th.eur ? th.eur : null, faktor = geb ? 1 : 0.8, azv = [null, null, null, null], grund = [];
    for (var i = 0; i < n; i++) {
      var mv = (m.werte || [])[Math.min(i, (m.werte || []).length - 1)] || 0, t = te && te[i] > 0 ? Math.ceil(te[i] * faktor) : 0;
      /* § 17 Abs. 1 BBiG: die Vergütung muss mindestens jährlich steigen – Steigerung wie bei der Mindestvergütung (§ 17 Abs. 2: +18 %, +35 %, +40 %) */
      azv[i] = Math.max(mv, vg, t, i > 0 && !(geb && te) ? Math.ceil(azv[0] * [1, 1.18, 1.35, 1.40][i]) : 0);   /* mit Tarifwert steigt der Tarif selbst */
      if (t && azv[i] === t && grund.indexOf('tarif') < 0) grund.push('tarif');
    }
    return { azv: azv, quelle: 'mindest', grund: grund, tarifVoll: geb, tarifAlt: !!(th && th.abgelaufen), visum: vg,
      land: (S.firma || {}).land || '', ab: V.isIso(st.start) ? st.start : V.today() };
  };
  R.tarifgebunden = function (S) {
    var t = S.tarif || {};
    return t.gilt === 'ja' && (t.grund === 'verband' || t.grund === 'haus' || t.grund === 'ave');
  };
  /* Bindung durch Mitgliedschaft oder Haustarif (§ 3 Abs. 1 TVG) – nur sie erlaubt eine Ausbildungsvergütung unter dem Minimum (§ 17 Abs. 3 BBiG) */
  R.tarifNach3 = function (S) {
    var t = S.tarif || {};
    return t.gilt === 'ja' && (t.grund === 'verband' || t.grund === 'haus');
  };
  /* Jahresbrutto = Monatslohn × 12 (ohne Sonderzahlungen) */
  R.jahresbrutto = function (st) { var m = R.monatslohn(st); return m == null ? null : m * 12; };
  /* Berufsausübungserlaubnis nötig? Angabe des Betriebs; fehlt sie (alte Daten), gilt die Kennzeichnung der Berufsliste */
  R.erlaubnis = function (st) {
    if (st.art === 'azubi') return false;
    return st.erlaubnis ? st.erlaubnis === 'ja' : !!st.regl;
  };
  /* Angemessenes Verhältnis Fachkräfte : Auszubildende (§ 27 Abs. 1 Nr. 2 BBiG, § 21 Abs. 1 Nr. 2 HwO).
     Empfehlung des BIBB-Hauptausschusses vom 16.12.2015, Nr. 2.5.1 (BAnz AT 25.01.2016 S2); ebenso BA, Fachliche Weisungen Rn. 16a.0.8:
     1–2 Fachkräfte = 1 Auszubildende/r, 3–5 = 2, 6–8 = 3, je weitere drei Fachkräfte eine/r mehr. Orientierungswert, Abweichungen sind zu begründen. */
  R.azubiMax = function (fachkraefte) {
    var f = Math.floor(fachkraefte || 0);
    if (f < 1) return 0;
    if (f < 3) return 1;
    return Math.floor(f / 3) + 1;
  };
  /* Lebensunterhalt für das Ausbildungsvisum: höherer Wert aus Botschaft und Checkliste des Landes */
  R.visumGrenze = function (S) {
    var av = V.RECHT.azubiVisum, land = S && S.firma ? S.firma.land : '', l = (av.laender || {})[land];
    var out = { brutto: av.brutto, botschaft: av.brutto, land: l ? l.brutto : null, quelle: 'Angabe der deutschen Botschaft in Vietnam', stand: av.stand };
    if (l && l.brutto > av.brutto) { out.brutto = l.brutto; out.quelle = l.quelle; }
    out.text = l && l.brutto !== av.brutto
      ? (l.quelle + ': ' + V.fmtEur(l.brutto, 0) + ', Botschaft: ' + V.fmtEur(av.brutto, 0) + ' – wir rechnen mit dem höheren Wert')
      : out.quelle;
    return out;
  };
  /* ---------- Tarif Gastgewerbe: Hinweise, Monatswert, Entgeltatlas, Vorbelegung ---------- */
  var BERECHNET_SATZ = 'Dieser Wert ist berechnet aus der bisherigen Tabelle und der vereinbarten Erhöhung – die neue Tabelle ist noch nicht veröffentlicht.';
  function berufVon(st) { return (V.BERUFE || []).filter(function (x) { return x.id === st.berufId; })[0] || null; }
  /* Branche der Stelle: zuerst nach dem Beruf dieser Stelle, sonst nach der Branche des Betriebs */
  R.istGastro = function (st, S) {
    var bb = berufVon(st), f = (S && S.firma) || {};
    return bb && bb.g ? bb.g === 'gastro' : f.branche === 'gastro';
  };
  /* Stufe einer Tabelle, die am Tag d gilt (letzte mit ab <= d); null, wenn noch keine gilt */
  function stufe(list, d) {
    var use = null;
    for (var i = 0; i < (list || []).length; i++) if (d >= list[i].ab) use = list[i];
    return use;
  }
  /* tarifliche Vollzeit je Woche, auf die sich ein Monatswert bezieht */
  R.tarifWochenstunden = function (t) { return t.wstd || (t.mstd ? t.mstd * 3 / 13 : 40); };
  /* Spanne der Tarifwerte Gastgewerbe (Einstieg Fachkraft) über alle Länder, je Monat – nur solange das Bundesland noch fehlt */
  R.tarifSpanne = function (st, std) {
    var T = V.RECHT.tarifGastro || {}, d = V.isIso(st.start) ? st.start : V.today(), w = [];
    Object.keys(T).forEach(function (k) {
      var use = stufe(T[k].fk, d);
      if (use) w.push(Math.ceil((T[k].einheit === 'stunde' ? use.eur * (std || 40) * 13 / 3 : use.eur) - 1e-6));
    });
    return w.length ? { min: Math.min.apply(null, w), max: Math.max.apply(null, w) } : null;
  };
  /* Tarifwert Gastgewerbe für das Land des Betriebs; null, wenn Land, Branche oder Stufe fehlen.
     status: gelesen | sekundaer | berechnet · nachwirkung · abgelaufen (Wert galt nur bis „bis“, Nachfolger unbekannt) */
  R.tarifHinweis = function (st, S) {
    var f = (S && S.firma) || {}, t = (V.RECHT.tarifGastro || {})[f.land];
    if (!R.istGastro(st, S) || !t || (st.art !== 'fachkraft' && st.art !== 'azubi')) return null;
    var az = st.art === 'azubi', d = V.isIso(st.start) ? st.start : V.today(), use = stufe(az ? t.azubi : t.fk, d);
    if (!use) return null;
    var land = V.landName ? V.landName(f.land) : f.land, status = use.status || t.status, abgelaufen = !!(use.bis && d > use.bis), txt;
    if (az) {
      var werte = use.eur.slice(0, R.jahreAusbildung(st)).map(function (x) { return V.fmtEurKurz(x); }).join(' / ');
      txt = abgelaufen
        ? 'Tarif Gastgewerbe ' + land + ', Ausbildungsvergütung bis ' + V.fmtDate(use.bis) + ': ' + werte + '. Seitdem gilt ein neuer Abschluss; die neuen Beträge sind noch nicht veröffentlicht.'
        : 'Tarif Gastgewerbe ' + land + ', Ausbildungsvergütung: ' + werte + ' (1. bis 3. Ausbildungsjahr), gültig ab ' + V.fmtDate(use.ab) + '.';
    } else {
      txt = 'Tarif Gastgewerbe ' + land + ', ' + t.gruppe + ': ' +
        (t.einheit === 'stunde' ? V.fmtEur(use.eur) + ' je Stunde' : V.fmtEurKurz(use.eur) + ' im Monat') + ', gültig ab ' + V.fmtDate(use.ab) + '.';
    }
    if (status === 'berechnet' && !abgelaufen) txt += ' ' + BERECHNET_SATZ;
    if (t.zusatz && !abgelaufen) txt += ' ' + t.zusatz;
    return {
      text: txt, eur: use.eur, ab: use.ab, einheit: az ? 'monat' : t.einheit, status: status, nachwirkung: !!t.nachwirkung, abgelaufen: abgelaufen,
      land: f.land, gruppe: t.gruppe, kurz: t.kurz || ''
    };
  };
  /* Einstieg Fachkraft als Monatswert bei den Wochenstunden der Stelle.
     Stundentabelle: umgerechnet (Stunden × 13/3). Monatstabelle: Tabellenwert bei tariflicher Vollzeit; bei weniger Wochenstunden anteilig.
     basis: tabelle | umgerechnet | anteilig · text: Zusatz in Klammern für die Anzeige */
  R.tarifMonat = function (st, S) {
    var th = st.art === 'fachkraft' ? R.tarifHinweis(st, S) : null;
    if (!th) return null;
    var t = V.RECHT.tarifGastro[th.land], std = st.stunden > 0 ? st.stunden : 40, stdT = V.fmtNum(std, std % 1 ? 1 : 0);
    if (th.einheit === 'stunde') {
      return { eur: Math.ceil(th.eur * std * 13 / 3 - 1e-6), basis: 'umgerechnet', text: V.fmtEur(th.eur) + ' je Stunde, umgerechnet auf ' + stdT + ' Wochenstunden', th: th };
    }
    var voll = R.tarifWochenstunden(t), vz = t.mstd ? t.mstd + ' Stunden im Monat' : V.fmtNum(voll, voll % 1 ? 1 : 0) + ' Wochenstunden';
    if (std < voll - 0.25) {
      return { eur: Math.round(th.eur * std / voll), basis: 'anteilig', text: 'anteilig für ' + stdT + ' Wochenstunden; Tabellenwert ' + V.fmtEurKurz(th.eur) + ' bei ' + vz, th: th };
    }
    return { eur: th.eur, basis: 'tabelle', text: 'Tabellenwert bei ' + vz, th: th };
  };
  /* Liegt der Lohn einer Fachkraft (§ 18a, § 18b) im Gastgewerbe unter dem Tarif-Einstieg ihres Landes? */
  R.unterTarif = function (st, S) {
    var weg = st.weg || 'ausbildung';
    if (st.art !== 'fachkraft' || (weg !== 'ausbildung' && weg !== 'studium')) return null;
    var tm = R.tarifMonat(st, S), m = R.monatslohn(st);
    return tm && m != null && m + 0.004 < tm.eur ? tm : null;
  };
  /* Entgeltatlas (nur Orientierung): Median für Köchinnen und Köche im Land des Betriebs; null für andere Berufe oder ohne Land */
  R.entgeltatlas = function (st, S) {
    var ea = V.RECHT.entgeltatlasKoch, f = (S && S.firma) || {};
    if (!ea || st.art !== 'fachkraft' || ea.berufe.indexOf(st.berufId) < 0 || !ea.laender[f.land]) return null;
    return { median: ea.laender[f.land], stand: ea.stand, land: f.land, bund: ea.DE };
  };
  /* Vorbelegung aus dem Tarif: nur wenn der Betrieb tarifgebunden ist, der Beruf der Stelle (aus der Berufsliste) zum Gastgewerbe gehört
     und für Land und Beginn ein noch gültiger Wert vorliegt. Fachkraft: nur Berufe mit dreijähriger Ausbildung (dafür steht die Einstiegsgruppe).
     Hat der Betrieb einen bestimmten Tarifvertrag oder Verband gewählt (tarif.id), muss er zum Gastgewerbe dieses Landes gehören –
     bei Haustarif, Systemgastronomie oder einem anderen Tarifgebiet wird nichts vorbelegt. */
  /* Fachkraft ohne Tarifbindung (oder ohne passenden Tarifwert): die Bundesagentur prüft, ob der Lohn dem vergleichbarer
     inländischer Fachkräfte entspricht. Vorbelegt wird der Einstieg Fachkraft laut Tarif Gastgewerbe des Landes als Monatswert
     (auch eine abgelaufene Tabelle – der neue Abschluss liegt nicht darunter). Andere Branchen: keine belastbaren Werte → null. */
  R.pflegeMindest = function (st) {
    var l = V.RECHT.pflege.mindest, d = V.isIso(st.start) ? st.start : V.today(), use = null;
    l.forEach(function (x) { if (x.ab <= d) use = x; });
    return use || l[0];
  };
  R.fkOrientierung = function (st, S) {
    if (!st || st.art !== 'fachkraft') return null;
    if (st.berufId === 'pflegefachmann-pflegefachfrau' || st.berufId === 'pflegefachassistent-pflegefachassistentin') {
      var pm = R.pflegeMindest(st), fk = st.berufId === 'pflegefachmann-pflegefachfrau', hh = fk ? pm.fk : pm.qh, std = st.stunden > 0 ? st.stunden : 40;
      return { eur: Math.ceil(hh * std * 13 / 3 - 1e-6), art: 'monat', quelle: 'pflegemindest', stunde: hh, fk: fk, ab: pm.ab };
    }
    var tm = R.tarifMonat(st, S);
    if (!tm || !(tm.eur > 0)) return null;
    return { eur: Math.ceil(tm.eur), art: 'monat', quelle: 'orientierung', land: tm.th.land, ab: tm.th.ab, status: tm.th.status, alt: !!tm.th.abgelaufen };
  };
  R.tarifVorgabe = function (st, S) {
    if (!S || !R.tarifgebunden(S) || (st.art !== 'fachkraft' && st.art !== 'azubi')) return null;
    var bb = berufVon(st), tf = S.tarif || {};
    if (!bb || bb.g !== 'gastro') return null;
    if (st.art === 'fachkraft' && !(bb.d >= 36)) return null;
    if (tf.grund === 'haus') return null;
    if (tf.id) {
      var e = V.verbandById ? V.verbandById(tf.id) : null, land = (S.firma || {}).land;
      if (!e || e.b !== 'gastro' || e.l.split(',').indexOf(land) < 0 || e.x) return null;
    }
    var th = R.tarifHinweis(st, S);
    if (!th || th.abgelaufen) return null;
    var out = { land: th.land, ab: th.ab, status: th.status, nachwirkung: th.nachwirkung };
    if (st.art === 'azubi') {
      var n = R.jahreAusbildung(st);
      if (th.eur.length < n) return null;
      out.azv = th.eur.slice(0, n);
    } else { out.eur = th.eur; out.art = th.einheit; out.gruppe = th.kurz; }
    return out;
  };
  /* Unterlagen, die der Betrieb beisteuert – nur Punkte, die in amtlichen Listen stehen
     (daten/quet-2026-12-10/2-visa-auslaenderbehoerde.md, Abschnitte 1, 2.4 und 3.1; 1-BA-EzB.md). t = Unterlage, s = Erläuterung */
  R.unterlagen = function (S) {
    var out = [], f = S.firma || {}, sts = S.stellen || [], land = f.land;
    function add(t, s) { out.push({ t: t, s: s || '' }); }
    var azubi = sts.filter(function (x) { return x.art === 'azubi'; });
    var saison = sts.filter(function (x) { return x.art === 'saison'; });
    var fk = sts.filter(function (x) { return x.art === 'fachkraft'; });
    var ap = fk.filter(function (x) { return x.weg === 'anerkennung'; });
    var s81a = azubi.length + fk.length > 0;   /* § 81a AufenthG gilt nicht für § 15d BeschV */
    /* BA, Infoblatt § 15d BeschV: „Gültiger Tarifvertrag“; Fachliche Weisungen Rn. 19c.15d.12 */
    if (saison.length) add('Gültiger Tarifvertrag', 'Für die Saisonkräfte: Die Arbeitsagentur verlangt ihn zum Antrag nach § 15d BeschV.');
    if (azubi.length) {
      /* Botschaft Hanoi, Merkblatt Berufsausbildung (§ 16a AufenthG), Nr. 1 und 2 */
      add('Ausbildungsvertrag im Original', 'Von allen unterschrieben und mit Firmenstempel – so verlangt ihn die Botschaft.');
      if (azubi.some(function (x) { return !x.berufRecht; })) add('Eintragungsbestätigung der Kammer oder Bestätigung der Berufsschule', 'Eines von beiden genügt der Botschaft.');
      /* § 16 Abs. 6 PflBG */
      if (azubi.some(function (x) { return x.berufRecht === 'pflbg'; })) add('Zustimmung der Pflegeschule in Textform', 'Nötig, wenn Sie keine eigene Pflegeschule betreiben (§ 16 Abs. 6 PflBG).');
    }
    if (ap.length) {
      /* Botschaft Hanoi, Merkblatt Anerkennungspartnerschaft; Checkliste Regierung von Mittelfranken (Stand Februar 2026); BA Rn. 16d.2a.7, 16d.2a.17 */
      add('Vereinbarung zur Anerkennungspartnerschaft', 'Von Ihnen und der Fachkraft unterschrieben. Wir bereiten sie vor.');
      add('Nachweis, dass Ihr Betrieb ausbilden oder nachqualifizieren kann', 'Zum Beispiel Ausbildungsberechtigung, Meisterbetrieb oder Eintragung in die Lehrlingsrolle.');
    }
    if (s81a && land === 'BB') {
      /* ZAB Brandenburg (zab.dahme-spreewald.de): „Nachweis über den Unternehmensitz … (HR-Auszug, Gewerberegister u. ä.)“, „Unterlagen zur Wohnsitznahme (Mietvertragsangebot)“ */
      add('Handelsregisterauszug oder Gewerbeanmeldung', 'Brandenburg verlangt im beschleunigten Fachkräfteverfahren den Nachweis des Betriebssitzes im Land.');
      add('Mietvertragsangebot für die Unterkunft', 'Brandenburg verlangt Unterlagen zum künftigen Wohnsitz.');
    }
    if (s81a && land === 'RP') {
      /* ZAB Rheinland-Pfalz (kaiserslautern.de/zab): „Stellenbeschreibung / Nachweis Geschäftsführung (z.B. Gewerbeanmeldung, HR Auszug oder Ähnliches) / Vertretungsberechtigung“ */
      add('Handelsregisterauszug oder Gewerbeanmeldung', 'Rheinland-Pfalz verlangt im beschleunigten Fachkräfteverfahren den Nachweis der Geschäftsführung.');
      add('Nachweis der Vertretungsberechtigung', 'Zum Beispiel über Prokura oder Handlungsvollmacht der Person, die unterschreibt (Rheinland-Pfalz).');
      add('Stellenbeschreibung', 'Rheinland-Pfalz verlangt sie zusätzlich. Wir bereiten sie aus Ihren Angaben vor.');
    }
    if (s81a && (land === 'BY' || land === 'NI') && !String(f.registerNr || '').trim()) {
      /* Checklisten Regierung von Mittelfranken (Stand Februar 2026) und Niedersachsen: Gewerbeanmeldung, falls weder Registereintrag noch Impressum */
      add('Gewerbeanmeldung', (land === 'BY' ? 'Bayern' : 'Niedersachsen') + ' verlangt sie nur, wenn Ihr Betrieb in keinem öffentlichen Register steht und kein Impressum im Internet hat.');
    }
    return out;
  };
  R.probeGrenzen = function (st) {
    if (st.art === 'azubi') {
      if (st.berufRecht === 'pflbg') return { min: V.RECHT.probePflege, max: V.RECHT.probePflege };
      if (st.berufRecht === 'pflfassg') return { min: V.RECHT.probePflegeAssistenz, max: V.RECHT.probePflegeAssistenz };
      return { min: V.RECHT.probeAusbMin, max: V.RECHT.probeAusbMax };
    }
    if (st.art === 'saison') return { min: 0, max: 3 };
    return { min: 0, max: V.RECHT.probeArbeitMax };
  };

  /* Prüfliste einer Stelle. s: ok | err | warn | open. t = Text, p = Rechtsgrundlage */
  R.checks = function (st, S) {
    var out = [], RC = V.RECHT, eur = V.fmtEur;
    function add(k, s, t, p) { out.push({ k: k, s: s, t: t, p: p || '' }); }
    if (!st.art) return out;

    /* Vergütung */
    if (st.art === 'azubi') {
      var n = R.jahreAusbildung(st), m = R.mav(st.start), azv = st.azv || [], alle = true, i;
      for (i = 0; i < n; i++) if (!(azv[i] > 0)) alle = false;
      if (st.berufRecht) {
        add('lohn', alle ? 'ok' : 'open', alle ? 'Ausbildungsvergütung eingetragen' : 'Ausbildungsvergütung', st.berufRecht === 'pflbg' ? '§ 19 PflBG' : '§ 17 PflFAssG');
      } else if (!alle) {
        add('lohn', 'open', 'Ausbildungsvergütung', '§ 17 BBiG');
      } else {
        var unter = false, steigt = true;
        for (i = 0; i < n; i++) {
          if (m.werte[i] != null && azv[i] + 0.004 < m.werte[i]) unter = true;
          if (i > 0 && !(azv[i] > azv[i - 1])) steigt = false;
        }
        if (!steigt) add('lohn', 'err', 'Die Vergütung muss jedes Jahr steigen', '§ 17 Abs. 1 BBiG');
        else if (unter && R.tarifNach3(S)) add('lohn', 'warn', 'Unter der gesetzlichen Mindestvergütung – nur zulässig, wenn Ihr Tarifvertrag das so regelt', '§ 17 Abs. 3 BBiG');
        else if (unter) add('lohn', 'err', 'Unter der gesetzlichen Mindestvergütung (1. Jahr ' + eur(m.werte[0], 0) + ')', '§ 17 Abs. 2 BBiG');
        else add('lohn', 'ok', 'Vergütung über der gesetzlichen Mindestvergütung', '§ 17 BBiG');
      }
      /* Lebensunterhalt für das Visum; kostenlose Unterkunft wird angerechnet */
      var vg = RC.azubiVisum ? R.visumGrenze(S) : null;
      if (alle && vg && azv[0] + 0.004 < vg.brutto && !(st.unterkunft === 'ja' && st.unterkunftKosten === 'frei')) {
        add('visum', 'warn', 'Unter ' + eur(vg.brutto, 0) + ' brutto im 1. Jahr ist für das Visum ein weiterer Nachweis zum Lebensunterhalt nötig, zum Beispiel ein Sperrkonto (' + vg.text + ')', '§ 2 Abs. 3 AufenthG');
      }
      /* Verhältnis Fachkräfte : Auszubildende und Eignung der Ausbilderin/des Ausbilders – nur Berufe nach BBiG/HwO (§ 63 PflBG: BBiG gilt in der Pflege nicht) */
      if (!st.berufRecht) {
        if (st.fachkraefte == null || st.azubisAktuell == null) add('quote', 'open', 'Verhältnis Fachkräfte zu Auszubildenden', '§ 27 Abs. 1 Nr. 2 BBiG');
        else {
          var neuAz = st.anzahl > 0 ? st.anzahl : 1, ges = st.azubisAktuell + neuAz, maxAz = R.azubiMax(st.fachkraefte);
          var fkT = st.fachkraefte + ' ' + V.plural(st.fachkraefte, 'Fachkraft', 'Fachkräften');
          if (ges > maxAz) add('quote', 'warn', ges + ' Auszubildende (' + st.azubisAktuell + ' bestehend, ' + neuAz + ' neu) bei ' + fkT + ' – als angemessen ' + (maxAz === 1 ? 'gilt' : 'gelten') + ' in der Regel höchstens ' + maxAz + '. Die Abweichung muss gegenüber Kammer und Arbeitsagentur begründet werden', '§ 27 Abs. 1 Nr. 2 BBiG, Empfehlung des BIBB');
          else add('quote', 'ok', ges + ' Auszubildende bei ' + fkT + ' – angemessenes Verhältnis', '§ 27 Abs. 1 Nr. 2 BBiG');
        }
        if (st.ausbilderEignung === 'nein') add('aevo', 'warn', 'Ausbildereignung fehlt noch (Prüfung nach AEVO oder Teil IV der Meisterprüfung)', '§ 30 BBiG, AEVO');
        if (st.ausbilderQuali === 'andere' && st.ausbilderEignung !== 'kammer') add('quali', 'warn', 'Fachliche Eignung der Ausbilderin oder des Ausbilders klären', '§ 30 BBiG');
      }
    } else {
      var h = R.stundenlohn(st), ml = R.mindestlohn(st.start);
      if (h == null) add('lohn', 'open', 'Vergütung', '§ 1 MiLoG');
      else if (R.unterMindestlohn(st)) add('lohn', 'err', 'Unter dem gesetzlichen Mindestlohn von ' + eur(ml) + ' je Stunde', '§ 1 MiLoG');
      else add('lohn', 'ok', eur(R.cent(h)) + ' je Stunde – ' + (R.cent(h) > ml ? 'über dem' : 'entspricht dem') + ' Mindestlohn (' + eur(ml) + ')', '§ 1 MiLoG');
    }

    /* Fachkraft: Weg der Qualifikation */
    if (st.art === 'fachkraft') {
      var weg = st.weg || 'ausbildung';
      /* Gastgewerbe: Lohn unter dem Tarif-Einstieg des Landes – gelber Punkt, hält das Absenden nicht auf */
      var ut = R.unterTarif(st, S);
      if (ut) add('untertarif', 'warn', 'Lohn unter dem Tarif-Einstieg im Gastgewerbe ' + V.landName(ut.th.land) + ' (' + V.fmtEurKurz(ut.eur) + ' im Monat) – die Arbeitsagentur kann ablehnen', '§ 39 AufenthG');
      if (weg === 'erfahrung') {
        var jb = R.jahresbrutto(st), gs = RC.berufserfahrene, ps = '§ 6 Abs. 1 BeschV';
        if (jb == null) add('schwelle', 'open', 'Gehaltsschwelle für Berufserfahrene', ps);
        else if (jb + 0.004 >= gs.jahr) add('schwelle', 'ok', eur(jb, 0) + ' im Jahr – erreicht die Gehaltsschwelle für Berufserfahrene (' + eur(gs.jahr, 0) + ', Stand ' + gs.stand + ')', ps);
        else if (R.tarifgebunden(S)) add('schwelle', 'warn', 'Unter der Gehaltsschwelle für Berufserfahrene (' + eur(gs.jahr, 0) + ' im Jahr, Stand ' + gs.stand + ') – nur zulässig, weil Ihr Betrieb tarifgebunden ist und nach Tarif zahlt', ps);
        else add('schwelle', 'err', 'Unter der Gehaltsschwelle für Berufserfahrene von ' + eur(gs.jahr, 0) + ' im Jahr (Stand ' + gs.stand + ')', ps);
        /* BA, Fachliche Weisungen Rn. 19c.6.1: nur Beschäftigungen im nicht reglementierten Bereich */
        if (R.erlaubnis(st)) add('regl6', 'warn', 'Der Weg über Berufserfahrung ist nur in Berufen ohne Berufsausübungserlaubnis möglich', '§ 6 BeschV');
      }
      if (weg === 'anerkennung') {
        /* § 16d Abs. 3 AufenthG, § 2a BeschV; BA Rn. 16d.2a.7, 16d.2a.13, 16d.2a.17; Merkblatt der Botschaft Hanoi */
        add('ap1', 'warn', 'Anerkennungspartnerschaft: Zusatzblatt A zur Erklärung zum Beschäftigungsverhältnis', '§ 16d Abs. 3 AufenthG');
        add('ap2', 'warn', 'Anerkennungspartnerschaft: Vereinbarung zwischen Betrieb und Fachkraft', '§ 16d Abs. 3 Nr. 3 AufenthG');
        add('ap3', 'warn', 'Anerkennungspartnerschaft: Nachweis, dass der Betrieb für Ausbildung oder Nachqualifizierung geeignet ist', '§ 16d Abs. 3 Nr. 4 AufenthG');
        add('ap4', 'warn', 'Anerkennungspartnerschaft: gegebenenfalls Weiterbildungsplan', '§ 16d Abs. 3 AufenthG');
      }
    }

    /* Arbeitszeit */
    if (!(st.stunden > 0)) add('zeit', 'open', 'Arbeitszeit', '§ 3 ArbZG');
    else if (st.stunden > RC.azMaxWoche) add('zeit', 'err', 'Mehr als ' + RC.azMaxWoche + ' Stunden je Woche sind nicht zulässig', '§ 3 ArbZG');
    else if (st.art === 'saison' && st.stunden < RC.s15d.minStunden) add('zeit', 'err', 'Mindestens ' + RC.s15d.minStunden + ' Stunden je Woche erforderlich', '§ 15d BeschV');
    else add('zeit', 'ok', V.fmtNum(st.stunden, st.stunden % 1 ? 1 : 0) + ' Stunden je Woche', st.art === 'saison' ? '§ 15d BeschV' : '§ 3 ArbZG');

    /* Urlaub */
    var umin = R.urlaubMin(st.tage);
    if (st.urlaub == null || !st.tage) add('urlaub', 'open', 'Urlaub', '§ 3 BUrlG');
    else if (st.urlaub < umin) add('urlaub', 'err', 'Unter dem gesetzlichen Mindesturlaub von ' + umin + ' Arbeitstagen', '§ 3 BUrlG');
    else add('urlaub', 'ok', st.urlaub + ' Arbeitstage Urlaub (Minimum ' + umin + ')', '§ 3 BUrlG');

    /* Probezeit */
    var g = R.probeGrenzen(st), pp = st.art === 'azubi' ? (st.berufRecht === 'pflbg' ? '§ 20 PflBG' : st.berufRecht === 'pflfassg' ? '§ 18 PflFAssG' : '§ 20 BBiG') : (st.art === 'saison' || st.befristet ? '§ 15 Abs. 3 TzBfG' : '§ 622 Abs. 3 BGB');
    if (st.probezeit == null) add('probe', 'open', 'Probezeit', pp);
    else if (st.probezeit < g.min || st.probezeit > g.max) {
      add('probe', 'err', g.min === g.max ? 'Die Probezeit beträgt ' + g.min + ' Monate' : 'Probezeit: ' + g.min + ' bis ' + g.max + ' Monate zulässig', pp);
    } else add('probe', 'ok', 'Probezeit ' + st.probezeit + ' ' + V.plural(st.probezeit, 'Monat', 'Monate'), pp);

    /* Kurzzeitige Beschäftigung */
    if (st.art === 'saison') {
      if (!st.saisonMonate) add('dauer', 'open', 'Dauer', '§ 15d BeschV');
      else if (st.saisonMonate > RC.s15d.maxMonate) add('dauer', 'err', 'Höchstens ' + RC.s15d.maxMonate + ' Monate innerhalb von 12 Monaten', '§ 15d BeschV');
      else add('dauer', 'ok', st.saisonMonate + ' ' + V.plural(st.saisonMonate, 'Monat', 'Monate') + ' (höchstens ' + RC.s15d.maxMonate + ')', '§ 15d BeschV');
      if (!S.tarif || !S.tarif.gilt) add('tarif', 'open', 'Tarifbindung', '§ 15d BeschV');
      else if (R.tarifgebunden(S)) add('tarif', 'ok', 'Betrieb ist tarifgebunden', '§ 15d BeschV');
      else add('tarif', 'warn', 'Tarifbindung fehlt oder ist offen – Voraussetzung für diese Stelle', '§ 15d BeschV');
      add('reise', st.reisekosten ? 'ok' : 'open', st.reisekosten ? 'Reisekosten trägt der Betrieb' : 'Reisekosten', '§ 15d Abs. 2 Nr. 3 BeschV');
      /* Hat der Betrieb in den letzten 12 Monaten schon Saisonkräfte beschäftigt (vorSaison, vorMonate), kann mit dem neuen Einsatz die Grenze überschritten sein */
      if (st.vorSaison === 'ja' && st.vorMonate > 0 && st.saisonMonate > 0 && st.vorMonate + st.saisonMonate > RC.s15d.betriebMonate) {
        var rest = Math.max(0, RC.s15d.betriebMonate - st.vorMonate);
        add('zehn', 'warn', 'Bisher ' + st.vorMonate + ' Monate und jetzt ' + st.saisonMonate + ' Monate geplant – zusammen ' + (st.vorMonate + st.saisonMonate) + ' Monate. Erlaubt sind höchstens ' + RC.s15d.betriebMonate + ' Monate innerhalb von 12 Monaten. Möglich wären für die neuen Saisonkräfte höchstens ' + rest + ' Monate, oder ein späterer Beginn. Wir klären das gemeinsam mit Ihnen', '§ 15d Abs. 2 Nr. 4 BeschV');
      } else add('zehn', st.zehnMonate ? 'ok' : 'open', st.zehnMonate ? 'Im Betrieb höchstens ' + RC.s15d.betriebMonate + ' von 12 Monaten' : 'Höchstens ' + RC.s15d.betriebMonate + ' von 12 Monaten im Betrieb', '§ 15d Abs. 2 Nr. 4 BeschV');
      if (st.ernte === 'ja') add('ernte', 'warn', 'Erntehelfer in der Landwirtschaft fallen nicht unter diese Regelung', '§ 15d BeschV');
    }
    return out;
  };
  R.hatFehler = function (st, S, keys) {
    return R.checks(st, S).some(function (c) { return c.s === 'err' && (!keys || keys.indexOf(c.k) >= 0); });
  };
})();
