/* DCC · Bereich für Betriebe – wohin „Absenden“ und „Gespräch anfragen“ die Angaben schicken.
     url:    Endpunkt der DCC-Webseite, der beide Arten annimmt: { loai: 'hen' | 'ho-so', … } (Vercel-Funktion api/doanh-nghiep.js).
     email:  leer lassen. Wenn gesetzt, öffnet sich nach dem Absenden zusätzlich eine E-Mail mit der Zusammenfassung.
   Vorschau auf dem eigenen Rechner (127.0.0.1, localhost): Es wird nichts gesendet, außer die Adresse enthält ?gui
   (die Angaben liegen dann zum Prüfen in window.__dccDnGui). */
(function () {
  'use strict';
  var V = window.DCCB = window.DCCB || {};
  V.SENDEN = { url: '/api/doanh-nghiep', email: '' };
})();
