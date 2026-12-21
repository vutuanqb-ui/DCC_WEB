/* BẢN TIẾNG ĐỨC — dựng tự động bởi ma-de/dung_de.py từ assets/cong-cu.js và noi-dung/de/dich-lo-*.json. KHÔNG sửa tay tệp này. */
/* DCC — ba công cụ chạy hoàn toàn trong trình duyệt, không gửi gì đi đâu:
   (1) "Bạn hợp diện nào?" (2) bộ tính học phí (3) khoảng cách tới trung tâm.
   Dữ kiện chép từ noi-dung/duong-sang-duc.md, hoc-phi.md, hoc-tai-dcc.md. Sửa số ở đây khi anh Vũ duyệt. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var CHO = function (t) { return '<mark class="cho">⟦' + t + '⟧</mark>'; };

  function nhomChon(khoi, khiDoi) {
    var gt = {};
    $$('.cc-chon', khoi).forEach(function (n) {
      n.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) return;
        $$('button', n).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        gt[n.getAttribute('data-nhom')] = b.getAttribute('data-v');
        khiDoi(gt);
      });
    });
    return gt;
  }

  /* ---------- (1) Bạn hợp diện nào? ---------- */
  var cd = $('#cc-dien');
  if (cd) {
    var kq = $('.cc-kq', cd);
    nhomChon(cd, function (g) {
      if (!g.bang || !g.tieng || !g.tuoi) return;
      var t = +g.tieng, duoc = [], khong = [];
      var canB1 = t >= 3 ? 'Sie haben bereits Niveau B1. Bitte beachten Sie: Das Zertifikat darf bei Antragstellung nicht älter als 12 Monate sein.' :
        (t === 0 ? 'Für den Antrag ist ein Deutschzertifikat B1 erforderlich. Wenn Sie bei A1 beginnen, dauert der Weg bis B1 etwa 7 bis 9 Monate.' : 'Für den Antrag ist ein Deutschzertifikat B1 erforderlich; Sie lernen einfach ab Ihrem aktuellen Niveau weiter.');
      if (g.tuoi === 'u18') {
        kq.innerHTML = '<small>Unsere Empfehlung für Sie</small><p>Das DCC nimmt Lernende ab 18 Jahren auf. Schülerinnen und Schüler der 11. und 12. Klasse können in den Sommerferien in einem A1-Kurs erste Erfahrungen mit Deutsch sammeln, sofern in diesem Sommer ein Kurs stattfindet. Wer in der 12. Klasse ist, kann sich vorab einen Platz reservieren und gleich nach den Abschlussprüfungen beginnen.</p><a class="nut chinh" href="#cap-ba">Zum Bereich für Schülerinnen und Schüler</a>';
        kq.hidden = false; return;
      }
      var coBang = g.bang === 'nghe' || g.bang === 'dh';
      if (coBang) {
        duoc.push(['tho-lanh-nghe', 'Fachkräfte ' + (g.bang === 'dh' ? '§ 18b' : '§ 18a'),
          'Mit Ihrem ' + (g.bang === 'dh' ? 'Hochschulabschluss' : 'Berufsabschluss') + ' ist dies der Weg, den Sie sich zuerst ansehen sollten. Sie benötigen einen Arbeitsvertrag in Deutschland und einen in Deutschland anerkannten oder vergleichbaren Abschluss. Für den Visumantrag ist kein Deutschzertifikat vorgeschrieben, doch deutsche Betriebe erwarten in der Regel, dass Sie sich auf Deutsch verständigen können.' +
          (g.tuoi === '45' ? ' Wer ab 45 Jahren erstmals einen Antrag stellt, braucht ein Gehalt von mindestens 55.770 € pro Jahr (Stand 2026) oder muss eine angemessene Altersversorgung nachweisen.' : '')]);
      } else khong.push('Fachkräfte § 18a, § 18b: Dieser Weg setzt einen Berufs-, College- oder Hochschulabschluss voraus.');
      if (g.bang !== 'chua') duoc.push(['hoc-nghe', 'Ausbildung § 16a', 'Mit Ihrem Oberschulabschluss steht Ihnen dieser Weg offen. ' + canB1]);
      else khong.push('Ausbildung § 16a und Ausbildungsplatzsuche § 17: Beide Wege setzen einen Oberschulabschluss voraus.');
      if (g.bang !== 'chua') {
        if (g.tuoi === '18' || g.tuoi === '27') duoc.push(['visa-17', 'Ausbildungsplatzsuche in Deutschland § 17', 'Mit unter 35 Jahren liegen Sie innerhalb der gesetzlichen Altersgrenze. ' + canB1 + ' Außerdem benötigen Sie ein Sperrkonto mit 1.091 € für jeden Monat in Deutschland oder die Verpflichtungserklärung einer Person in Deutschland.']);
        else khong.push('Ausbildungsplatzsuche § 17: Das Gesetz sieht diesen Weg nur für Personen unter 35 Jahren vor.');
      }
      duoc.push(['khoa-tieng', 'Sprachkurs in Deutschland § 16f', 'Das Gesetz stellt keine Anforderungen an den Abschluss und verlangt kein Deutschzertifikat. Sie benötigen einen Finanzierungsnachweis über 1.091 € für jeden Monat in Deutschland.']);
      duoc.push(['thoi-vu', 'Kurzzeitige Beschäftigung (bis zu 8 Monate) § 15d', 'Für diesen Weg brauchen Sie keinen Berufsabschluss, und auch für den Antrag wird kein Deutschzertifikat verlangt. Nach Vertragsende kehren Sie in Ihr Heimatland zurück; eine Verlängerung in Deutschland ist nicht vorgesehen.']);
      if (g.tuoi === '18') duoc.push(['au-pair', 'Au Pair', t >= 1 ? 'Sie sind mindestens 18 und noch nicht 27 Jahre alt und sprechen bereits Deutsch auf mindestens A1-Niveau.' : 'Sie sind mindestens 18 und noch nicht 27 Jahre alt. Für das Programm brauchen Sie Deutsch auf A1-Niveau.']);
      else khong.push('Au Pair: Das Programm richtet sich an Personen von 18 bis unter 27 Jahren.');
      var h = '<small>Unsere Empfehlung für Sie · Wege, für die Sie nach deutschem Recht die Voraussetzungen erfüllen</small><ul>' + duoc.map(function (d) {
        return '<li><b><a class="lk" style="min-height:0" href="#' + d[0] + '">' + d[1] + '</a></b><br>' + d[2] + '</li>';
      }).join('') + '</ul>';
      if (khong.length) h += '<p><b>Nach deutschem Recht kommen diese Wege für Sie derzeit nicht infrage:</b></p><ul>' + khong.map(function (k) { return '<li>' + k + '</li>'; }).join('') + '</ul>';
      h += '<p style="font-size:13px">Dieses Ergebnis ist eine Orientierung auf Grundlage der hier genannten Voraussetzungen und ersetzt keine Beratung. Jeder Betrieb und jeder Vertrag kann zusätzliche Anforderungen stellen.</p><a class="nut chinh" href="../dat-lich-tu-van/">Ergebnis mit dem Beratungsteam besprechen</a>';
      kq.innerHTML = h; kq.hidden = false;
    });
  }

  /* ---------- (2) Bộ tính học phí ---------- */
  var hp = $('#cc-hoc-phi');
  if (hp) {
    var TEN = ['Keine Vorkenntnisse', 'A1', 'A2', 'B1', 'B2'];
    var GIA = [0, 15, 15, 15, 20]; // triệu đồng cho từng trình độ A1, A2, B1, B2 [tệp 3]
    var TG = { '0-1': ['etwa 3 Monate', 3, 3], '0-2': ['etwa 4 bis 6 Monate', 4, 6], '0-3': ['etwa 7 bis 9 Monate', 7, 9], '3-4': ['etwa 3 bis 3,5 Monate', 3, 3.5], '0-4': ['etwa 10 bis 12,5 Monate', 10, 12.5],
      /* các chặng giữa: anh Vũ duyệt 21/12/2026 */
      '1-2': ['etwa 2 bis 3 Monate', 2, 3], '1-3': ['etwa 4 bis 6 Monate', 4, 6], '2-3': ['etwa 3 Monate', 3, 3], '1-4': ['etwa 7 bis 9,5 Monate', 7, 9.5], '2-4': ['etwa 6 bis 6,5 Monate', 6, 6.5] };
    var GHI = { '0-3': 'Die Kursgebühr umfasst die Lehrbücher und einen Monat Prüfungstraining mit Modelltests.', '3-4': 'Die Prüfungsvorbereitung ist in der Kursgebühr inbegriffen, die Lehrbücher nicht.' };
    var kq2 = $('.cc-kq', hp), dich = $('[data-nhom="dich"]', hp);
    var so = function (x) { return String(x).replace('.', ','); };
    nhomChon(hp, function (g) {
      if (g.dau != null) $$('button', dich).forEach(function (b) {
        var khoa = +b.getAttribute('data-v') <= +g.dau; b.disabled = khoa;
        if (khoa && b.getAttribute('aria-pressed') === 'true') { b.setAttribute('aria-pressed', 'false'); delete g.dich; }
      });
      if (g.dau == null || g.dich == null || g.ktx == null) { kq2.hidden = true; return; }
      var a = +g.dau, b = +g.dich, tong = 0, i;
      for (i = a + 1; i <= b; i++) tong += GIA[i];
      var k = a + '-' + b, tg = TG[k];
      var h = '<small>Ihre Kursgebühr · ' + (a === 0 ? 'Anfängerniveau' : 'Niveau ' + TEN[a]) + ' → ' + TEN[b] + '</small><div class="so-lon">' + tong + ' Mio. VND</div>';
      h += '<p>Voraussichtliche Lerndauer: ' + (tg ? tg[0] : '') + '. ' + (GHI[k] || '') + '</p>';
      if (b === 4 && a < 3) h += '<p>Die Kursgebühr bis B2 setzt sich aus den Gebühren der noch fehlenden Niveaus und dem B2-Kurs für 20 Mio. VND zusammen (Lehrbücher für den B2-Kurs nicht inbegriffen).</p>';
      if (g.ktx === '1') {
        h += '<p>Wohnheim: 500.000 VND pro Monat, Strom und Wasser inklusive.' + (tg ? ' Bei ' + so(tg[1]) + (tg[1] !== tg[2] ? ' bis ' + so(tg[2]) : '') + ' Monaten Aufenthalt sind das insgesamt ' + so(tg[1] * 0.5) + (tg[1] !== tg[2] ? ' bis ' + so(tg[2] * 0.5) : '') + ' Mio. VND.' : ' Die Gesamtkosten richten sich nach der Zahl der Lernmonate.') + '</p>';
      }
      h += '<p style="font-size:13px">Die Prüfungsgebühr ist in diesem Betrag nicht enthalten; Sie bezahlen sie direkt an den Prüfungsanbieter.</p><a class="nut chinh" href="../dat-lich-tu-van/">Mit diesem Ergebnis einen Beratungstermin vereinbaren</a>';
      kq2.innerHTML = h; kq2.hidden = false;
    });
  }

  /* ---------- (3) Khoảng cách tới trung tâm ---------- */
  var cdg = $('#cc-duong');
  if (cdg) {
    var NOI = [['Flughafen Đồng Hới', 5, '7 Minuten'], ['Hoàn Lão', 6, '8 Minuten'], ['Stadtzentrum Đồng Hới', 11, '15 bis 20 Minuten'], ['Bảo Ninh', 14, '25 Minuten'], ['Thanh Trạch', 19, '25 Minuten'], ['Quán Hàu', 20, '25 Minuten'], ['Hưng Trạch', 24, '30 Minuten'], ['Ba Đồn', 33, '45 Minuten'], ['Roòn, Quảng Đông', 40, '50 Minuten'], ['Phong Nha', 41, '55 Minuten'], ['Vạn Ninh', 41, '50 Minuten'], ['Kiến Giang', 50, '1 Stunde'], ['Sen Thủy', 60, '1 Stunde 5 Minuten'], ['Tiến Hóa', 62, ''], ['Hồ Xá', 76, ''], ['Đồng Lê', 90, ''], ['Kỳ Anh', 92, ''], ['Quy Đạt', 98, ''], ['Đông Hà', 115, ''], ['Hà Tĩnh (Stadt)', 167, ''], ['Huế', 186, ''], ['Vinh', 200, ''], ['Đà Nẵng', 290, '']];
    var sel = $('#noi-o'), kq3 = $('.cc-kq', cdg);
    NOI.forEach(function (n, i) { var o = document.createElement('option'); o.value = i; o.textContent = n[0]; sel.appendChild(o); });
    sel.addEventListener('change', function () {
      if (sel.value === '') { kq3.hidden = true; return; }
      var n = NOI[+sel.value];
      var loi = n[1] < 10 ? 'Eine gut machbare Strecke für die tägliche Hin- und Rückfahrt.' : n[1] < 30 ? 'Sie können täglich pendeln oder im Wohnheim wohnen – das macht den Lernalltag bequemer.' : n[1] <= 60 ? 'Wir empfehlen, unter der Woche im Wohnheim zu wohnen und am Wochenende nach Hause zu fahren.' : 'Das Wohnheim in der Nähe der Unterrichtsräume ist für Sie die praktischste Unterkunft.';
      kq3.innerHTML = '<small>Ab ' + n[0] + ' zum DCC</small><div class="so-lon">etwa ' + n[1] + ' km</div><p>' + (n[2] ? 'Fahrzeit etwa ' + n[2] + '. ' : '') + loi + '</p>' + (n[1] >= 10 ? '<a class="lk" href="#ky-tuc-xa">Wohnheim ansehen</a>' : '');
      kq3.hidden = false;
    });
  }
})();
