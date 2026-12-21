/* DCC · Bereich für Betriebe – Wörterbuch Deutsch → Vietnamesisch für die Oberfläche (benutzt von sprache.js).
   text:   ganzer deutscher Text (genau wie im Quelltext, ohne Leerzeichen am Rand) → Vietnamesisch
   muster: Texte mit eingesetzten Werten. P('… {} …', '… {1} …'):  {} beliebig · {n} Zahl · {e} Betrag in € · {d} Datum TT.MM.JJJJ
           in der Übersetzung: {1} = Wert unverändert, {t1} = Wert selbst übersetzt (z. B. ein Berufsname)
   ort:    Übersetzungen, die nur an einer Stelle der Seite gelten (CSS-Selektor)
   Nicht übersetzt werden: Gesetzesangaben (§ …), Namen der Bundesländer, Namen von Tarifverträgen und Verbänden, Eingaben des Betriebs.
   Feste Begriffe: Fachkraft = thợ lành nghề · Auszubildende/r = học viên học nghề · Saisonkraft = lao động thời vụ · Betrieb = doanh nghiệp ·
   Betriebsnummer = mã số cơ sở · Tarifvertrag = thoả ước lương (Tarif) · Arbeitsagentur = Sở Lao động Đức · Ausländerbehörde = Sở Ngoại kiều ·
   Botschaft = Đại sứ quán · Kammer = Phòng nghề (IHK/HWK) · Ausbilder/in = người đào tạo · Probezeit = thử việc ·
   Kündigungsfrist = thời hạn báo nghỉ việc · Bruttolohn = lương gộp (brutto) · Unterkunft = chỗ ở · Verpflegung = bữa ăn ·
   Steuerbüro = văn phòng thuế · Geschäftsführer/in = giám đốc · Inhaber/in = chủ cơ sở · Impressum = trang Impressum */
(function () {
  'use strict';
  var V = window.DCCB = window.DCCB || {};

  var MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  var MONRE = '(' + MON.join('|') + ')';
  var monNr = function (name) { return MON.indexOf(name) + 1; };

  var muster = [];
  function P(de, vi) {
    var re = de.replace(/[.*+?^$()|[\]\\]/g, '\\$&')
      .replace(/\{n\}/g, '(\\d+(?:,\\d+)?)').replace(/\{e\}/g, '([\\d.]+(?:,\\d+)? €)').replace(/\{d\}/g, '(\\d\\d\\.\\d\\d\\.\\d{4})')
      .replace(/\{\}/g, '([^·]+?)');
    muster.push([new RegExp('^' + re + '$'), vi]);
  }
  function X(re, vi) { muster.push([re, vi]); }

  var text = {
    /* ---------- Rahmen (index.html) ---------- */
    'Zum Formular springen': 'Chuyển tới biểu mẫu',
    'Unternehmensdaten': 'Dữ liệu doanh nghiệp',
    'Selbstauskunft': 'Bản tự khai',
    'Testversion': 'Bản thử',
    'Fortschritt': 'Tiến độ',
    'Fragen?': 'Cần hỗ trợ?',
    'Impressum': 'Impressum (thông tin pháp lý)',
    'Datenschutz': 'Bảo vệ dữ liệu',
    'Ihre Unterlagen': 'Hồ sơ sẽ lập',
    'Gespeichert': 'Đã lưu',
    /* ---------- Bereich für Betriebe im Erscheinungsbild des DCC (21.12.2026) ---------- */
    "Zum Inhalt springen": "Chuyển tới nội dung",
    "Bereich für Betriebe in Deutschland": "Dành cho doanh nghiệp tại Đức",
    "Telefon und Zalo": "Điện thoại và Zalo",
    "Sprachzentrum für Deutsch · Vietnam": "Trung tâm Kết nối Ngôn ngữ Đức · Việt Nam",
    "Deutsch Connect Center – zur Startseite": "Deutsch Connect Center – về trang chủ",
    "Zur Startseite": "Về trang chủ",
    "Website": "Địa chỉ trang web",
    "Standort": "Địa điểm",
    "Quảng Trị, Vietnam": "Quảng Trị, Việt Nam",
    "Das Deutsch Connect Center ist ein Sprachzentrum in Vietnam. Wir unterrichten Deutsch, bereiten Bewerberinnen und Bewerber vor und bringen sie mit Betrieben in Deutschland zusammen. Wir sind keine Behörde und kein Personaldienstleister in Deutschland.": "Deutsch Connect Center là trung tâm tiếng Đức tại Việt Nam. Chúng tôi giảng dạy tiếng Đức, chuẩn bị chu đáo cho các ứng viên và kết nối các bạn với doanh nghiệp tại Đức. DCC không phải cơ quan nhà nước và không phải công ty cung ứng nhân sự tại Đức.",
    "Unverbindliche Orientierung, keine Rechtsberatung. Rechtsstand 12/2026. Über Zustimmung und Visum entscheiden allein die deutschen Behörden.": "Thông tin chỉ để tham khảo, không ràng buộc và không phải tư vấn pháp lý. Căn cứ pháp lý cập nhật tháng 12/2026. Việc chấp thuận và cấp thị thực do cơ quan chức năng Đức quyết định.",
    "Unverbindliche Orientierung, keine Rechtsberatung. Stand 12/2026. Über Zustimmung und Visum entscheiden allein die deutschen Behörden.": "Thông tin chỉ để tham khảo, không ràng buộc và không phải tư vấn pháp lý. Cập nhật tháng 12/2026. Việc chấp thuận và cấp thị thực do cơ quan chức năng Đức quyết định.",
    "Unverbindliche Orientierung, keine Rechtsberatung. Über Zustimmung und Visum entscheiden allein die deutschen Behörden.": "Thông tin chỉ để tham khảo, không ràng buộc và không phải tư vấn pháp lý. Việc chấp thuận và cấp thị thực do cơ quan chức năng Đức quyết định.",
    "Datenschutzhinweis": "Thông tin bảo vệ dữ liệu",
    "Datenschutzhinweis lesen": "Đọc thông tin bảo vệ dữ liệu",
    "Stand Ihrer Angaben": "Tiến độ thông tin",
    "Für Betriebe in Deutschland": "Dành cho doanh nghiệp tại Đức",
    "Auszubildende und Fachkräfte aus Vietnam – sprachlich vorbereitet, persönlich begleitet.": "Học viên học nghề và lao động lành nghề từ Việt Nam – vững tiếng Đức, được đồng hành tận tâm.",
    "Das Deutsch Connect Center (DCC) unterrichtet in Vietnam Deutsch von A1 bis B2 und bereitet Bewerberinnen und Bewerber auf Ausbildung und Arbeit in Deutschland vor. Sie sprechen direkt mit dem Zentrum, das die Menschen unterrichtet und kennt.": "Deutsch Connect Center (DCC) giảng dạy tiếng Đức từ A1 đến B2 tại Việt Nam và chuẩn bị bài bản cho các ứng viên trước hành trình học nghề và làm việc tại Đức. Quý doanh nghiệp trao đổi trực tiếp với chính trung tâm đã đào tạo và hiểu rõ từng học viên.",
    "Gespräch vereinbaren": "Hẹn một buổi trao đổi",
    "Sie nennen uns Betrieb, Berufe und Kontakt. Wir melden uns und besprechen mit Ihnen, welche Bewerberinnen und Bewerber passen.": "Quý doanh nghiệp cho chúng tôi biết tên doanh nghiệp, ngành nghề cần tuyển và cách liên hệ. DCC sẽ liên hệ lại và cùng trao đổi để tìm những ứng viên phù hợp.",
    "Fünf Angaben, etwa zwei Minuten": "Năm thông tin, khoảng hai phút",
    "Unverbindlich": "Không ràng buộc",
    "Gehalt und Voraussetzungen prüfen": "Tham khảo mức lương và điều kiện",
    "Für Auszubildende, Fachkräfte und Saisonkräfte: Sie sehen sofort, welche Vergütung die Behörden erwarten und was sonst gilt.": "Dành cho học nghề, lao động lành nghề và lao động thời vụ. Quý doanh nghiệp thấy ngay mức lương cơ quan Đức chấp thuận và các điều kiện cần đáp ứng.",
    "Tarif- und Mindestwerte für alle 16 Länder": "Mức lương thoả ước và mức tối thiểu của cả 16 bang",
    "Bleibt in Ihrem Browser, bis Sie absenden": "Chỉ nằm trong trình duyệt cho tới khi bấm gửi",
    "Jetzt prüfen": "Tham khảo ngay",
    "Weitermachen, wo Sie aufgehört haben": "Tiếp tục từ chỗ đang điền dở",
    "Unverbindliche Orientierung: Sie sehen sofort, welche Vergütung und welche Voraussetzungen gelten. Ihre Angaben bleiben in Ihrem Browser, bis Sie sie absenden – Sie können also auch nur ausprobieren.": "Công cụ tham khảo, không ràng buộc. Quý doanh nghiệp thấy ngay mức lương và các điều kiện áp dụng. Thông tin chỉ nằm trong trình duyệt cho tới khi bấm gửi, vì vậy có thể điền thử để xem trước.",
    "Wird nur auf diesem Gerät gespeichert – Sie können jederzeit unterbrechen": "Chỉ lưu trên thiết bị này, có thể dừng lại bất cứ lúc nào",
    "Hilfreich: Ihre Betriebsnummer (steht auf jeder Lohnabrechnung)": "Nên chuẩn bị sẵn mã số cơ sở (Betriebsnummer), có trên mọi bảng lương",
    "Zurück zur Auswahl": "Quay lại trang lựa chọn",
    "Lernen wir uns kennen": "Rất mong được làm quen với Quý doanh nghiệp",
    "Fünf Angaben genügen. Wir melden uns per E-Mail oder Telefon und vereinbaren mit Ihnen einen Termin für ein Gespräch.": "Chỉ cần năm thông tin. DCC sẽ liên hệ qua e-mail hoặc điện thoại để hẹn một buổi trao đổi thuận tiện cho Quý doanh nghiệp.",
    "z. B. Gasthaus Linde GmbH": "ví dụ Gasthaus Linde GmbH",
    "In welchen Berufen oder Branchen möchten Sie Auszubildende oder Fachkräfte aufnehmen?": "Quý doanh nghiệp muốn nhận học viên học nghề hoặc lao động lành nghề ở những ngành nghề nào?",
    "z. B. Koch/Köchin, Hotelfachleute": "ví dụ đầu bếp (Koch/Köchin), nhân viên khách sạn (Hotelfachleute)",
    "Häufige Berufe – antippen zum Hinzufügen:": "Các ngành thường gặp, bấm để thêm vào:",
    "Häufige Berufe": "Các ngành thường gặp",
    "Restaurant/Service": "Nhà hàng, phục vụ (Restaurant/Service)",
    "Hotel": "Khách sạn (Hotel)",
    "Pflege": "Điều dưỡng (Pflege)",
    "Bäckerei": "Tiệm bánh (Bäckerei)",
    "Verkauf": "Bán hàng (Verkauf)",
    "Handwerk/Technik": "Thủ công, kỹ thuật (Handwerk/Technik)",
    "Ansprechpartner/in und Nachricht": "Người liên hệ và lời nhắn",
    "Ansprechpartner/in": "Người liên hệ",
    "Ihre Nachricht": "Lời nhắn",
    "z. B. gewünschter Beginn, Anzahl, Fragen": "ví dụ thời gian muốn bắt đầu, số lượng, câu hỏi",
    "Bitte dieses Feld leer lassen": "Xin để trống ô này",
    "Ich bin einverstanden, dass das Deutsch Connect Center (DCC) meine Angaben verwendet, um mit mir Kontakt aufzunehmen und unseren Betrieb mit passenden Auszubildenden und Fachkräften aus Vietnam zusammenzubringen. Ich kann diese Einwilligung jederzeit widerrufen.": "Tôi đồng ý để Deutsch Connect Center (DCC) dùng thông tin này để liên hệ với tôi và giúp doanh nghiệp chúng tôi kết nối với học viên, người lao động phù hợp từ Việt Nam. Tôi có thể rút lại sự đồng ý này bất cứ lúc nào.",
    "Ich bin einverstanden, dass das Deutsch Connect Center (DCC) diese Angaben verwendet, um mit mir Kontakt aufzunehmen und unseren Betrieb mit passenden Auszubildenden und Fachkräften aus Vietnam zusammenzubringen. Ich kann diese Einwilligung jederzeit widerrufen.": "Tôi đồng ý để Deutsch Connect Center (DCC) dùng những thông tin này để liên hệ với tôi và giúp doanh nghiệp chúng tôi kết nối với học viên, người lao động phù hợp từ Việt Nam. Tôi có thể rút lại sự đồng ý này bất cứ lúc nào.",
    "Gespräch anfragen": "Gửi yêu cầu hẹn trao đổi",
    "An das DCC senden": "Gửi tới DCC",
    "Zu viele Abfragen in kurzer Zeit. Bitte versuchen Sie es in einigen Minuten erneut – oder tragen Sie die Angaben selbst ein.": "Có quá nhiều lượt tra cứu trong thời gian ngắn. Xin thử lại sau ít phút hoặc tự điền thông tin.",
    "Nicht erlaubt.": "Không được phép.",
    "Erneut senden": "Gửi lại",
    "Wird gesendet …": "Đang gửi …",
    "Bitte den Namen Ihres Betriebs eintragen.": "Xin điền tên doanh nghiệp.",
    "Bitte mindestens einen Beruf oder eine Branche nennen.": "Xin nêu ít nhất một nghề hoặc một ngành.",
    "Diese Telefonnummer sieht unvollständig aus.": "Số điện thoại này có vẻ chưa đầy đủ.",
    "Ohne Ihre Einwilligung können wir die Anfrage nicht entgegennehmen.": "Khi chưa có sự đồng ý của Quý doanh nghiệp, chúng tôi chưa thể tiếp nhận yêu cầu này.",
    "Ohne Ihre Einwilligung können wir die Angaben nicht entgegennehmen.": "Khi chưa có sự đồng ý của Quý doanh nghiệp, chúng tôi chưa thể tiếp nhận các thông tin này.",
    "Ihre Anfrage konnte gerade nicht übertragen werden. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut. Ihre Angaben bleiben erhalten.": "Yêu cầu chưa gửi được. Xin kiểm tra kết nối mạng rồi thử lại. Thông tin đã điền vẫn được giữ nguyên.",
    "Oder erreichen Sie uns direkt über Telefon oder Zalo: +84 767 78 78 79.": "Hoặc liên hệ trực tiếp với chúng tôi qua điện thoại, Zalo: +84 767 78 78 79.",
    "Ihre Anfrage ist bei uns angekommen.": "Chúng tôi đã nhận được yêu cầu của Quý doanh nghiệp.",
    "Nächste Schritte": "Các bước tiếp theo",
    "Wir melden uns bei Ihnen": "DCC sẽ liên hệ với Quý doanh nghiệp",
    "per E-Mail oder Telefon und schlagen einen Termin für ein Gespräch vor.": "qua e-mail hoặc điện thoại để đề xuất thời gian cho buổi trao đổi.",
    "Im Gespräch klären wir Ihren Bedarf": "Cùng làm rõ nhu cầu trong buổi trao đổi",
    "Berufe, Beginn, Vergütung und Unterkunft – und welche Bewerberinnen und Bewerber passen.": "Ngành nghề, thời gian bắt đầu, mức lương, chỗ ở và những ứng viên phù hợp.",
    "Wir stellen passende Bewerberinnen und Bewerber vor": "DCC giới thiệu những ứng viên phù hợp",
    "Die Unterlagen für das Visumverfahren bereiten wir gemeinsam vor.": "Hai bên cùng chuẩn bị hồ sơ cho thủ tục thị thực.",
    "Schon jetzt wissen, welche Vergütung gilt?": "Muốn biết ngay mức lương cần trả?",
    "Prüfen Sie unverbindlich Gehalt und Voraussetzungen für Ausbildung, Fachkräfte oder Saisonkräfte.": "Quý doanh nghiệp có thể tham khảo, không ràng buộc, mức lương và điều kiện cho học nghề, lao động lành nghề hoặc lao động thời vụ.",
    "Zur Auswahl": "Về trang lựa chọn",
    "Ihre Angaben sind bei uns angekommen.": "Chúng tôi đã nhận được thông tin của Quý doanh nghiệp.",
    "per E-Mail oder telefonisch.": "qua e-mail hoặc điện thoại.",
    "Wir klären offene Punkte": "Cùng làm rõ những điểm còn mở",
    "und beantworten Ihre Fragen.": "và giải đáp các câu hỏi của Quý doanh nghiệp.",
    "Bitte prüfen Sie Ihre Angaben. Auf dieser Grundlage melden wir uns und bereiten mit Ihnen die Unterlagen für das Visumverfahren vor.": "Xin kiểm tra lại thông tin. Dựa trên những thông tin này, DCC sẽ liên hệ và cùng Quý doanh nghiệp chuẩn bị hồ sơ cho thủ tục thị thực.",
    "Tippen Sie auf einen Punkt, um ihn zu ergänzen.": "Bấm vào một mục để bổ sung.",
    "Anschrift, Kontakt, Tarif": "Địa chỉ, liên hệ, thoả ước lương",
    "Noch keine Stelle angelegt": "Chưa có vị trí nào",
    "Art noch nicht gewählt": "Chưa chọn diện",
    "vor dem Absenden": "trước khi gửi",
    "Deutsch Connect Center, Vietnam": "Deutsch Connect Center, Việt Nam",
    "unverbindliche Orientierung": "chỉ để tham khảo",
    "Vertretung und Kontakt": "Người đại diện và liên hệ",
    "Vertreten durch": "Người đại diện",
    "Diese Person vertritt den Betrieb. Über sie halten wir Kontakt.": "Người này đại diện cho doanh nghiệp. Chúng tôi giữ liên lạc qua người này.",
    "Wer vertritt den Betrieb und unterschreibt später die Verträge?": "Ai đại diện cho doanh nghiệp và sẽ ký các hợp đồng sau này?",
    "Aus Ihrem Impressum übernommen. Bitte prüfen Sie, ob diese Person den Betrieb vertritt.": "Lấy từ trang Impressum. Xin kiểm tra người này có đúng là người đại diện của doanh nghiệp không.",
    "Über diese Adresse melden wir uns bei Ihnen.": "Chúng tôi sẽ liên hệ qua địa chỉ này.",
    "Reichen wir später nach": "Sẽ bổ sung sau",
    "reichen wir später nach": "sẽ bổ sung sau",
    "Gut – die Betriebsnummer brauchen wir erst für die Anträge. Sie können die Angaben trotzdem absenden.": "Không sao, mã số cơ sở chỉ cần khi nộp hồ sơ. Quý doanh nghiệp vẫn có thể gửi thông tin ngay.",
    "Betriebsnummer reichen Sie später nach": "Mã số cơ sở sẽ được bổ sung sau",
    "Klären wir gemeinsam": "Sẽ cùng làm rõ",
    "Ausbildungsnachweis: elektronisch · Ausbildungsplan: nach dem Ausbildungsrahmenplan": "Sổ ghi chép học nghề: dạng điện tử · Kế hoạch đào tạo: theo khung chương trình đào tạo (Ausbildungsrahmenplan)",
    "Davon gehen wir aus": "Chúng tôi mặc định như sau",
    "Davon gehen wir aus, solange Sie nichts anderes angeben": "Chúng tôi mặc định như sau, trừ khi Quý doanh nghiệp ghi khác",
    "Einwilligung zur Verwendung der Angaben durch das DCC": "Đồng ý cho DCC dùng thông tin",
    "Verantwortlich": "Đơn vị chịu trách nhiệm",
    "Deutsch Connect Center (DCC), Quảng Trị, Vietnam": "Deutsch Connect Center (DCC), Quảng Trị, Việt Nam",
    "Solange Sie nichts absenden": "Khi chưa bấm gửi",
    "Ihre Angaben bleiben in Ihrem Browser auf diesem Gerät. Nur wenn Sie die Adresse Ihrer Webseite eintragen, ruft unser Server das öffentliche Impressum dieser Webseite ab.": "Thông tin chỉ nằm trong trình duyệt trên thiết bị này. Chỉ khi Quý doanh nghiệp điền địa chỉ trang web, máy chủ của chúng tôi mới đọc trang Impressum công khai của trang web đó.",
    "Wenn Sie absenden": "Khi bấm gửi",
    "Ihre Angaben werden an das Deutsch Connect Center (DCC) in Vietnam übermittelt, und unser Team erhält eine kurze Benachrichtigung mit Ihren Kontaktangaben. Wir verwenden die Angaben nur, um mit Ihnen Kontakt aufzunehmen und Ihren Betrieb mit passenden Auszubildenden und Fachkräften aus Vietnam zusammenzubringen.": "Thông tin được chuyển tới Deutsch Connect Center (DCC) tại Việt Nam, và đội ngũ của chúng tôi nhận một tin báo ngắn kèm thông tin liên hệ. Chúng tôi chỉ dùng thông tin này để liên hệ với Quý doanh nghiệp và giúp doanh nghiệp kết nối với học viên, người lao động phù hợp từ Việt Nam.",
    "Übermittlung außerhalb der EU": "Chuyển dữ liệu ra ngoài EU",
    "Das DCC hat seinen Sitz in Vietnam, also außerhalb der EU; das Datenschutzniveau kann dort niedriger sein als in der EU. Ihre Angaben werden deshalb nur mit Ihrer Einwilligung übermittelt. Für den Betrieb dieser Seite nutzen wir außerdem technische Dienstleister, die Daten ebenfalls außerhalb der EU verarbeiten können.": "DCC đặt tại Việt Nam, ngoài Liên minh châu Âu; mức bảo vệ dữ liệu ở đó có thể thấp hơn trong Liên minh châu Âu. Vì vậy thông tin chỉ được chuyển đi khi Quý doanh nghiệp đồng ý. Để vận hành trang này, chúng tôi cũng dùng các nhà cung cấp dịch vụ kỹ thuật, có thể xử lý dữ liệu ngoài Liên minh châu Âu.",
    "Ihre Rechte": "Quyền của Quý doanh nghiệp",
    "Sie können Ihre Einwilligung jederzeit widerrufen und Auskunft, Berichtigung oder Löschung verlangen. Eine kurze Nachricht an uns genügt. „Alle Angaben löschen“ unten auf der Seite entfernt die Angaben von diesem Gerät.": "Quý doanh nghiệp có thể rút lại sự đồng ý bất cứ lúc nào và yêu cầu cung cấp, chỉnh sửa hoặc xoá dữ liệu, chỉ cần nhắn cho chúng tôi. Nút „Xoá toàn bộ dữ liệu“ ở cuối trang sẽ xoá thông tin khỏi thiết bị này.",

    /* ---------- Kurzform (10.12.2026): erste Auswahl, wenige Fragen, Standard-Kasten, Liste „Noch offen“ – Texte nach papier/kurz.py ---------- */
    'Nur das Nötigste: Sie beantworten, was nur Sie wissen. Alles Übrige setzen wir nach Gesetz und Tarif ein und legen Ihnen die fertigen Unterlagen zur Unterschrift vor.': 'Chỉ những gì thật cần: doanh nghiệp chỉ trả lời điều mà chỉ doanh nghiệp mới biết. Mọi điều còn lại chúng tôi ghi theo luật và thoả ước, rồi gửi bộ hồ sơ hoàn chỉnh để doanh nghiệp ký.',
    'Wen möchten Sie einstellen?': 'Doanh nghiệp muốn tuyển ai?',
    'Weitere Stelle hinzufügen': 'Thêm vị trí khác',
    'Berufsausbildung im Betrieb · § 16a Aufenthaltsgesetz': 'Học nghề tại doanh nghiệp · § 16a Luật Cư trú',
    'Qualifizierte Beschäftigung · § 18a und § 18b Aufenthaltsgesetz': 'Việc làm có tay nghề · § 18a và § 18b Luật Cư trú',
    'Kurzzeitige kontingentierte Beschäftigung bis 8 Monate · § 15d Beschäftigungsverordnung': 'Làm việc ngắn hạn tối đa 8 tháng · § 15d Nghị định Việc làm',
    'Andere Art wählen': 'Chọn diện khác',
    'Der Ausbildungsplatz': 'Chỗ học nghề',
    'Die Stelle': 'Vị trí tuyển',
    'Der Einsatz': 'Đợt làm việc',
    'Berufsschule und Kammer ermitteln wir.': 'Trường nghề và Phòng nghề chúng tôi tự xác định.',
    'Die Aufgabenbeschreibung erstellen wir nach dem Berufsbild.': 'Bản mô tả công việc chúng tôi soạn theo chuẩn nghề.',
    'Höchstens 8 Monate je Person.': 'Mỗi người tối đa 8 tháng.',
    'Häufig gesucht': 'Thường được tuyển',
    'Anschrift und Register übernehmen wir aus Ihrem Impressum.': 'Địa chỉ và số đăng ký chúng tôi tự lấy từ trang Impressum của doanh nghiệp.',
    'Wurde Ihr Betrieb in den letzten 24 Monaten gegründet?': 'Doanh nghiệp thành lập trong 24 tháng gần đây?',
    'Die Arbeitsagentur fragt danach.': 'Sở Lao động Đức có hỏi điều này.',
    'In den letzten 24 Monaten gegründet': 'Thành lập trong 24 tháng gần đây',
    'Sind Sie tarifgebunden?': 'Doanh nghiệp có ràng buộc thoả ước lương (Tarif) không?',
    'Ja, Verbandsmitglied': 'Có, là thành viên hiệp hội',
    'Ja, allgemeinverbindlich': 'Có, thoả ước áp dụng chung',
    'Für Saisonkräfte ist die Tarifbindung Voraussetzung (§ 15d BeschV).': 'Với lao động thời vụ, ràng buộc thoả ước là điều kiện bắt buộc (§ 15d BeschV).',
    'Name des Tarifvertrags oder des Arbeitgeberverbands': 'Tên thoả ước hoặc hiệp hội chủ',
    'Auch ein Haustarifvertrag zählt – bitte hier nennen.': 'Thoả ước riêng của doanh nghiệp (Haustarifvertrag) cũng được tính – xin ghi tại đây.',
    'Weitere Angaben zum Betrieb': 'Thông tin thêm về doanh nghiệp',
    'Nur, wenn Sie es gleich angeben möchten. Sonst klären wir diese Punkte selbst.': 'Chỉ điền nếu muốn cung cấp ngay. Nếu không, mọi mục ở đây chúng tôi tự làm rõ.',
    'Anrede der Person, die unterschreibt': 'Danh xưng của người ký',
    'Register, Gründung und Branche': 'Đăng ký thương mại, năm thành lập và ngành',
    'Sonst leiten wir sie aus dem Beruf Ihrer ersten Stelle ab.': 'Nếu không chọn, chúng tôi suy ra từ nghề của vị trí đầu tiên.',
    'Doch aus der Webseite übernehmen': 'Vẫn muốn lấy từ trang web',
    'Aus Ihrem Impressum übernommen. Bitte prüfen Sie, ob diese Person die Verträge unterschreibt.': 'Đã điền sẵn từ trang Impressum. Xin kiểm tra xem người này có phải là người ký hợp đồng không.',
    'Die E-Mail-Adresse stammt aus dem Impressum. Ist es ein allgemeines Postfach, tragen Sie bitte die persönliche Adresse ein.': 'Địa chỉ e-mail lấy từ trang Impressum. Nếu đó là hộp thư chung, xin ghi địa chỉ cá nhân.',
    'Sie können auch ohne die Antwort des Steuerbüros weitermachen und absenden.': 'Doanh nghiệp vẫn có thể làm tiếp và gửi đi mà không cần chờ văn phòng thuế trả lời.',
    'Bitte die Webseite eintragen – oder die Anschrift selbst angeben.': 'Xin điền trang web – hoặc tự điền địa chỉ.',
    'Bitte die Hausnummer eintragen.': 'Xin điền số nhà.',
    'Bitte die Postleitzahl eintragen (5 Ziffern).': 'Xin điền mã bưu chính (5 chữ số).',
    'Bitte wählen, ob der Betrieb in den letzten 24 Monaten gegründet wurde.': 'Xin chọn: doanh nghiệp có thành lập trong 24 tháng gần đây không.',
    'Bitte wählen, ob Ihr Betrieb tarifgebunden ist.': 'Xin chọn: doanh nghiệp có ràng buộc thoả ước lương không.',
    'Ihr Betrieb als Ausbildungsbetrieb': 'Điều kiện đào tạo của doanh nghiệp',
    'Diese Angaben verlangen Kammer und Arbeitsagentur. Bitte nennen Sie die aktuellen Zahlen.': 'Phòng nghề và Sở Lao động Đức yêu cầu các thông tin này. Xin ghi số liệu hiện tại.',
    'Bei der Kammer bereits eingetragen': 'Phòng nghề đã ghi nhận',
    'bei der Kammer bereits eingetragen': 'Phòng nghề đã ghi nhận',
    'Führt die Kammer die Person schon als Ausbilder/in, brauchen wir keine weiteren Angaben zu ihr.': 'Nếu Phòng nghề đã ghi nhận người này là người đào tạo thì không cần thêm thông tin nào về họ.',
    'Bruttolohn nach Tarif': 'Lương gộp theo thoả ước',
    'Besondere Aufgaben oder Anforderungen': 'Công việc hoặc yêu cầu riêng',
    'Haben Sie in den letzten 12 Monaten schon Saisonkräfte nach § 15d BeschV beschäftigt?': 'Trong 12 tháng qua doanh nghiệp đã dùng lao động thời vụ theo § 15d BeschV chưa?',
    'Je Betrieb sind höchstens 10 von 12 Monaten erlaubt.': 'Mỗi cơ sở được tối đa 10 trong 12 tháng.',
    'In insgesamt wie vielen Monaten?': 'Tổng cộng trong bao nhiêu tháng?',
    'Saisonkräfte in den letzten 12 Monaten': 'Lao động thời vụ trong 12 tháng qua',
    'Saisonkräfte nach § 15d in den letzten 12 Monaten': 'Lao động thời vụ theo § 15d trong 12 tháng qua',
    'Urlaub anteilig': 'Nghỉ phép tính theo số tháng làm',
    'Nur ausfüllen, wenn es bei Ihnen anders ist': 'Chỉ điền khi doanh nghiệp muốn khác mặc định',
    'Sonst gilt der Standard oben. Alle Felder sind schon damit ausgefüllt.': 'Không điền thì áp dụng mặc định ở trên. Mọi ô đã được điền sẵn theo mặc định đó.',
    'Das setzen wir als Standard in Vertrag und Behördenunterlagen': 'Những điều chúng tôi ghi mặc định vào hợp đồng và hồ sơ nộp cơ quan',
    'Das setzen wir als Standard ein': 'Những điều chúng tôi ghi theo mặc định',
    'Entspricht Gesetz bzw. Tarif. Sie müssen nichts tun – ändern Sie nur, was bei Ihnen nicht passt.': 'Đúng theo luật hoặc thoả ước. Doanh nghiệp không phải làm gì – chỉ sửa điều nào không phù hợp.',
    'abweichend': 'khác mặc định',
    'Aufgaben:': 'Công việc:',
    'erstellen wir nach dem Berufsbild': 'chúng tôi soạn theo chuẩn nghề',
    'Aufgabenbeschreibung erstellen wir nach dem Berufsbild und stimmen sie mit Ihnen ab': 'bản mô tả công việc chúng tôi soạn theo chuẩn nghề rồi thống nhất với doanh nghiệp',
    'Dauer und Ende der Ausbildung: nach der Ausbildungsordnung des Berufs': 'Thời gian và ngày kết thúc: theo quy chế đào tạo của nghề',
    'Urlaub: nach Tarif, sonst gesetzlicher Mindesturlaub (4 Wochen; Jugendliche nach § 19 JArbSchG)': 'Nghỉ phép: theo thoả ước, nếu không có thì mức tối thiểu của luật (4 tuần; dưới 18 tuổi theo § 19 JArbSchG)',
    'Arbeitszeit: 5 Tage je Woche, 8 Stunden je Tag, Pausen nach Gesetz': 'Giờ học nghề: 5 ngày/tuần, 8 giờ/ngày, nghỉ giữa giờ theo luật',
    'Überstunden: werden vergütet oder in Freizeit ausgeglichen (§ 17 Abs. 7 BBiG)': 'Làm thêm giờ: trả tiền riêng hoặc bù giờ nghỉ (§ 17 khoản 7 BBiG)',
    'Überstunden: werden vergütet oder in Freizeit ausgeglichen': 'Làm thêm giờ: trả tiền riêng hoặc bù giờ nghỉ',
    'Vergütung steigt jedes Jahr; Zahlung zum Monatsende per Überweisung': 'Lương tăng mỗi năm; trả cuối tháng bằng chuyển khoản',
    'Kündigung: nach § 22 BBiG': 'Chấm dứt hợp đồng: theo § 22 BBiG',
    'Kündigung: nach § 22 PflBG': 'Chấm dứt hợp đồng: theo § 22 PflBG',
    'Kündigung: nach dem Gesetz': 'Chấm dứt hợp đồng: theo luật',
    'Ausbildungsnachweis: elektronisch · Ausbildungsplan: erstellen wir nach dem Rahmenplan': 'Sổ ghi chép học nghề: điện tử · kế hoạch đào tạo: chúng tôi soạn theo khung chuẩn',
    'Vertrag gilt, sobald das Visum erteilt ist': 'Hợp đồng có hiệu lực khi được cấp visa',
    'Unbefristeter Vollzeitvertrag am Firmensitz, 5 Arbeitstage je Woche': 'Hợp đồng không thời hạn, toàn thời gian, tại trụ sở, 5 ngày làm/tuần',
    'Kündigungsfrist: gesetzlich (§ 622 BGB)': 'Thời hạn báo nghỉ việc: theo luật (§ 622 BGB)',
    'Überstunden: keine Pflicht; falls sie anfallen, Vergütung oder Freizeitausgleich': 'Làm thêm giờ: không bắt buộc; nếu có thì trả tiền hoặc bù giờ nghỉ',
    'Lohnzahlung: zum Monatsende per Überweisung': 'Trả lương: cuối tháng, bằng chuyển khoản',
    'Pausen und Ruhezeiten: nach Arbeitszeitgesetz': 'Nghỉ giữa ca và nghỉ giữa hai ngày làm: theo Luật Giờ làm việc',
    'Keine Leiharbeit; sozialversicherungspflichtig in Deutschland': 'Không cho thuê lại lao động; đóng bảo hiểm xã hội tại Đức',
    'Leiharbeit: ja – dafür erteilt die Arbeitsagentur keine Zustimmung': 'Cho thuê lại lao động: có – diện này Sở Lao động Đức không chấp thuận',
    'Welche Zuwanderungsregel passt (§ 18a, § 18b, § 6 BeschV, § 16d), prüfen wir anhand der Bewerberinnen und Bewerber': 'Diện nhập cư phù hợp (§ 18a, § 18b, § 6 BeschV, § 16d) do chúng tôi xác định theo hồ sơ ứng viên',
    'Vollzeit, 5 Arbeitstage je Woche, am Firmensitz': 'Toàn thời gian, 5 ngày làm/tuần, tại trụ sở',
    'Lohn und Arbeitsbedingungen nach Ihrem Tarifvertrag': 'Lương và điều kiện làm việc theo thoả ước của doanh nghiệp',
    'Urlaub: anteilig für den Zeitraum nach Tarif bzw. Gesetz': 'Nghỉ phép: tính theo số tháng làm, theo thoả ước hoặc luật',
    'Reisekosten (An- und Abreise) trägt der Betrieb – gesetzliche Voraussetzung': 'Chi phí đi lại (lượt đi và về) do doanh nghiệp trả – điều kiện bắt buộc của luật',
    'Kündigungsfrist: nach Tarif bzw. Gesetz · Lohnzahlung zum Monatsende': 'Thời hạn báo nghỉ việc: theo thoả ước hoặc luật · trả lương cuối tháng',
    'noch offen': 'chưa chọn',
    'andere Adresse': 'địa chỉ khác',
    'Kündigungsfrist:': 'Thời hạn báo nghỉ việc:',
    'Lohnzahlung:': 'Trả lương:',
    'Erforderliche Deutschkenntnisse:': 'Trình độ tiếng Đức yêu cầu:',
    'Deutschkenntnisse:': 'Tiếng Đức:',
    'Ausbildungsort:': 'Nơi đào tạo:',
    'Bitte die Vergütung für jedes Ausbildungsjahr eintragen.': 'Xin điền lương cho từng năm học nghề.',
    'Bitte wählen, ob Sie in diesem Beruf schon ausbilden.': 'Xin chọn: doanh nghiệp đã từng đào tạo nghề này chưa.',
    'Bitte die Zahl der Beschäftigten eintragen. Eine Schätzung genügt.': 'Xin điền số nhân viên. Con số ước lượng là đủ.',
    'Bitte die Zahl der Fachkräfte eintragen.': 'Xin điền số thợ lành nghề.',
    'Bitte die Zahl der Auszubildenden eintragen (0, wenn es keine gibt).': 'Xin điền số học viên học nghề (0 nếu chưa có ai).',
    'Vorname der Ausbilderin oder des Ausbilders fehlt.': 'Thiếu tên của người đào tạo.',
    'Nachname der Ausbilderin oder des Ausbilders fehlt.': 'Thiếu họ của người đào tạo.',
    'Bitte die Ausbildereignung wählen.': 'Xin chọn chứng chỉ sư phạm nghề.',
    'Bitte den Berufsabschluss der Ausbilderin oder des Ausbilders wählen.': 'Xin chọn bằng nghề của người đào tạo.',
    'Bitte den Bruttolohn eintragen.': 'Xin điền lương gộp.',
    'Bitte wählen, ob Sie schon Saisonkräfte nach § 15d BeschV beschäftigt haben.': 'Xin chọn: doanh nghiệp đã dùng lao động thời vụ theo § 15d BeschV chưa.',
    'Bitte die Zahl der Monate eintragen (1 bis 12).': 'Xin điền số tháng (1 đến 12).',
    'Bitte wählen, wen Sie einstellen möchten.': 'Xin chọn doanh nghiệp muốn tuyển ai.',
    'Noch offen': 'Còn thiếu',
    'Bitte mindestens eine Stelle anlegen.': 'Xin tạo ít nhất một vị trí.',
    'Bitte bestätigen, dass die Angaben richtig sind.': 'Xin xác nhận thông tin là đúng.',
    'Bitte die Datenschutzhinweise bestätigen.': 'Xin xác nhận đã đọc thông tin bảo vệ dữ liệu.',
    'Die Reihenfolge ist frei. Tippen Sie auf einen Punkt, um ihn zu ergänzen.': 'Làm theo thứ tự nào cũng được. Bấm vào một mục để bổ sung.',
    'Weitere Angaben': 'Thông tin thêm',
    'Sie können absenden, sobald unter „Noch offen“ nichts mehr steht.': 'Có thể gửi ngay khi mục „Còn thiếu“ không còn gì.',
    'Zur Liste': 'Tới danh sách',
    'Alles vollständig. Sie können absenden.': 'Đã đủ mọi thông tin. Doanh nghiệp có thể gửi.',
    'Neukunde: beginnt mit der Wahl der Art': 'Khách mới: bắt đầu bằng việc chọn diện',
    'Art schon gewählt, alles andere leer': 'Đã chọn diện, mọi thứ khác còn trống',
    'Erweitert: Zuwanderungsregel je Fachkraft-Stelle': 'Nâng cao: diện nhập cư cho từng vị trí thợ lành nghề',
    'Abweichungen vom Standard': 'Các điểm khác mặc định',
    '(Angabe des Betriebs)': '(doanh nghiệp tự khai)',
    '(aus dem Beruf abgeleitet)': '(suy từ nghề)',

    /* ---------- Bausteine (felder.js) ---------- */
    'optional': 'không bắt buộc',
    'TT.MM.JJJJ': 'NN.TT.NNNN',
    'JJJJ': 'NNNN',
    'Bitte wählen': 'Vui lòng chọn',
    'weniger': 'giảm',
    'mehr': 'tăng',
    'Entfernen': 'Gỡ bỏ',
    'Datei auswählen oder Foto aufnehmen': 'Chọn tệp hoặc chụp ảnh',

    /* ---------- Allgemeine Wörter ---------- */
    'Ja': 'Có', 'Nein': 'Không', 'ja': 'có', 'nein': 'không',
    'Weiter': 'Tiếp tục', 'Zurück': 'Quay lại', 'Ändern': 'Sửa', 'Stimmt so': 'Đúng rồi', 'Bearbeiten': 'Sửa',
    'Bitte wählen.': 'Vui lòng chọn.', 'Bitte bestätigen.': 'Vui lòng xác nhận.',
    'Weiß ich nicht': 'Tôi không rõ',
    'Oder:': 'Hoặc:', 'Nicht zur Hand?': 'Chưa có sẵn?',
    'Monate': 'tháng', 'Stunden': 'giờ', 'Arbeitstage': 'ngày làm việc',
    'keine': 'không có', 'noch keine': 'chưa có', 'keine Angabe': 'chưa cung cấp',

    /* ---------- Arten der Stelle ---------- */
    'Fachkraft': 'Thợ lành nghề',
    'Mit Berufsabschluss, Studium oder Berufserfahrung.': 'Có bằng nghề, bằng đại học hoặc kinh nghiệm làm nghề.',
    'Auszubildende/r': 'Học viên học nghề',
    'Duale Ausbildung in Ihrem Betrieb.': 'Đào tạo nghề kép tại doanh nghiệp.',
    'Saisonkraft': 'Lao động thời vụ',
    'Kurzzeitig, höchstens 8 Monate.': 'Ngắn hạn, tối đa 8 tháng.',

    /* ---------- Bereiche und Kammern ---------- */
    'Industrie und Handel': 'Công nghiệp và thương mại (IHK)',
    'Handwerk': 'Thủ công nghiệp (HWK)',
    'Industrie und Handel oder Handwerk': 'Công nghiệp – thương mại (IHK) hoặc thủ công nghiệp (HWK)',
    'Landwirtschaft': 'Nông nghiệp',
    'Öffentlicher Dienst': 'Khu vực công',
    'Freie Berufe': 'Nghề tự do',
    'Hauswirtschaft': 'Quản gia nội trợ',
    'Seeschifffahrt': 'Hàng hải',
    'Pflegeschule': 'Trường điều dưỡng (Pflegeschule)',
    'Industrie- und Handelskammer (IHK)': 'Phòng Công nghiệp và Thương mại (IHK)',
    'Handwerkskammer': 'Phòng Thủ công nghiệp (HWK)',
    'Landwirtschaftskammer oder zuständige Landesbehörde': 'Phòng Nông nghiệp (Landwirtschaftskammer) hoặc cơ quan phụ trách của bang',
    'zuständige Stelle des öffentlichen Dienstes': 'cơ quan phụ trách của khu vực công',
    'Kammer des jeweiligen freien Berufs': 'Phòng nghề của ngành nghề tự do tương ứng',
    'zuständige Stelle für Hauswirtschaft': 'cơ quan phụ trách ngành quản gia nội trợ',
    'Berufsbildungsstelle Seeschifffahrt': 'Cơ quan đào tạo nghề hàng hải (Berufsbildungsstelle Seeschifffahrt)',
    'Pflegeschule und Träger der praktischen Ausbildung': 'trường điều dưỡng và cơ sở chịu trách nhiệm đào tạo thực hành',

    /* ---------- Leistungen ---------- */
    'Verpflegung': 'Bữa ăn',
    'Fahrtkosten oder Ticket': 'Chi phí đi lại hoặc vé tháng',
    'Urlaubs- oder Weihnachtsgeld': 'Tiền thưởng nghỉ phép hoặc Giáng sinh',
    'Sonstiges': 'Khoản khác',
    'Wert pro Monat': 'Giá trị mỗi tháng',
    'Betrag pro Jahr': 'Số tiền mỗi năm',

    /* ---------- Fachkraft: Weg der Qualifikation ---------- */
    'Berufsausbildung, in Deutschland anerkannt': 'Bằng nghề, đã được công nhận tại Đức',
    'Hochschulabschluss': 'Bằng đại học',
    'Berufserfahrung ohne anerkannten deutschen Abschluss': 'Kinh nghiệm làm nghề, chưa có bằng được Đức công nhận',
    'Anerkennung wird in Deutschland nachgeholt': 'Sẽ làm thủ tục công nhận văn bằng sau khi sang Đức',
    'Anerkennungspartnerschaft, § 16d Abs. 3 AufenthG': 'Đối tác công nhận văn bằng (Anerkennungspartnerschaft), § 16d Abs. 3 AufenthG',
    'Berufsausbildung, anerkannt (§ 18a AufenthG)': 'Bằng nghề đã được công nhận (§ 18a AufenthG)',
    'Hochschulabschluss (§ 18b AufenthG)': 'Bằng đại học (§ 18b AufenthG)',
    'Berufserfahrung (§ 19c Abs. 2 AufenthG, § 6 BeschV)': 'Kinh nghiệm làm nghề (§ 19c Abs. 2 AufenthG, § 6 BeschV)',
    'Anerkennungspartnerschaft (§ 16d Abs. 3 AufenthG)': 'Đối tác công nhận văn bằng – Anerkennungspartnerschaft (§ 16d Abs. 3 AufenthG)',
    'Keine Vorgabe': 'Không yêu cầu', 'keine Vorgabe': 'không yêu cầu',
    'gesetzliche Fristen (§ 622 BGB)': 'theo thời hạn luật định (§ 622 BGB)',
    'nach Tarifvertrag': 'theo thoả ước lương (Tarif)',
    'zum Monatsende': 'vào cuối tháng',
    'bis zum 15. des Folgemonats': 'chậm nhất ngày 15 của tháng sau',

    /* ---------- Ausbilder/in ---------- */
    'Abschluss im Ausbildungsberuf': 'Bằng tốt nghiệp đúng nghề đào tạo',
    'Gesellen- oder Abschlussprüfung': 'đã đỗ kỳ thi thợ (Gesellenprüfung) hoặc thi tốt nghiệp nghề',
    'Meisterprüfung': 'Bằng thợ cả (Meister)',
    'auch Industriemeister/in oder Techniker/in': 'kể cả thợ cả công nghiệp (Industriemeister/in) hoặc kỹ thuật viên (Techniker/in)',
    'Hochschulabschluss in der Fachrichtung': 'Bằng đại học đúng chuyên ngành',
    'Andere Qualifikation': 'Trình độ khác',
    'zum Beispiel langjährige Berufserfahrung': 'ví dụ nhiều năm kinh nghiệm làm nghề',
    'Ausbildereignungsprüfung (AEVO)': 'Chứng chỉ sư phạm nghề cho người đào tạo (AEVO)',
    'Meisterprüfung Teil IV': 'Phần IV kỳ thi thợ cả (Meisterprüfung Teil IV)',
    'Noch nicht': 'Chưa có',

    'Neue Stelle': 'Vị trí mới',
    'am Firmensitz': 'tại trụ sở doanh nghiệp',
    'wechselnde Einsatzorte': 'nơi làm việc thay đổi',

    /* ---------- Betrieb: Webseite / Impressum ---------- */
    '. Bitte prüfen Sie jede Angabe. Was dort nicht stand, haben wir leer gelassen.': '. Vui lòng kiểm tra từng thông tin. Những gì trang đó không ghi, chúng tôi để trống.',
    'Gelesen aus Ihrem Impressum:': 'Đọc từ trang Impressum của doanh nghiệp:',
    'Hat Ihr Betrieb eine Webseite? Dann übernehmen wir Firma, Anschrift und Kontaktdaten aus Ihrem Impressum. Sie prüfen die Angaben nur noch.':
      'Doanh nghiệp có trang web không? Nếu có, chúng tôi lấy tên công ty, địa chỉ và thông tin liên hệ từ trang Impressum (thông tin pháp lý của trang web). Quý doanh nghiệp chỉ cần kiểm tra lại.',
    'Webseite Ihres Betriebs': 'Trang web của doanh nghiệp',
    'Wir lesen Ihr Impressum. Das dauert meist nur wenige Sekunden.': 'Đang đọc trang Impressum. Thường chỉ mất vài giây.',
    'Lieber selbst eintragen': 'Tôi muốn tự điền',
    'Wird gelesen …': 'Đang đọc …',
    'Daten übernehmen': 'Lấy dữ liệu',
    'Wir konnten die Webseite gerade nicht erreichen. Bitte prüfen Sie die Adresse – oder tragen Sie die Angaben selbst ein.': 'Hiện chưa truy cập được trang web. Vui lòng kiểm tra lại địa chỉ – hoặc tự điền thông tin.',
    'Im Impressum konnten wir keine Angaben automatisch lesen. Bitte tragen Sie die Angaben selbst ein.': 'Chúng tôi không đọc tự động được thông tin nào trong trang Impressum. Vui lòng tự điền thông tin.',
    'Die automatische Übernahme steht gerade nicht zur Verfügung. Bitte tragen Sie die Angaben selbst ein.': 'Chức năng lấy dữ liệu tự động hiện chưa dùng được. Vui lòng tự điền thông tin.',
    'Das sieht nicht nach einer Webadresse aus. Bitte so eintragen: www.ihr-betrieb.de': 'Đây có vẻ không phải địa chỉ trang web. Vui lòng điền theo dạng: www.ihr-betrieb.de',
    'Bitte die Adresse Ihrer Webseite eintragen – oder „Lieber selbst eintragen“ wählen.': 'Vui lòng điền địa chỉ trang web – hoặc chọn „Tôi muốn tự điền“.',
    'Diese Adresse können wir nicht abrufen. Bitte tragen Sie die Angaben selbst ein.': 'Chúng tôi không truy cập được địa chỉ này. Vui lòng tự điền thông tin.',
    'Die Webseite lässt keine automatische Abfrage zu. Bitte tragen Sie die Angaben selbst ein.': 'Trang web không cho phép truy vấn tự động. Vui lòng tự điền thông tin.',
    'Auf der Webseite haben wir kein Impressum gefunden. Bitte tragen Sie die Angaben selbst ein.': 'Chúng tôi không tìm thấy trang Impressum trên trang web này. Vui lòng tự điền thông tin.',
    'Im Impressum konnten wir keine Angaben automatisch lesen, zum Beispiel weil es als Bild hinterlegt ist oder erst im Browser geladen wird. Bitte tragen Sie die Angaben selbst ein.':
      'Chúng tôi không đọc tự động được thông tin trong trang Impressum, ví dụ vì trang để dạng hình ảnh hoặc chỉ tải nội dung khi mở bằng trình duyệt. Vui lòng tự điền thông tin.',
    'Nicht erlaubt.': 'Không được phép.',
    'Kein Impressum gefunden. Die Angaben stammen von der Kontaktseite.': 'Không tìm thấy trang Impressum. Thông tin lấy từ trang liên hệ.',
    'Das Impressum steht auf der Startseite.': 'Phần Impressum nằm ngay trên trang chủ.',
    'Die Rechtsform steht nicht im Namen des Betriebs.': 'Tên doanh nghiệp không ghi loại hình doanh nghiệp.',
    'Die Funktion der genannten Person steht nicht im Impressum.': 'Trang Impressum không ghi chức danh của người được nêu.',
    'Andere Webadresse versuchen': 'Thử địa chỉ trang web khác',
    'Diese Angaben haben wir aus Ihrem Impressum gelesen. Stimmt alles?': 'Chúng tôi đọc được các thông tin này từ trang Impressum của doanh nghiệp. Có đúng không?',
    'Das stand nicht im Impressum': 'Trang Impressum không ghi các mục sau',
    'Diese Angaben haben wir aus Ihrem Impressum gelesen. Unterschreibt diese Person die Verträge?': 'Chúng tôi đọc được các thông tin này từ trang Impressum. Người này có phải là người ký hợp đồng không?',
    'An die E-Mail-Adresse senden wir die Verträge zur Unterschrift. Ist es ein allgemeines Postfach, tragen Sie über „Ändern“ bitte die persönliche Adresse ein.':
      'Chúng tôi gửi hợp đồng cần ký tới địa chỉ e-mail này. Nếu đây là hộp thư chung, vui lòng bấm „Sửa“ và điền địa chỉ cá nhân.',

    /* ---------- Betrieb: Firma ---------- */
    'Firma und Anschrift': 'Công ty và địa chỉ',
    'Betrieb': 'Doanh nghiệp',
    'Rechtsform': 'Loại hình doanh nghiệp',
    'Anschrift': 'Địa chỉ',
    'Bundesland': 'Bang',
    'Register': 'Đăng ký thương mại',
    'Gegründet': 'Thành lập',
    'Branche': 'Ngành',
    'Diese Angaben haben wir für Sie vorbereitet.': 'Chúng tôi đã chuẩn bị sẵn các thông tin này.',
    'Name des Betriebs': 'Tên doanh nghiệp',
    'Wie in der Gewerbeanmeldung oder im Handelsregister.': 'Ghi đúng như trong giấy đăng ký kinh doanh (Gewerbeanmeldung) hoặc sổ đăng ký thương mại (Handelsregister).',
    'Straße': 'Đường', 'Nr.': 'Số nhà', 'PLZ': 'Mã bưu chính', 'Ort': 'Thành phố',
    'Registergericht': 'Toà đăng ký (Registergericht)',
    'Amtsgericht …': 'vd Amtsgericht München',
    'Registernummer': 'Số đăng ký',
    'Gegründet im Jahr': 'Năm thành lập',
    'Monat der Gründung': 'Tháng thành lập',
    'Bitte den Namen des Betriebs eintragen.': 'Vui lòng điền tên doanh nghiệp.',
    'Bitte die Rechtsform wählen.': 'Vui lòng chọn loại hình doanh nghiệp.',
    'Bitte die Straße eintragen.': 'Vui lòng điền tên đường.',
    'Nr. fehlt.': 'Thiếu số nhà.',
    '5 Ziffern.': '5 chữ số.',
    'Bitte den Ort eintragen.': 'Vui lòng điền thành phố.',
    'Bitte das Bundesland wählen.': 'Vui lòng chọn bang.',
    'Bitte das Jahr vierstellig eintragen.': 'Vui lòng điền năm gồm 4 chữ số.',
    'Bitte den Monat wählen.': 'Vui lòng chọn tháng.',
    'Bitte die Branche wählen.': 'Vui lòng chọn ngành.',
    /* Rechtsformen und Funktionen */
    'Einzelunternehmen (Inhaber/in)': 'Doanh nghiệp cá thể – Einzelunternehmen (chủ cơ sở)',
    'e. K. (eingetragene/r Kaufmann/Kauffrau)': 'e. K. (thương nhân có đăng ký)',
    'GbR oder eGbR': 'GbR hoặc eGbR',
    'UG (haftungsbeschränkt)': 'UG (trách nhiệm hữu hạn)',
    'eG (Genossenschaft)': 'eG (hợp tác xã)',
    'e. V. (Verein)': 'e. V. (hiệp hội)',
    'Andere Rechtsform': 'Loại hình khác',
    'Inhaber/in': 'Chủ cơ sở (Inhaber/in)',
    'Gesellschafter/in': 'Thành viên góp vốn (Gesellschafter/in)',
    'Komplementär/in': 'Thành viên hợp danh (Komplementär/in)',
    'Geschäftsführer/in': 'Giám đốc (Geschäftsführer/in)',
    'Vorstand': 'Ban điều hành (Vorstand)',
    'Geschäftsleitung': 'Ban giám đốc (Geschäftsleitung)',
    'Prokurist/in': 'Người được uỷ quyền ký (Prokurist/in)',
    'Bevollmächtigte/r': 'Người được uỷ quyền (Bevollmächtigte/r)',
    /* Branchen */
    'Gastronomie und Hotellerie': 'Nhà hàng và khách sạn',
    'Bäckerei, Konditorei, Fleischerei, Lebensmittel': 'Bánh mì, bánh ngọt, chế biến thịt, thực phẩm',
    'Gesundheit, Pflege und Soziales': 'Y tế, điều dưỡng và xã hội',
    'Bau und Ausbau': 'Xây dựng và hoàn thiện công trình',
    'Elektro, Sanitär, Heizung, Klima': 'Điện, vệ sinh, sưởi, điều hoà',
    'Metall, Maschinen und Fahrzeuge': 'Kim loại, máy móc và xe cộ',
    'Industrie und Produktion': 'Công nghiệp và sản xuất',
    'Logistik, Verkehr und Lager': 'Logistics, vận tải và kho bãi',
    'Handel und Verkauf': 'Thương mại và bán hàng',
    'Büro, Verwaltung, Finanzen und Recht': 'Văn phòng, hành chính, tài chính và pháp lý',
    'IT, Medien und Druck': 'CNTT, truyền thông và in ấn',
    'Landwirtschaft, Garten, Forst und Tiere': 'Nông nghiệp, làm vườn, lâm nghiệp và chăn nuôi',
    'Reinigung, Körperpflege und Dienstleistungen': 'Vệ sinh, chăm sóc cá nhân và dịch vụ',
    'Gestaltendes Handwerk': 'Thủ công mỹ nghệ',

    /* ---------- Betrieb: Personen ---------- */
    'Unterschrift und Kontakt': 'Người ký và liên hệ',
    'Anrede': 'Danh xưng', 'Frau': 'Bà', 'Herr': 'Ông', 'Ohne Anrede': 'Không ghi',
    'Vorname': 'Tên', 'Nachname': 'Họ', 'E-Mail': 'E-mail', 'Telefon': 'Điện thoại',
    'Unterschrift': 'Người ký',
    'Vertretung': 'Quyền đại diện',
    'unterschreibt allein': 'ký một mình',
    'Ansprechperson': 'Người liên hệ',
    'dieselbe Person': 'cùng người ký',
    'Diese Person unterschreibt die Verträge und erhält sie per E-Mail.': 'Người này ký các hợp đồng và nhận hợp đồng qua e-mail.',
    'USt-IdNr.': 'Mã số thuế GTGT (USt-IdNr.)',
    'Wer unterschreibt die Verträge?': 'Ai ký các hợp đồng?',
    'Funktion': 'Chức danh',
    'An diese Adresse senden wir die Verträge zur Unterschrift.': 'Chúng tôi gửi hợp đồng cần ký tới địa chỉ này.',
    'Unterschreibt diese Person allein?': 'Người này có ký một mình không?',
    'Ja, allein': 'Có, ký một mình',
    'Nein, gemeinsam mit weiteren Personen': 'Không, ký cùng người khác',
    'Im Handelsregister steht dafür „einzelvertretungsberechtigt“.': 'Trong sổ đăng ký thương mại (Handelsregister), trường hợp này ghi là „einzelvertretungsberechtigt“ (được đại diện một mình).',
    'Weitere Person': 'Thêm người ký',
    'Wer ist unsere Ansprechperson im Alltag?': 'Ai là người liên hệ hằng ngày với chúng tôi?',
    'Dieselbe Person': 'Cùng người ký',
    'Jemand anderes': 'Người khác',
    'Vor- und Nachname': 'Họ và tên',
    'Angaben für die Rechnung': 'Thông tin xuất hoá đơn',
    'E-Mail für Rechnungen': 'E-mail nhận hoá đơn',
    'Nur, wenn sie von der Adresse oben abweicht.': 'Chỉ điền nếu khác địa chỉ ở trên.',
    'Vorname fehlt.': 'Thiếu tên.', 'Nachname fehlt.': 'Thiếu họ.', 'Name fehlt.': 'Thiếu họ tên.',
    'Bitte die Funktion wählen.': 'Vui lòng chọn chức danh.',
    'Bitte eine gültige E-Mail-Adresse eintragen.': 'Vui lòng điền địa chỉ e-mail hợp lệ.',
    'Bitte eine Telefonnummer eintragen.': 'Vui lòng điền số điện thoại.',
    'Bitte mindestens eine weitere Person eintragen.': 'Vui lòng điền ít nhất một người ký nữa.',
    'Format: DE und 9 Ziffern.': 'Định dạng: DE và 9 chữ số.',

    /* ---------- Betrieb: Betriebsnummer und Beschäftigte ---------- */
    'Beschäftigte im Betrieb, aktuell': 'Số người lao động hiện tại của doanh nghiệp',
    'Einschließlich Inhaber/in, ohne Auszubildende. Handwerkskammern fragen bei der Eintragung des Ausbildungsvertrags nach dieser Zahl.':
      'Tính cả chủ cơ sở, không tính học viên học nghề. Phòng Thủ công nghiệp (HWK) hỏi con số này khi đăng ký hợp đồng đào tạo nghề.',
    'Einschließlich Inhaber/in, ohne Auszubildende. Hilft uns bei Rückfragen der Arbeitsagentur, wenn ein Betrieb im Verhältnis zur Belegschaft viele Personen neu einstellt.':
      'Tính cả chủ cơ sở, không tính học viên học nghề. Con số này giúp chúng tôi trả lời khi Sở Lao động Đức hỏi lại, nếu doanh nghiệp tuyển mới nhiều người so với quy mô nhân sự.',
    'Betriebsnummer und Beschäftigte': 'Mã số cơ sở (Betriebsnummer) và số người lao động',
    'Betriebsnummer aus der Lohnabrechnung': 'Mã số cơ sở lấy từ bảng lương',
    'liegt beim Steuerbüro': 'do văn phòng thuế cung cấp',
    'noch keine Betriebsnummer': 'chưa có mã số cơ sở',
    'Betriebsnummer': 'Mã số cơ sở (Betriebsnummer)',
    'kommt vom Steuerbüro': 'văn phòng thuế sẽ cung cấp',
    'Beschäftigte aktuell (ohne Auszubildende)': 'Số người lao động hiện tại (không tính học viên học nghề)',
    'Nummer selbst eintragen': 'Tự điền mã số',
    'Lohnabrechnung hochladen': 'Tải bảng lương lên',
    'Steuerbüro fragen': 'Hỏi văn phòng thuế',
    'Wir haben noch keine': 'Chúng tôi chưa có mã số',
    '8 Ziffern': '8 chữ số',
    'Steht auf jeder Lohnabrechnung. Die Arbeitsagentur verlangt sie für jeden Antrag.': 'Có ghi trên mọi bảng lương. Sở Lao động Đức yêu cầu mã số này cho mỗi hồ sơ.',
    'Aktuelle Lohnabrechnung': 'Bảng lương mới nhất',
    'Namen und Beträge dürfen Sie schwärzen. Betriebsnummer und Firmenname müssen lesbar bleiben.': 'Có thể che tên và số tiền. Mã số cơ sở và tên công ty phải còn đọc được.',
    'Ihr Steuerbüro ergänzt Betriebsnummer und die aktuelle Zahl der Beschäftigten.': 'Văn phòng thuế của doanh nghiệp sẽ bổ sung mã số cơ sở và số người lao động hiện tại.',
    'Sie senden einen Link. Das Steuerbüro sieht nur diese zwei Fragen.': 'Quý doanh nghiệp gửi một đường link. Văn phòng thuế chỉ thấy đúng hai câu hỏi này.',
    'E-Mail des Steuerbüros': 'E-mail của văn phòng thuế',
    'E-Mail schreiben': 'Soạn e-mail',
    'Link kopieren': 'Sao chép link',
    'Die Betriebsnummer vergibt der Betriebsnummern-Service der Bundesagentur für Arbeit. Ohne sie ist kein Antrag möglich – wir melden uns dazu bei Ihnen.':
      'Mã số cơ sở do bộ phận Betriebsnummern-Service của Sở Lao động Đức (Bundesagentur für Arbeit) cấp. Không có mã số này thì không nộp hồ sơ được – chúng tôi sẽ liên hệ với quý doanh nghiệp về việc này.',
    'Die Betriebsnummer hat 8 Ziffern.': 'Mã số cơ sở gồm 8 chữ số.',
    'Bitte die Lohnabrechnung auswählen.': 'Vui lòng chọn tệp bảng lương.',
    'Bitte zuerst den Link an das Steuerbüro senden oder kopieren.': 'Vui lòng gửi hoặc sao chép link cho văn phòng thuế trước.',

    /* ---------- Betrieb: Tarifvertrag ---------- */
    'Tarifvertrag': 'Thoả ước lương (Tarif)',
    'Kein Tarifvertrag': 'Không có thoả ước lương',
    'Mitglied im Arbeitgeberverband': 'thành viên hiệp hội chủ sử dụng lao động',
    'Haustarifvertrag': 'thoả ước riêng của doanh nghiệp (Haustarif)',
    'allgemeinverbindlich': 'có hiệu lực chung toàn ngành (allgemeinverbindlich)',
    'freiwillige Anwendung': 'tự nguyện áp dụng',
    'Gilt in Ihrem Betrieb ein Tarifvertrag?': 'Doanh nghiệp có áp dụng thoả ước lương (Tarifvertrag) không?',
    'Warum gilt er?': 'Vì sao thoả ước được áp dụng?',
    'Wir sind Mitglied im Arbeitgeberverband': 'Chúng tôi là thành viên hiệp hội chủ sử dụng lao động',
    'zum Beispiel DEHOGA oder eine Innung': 'ví dụ DEHOGA hoặc một phường hội nghề (Innung)',
    'Wir haben einen eigenen Haustarifvertrag': 'Chúng tôi có thoả ước riêng của doanh nghiệp (Haustarifvertrag)',
    'Er ist allgemeinverbindlich': 'Thoả ước có hiệu lực chung toàn ngành (allgemeinverbindlich)',
    'gilt für alle Betriebe der Branche': 'áp dụng cho mọi doanh nghiệp trong ngành',
    'Wir wenden ihn freiwillig an': 'Chúng tôi tự nguyện áp dụng',
    'im Arbeitsvertrag vereinbart': 'thoả thuận trong hợp đồng lao động',
    'Name des Tarifvertrags': 'Tên thoả ước lương',
    'Arbeitgeberverband': 'Hiệp hội chủ sử dụng lao động',
    'Freiwillige Anwendung ist keine Tarifbindung im Sinne des Gesetzes (§§ 3, 5 TVG). Für Saisonkräfte nach § 15d BeschV reicht sie nicht aus.':
      'Tự nguyện áp dụng không phải là ràng buộc thoả ước lương theo nghĩa của luật (§§ 3, 5 TVG). Với lao động thời vụ theo § 15d BeschV, như vậy là chưa đủ.',
    'Tarifgebunden ist ein Betrieb durch Mitgliedschaft im Verband oder Haustarif (§ 3 TVG) oder durch Allgemeinverbindlichkeit (§ 5 TVG).':
      'Doanh nghiệp chịu ràng buộc thoả ước lương (tarifgebunden) khi là thành viên hiệp hội hoặc có thoả ước riêng (§ 3 TVG), hoặc khi thoả ước có hiệu lực chung toàn ngành (§ 5 TVG).',
    'Kein Problem, wir klären das mit Ihnen. Ein Hinweis steht oft auf der Lohnabrechnung (Tarifgruppe) oder im Arbeitsvertrag.':
      'Không sao, chúng tôi sẽ làm rõ cùng quý doanh nghiệp. Thông tin này thường có trên bảng lương (mục Tarifgruppe – nhóm lương) hoặc trong hợp đồng lao động.',
    'Die Arbeitsagentur prüft dann, ob die Arbeitsbedingungen nicht ungünstiger sind als bei vergleichbaren inländischen Beschäftigten (§ 39 AufenthG).':
      'Khi đó Sở Lao động Đức sẽ kiểm tra xem điều kiện làm việc có tương đương với người lao động trong nước cùng vị trí hay không (§ 39 AufenthG).',
    'Bitte den Tarifvertrag nennen. Der Name steht meist im Arbeitsvertrag.': 'Vui lòng nêu tên thoả ước lương. Tên thường có trong hợp đồng lao động.',
    'Entgelttarifvertrag Hotel- und Gaststättengewerbe': 'Entgelttarifvertrag Hotel- und Gaststättengewerbe (thoả ước lương ngành nhà hàng – khách sạn)',

    /* ---------- Stelle: Beruf ---------- */
    'Kein Treffer in der Liste.': 'Không tìm thấy trong danh mục.',
    'Tätigkeit': 'Công việc',
    'Ausbildungsberuf': 'Nghề đào tạo',
    'Beruf': 'Nghề',
    'Berufsbezeichnung': 'Tên nghề',
    'Aus der Liste wählen': 'Chọn từ danh mục',
    'Tätigkeit suchen, z. B. Küchenhilfe': 'Tìm công việc, vd phụ bếp',
    'Beruf suchen, z. B. Koch': 'Tìm nghề, vd đầu bếp (hoặc gõ tên Đức: Koch)',
    'Beruf suchen': 'Tìm nghề',
    'Stelle': 'Vị trí tuyển dụng',
    'Wen suchen Sie?': 'Doanh nghiệp cần tuyển ai?',
    'Kurzzeitige Beschäftigung nach § 15d BeschV: Der Betrieb muss tarifgebunden sein, nach Tarif zahlen und die Reisekosten tragen.':
      'Lao động ngắn hạn theo § 15d BeschV: doanh nghiệp phải chịu ràng buộc thoả ước lương (tarifgebunden), trả lương theo Tarif và chịu chi phí đi lại.',
    'Fachrichtung': 'Chuyên ngành',
    'Dauer der Ausbildung': 'Thời gian đào tạo',
    'Aufgaben': 'Nhiệm vụ công việc',
    'Die Arbeitsagentur verlangt eine genaue Beschreibung der Tätigkeit.': 'Sở Lao động Đức yêu cầu mô tả chính xác công việc. (Ô này giữ tiếng Đức vì sẽ đưa vào hồ sơ gửi cơ quan Đức.)',
    'Die Arbeitsagentur verlangt eine genaue Beschreibung der Tätigkeit. Passen Sie den Vorschlag an Ihren Betrieb an.':
      'Sở Lao động Đức yêu cầu mô tả chính xác công việc. Hãy chỉnh câu gợi ý cho đúng với doanh nghiệp. (Ô này giữ tiếng Đức vì sẽ đưa vào hồ sơ gửi cơ quan Đức.)',
    'Welche Qualifikation bringen die Bewerberinnen und Bewerber mit?': 'Ứng viên có trình độ gì?',
    'Davon hängt ab, welchen Aufenthaltstitel wir beantragen. Im Zweifel lassen Sie die erste Auswahl stehen – wir prüfen das mit jeder Bewerbung.':
      'Điều này quyết định chúng tôi xin loại giấy phép cư trú nào. Nếu chưa chắc, cứ để lựa chọn đầu tiên – chúng tôi sẽ kiểm tra với từng hồ sơ ứng viên.',
    'Die Fachkraft arbeitet bereits bei Ihnen und holt die Anerkennung ihres Abschlusses in Deutschland nach. Dafür kommen ein Zusatzblatt und eine Vereinbarung hinzu – wir bereiten beides vor.':
      'Người thợ vào làm ngay tại doanh nghiệp và làm thủ tục công nhận văn bằng sau khi sang Đức. Vì vậy cần thêm một phụ lục (Zusatzblatt) và một bản thoả thuận – chúng tôi chuẩn bị cả hai.',
    'Ist für den Beruf eine staatliche Erlaubnis nötig (Berufsausübungserlaubnis)?': 'Nghề này có cần giấy phép hành nghề của nhà nước (Berufsausübungserlaubnis) không?',
    'Zum Beispiel in Pflege- und Heilberufen. Die Arbeitsagentur fragt danach.': 'Ví dụ các nghề điều dưỡng và y tế. Sở Lao động Đức có hỏi mục này.',
    'Zum Beispiel in Pflege- und Heilberufen. Die Arbeitsagentur fragt danach. Für diesen Beruf haben wir „Ja“ vorbelegt.': 'Ví dụ các nghề điều dưỡng và y tế. Sở Lao động Đức có hỏi mục này. Với nghề này chúng tôi đã chọn sẵn „Có“.',
    'Welche Erlaubnis oder Qualifikation?': 'Giấy phép hoặc trình độ nào?',
    'Erlaubnis nach § 1 Pflegeberufegesetz': 'giấy phép theo § 1 Pflegeberufegesetz (Luật Nghề điều dưỡng)',
    'Die Anerkennung des Abschlusses und die Erlaubnis laufen über die Bewerberin oder den Bewerber. Wir begleiten das.': 'Việc công nhận văn bằng và xin giấy phép do ứng viên đứng tên thực hiện. Chúng tôi hỗ trợ suốt quá trình.',
    'Wie viele Personen?': 'Cần bao nhiêu người?',
    'Bitte eine Tätigkeit wählen.': 'Vui lòng chọn một công việc.',
    'Bitte einen Beruf wählen.': 'Vui lòng chọn một nghề.',
    'Bitte die Fachrichtung wählen.': 'Vui lòng chọn chuyên ngành.',
    'Bitte die Aufgaben in einem Satz beschreiben.': 'Vui lòng mô tả nhiệm vụ công việc trong một câu.',
    'Bitte die Anzahl eintragen.': 'Vui lòng điền số lượng.',
    'Tätigkeit laut Stellenbeschreibung des Betriebs.': 'Công việc theo bản mô tả vị trí của doanh nghiệp.',

    /* ---------- Stelle: Beginn und Ort ---------- */
    'Beginn und Ort': 'Ngày bắt đầu và nơi làm việc',
    'unbefristet': 'không thời hạn',
    'Beginn': 'Ngày bắt đầu',
    'Monat auswählen': 'Chọn theo tháng',
    'Beginn der Ausbildung': 'Ngày bắt đầu đào tạo',
    'Üblich ist der 1. August oder 1. September.': 'Thông thường là ngày 1 tháng 8 hoặc ngày 1 tháng 9.',
    'Jeweils zum 1. des Monats.': 'Luôn tính từ ngày 1 của tháng.',
    'Anderer Tag': 'Ngày khác',
    'Dauer': 'Thời hạn',
    'Unbefristet': 'Không thời hạn',
    'Befristet': 'Có thời hạn',
    'Befristet bis': 'Có thời hạn đến',
    'Ohne sachlichen Grund höchstens 2 Jahre (§ 14 Abs. 2 TzBfG).': 'Nếu không có lý do khách quan thì tối đa 2 năm (§ 14 Abs. 2 TzBfG).',
    'Eine kürzere Dauer ist nur mit Zustimmung der Kammer möglich (§ 8 BBiG).': 'Rút ngắn thời gian chỉ được khi Phòng nghề (IHK/HWK) đồng ý (§ 8 BBiG).',
    'Wie lange?': 'Trong bao lâu?',
    'Höchstens 8 Monate innerhalb von 12 Monaten (§ 15d BeschV).': 'Tối đa 8 tháng trong vòng 12 tháng (§ 15d BeschV).',
    'Wo wird gearbeitet?': 'Làm việc ở đâu?',
    'Am Firmensitz': 'Tại trụ sở doanh nghiệp',
    'Andere Adresse': 'Địa chỉ khác',
    'Wechselnde Einsatzorte': 'Nơi làm việc thay đổi',
    'Straße und Nr.': 'Đường và số nhà',
    'Wo? Orte oder Region': 'Ở đâu? Các địa điểm hoặc khu vực',
    'Filialen in München und Freising': 'các chi nhánh ở München và Freising',
    'Bitte ein gültiges Datum eintragen (TT.MM.JJJJ).': 'Vui lòng điền ngày hợp lệ (ngày.tháng.năm, vd 01.03.2027).',
    'Bitte den Beginn wählen.': 'Vui lòng chọn ngày bắt đầu.',
    'Der Beginn liegt in der Vergangenheit.': 'Ngày bắt đầu đã qua.',
    'Der Beginn liegt mehr als 3 Jahre in der Zukunft.': 'Ngày bắt đầu cách hiện tại hơn 3 năm.',
    'Das Ende muss nach dem Beginn liegen.': 'Ngày kết thúc phải sau ngày bắt đầu.',
    'Bitte Straße und Nr. eintragen.': 'Vui lòng điền đường và số nhà.',
    'Bitte die Orte oder die Region nennen.': 'Vui lòng nêu các địa điểm hoặc khu vực.',

    /* ---------- Stelle: Arbeitszeit und Urlaub ---------- */
    'Arbeitszeit und Urlaub': 'Giờ làm việc và nghỉ phép',
    'Umfang': 'Hình thức làm việc',
    'Vollzeit': 'Toàn thời gian', 'Teilzeit': 'Bán thời gian',
    'Stunden pro Woche': 'Số giờ mỗi tuần',
    'Fehlende Angabe ergänzen': 'Điền chỗ còn thiếu',
    'Zur Angabe': 'Tới ô cần xem lại',
    'Mit dem gesetzlichen Mindestlohn vorbelegt – bitte prüfen': 'Đã điền sẵn bằng lương tối thiểu theo luật – xin kiểm tra lại',
    'Mit dem Mindestbetrag vorbelegt – bitte prüfen': 'Đã điền sẵn bằng mức thấp nhất được phép – xin kiểm tra lại',
    ' · mit dem Mindestbetrag vorbelegt': ' · điền sẵn bằng mức thấp nhất được phép',
    'nein – mit dem Mindestbetrag vorbelegt (Gesetz, Visum)': 'không – điền sẵn bằng mức thấp nhất được phép (luật, visa)',
    'nein – mit dem Mindestbetrag vorbelegt (Gesetz, Visum, 80 % Tarif)': 'không – điền sẵn bằng mức thấp nhất được phép (luật, visa, 80 % thoả ước)',
    'nein – mit dem Mindestbetrag vorbelegt (Gesetz, Visum, Tarif)': 'không – điền sẵn bằng mức thấp nhất được phép (luật, visa, thoả ước)',
    'nein – mit dem Mindestbetrag vorbelegt (Gesetz, Visum, 80 % Tarif nach bisheriger Tabelle)': 'không – điền sẵn bằng mức thấp nhất được phép (luật, visa, 80 % thoả ước theo bảng cũ)',
    'nein – mit dem Mindestbetrag vorbelegt (Gesetz, Visum, Tarif nach bisheriger Tabelle)': 'không – điền sẵn bằng mức thấp nhất được phép (luật, visa, thoả ước theo bảng cũ)',
    ' · mit dem gesetzlichen Mindestlohn vorbelegt': ' · điền sẵn bằng lương tối thiểu theo luật',
    'Die Seite wird erst im Browser aufgebaut. Die Angaben stammen aus dem dort hinterlegten Impressum – bitte besonders sorgfältig prüfen.': 'Trang web này chỉ hiện ra trong trình duyệt. Thông tin được lấy từ phần Impressum cài sẵn bên trong trang – xin kiểm tra thật kỹ.',
    'Ihr Lohn liegt unter diesem Tarifwert. Die Arbeitsagentur kann die Zustimmung dann ablehnen.': 'Mức lương này thấp hơn mức thoả ước. Sở Lao động Đức có thể từ chối chấp thuận.',
    'Ihrem Bundesland': 'bang của doanh nghiệp',
    'Ihr Bundesland': 'bang của doanh nghiệp',
    'Dieser Lohn liegt unter den Tarifwerten, die wir kennen. Die Arbeitsagentur lehnt dann häufig ab.': 'Mức lương này thấp hơn các mức thoả ước mà chúng tôi biết. Khi đó Sở Lao động Đức thường từ chối.',
    'Mit anerkanntem Abschluss (§ 18a, § 18b): Die Arbeitsagentur stimmt nur zu, wenn der Lohn dem Tarif oder dem ortsüblichen Lohn für Fachkräfte in diesem Beruf entspricht.': 'Ứng viên có bằng đã được công nhận (§ 18a, § 18b): Sở Lao động Đức chỉ chấp thuận khi lương bằng mức thoả ước hoặc mức thông thường của thợ lành nghề trong nghề này tại địa phương.',
    'Alle Angaben löschen': 'Xoá toàn bộ dữ liệu',
    'Alle Angaben löschen?': 'Xoá toàn bộ dữ liệu?',
    'Alle Angaben, die auf diesem Gerät gespeichert sind, werden gelöscht. Das Formular beginnt wieder leer. Das lässt sich nicht rückgängig machen.': 'Mọi thông tin đang lưu trên máy này sẽ bị xoá. Biểu mẫu bắt đầu lại từ đầu, trống hoàn toàn. Không khôi phục lại được.',
    'Ja, alles löschen': 'Có, xoá hết',
    'Alle Angaben wurden gelöscht.': 'Đã xoá toàn bộ dữ liệu.',
    'Das heißt nicht, dass Sie keine Auszubildenden aufnehmen dürfen. Die Kammer prüft das nur kurz – wir melden uns bei Ihnen und begleiten Sie dabei.': 'Điều này không có nghĩa là doanh nghiệp không được nhận học viên. Phòng nghề chỉ cần kiểm tra nhanh – chúng tôi sẽ liên hệ với doanh nghiệp và hỗ trợ việc này.',
    'Zur zugehörigen Angabe springen': 'Nhảy tới ô liên quan',
    'Zur fehlenden Angabe springen': 'Nhảy tới ô còn thiếu',
    'Die Zeit in der Berufsschule ist darin enthalten.': 'Đã gồm cả thời gian học ở trường nghề.',
    'Arbeitszeit: 40 Stunden je Woche an 5 Tagen, Berufsschule eingerechnet, Pausen nach Gesetz': 'Giờ học nghề: 40 giờ/tuần, 5 ngày, đã gồm giờ học ở trường nghề, nghỉ giữa giờ theo luật',
    'Arbeitstage pro Woche': 'Số ngày làm việc mỗi tuần',
    'Urlaub pro Jahr': 'Nghỉ phép mỗi năm',
    'Sind Überstunden im Vertrag vorgesehen?': 'Hợp đồng có quy định làm thêm giờ không?',
    'Unsere Empfehlung: keine Pflicht zu Überstunden. Verträge mit Überstundenpflicht lehnen die Botschaften in der Regel ab.': 'Khuyến nghị của chúng tôi: không quy định nghĩa vụ làm thêm giờ. Đại sứ quán thường từ chối các hợp đồng như vậy.',
    'Höchstens wie viele im Monat?': 'Tối đa bao nhiêu giờ mỗi tháng?',
    'Ausgleich': 'Hình thức bù',
    'Freizeit': 'Nghỉ bù', 'Bezahlung': 'Trả tiền', 'Beides': 'Cả hai',
    'Freizeit und Bezahlung': 'nghỉ bù và trả tiền',
    'Probezeit': 'Thử việc',
    'Mindestens 1, höchstens 4 Monate (§ 20 BBiG).': 'Ít nhất 1, nhiều nhất 4 tháng (§ 20 BBiG).',
    'Bei befristeten Verträgen muss die Probezeit im Verhältnis zur Dauer stehen (§ 15 Abs. 3 TzBfG).': 'Với hợp đồng có thời hạn, thời gian thử việc phải tương xứng với thời hạn hợp đồng (§ 15 Abs. 3 TzBfG).',
    'Höchstens 6 Monate (§ 622 Abs. 3 BGB).': 'Tối đa 6 tháng (§ 622 Abs. 3 BGB).',
    'Gesetzliche Fristen': 'Thời hạn luật định',
    'Nach Tarifvertrag': 'Theo thoả ước lương (Tarif)',
    'Andere Regelung': 'Quy định khác',
    'Kündigungsfrist': 'Thời hạn báo nghỉ việc',
    'Die Arbeitsagentur prüft auch die Kündigungsfristen.': 'Sở Lao động Đức cũng kiểm tra thời hạn báo nghỉ việc.',
    'Welche Frist?': 'Thời hạn nào?',
    '6 Wochen zum Quartalsende': '6 tuần, tính đến cuối quý',
    'Bitte die Wochenstunden eintragen.': 'Vui lòng điền số giờ mỗi tuần.',
    'Bitte die Urlaubstage eintragen.': 'Vui lòng điền số ngày phép.',
    'Bitte die Urlaubstage prüfen.': 'Vui lòng kiểm tra lại số ngày phép.',
    'Bitte die Stunden eintragen.': 'Vui lòng điền số giờ.',
    'Bitte die Probezeit eintragen.': 'Vui lòng điền thời gian thử việc.',
    'Bitte die Frist nennen.': 'Vui lòng nêu thời hạn.',

    /* ---------- Stelle: Vergütung und Leistungen ---------- */
    'Vergütung und Leistungen': 'Lương và phúc lợi',
    'Unterkunft wird gestellt': 'có bố trí chỗ ở',
    'Unterkunft für einen Teil': 'chỗ ở cho một phần nhân sự',
    'keine Unterkunft': 'không có chỗ ở',
    'Ausbildungsvergütung brutto im Monat': 'Lương học nghề gộp (brutto) mỗi tháng',
    'Bezahlung brutto': 'Trả lương gộp (brutto)',
    'pro Monat': 'theo tháng', 'pro Stunde': 'theo giờ',
    'Stundenlohn': 'Lương giờ', 'Monatslohn': 'Lương tháng',
    'Tarifgruppe': 'Nhóm lương theo Tarif (Tarifgruppe)',
    'Die Bezahlung nach Tarif ist Voraussetzung': 'Trả lương theo Tarif là điều kiện bắt buộc',
    'Steht im Tarifvertrag oder auf der Lohnabrechnung vergleichbarer Beschäftigter.': 'Có ghi trong thoả ước lương hoặc trên bảng lương của người lao động cùng vị trí.',
    'Wann wird der Lohn gezahlt?': 'Lương được trả khi nào?',
    'Zum Monatsende': 'Cuối tháng',
    'Bis zum 15. des Folgemonats': 'Chậm nhất ngày 15 tháng sau',
    'Anders': 'Khác',
    'Die Arbeitsagentur prüft auch die Fälligkeit des Entgelts.': 'Sở Lao động Đức cũng kiểm tra thời điểm trả lương.',
    'Wann?': 'Khi nào?',
    'zum 10. des Folgemonats': 'vào ngày 10 tháng sau',
    'Stellen Sie eine Unterkunft?': 'Doanh nghiệp có bố trí chỗ ở không?',
    'Ja, für alle': 'Có, cho tất cả',
    'Für einen Teil': 'Cho một phần',
    'Kosten für die Beschäftigten': 'Chi phí người lao động phải trả',
    'Kostenlos': 'Miễn phí',
    'Gegen Miete': 'Có thu tiền thuê',
    'Miete pro Monat': 'Tiền thuê mỗi tháng',
    'Weitere Leistungen': 'Phúc lợi khác',
    'Kostenlose Verpflegung wird beim Visum angerechnet.': 'Bữa ăn miễn phí được tính vào khi xét visa.',
    'Die Arbeitsagentur fragt nach Art und Wert dieser Leistungen.': 'Sở Lao động Đức hỏi về loại và giá trị các phúc lợi này.',
    'Welche Leistung?': 'Phúc lợi nào?',
    'Erforderliche Deutschkenntnisse': 'Trình độ tiếng Đức yêu cầu',
    'Die deutsche Botschaft in Vietnam verlangt, dass das Stellenangebot die nötigen Sprachkenntnisse nennt.': 'Đại sứ quán Đức tại Việt Nam yêu cầu thư mời làm việc phải nêu trình độ ngôn ngữ cần có.',
    'Kommt in das Stellenangebot und in den Arbeitsvertrag.': 'Sẽ được ghi vào thư mời làm việc và hợp đồng lao động.',
    'Weitere Anforderungen an Bewerberinnen und Bewerber': 'Yêu cầu khác đối với ứng viên',
    'z. B. Deutsch B1, Führerschein Klasse B': 'vd tiếng Đức B1, bằng lái xe hạng B',
    'z. B. Führerschein Klasse B': 'vd bằng lái xe hạng B',
    'Betrag fehlt.': 'Thiếu số tiền.',
    'Muss höher sein als im Vorjahr': 'Phải cao hơn năm trước',
    'Bitte den Betrag eintragen.': 'Vui lòng điền số tiền.',
    'Bitte den Stundenlohn prüfen.': 'Vui lòng kiểm tra lại lương giờ.',
    'Bitte den Monatslohn prüfen.': 'Vui lòng kiểm tra lại lương tháng.',
    'Bitte die Tarifgruppe eintragen.': 'Vui lòng điền nhóm lương theo Tarif.',
    'Bitte kurz angeben.': 'Vui lòng ghi ngắn gọn.',
    'Bitte die Miete eintragen.': 'Vui lòng điền tiền thuê.',
    'Bitte die Leistung nennen.': 'Vui lòng nêu phúc lợi.',

    /* ---------- Stelle: Ausbildung im Betrieb ---------- */
    'Ausbildung im Betrieb': 'Đào tạo tại doanh nghiệp',
    'bildet bereits aus': 'đã từng đào tạo nghề này',
    'bildet zum ersten Mal aus': 'đào tạo lần đầu',
    'Wer bildet aus?': 'Ai là người đào tạo?',
    'Andere Person': 'Người khác',
    'Geburtsdatum der Ausbilderin oder des Ausbilders': 'Ngày sinh của người đào tạo',
    'Die Kammer verlangt es im Ausbildungsvertrag.': 'Phòng nghề (IHK/HWK) yêu cầu ghi trong hợp đồng đào tạo nghề.',
    'Berufliche Qualifikation der Ausbilderin oder des Ausbilders': 'Trình độ chuyên môn của người đào tạo',
    'Die fachliche Eignung kann dann auf Antrag zuerkannt werden (§ 30 Abs. 6 BBiG). Wir klären das mit Ihnen.': 'Khi đó có thể nộp đơn xin công nhận đủ năng lực chuyên môn (§ 30 Abs. 6 BBiG). Chúng tôi sẽ làm rõ cùng quý doanh nghiệp.',
    'Ausbildereignung': 'Chứng chỉ sư phạm nghề (Ausbildereignung)',
    'Berufs- und arbeitspädagogische Eignung nach der Ausbilder-Eignungsverordnung (AEVO).': 'Năng lực sư phạm nghề theo Quy định về năng lực người đào tạo (Ausbilder-Eignungsverordnung, AEVO).',
    'Die zuständige Stelle kann auf Antrag vom Nachweis befreien (§ 6 Abs. 4 AEVO). Wir klären das mit Ihnen.': 'Cơ quan phụ trách có thể miễn chứng chỉ này nếu có đơn đề nghị (§ 6 Abs. 4 AEVO). Chúng tôi sẽ làm rõ cùng quý doanh nghiệp.',
    'Bilden Sie in diesem Beruf schon aus?': 'Doanh nghiệp đã đào tạo nghề này chưa?',
    'Ja, wir bilden in diesem Beruf aus': 'Rồi, chúng tôi đang đào tạo nghề này',
    'Nein, zum ersten Mal': 'Chưa, đây là lần đầu',
    'Vor dem ersten Vertrag prüft die zuständige Stelle kurz, ob Betrieb und Ausbilder/in geeignet sind (§§ 27 bis 30 BBiG). Das ist üblich und kein Hindernis – wir melden uns bei Ihnen und begleiten Sie dabei.': 'Trước hợp đồng đầu tiên, Phòng nghề sẽ kiểm tra nhanh xem doanh nghiệp và người đào tạo có đủ điều kiện không (§§ 27 đến 30 BBiG). Đây là thủ tục thông thường, không phải trở ngại – chúng tôi sẽ liên hệ với doanh nghiệp và hỗ trợ việc này.',
    'Ihr Betrieb in Zahlen': 'Doanh nghiệp qua các con số',
    'Die Gesamtzahl der Beschäftigten ergänzt Ihr Steuerbüro.': 'Tổng số người lao động sẽ do văn phòng thuế của doanh nghiệp bổ sung.',
    'Pflegefachkräfte im Betrieb': 'Số điều dưỡng viên tại cơ sở',
    'Fachkräfte im Ausbildungsberuf (einschließlich Meister/in, Ausbilder/in)': 'Số thợ lành nghề trong nghề đào tạo (tính cả thợ cả, người đào tạo)',
    'Fachkräfte im Ausbildungsberuf (einschl. Meister/in, Ausbilder/in)': 'Số thợ lành nghề trong nghề đào tạo (tính cả thợ cả, người đào tạo)',
    'Zählen Sie Personen, nicht Vollzeitstellen.': 'Tính theo đầu người.',
    'Zählen Sie Personen, nicht Vollzeitstellen: alle mit Abschluss in diesem Beruf oder langer Berufserfahrung darin.': 'Tính theo đầu người: những người có bằng nghề này hoặc nhiều năm làm nghề này.',
    'Bereits bestehende Ausbildungsverhältnisse in diesem Beruf': 'Số học viên đang học nghề này tại doanh nghiệp',
    'Ohne die neuen Auszubildenden dieser Stelle.': 'Không tính các học viên mới của vị trí này.',
    'Zuständige Kammer': 'Phòng nghề phụ trách',
    'Mitglieds- oder Betriebsnummer bei der Kammer': 'Mã thành viên hoặc mã doanh nghiệp tại Phòng nghề',
    'Berufsschule': 'Trường nghề (Berufsschule)',
    'Nur, wenn Sie sie schon kennen.': 'Chỉ điền nếu đã biết.',
    'Wer erstellt den Ausbildungsvertrag?': 'Ai soạn hợp đồng đào tạo nghề?',
    'Wir erstellen ihn selbst': 'Chúng tôi tự soạn',
    'Bitte das Geburtsdatum eintragen (TT.MM.JJJJ).': 'Vui lòng điền ngày sinh (ngày.tháng.năm, vd 12.05.1978).',
    'Bitte das Geburtsdatum prüfen.': 'Vui lòng kiểm tra lại ngày sinh.',
    'Bitte die Zahl eintragen. Eine Schätzung genügt.': 'Vui lòng điền con số. Ước lượng là đủ.',
    'Bitte die Zahl eintragen.': 'Vui lòng điền con số.',

    /* ---------- Stelle: kurzzeitige Beschäftigung ---------- */
    'Kurzzeitige Beschäftigung': 'Lao động ngắn hạn (thời vụ)',
    'Reisekosten trägt der Betrieb': 'Doanh nghiệp chịu chi phí đi lại',
    'Voraussetzungen nach § 15d der Beschäftigungsverordnung.': 'Các điều kiện theo § 15d Quy định về việc làm (Beschäftigungsverordnung).',
    'Wir übernehmen die erforderlichen Reisekosten für Hin- und Rückreise.': 'Chúng tôi chịu chi phí đi lại cần thiết cho lượt đi và lượt về.',
    'gilt für den ganzen Betrieb': 'áp dụng cho toàn doanh nghiệp',
    'Geht es um Erntehelfer in der Landwirtschaft?': 'Có phải là lao động thu hoạch trong nông nghiệp không?',
    'Erntehelfer in der Landwirtschaft fallen nicht unter § 15d BeschV. Wir klären mit Ihnen, welcher Weg passt.': 'Lao động thu hoạch trong nông nghiệp không thuộc diện § 15d BeschV. Chúng tôi sẽ cùng quý doanh nghiệp tìm diện phù hợp.',
    'Ohne Übernahme der Reisekosten ist diese Stelle nicht möglich': 'Nếu doanh nghiệp không chịu chi phí đi lại thì không thể tuyển vị trí này',
    'Ohne diese Bestätigung ist die Stelle nicht möglich': 'Thiếu xác nhận này thì không thể tuyển vị trí này',

    /* ---------- Zusammenfassung ---------- */
    'Art': 'Diện tuyển',
    'Qualifikation': 'Trình độ',
    'Zeitraum': 'Thời gian',
    'Arbeitsort': 'Nơi làm việc',
    'Arbeitszeit': 'Giờ làm việc',
    'Urlaub': 'Nghỉ phép',
    'Überstunden': 'Làm thêm giờ',
    'Vergütung je Ausbildungsjahr': 'Lương học nghề theo từng năm',
    'Vergütung': 'Lương',
    'Lohnzahlung': 'Thời điểm trả lương',
    'Unterkunft': 'Chỗ ở',
    'ja, für alle': 'có, cho tất cả', 'für alle': 'cho tất cả', 'für einen Teil': 'cho một phần', 'kostenlos': 'miễn phí',
    'Deutschkenntnisse': 'Trình độ tiếng Đức',
    'Berufsausübungserlaubnis': 'Giấy phép hành nghề',
    'erforderlich': 'bắt buộc', 'nicht erforderlich': 'không cần',
    'Weitere Anforderungen': 'Yêu cầu khác',
    'Ausbilder/in': 'Người đào tạo',
    'Qualifikation Ausbilder/in': 'Trình độ của người đào tạo',
    'Ausbildereignung noch offen': 'chưa có chứng chỉ sư phạm nghề',
    'Bildet in diesem Beruf aus': 'Đã đào tạo nghề này',
    'nein, zum ersten Mal': 'chưa, lần đầu',
    'Pflegefachkräfte / Auszubildende': 'Điều dưỡng viên / học viên',
    'Fachkräfte im Beruf / bestehende Ausbildungsverhältnisse': 'Thợ lành nghề trong nghề / học viên đang học',
    'Ausbildungsvertrag': 'Hợp đồng đào tạo nghề (Ausbildungsvertrag)',
    'erstellt der Betrieb': 'doanh nghiệp tự soạn',
    'Reisekosten': 'Chi phí đi lại',
    'trägt der Betrieb': 'doanh nghiệp chịu',
    'Einsatz im Betrieb': 'Thời gian làm tại doanh nghiệp',
    'Unterlagen, die wir von Ihnen brauchen': 'Giấy tờ chúng tôi cần doanh nghiệp cung cấp',
    'Sie müssen jetzt nichts hochladen. Wir fordern die Unterlagen einzeln an. Die zuständige Behörde kann im Einzelfall Weiteres verlangen.':
      'Hiện chưa cần tải gì lên. Chúng tôi sẽ đề nghị từng giấy tờ sau. Cơ quan phụ trách có thể yêu cầu thêm giấy tờ trong từng trường hợp.',
    'Zusammenfassung': 'Tóm tắt',
    'Bitte prüfen Sie Ihre Angaben. Aus ihnen entstehen die Unterlagen für Arbeitsagentur und Botschaft.': 'Vui lòng kiểm tra lại thông tin. Hồ sơ gửi Sở Lao động Đức và Đại sứ quán sẽ được lập từ các thông tin này.',
    'Ihr Betrieb': 'Doanh nghiệp',
    'Ihre Stellen': 'Vị trí tuyển dụng',
    'Prüfen und absenden': 'Kiểm tra và gửi',
    'Das klären wir gemeinsam': 'Những điểm chúng ta cùng làm rõ',
    'Sie können trotzdem absenden. Wir melden uns zu diesen Punkten.': 'Quý doanh nghiệp vẫn có thể gửi. Chúng tôi sẽ liên hệ về các điểm này.',
    'Drucken oder als PDF speichern': 'In hoặc lưu PDF',
    'Alles richtig': 'Tất cả đều đúng',

    /* ---------- Erklärungen ---------- */
    'Erklärungen': 'Cam kết và xác nhận',
    'Bestätigt': 'Đã xác nhận',
    'Werden die Beschäftigten an andere Unternehmen überlassen (Leiharbeit)?': 'Người lao động có bị cho doanh nghiệp khác thuê lại không (Leiharbeit – cho thuê lại lao động)?',
    'Für Leiharbeit erteilt die Arbeitsagentur keine Zustimmung (§ 40 Abs. 1 Nr. 2 AufenthG). Wir melden uns bei Ihnen.':
      'Sở Lao động Đức (Bundesagentur für Arbeit) không chấp thuận trường hợp cho thuê lại lao động (§ 40 Abs. 1 Nr. 2 AufenthG). Chúng tôi sẽ liên hệ với quý doanh nghiệp.',
    'Gibt es Rückstände bei Steuern oder Sozialversicherungsbeiträgen?': 'Doanh nghiệp có đang nợ thuế hoặc nợ đóng bảo hiểm xã hội không?',
    'Bitte kurz erläutern': 'Vui lòng giải thích ngắn gọn',
    'Ja, mit allen Seiten, die wir unterschreiben': 'Có, gồm mọi trang chúng tôi cần ký',
    'Nein, wir drucken alle Dokumente selbst': 'Không, chúng tôi tự in toàn bộ giấy tờ',
    'Für die Botschaft entstehen bis zu 50 Seiten pro Person. Im Ordner liegen nur die Seiten zur Unterschrift.': 'Hồ sơ nộp Đại sứ quán có thể tới 50 trang cho mỗi người. Trong bìa hồ sơ chỉ có các trang cần ký.',
    'Bestätigung und Datenschutz': 'Xác nhận và bảo vệ dữ liệu',
    'Die Angaben sind richtig und vollständig.': 'Các thông tin trên là đúng và đầy đủ.',
    'Ich habe die': 'Tôi đã đọc',
    'Datenschutzhinweise': 'thông tin về bảo vệ dữ liệu',
    'Vor Vertragsabschluss werden keine Daten ins Ausland übermittelt. Die Einwilligungen sind freiwillig und jederzeit ganz oder teilweise widerrufbar; die Verarbeitung bis zum Widerruf bleibt rechtmäßig.':
      'Trước khi ký hợp đồng, không có dữ liệu nào được chuyển ra nước ngoài. Các sự đồng ý này là tự nguyện và có thể rút lại toàn bộ hoặc một phần bất cứ lúc nào; việc xử lý dữ liệu trước thời điểm rút lại vẫn hợp pháp.',
    'Verbindlich absenden': 'Gửi chính thức',
    'Ohne diese Einwilligung können wir die Angaben nicht vorab verwenden.': 'Thiếu sự đồng ý này, chúng tôi không thể dùng trước các thông tin.',
    'Ohne diese Einwilligung ist die Rekrutierung in Vietnam nicht möglich.': 'Thiếu sự đồng ý này thì không thể tuyển dụng tại Việt Nam.',

    /* ---------- Abgeleitete Hinweise ---------- */
    'Voraussichtliches Ende:': 'Dự kiến kết thúc:',
    'Ende der Beschäftigung:': 'Kết thúc làm việc:',
    'Das sind rund': 'Tương đương khoảng',
    'Das sind': 'Tương đương',
    'Das angemessene Verhältnis von Auszubildenden zu Pflegefachkräften regelt das Landesrecht': 'Tỷ lệ phù hợp giữa học viên và điều dưỡng viên do luật của từng bang quy định',
    'Als angemessen gelten in der Regel: 1 bis 2 Fachkräfte = 1 Auszubildende/r, 3 bis 5 = 2, 6 bis 8 = 3, je weitere drei Fachkräfte eine/r mehr':
      'Tỷ lệ thường được coi là phù hợp: 1 đến 2 thợ lành nghề = 1 học viên, 3 đến 5 = 2, 6 đến 8 = 3, cứ thêm ba thợ lành nghề thì thêm một học viên',
    'Die Vergütung muss angemessen sein': 'Mức lương học nghề phải phù hợp',
    'Im Bäckerhandwerk ist der Tarifvertrag über Ausbildungsvergütungen bundesweit allgemeinverbindlich. Es gelten mindestens die tariflichen Sätze':
      'Trong nghề làm bánh mì, thoả ước về lương học nghề có hiệu lực chung trên toàn nước Đức. Phải trả ít nhất bằng mức của Tarif',
    'Ohne Tarifbindung darf die Vergütung höchstens 20 % unter dem Tarif der Branche liegen': 'Nếu không chịu ràng buộc thoả ước lương thì chỉ được thấp hơn Tarif của ngành tối đa 20 %',
    'Ihr Betrieb ist tarifgebunden': 'Doanh nghiệp chịu ràng buộc thoả ước lương (tarifgebunden)',
    'Ihr Betrieb ist bisher nicht als tarifgebunden eingetragen. Die Tarifbindung ist Voraussetzung für Saisonkräfte. Wir klären das mit Ihnen.':
      'Doanh nghiệp hiện chưa được ghi nhận là chịu ràng buộc thoả ước lương. Đây là điều kiện bắt buộc để tuyển lao động thời vụ. Chúng tôi sẽ làm rõ cùng quý doanh nghiệp.',
    'Angabe der deutschen Botschaft in Vietnam': 'theo thông tin của Đại sứ quán Đức tại Việt Nam',
    'Checkliste der Zentralen Stelle für Fachkräfteeinwanderung Hessen': 'Danh mục kiểm tra của Cơ quan trung tâm về nhập cư lao động lành nghề bang Hessen (ZFEH)',
    'Checkliste der Zentralstelle Fachkräfteeinwanderung NRW': 'Danh mục kiểm tra của Cơ quan trung tâm về nhập cư lao động lành nghề bang NRW (ZFE NRW)',
    'Tabelle des Hamburg Welcome Center': 'Bảng của Hamburg Welcome Center',
    'Checkliste des Landes Schleswig-Holstein': 'Danh mục kiểm tra của bang Schleswig-Holstein',

    /* ---------- Offene Punkte ---------- */
    'Betriebsnummer beantragen': 'Xin cấp mã số cơ sở (Betriebsnummer)',
    'Bundesagentur für Arbeit': 'Sở Lao động Đức (Bundesagentur für Arbeit)',
    'Betriebsnummer und aktuelle Beschäftigtenzahl kommen vom Steuerbüro': 'Mã số cơ sở và số người lao động hiện tại sẽ do văn phòng thuế cung cấp',
    'Betriebsnummer übernehmen wir aus Ihrer Lohnabrechnung': 'Chúng tôi lấy mã số cơ sở từ bảng lương của doanh nghiệp',
    'Tarifbindung klären': 'Làm rõ việc ràng buộc thoả ước lương (Tarif)',
    'Eignung als Ausbildungsbetrieb feststellen lassen': 'cần được xác nhận đủ điều kiện là cơ sở đào tạo nghề',
    'zuständige Kammer klären': 'cần làm rõ Phòng nghề phụ trách',
    'Berufsausübungserlaubnis erforderlich': 'cần giấy phép hành nghề (Berufsausübungserlaubnis)',
    'Pflicht zu Überstunden – Botschaften lehnen das häufig ab': 'có nghĩa vụ làm thêm giờ – Đại sứ quán thường từ chối',
    'Befristung über 2 Jahre braucht einen sachlichen Grund': 'hợp đồng có thời hạn trên 2 năm cần có lý do khách quan',
    'Betrieb jünger als 24 Monate – die Arbeitsagentur kann weitere Nachweise verlangen': 'Doanh nghiệp thành lập chưa đủ 24 tháng – Sở Lao động Đức có thể yêu cầu thêm giấy tờ chứng minh',
    'Leiharbeit: keine Zustimmung der Arbeitsagentur möglich': 'Cho thuê lại lao động (Leiharbeit): Sở Lao động Đức không thể chấp thuận',
    'Rückstände bei Steuern oder Sozialversicherung': 'Đang nợ thuế hoặc bảo hiểm xã hội',

    /* ---------- Unterlagen (Seitenleiste) ---------- */
    'Kooperationsvertrag': 'Hợp đồng hợp tác (Kooperationsvertrag)',
    'Erklärung zum Beschäftigungsverhältnis': 'Tờ khai quan hệ lao động (Erklärung zum Beschäftigungsverhältnis)',
    'Arbeitsverträge': 'Các hợp đồng lao động (Arbeitsverträge)',
    'Arbeitsvertrag': 'Hợp đồng lao động (Arbeitsvertrag)',
    'Ausbildungsverträge': 'Các hợp đồng đào tạo nghề (Ausbildungsverträge)',
    'für Kammer und Arbeitsagentur': 'gửi Phòng nghề và Sở Lao động Đức',
    'Zusatzblatt A': 'Phụ lục A (Zusatzblatt A)',
    'Anerkennungspartnerschaft': 'Đối tác công nhận văn bằng (Anerkennungspartnerschaft)',
    'Zusatzblatt D': 'Phụ lục D (Zusatzblatt D)',
    'kurzzeitige kontingentierte Beschäftigung': 'lao động ngắn hạn',
    'entstehen aus Ihren Angaben': 'được lập từ thông tin doanh nghiệp cung cấp',
    'Prüfung dieser Stelle': 'Kiểm tra vị trí này',
    'nach deutschem Arbeits- und Aufenthaltsrecht': 'theo luật lao động và luật cư trú của Đức',

    /* ---------- Seiten ---------- */
    'Guten Tag.': 'Xin chào.',
    'Für Visum und Verträge brauchen wir einmalig die Daten Ihres Betriebs und Ihrer offenen Stellen.': 'Để làm visa và hợp đồng, chúng tôi cần một lần dữ liệu về doanh nghiệp và các vị trí đang tuyển.',
    'Für Visum und Verträge brauchen wir einmalig die Daten Ihres Betriebs und Ihrer offenen Stellen. Das meiste haben wir schon eingetragen – Sie prüfen und ergänzen.':
      'Để làm visa và hợp đồng, chúng tôi cần một lần dữ liệu về doanh nghiệp và các vị trí đang tuyển. Phần lớn chúng tôi đã điền sẵn – quý doanh nghiệp chỉ cần kiểm tra và bổ sung.',
    'Vorbereitete Angaben prüfen': 'Kiểm tra thông tin đã điền sẵn',
    'Firma, Anschrift, Ansprechperson': 'Công ty, địa chỉ, người liên hệ',
    'Mit Vorschlägen für Ihren Beruf': 'Có gợi ý sẵn theo nghề',
    'Alles auf einen Blick': 'Xem lại toàn bộ',
    'Etwa 5 Minuten für eine Stelle': 'Khoảng 5 phút cho một vị trí',
    'Wird automatisch gespeichert – Sie können jederzeit unterbrechen': 'Tự động lưu – có thể dừng bất cứ lúc nào',
    'Bitte bereithalten: eine aktuelle Lohnabrechnung': 'Vui lòng chuẩn bị sẵn: một bảng lương gần đây',
    'Weitermachen': 'Làm tiếp',
    'Jetzt starten': 'Bắt đầu',
    'Bitte prüfen Sie, was wir vorbereitet haben, und ergänzen Sie den Rest.': 'Vui lòng kiểm tra phần chúng tôi đã chuẩn bị và bổ sung phần còn lại.',
    'Vier kurze Abschnitte.': 'Bốn mục ngắn.',
    'Weiter zu Ihren Stellen': 'Tiếp tục tới vị trí tuyển dụng',
    'Noch keine Angaben': 'Chưa có thông tin',
    'Vollständig': 'Đầy đủ',
    'Ähnliche Stelle anlegen': 'Tạo vị trí tương tự',
    'Kopieren': 'Sao chép',
    'Stelle löschen': 'Xoá vị trí',
    'Löschen': 'Xoá',
    'Ihre offenen Stellen': 'Các vị trí đang tuyển',
    'Eine Karte je Stelle. Gleiche Stellen fassen Sie zusammen, zum Beispiel „2 Köche“.': 'Mỗi vị trí một thẻ. Các vị trí giống nhau thì gộp chung, ví dụ „2 đầu bếp“.',
    'Erste Stelle anlegen': 'Tạo vị trí đầu tiên',
    'Fachkraft, Auszubildende oder Saisonkraft': 'Thợ lành nghề, học viên học nghề hoặc lao động thời vụ',
    'Weitere Stelle': 'Thêm vị trí',
    'Weiter zur Prüfung': 'Tiếp tục tới bước kiểm tra',
    'Zur Übersicht': 'Về danh sách',
    'Stelle speichern': 'Lưu vị trí',
    'Erneut absenden': 'Gửi lại',
    'Vielen Dank.': 'Xin cảm ơn.',
    'Ihre Angaben sind vollständig. Wir bereiten jetzt die Unterlagen vor.': 'Thông tin của quý doanh nghiệp đã đầy đủ. Chúng tôi bắt đầu chuẩn bị hồ sơ.',
    'Testversion: Es wurden keine Daten übertragen. Alles bleibt auf diesem Gerät gespeichert.': 'Bản thử: không có dữ liệu nào được gửi đi. Mọi thứ chỉ lưu trên thiết bị này.',
    'Wir prüfen Ihre Angaben': 'Chúng tôi kiểm tra thông tin',
    'und melden uns bei Rückfragen.': 'và sẽ liên hệ nếu cần hỏi thêm.',
    'Sie erhalten die Verträge per E-Mail': 'Quý doanh nghiệp nhận hợp đồng qua e-mail',
    'Wir bereiten die Anträge vor': 'Chúng tôi chuẩn bị các hồ sơ xin phép',
    'für Arbeitsagentur, Kammer und Botschaft.': 'gửi Sở Lao động Đức, Phòng nghề và Đại sứ quán.',
    'Angaben ansehen oder ändern': 'Xem hoặc sửa thông tin',
    'Zusammenfassung drucken': 'In bản tóm tắt',
    /* Steuerbüro */
    'Ihrem Mandanten': 'khách hàng của quý văn phòng',
    'Ihr Mandant': 'Khách hàng của quý văn phòng',
    'Zum Formular des Betriebs': 'Tới biểu mẫu của doanh nghiệp',
    'Anfrage an das Steuerbüro': 'Đề nghị gửi văn phòng thuế',
    'Vergeben vom Betriebsnummern-Service der Bundesagentur für Arbeit.': 'Do bộ phận Betriebsnummern-Service của Sở Lao động Đức (Bundesagentur für Arbeit) cấp.',
    'Einschließlich Inhaber/in, ohne Auszubildende. Stand heute, kein Jahresdurchschnitt.': 'Tính cả chủ cơ sở, không tính học viên học nghề. Số liệu hôm nay, không phải trung bình năm.',
    'Absenden': 'Gửi',

    /* ---------- Datensatz (#/daten) ---------- */
    'Person': 'Người',
    'Unterlagen': 'Giấy tờ',
    'Erklärung': 'Cam kết',
    'Firma': 'Tên công ty',
    'Stammdaten gelesen aus dem Impressum': 'Dữ liệu gốc đọc từ trang Impressum',
    'Gründung': 'Thành lập',
    'Jünger als 24 Monate': 'Thành lập chưa đủ 24 tháng',
    'Tarifbindung (§ 3 / § 5 TVG)': 'Ràng buộc thoả ước lương (§ 3 / § 5 TVG)',
    'Grundlage': 'Căn cứ',
    'Unterzeichner/in': 'Người ký',
    'E-Mail / Telefon': 'E-mail / điện thoại',
    'Rechnungs-E-Mail / USt-IdNr.': 'E-mail hoá đơn / Mã số thuế GTGT (USt-IdNr.)',
    'Beschäftigungsart': 'Diện tuyển',
    'Weg der Qualifikation': 'Diện trình độ',
    'Anzahl': 'Số lượng',
    'Befristung': 'Thời hạn hợp đồng',
    'Umfang / Wochenstunden': 'Hình thức / số giờ mỗi tuần',
    'Arbeitstage je Woche': 'Ngày làm việc mỗi tuần',
    'Urlaub (Arbeitstage)': 'Nghỉ phép (ngày làm việc)',
    'Jahresbrutto (Monatslohn × 12)': 'Lương gộp cả năm (lương tháng × 12)',
    'Fälligkeit des Entgelts': 'Thời điểm trả lương',
    'Ausbildungsvergütung': 'Lương học nghề',
    'Geburtsdatum Ausbilder/in': 'Ngày sinh người đào tạo',
    'Berufliche Qualifikation Ausbilder/in': 'Trình độ chuyên môn của người đào tạo',
    'Bildet bereits aus': 'Đã từng đào tạo',
    'Bestehende Ausbildungsverhältnisse in diesem Beruf': 'Số học viên đang học nghề này',
    'Angemessen laut BIBB-Empfehlung (höchstens)': 'Mức phù hợp theo khuyến nghị của BIBB (tối đa)',
    'Kammer': 'Phòng nghề',
    'Ausbildungsvertrag durch': 'Hợp đồng đào tạo do ai soạn',
    'Probezeit (Monate)': 'Thử việc (tháng)',
    'Geldwerte Leistungen': 'Phúc lợi quy ra tiền',
    'Berufsausübungserlaubnis nötig': 'Cần giấy phép hành nghề',
    'Reisekosten trägt Betrieb': 'Doanh nghiệp chịu chi phí đi lại',
    'Höchstens 10 von 12 Monaten im Betrieb': 'Tối đa 10 trên 12 tháng tại doanh nghiệp',
    'Erntehelfer Landwirtschaft': 'Lao động thu hoạch nông nghiệp',
    'Leiharbeit': 'Cho thuê lại lao động (Leiharbeit)',
    'Rückstände Steuern/SV': 'Nợ thuế/bảo hiểm xã hội',
    'Service-Ordner': 'Bìa hồ sơ dịch vụ',
    'Einwilligungen': 'Các sự đồng ý',
    'Hinweise': 'Thông tin bảo vệ dữ liệu', 'Vorab': 'Dùng trước', 'Vietnam': 'Việt Nam',
    'allein': 'một mình', 'identisch': 'trùng người ký',
    'Datensatz': 'Bộ dữ liệu',
    'Bereich': 'Phần', 'Angabe': 'Thông tin', 'Wert': 'Giá trị',
    'Zurück zum Formular': 'Quay lại biểu mẫu',
    'Als JSON kopieren': 'Sao chép dạng JSON',

    /* ---------- Fenster, Meldungen, Testmenü ---------- */
    'Schließen': 'Đóng',
    'Kopieren nicht möglich. Bitte den Text von Hand markieren.': 'Không sao chép được. Vui lòng tự bôi đen đoạn chữ.',
    'Link kopiert.': 'Đã sao chép link.',
    'Kopie angelegt. Bitte anpassen.': 'Đã tạo bản sao. Vui lòng chỉnh lại.',
    'Stelle löschen?': 'Xoá vị trí này?',
    'Abbrechen': 'Huỷ',
    'Datensatz kopiert.': 'Đã sao chép bộ dữ liệu.',
    'Es werden keine Daten übertragen. Alles bleibt auf diesem Gerät.': 'Không có dữ liệu nào được gửi đi. Mọi thứ chỉ nằm trên thiết bị này.',
    'Beispielbetrieb neu laden': 'Nạp lại doanh nghiệp mẫu',
    'Kunde mit vorbereiteten Angaben, noch ohne Stellen': 'Khách hàng đã có thông tin điền sẵn, chưa có vị trí nào',
    'Beispiel vollständig ausfüllen': 'Điền đầy đủ ví dụ mẫu',
    'Fachkraft, Auszubildende und Saisonkraft – direkt zur Prüfung': 'Thợ lành nghề, học viên học nghề và lao động thời vụ – vào thẳng bước kiểm tra',
    'Leeres Formular': 'Biểu mẫu trống',
    'Neukunde ohne vorbereitete Angaben': 'Khách hàng mới, chưa có thông tin điền sẵn',
    'Zuordnung zu EzB und Zoho CRM': 'Đối chiếu với EzB và Zoho CRM',
    'Ansicht für das Steuerbüro': 'Màn hình của văn phòng thuế',
    'So sieht der weitergegebene Link aus': 'Link được chuyển đi sẽ hiển thị như thế này',
    'Beispielbetrieb geladen.': 'Đã nạp doanh nghiệp mẫu.',
    'Leeres Formular.': 'Biểu mẫu trống.',
    'Beispiel ausgefüllt.': 'Đã điền ví dụ mẫu.',
    'Die Datei ist größer als 15 MB.': 'Tệp lớn hơn 15 MB.',

    /* ---------- Prüfregeln (recht.js) ---------- */
    'Ausbildungsvergütung eingetragen': 'Đã điền lương học nghề',
    'Die Vergütung muss jedes Jahr steigen': 'Lương học nghề phải tăng mỗi năm',
    'Unter der gesetzlichen Mindestvergütung – nur zulässig, wenn Ihr Tarifvertrag das so regelt': 'Thấp hơn mức lương học nghề tối thiểu theo luật – chỉ được phép nếu thoả ước lương của doanh nghiệp quy định như vậy',
    'Vergütung über der gesetzlichen Mindestvergütung': 'Lương học nghề cao hơn mức tối thiểu theo luật',
    'Verhältnis Fachkräfte zu Auszubildenden': 'Tỷ lệ thợ lành nghề trên học viên',
    'Ausbildereignung fehlt noch (Prüfung nach AEVO oder Teil IV der Meisterprüfung)': 'Chưa có chứng chỉ sư phạm nghề (thi theo AEVO hoặc Phần IV kỳ thi thợ cả)',
    'Fachliche Eignung der Ausbilderin oder des Ausbilders klären': 'Cần làm rõ năng lực chuyên môn của người đào tạo',
    'Gehaltsschwelle für Berufserfahrene': 'Ngưỡng lương cho diện có kinh nghiệm làm nghề',
    'Der Weg über Berufserfahrung ist nur in Berufen ohne Berufsausübungserlaubnis möglich': 'Diện kinh nghiệm làm nghề chỉ áp dụng cho các nghề không cần giấy phép hành nghề',
    'Anerkennungspartnerschaft: Zusatzblatt A zur Erklärung zum Beschäftigungsverhältnis': 'Đối tác công nhận văn bằng: cần Phụ lục A (Zusatzblatt A) kèm Tờ khai quan hệ lao động',
    'Anerkennungspartnerschaft: Vereinbarung zwischen Betrieb und Fachkraft': 'Đối tác công nhận văn bằng: cần thoả thuận giữa doanh nghiệp và người thợ',
    'Anerkennungspartnerschaft: Nachweis, dass der Betrieb für Ausbildung oder Nachqualifizierung geeignet ist': 'Đối tác công nhận văn bằng: cần giấy tờ chứng minh doanh nghiệp đủ điều kiện đào tạo hoặc bồi dưỡng bổ sung',
    'Anerkennungspartnerschaft: gegebenenfalls Weiterbildungsplan': 'Đối tác công nhận văn bằng: kế hoạch bồi dưỡng (nếu cần)',
    'Tarifbindung': 'Ràng buộc thoả ước lương (Tarif)',
    'Betrieb ist tarifgebunden': 'Doanh nghiệp chịu ràng buộc thoả ước lương',
    'Tarifbindung fehlt oder ist offen – Voraussetzung für diese Stelle': 'Chưa có hoặc chưa rõ ràng buộc thoả ước lương – đây là điều kiện bắt buộc của vị trí này',
    'Erntehelfer in der Landwirtschaft fallen nicht unter diese Regelung': 'Lao động thu hoạch trong nông nghiệp không thuộc quy định này',
    /* Tarif Gastgewerbe */
    'Tarifgruppe 3 Ziff. 1 (erstes Jahr nach dreijähriger Ausbildung)': 'nhóm lương Tarifgruppe 3 Ziff. 1 (năm đầu sau khi học nghề 3 năm)',
    'Bewertungsgruppe 5 (Fachkräfte mit dreijähriger Ausbildung im Tätigkeitsberuf)': 'nhóm Bewertungsgruppe 5 (thợ lành nghề đã học nghề 3 năm đúng nghề đang làm)',
    'Einstieg nach Ausbildung (Fachkräfte mit dreijähriger Regelausbildung)': 'bậc khởi điểm sau học nghề (thợ lành nghề đã học nghề chính quy 3 năm)',
    'Bewertungsgruppe 3.1 (Fachkräfte mit abgeschlossener Berufsausbildung, 1. und 2. Beschäftigungsjahr)': 'nhóm Bewertungsgruppe 3.1 (thợ lành nghề đã tốt nghiệp học nghề, năm làm việc thứ 1 và 2)',
    'Bewertungsgruppe 3.1 (abgeschlossene Berufsausbildung im Tätigkeitsberuf)': 'nhóm Bewertungsgruppe 3.1 (đã tốt nghiệp học nghề đúng nghề đang làm)',
    'Laufzeit des Tarifvertrags bis 30.06.2027.': 'Thoả ước lương có hiệu lực đến 30.06.2027.',
    'Der Tarifvertrag ist gekündigt und wirkt nach; einen neuen Abschluss gibt es noch nicht.': 'Thoả ước lương đã bị chấm dứt nhưng vẫn tiếp tục có hiệu lực (Nachwirkung); chưa có thoả ước mới.',
    'Für 2027 gibt es noch keinen neuen Abschluss.': 'Chưa có thoả ước mới cho năm 2027.',
    'Tarifgruppe 3 04 / 4 04 (Ecklohn: Koch, Kellner; unterste Gruppe für Beschäftigte mit dreijähriger Ausbildung)': 'nhóm lương Tarifgruppe 3 04 / 4 04 (lương chuẩn Ecklohn: đầu bếp, phục vụ bàn; nhóm thấp nhất cho người đã học nghề 3 năm)',
    'Bewertungsgruppe 5 (Fachkräfte mit abgeschlossener Berufsausbildung)': 'nhóm Bewertungsgruppe 5 (thợ lành nghề đã tốt nghiệp học nghề)',
    'Bewertungsgruppe 3 (Eckentgelt: Fachkräfte direkt nach der Ausbildung)': 'nhóm Bewertungsgruppe 3 (lương chuẩn Eckentgelt: thợ lành nghề ngay sau khi học nghề xong)',
    'Bewertungsgruppe 5 (Fachkräfte mit abgeschlossener 3-jähriger Ausbildung)': 'nhóm Bewertungsgruppe 5 (thợ lành nghề đã tốt nghiệp học nghề 3 năm)',
    'Eckentgelt laut BMAS-Tarifdatenblatt (Entgeltgruppe 3, Stufe nicht bestätigt)': 'lương chuẩn (Eckentgelt) theo bảng dữ liệu thoả ước của Bộ Lao động Đức BMAS (nhóm Entgeltgruppe 3, chưa xác nhận được bậc)',
    'Bewertungsgruppe 3 (Fachkräfte mit abgeschlossener Berufsausbildung im Tätigkeitsberuf ab 1. Berufsjahr nach der Ausbildung)': 'nhóm Bewertungsgruppe 3 (thợ lành nghề đã tốt nghiệp học nghề đúng nghề đang làm, từ năm làm nghề đầu tiên sau khi học xong)',
    'Bewertungsgruppe 5.1 (Fachkräfte mit abgeschlossener 3-jähriger Berufsausbildung im Gastgewerbe ab dem 1. Berufsjahr nach der Ausbildung)': 'nhóm Bewertungsgruppe 5.1 (thợ lành nghề đã tốt nghiệp học nghề 3 năm trong ngành nhà hàng – khách sạn, từ năm làm nghề đầu tiên sau khi học xong)',
    'Ecklohn (Einstiegslohn für Fachkräfte nach der Ausbildung)': 'lương chuẩn Ecklohn (lương khởi điểm của thợ lành nghề sau khi học nghề xong)',
    'Bewertungsgruppe 3 (Fachkräfte mit abgeschlossener Berufsausbildung ab 1. Berufsjahr)': 'nhóm Bewertungsgruppe 3 (thợ lành nghề đã tốt nghiệp học nghề, từ năm làm nghề đầu tiên)',
    'Entgeltgruppe V (Fachkräfte mit dreijähriger Ausbildung im 1. Berufsjahr)': 'nhóm Entgeltgruppe V (thợ lành nghề đã học nghề 3 năm, trong năm làm nghề đầu tiên)',
    'Lohn- und Gehaltsgruppe 4 (Fachtätigkeiten mit dreijähriger Berufsausbildung ab dem 1. Berufsjahr nach der Ausbildung)': 'nhóm Lohn- und Gehaltsgruppe 4 (công việc chuyên môn của người đã học nghề 3 năm, từ năm làm nghề đầu tiên sau khi học xong)',
    'Dieser Wert ist berechnet aus der bisherigen Tabelle und der vereinbarten Erhöhung – die neue Tabelle ist noch nicht veröffentlicht.': 'Con số này được tính từ bảng lương cũ và mức tăng đã thoả thuận – bảng lương mới chưa được công bố.',
    'Seitdem gilt ein neuer Abschluss; die neuen Beträge sind noch nicht veröffentlicht.': 'Từ sau ngày đó đã có thoả ước mới; các mức mới chưa được công bố.',
    'Neuer Abschluss vom 04.12.2026: plus 3,1 % ab 01.12.2026 und ab 01.12.2027, Laufzeit bis 31.10.2028.': 'Thoả ước mới ký ngày 04.12.2026: tăng 3,1 % từ 01.12.2026 và từ 01.12.2027, có hiệu lực đến 31.10.2028.',
    'Abschluss vom Oktober 2026: plus 3,5 % ab 01.10.2026, ab 01.07.2027 und ab 01.07.2028; kündbar zum 31.12.2028.': 'Thoả ước ký tháng 10/2026: tăng 3,5 % từ 01.10.2026, từ 01.07.2027 và từ 01.07.2028; có thể chấm dứt sớm nhất vào 31.12.2028.',
    'Der Tarifvertrag ist seit 30.06.2026 kündbar; ein neuer Abschluss ist nicht veröffentlicht.': 'Thoả ước lương có thể bị chấm dứt kể từ 30.06.2026; chưa có thoả ước mới nào được công bố.',
    'Der Tarifvertrag ist erstmals zum 31.12.2026 kündbar; für 2027 ist noch kein neuer Abschluss veröffentlicht.': 'Thoả ước lương có thể bị chấm dứt sớm nhất vào 31.12.2026; chưa có thoả ước mới cho năm 2027 được công bố.',
    'Neuer Abschluss vom 28.09.2026: plus 4 % ab 01.11.2026 und ab 01.11.2027, Laufzeit bis 30.06.2028.': 'Thoả ước mới ký ngày 28.09.2026: tăng 4 % từ 01.11.2026 và từ 01.11.2027, có hiệu lực đến 30.06.2028.',
    'Der Tarifvertrag ist erstmals zum 31.03.2027 kündbar.': 'Thoả ước lương có thể bị chấm dứt sớm nhất vào 31.03.2027.',
    'Laufzeit des Tarifvertrags bis 30.04.2028.': 'Thoả ước lương có hiệu lực đến 30.04.2028.',
    'Für Weser-Ems und die Ostfriesischen Inseln gelten eigene Tarifverträge.': 'Vùng Weser-Ems và các đảo Ostfriesland có thoả ước lương riêng.',
    'Der Tarifvertrag ist seit 30.09.2026 kündbar; ein neuer Abschluss ist nicht bekannt.': 'Thoả ước lương có thể bị chấm dứt kể từ 30.09.2026; chưa thấy có thoả ước mới.',
    'Die Laufzeit des Tarifvertrags endete am 31.07.2026; er wirkt nach, einen neuen Abschluss gibt es noch nicht.': 'Thoả ước lương đã hết thời hạn ngày 31.07.2026; thoả ước vẫn tiếp tục có hiệu lực (Nachwirkung), chưa có thoả ước mới.',
    'Der Tarifvertrag ist zum 30.06.2026 gekündigt und wirkt nach; über einen neuen Abschluss wird seit Juli 2026 verhandelt.': 'Thoả ước lương đã bị chấm dứt từ 30.06.2026 nhưng vẫn tiếp tục có hiệu lực (Nachwirkung); hai bên đàm phán thoả ước mới từ tháng 7/2026.',
    'Der Tarifvertrag ist erstmals zum 30.04.2027 kündbar.': 'Thoả ước lương có thể bị chấm dứt sớm nhất vào 30.04.2027.',
    /* Suchfeld Tarifvertrag / Arbeitgeberverband */
    'Vorschläge für Ihr Bundesland und Ihre Branche': 'Gợi ý theo bang và ngành của doanh nghiệp',
    'Vorschläge für Ihr Bundesland': 'Gợi ý theo bang của doanh nghiệp',
    'Vorschläge für Ihre Branche': 'Gợi ý theo ngành của doanh nghiệp',
    'Für Ihr Bundesland und Ihre Branche ist uns kein allgemeinverbindlicher Tarifvertrag bekannt. Bitte wählen Sie Ihren Tarifvertrag aus der Liste oder tragen Sie ihn selbst ein.': 'Chúng tôi chưa thấy thoả ước áp dụng chung nào cho bang và ngành của doanh nghiệp. Xin chọn thoả ước trong danh sách dưới đây hoặc tự ghi tên.',
    'Tippen Sie den Namen oder die Branche, zum Beispiel „DEHOGA“, „Bäcker“ oder „Friseur“.': 'Hãy gõ tên hoặc ngành, ví dụ „DEHOGA“, „Bäcker“ (bánh mì) hoặc „Friseur“ (cắt tóc).',
    'Anderer Tarifvertrag / anderer Verband – Namen selbst eintragen': 'Thoả ước lương khác / hiệp hội khác – tự điền tên',
    'Suchen, z. B. DEHOGA, Bäcker, Friseur': 'Tìm, ví dụ DEHOGA, Bäcker, Friseur',
    'Treffer': 'Kết quả tìm',
    'Auch ein Haustarifvertrag zählt – Sie finden ihn in der Liste.': 'Thoả ước lương riêng của doanh nghiệp (Haustarifvertrag) cũng được tính – có sẵn trong danh mục.',
    'Mitglied ohne Tarifbindung (OT)? Dann gilt der Tarifvertrag für Ihren Betrieb nicht automatisch – wählen Sie in diesem Fall oben „Nein“.': 'Doanh nghiệp là hội viên không ràng buộc thoả ước (OT – ohne Tarifbindung)? Khi đó thoả ước lương không tự động áp dụng cho doanh nghiệp – trong trường hợp này hãy chọn „Không“ ở trên.',
    'bundesweit': 'toàn nước Đức',
    'mehrere Bundesländer': 'nhiều bang',
    'Hotel- und Gaststättengewerbe': 'Ngành nhà hàng – khách sạn',
    'Bäckerhandwerk': 'Nghề làm bánh mì',
    'Konditorenhandwerk': 'Nghề làm bánh ngọt',
    'Fleischerhandwerk': 'Nghề thịt',
    'Pflege und Gesundheit': 'Điều dưỡng và y tế',
    'Gebäudereinigung': 'Vệ sinh toà nhà',
    'Bau, Maler, Dachdecker, Elektro': 'Xây dựng, sơn, lợp mái, điện',
    'Metall- und Elektroindustrie, Metallhandwerk': 'Công nghiệp kim loại – điện, nghề cơ khí',
    'Kfz-Gewerbe': 'Ngành ô tô',
    'Sanitär, Heizung, Klima': 'Cấp thoát nước, sưởi, điều hoà',
    'Friseurhandwerk': 'Nghề cắt tóc',
    'Einzelhandel und Großhandel': 'Bán lẻ và bán buôn',
    'Spedition und Logistik': 'Giao nhận và logistics',
    'Landwirtschaft, Gartenbau, Floristik': 'Nông nghiệp, làm vườn, hoa',
    /* Vorbelegung aus dem Tarif */
    'Nach Tarif vorbelegt – bitte prüfen': 'Đã điền sẵn theo thoả ước lương (Tarif) – vui lòng kiểm tra',
    'berechneter Wert, die neue Tabelle ist noch nicht veröffentlicht': 'con số tự tính, bảng lương mới chưa được công bố',
    'Tarifvertrag in Nachwirkung': 'thoả ước đã hết hạn nhưng vẫn còn hiệu lực (Nachwirkung)',
    'nach Tarif vorbelegt': 'điền sẵn theo thoả ước lương (Tarif)',
    'mit dem gesetzlichen Mindestlohn vorbelegt': 'điền sẵn bằng lương tối thiểu theo luật',
    'mit dem Mindestbetrag vorbelegt': 'điền sẵn bằng mức thấp nhất được phép',
    'So zählt die Regel: Gezählt werden die Kalendermonate, in denen in Ihrem Betrieb mindestens eine Saisonkraft nach § 15d arbeitet – egal wie viele Personen. In jedem Zeitraum von 12 Monaten dürfen das höchstens 10 Monate sein. Beispiel: Saisonkräfte von März bis Juni (4 Monate) und neue Saisonkräfte für 8 Monate ergeben zusammen 12 Monate – das ist zu viel. Die neuen Saisonkräfte dürften dann höchstens 6 Monate bleiben.': 'Cách tính: đếm số tháng có ít nhất một lao động thời vụ (diện § 15d) làm việc tại cơ sở – không phụ thuộc bao nhiêu người. Trong mỗi khoảng 12 tháng, số tháng đó tối đa là 10. Ví dụ: đã có lao động thời vụ từ tháng 3 đến tháng 6 (4 tháng), nay tuyển thêm người làm 8 tháng thì cộng lại 12 tháng – vượt quy định. Khi đó người mới chỉ được làm tối đa 6 tháng.',
    'Liste einklappen': 'Thu gọn danh sách',
    'Wird übertragen …': 'Đang gửi …',
    'Die Angaben konnten gerade nicht übertragen werden. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.': 'Chưa gửi được thông tin. Xin kiểm tra kết nối mạng rồi thử lại.',
    'Test': 'Thử',
    'Mit dem Ausbildungsentgelt nach TVAöD-Pflege vorbelegt – bitte prüfen': 'Đã điền sẵn lương học nghề theo thoả ước điều dưỡng khu vực công (TVAöD-Pflege) – xin kiểm tra lại',
    'Mit dem Pflegemindestlohn vorbelegt – bitte prüfen': 'Đã điền sẵn bằng lương tối thiểu ngành điều dưỡng – xin kiểm tra lại',
    ' · nach TVAöD-Pflege vorbelegt': ' · điền sẵn theo thoả ước điều dưỡng khu vực công',
    ' · mit dem Pflegemindestlohn vorbelegt': ' · điền sẵn bằng lương tối thiểu ngành điều dưỡng',
    'nein – Ausbildungsentgelt nach TVAöD-Pflege als Orientierung vorbelegt': 'không – điền sẵn lương học nghề theo thoả ước điều dưỡng khu vực công để tham khảo',
    'nein – mit dem Pflegemindestlohn vorbelegt': 'không – điền sẵn bằng lương tối thiểu ngành điều dưỡng',
    'Falsch gewählt? Tippen Sie einfach die richtige Art an – Ihre Angaben zum Betrieb bleiben erhalten.': 'Chọn nhầm? Chỉ cần bấm vào diện đúng – thông tin doanh nghiệp đã điền vẫn được giữ nguyên.',
    'Mit dem Tariflohn für Fachkräfte vorbelegt – bitte prüfen': 'Đã điền sẵn bằng lương thoả ước cho thợ có bằng – xin kiểm tra lại',
    'mit dem Tariflohn für Fachkräfte vorbelegt': 'điền sẵn bằng lương thoả ước cho thợ có bằng',
    'Die Vergütung steigt jedes Ausbildungsjahr, wie es das Gesetz verlangt – im gleichen Verhältnis wie die gesetzliche Mindestvergütung (2. Jahr +18 %, 3. Jahr +35 %, 4. Jahr +40 %).': 'Lương học nghề tăng mỗi năm như luật yêu cầu – cùng tỉ lệ với lương học nghề tối thiểu theo luật (năm 2 +18 %, năm 3 +35 %, năm 4 +40 %).',
    'Wo arbeiten die neuen Beschäftigten?': 'Người lao động mới sẽ làm việc ở đâu?',
    'Die Angaben oben stammen von Ihrer Webseite – das ist meist der Hauptsitz. Arbeiten die neuen Beschäftigten in einer Filiale oder einem anderen Betrieb mit anderer Anschrift, anderer Telefonnummer oder E-Mail, tragen Sie diese Arbeitsstätte bitte selbst ein. Die Webseite allein reicht dafür nicht.': 'Thông tin ở trên lấy từ trang web của doanh nghiệp – thường là trụ sở chính. Nếu người lao động mới làm ở một chi nhánh hoặc một cơ sở khác có địa chỉ, số điện thoại hoặc email khác, xin tự điền cơ sở làm việc đó. Chỉ lấy từ trang web là chưa đủ.',
    'Arbeiten die Beschäftigten an der oben genannten Anschrift?': 'Người lao động có làm việc tại địa chỉ ở trên không?',
    'Ja, an dieser Anschrift': 'Có, tại địa chỉ này',
    'Nein, in einer Filiale oder einem anderen Betrieb': 'Không, ở một chi nhánh hoặc cơ sở khác',
    'Name der Filiale oder des Betriebs': 'Tên chi nhánh hoặc cơ sở',
    'z. B. Restaurant am Markt': 'vd Restaurant am Markt',
    'Telefon der Arbeitsstätte': 'Điện thoại của cơ sở làm việc',
    'E-Mail der Arbeitsstätte': 'Email của cơ sở làm việc',
    'Die Betriebsnummer gehört zur Arbeitsstätte. Hat die Filiale eine eigene, tragen Sie bitte diese ein.': 'Mã số cơ sở (Betriebsnummer) gắn với nơi làm việc. Nếu chi nhánh có mã số riêng, xin điền mã số đó.',
    'Bitte angeben, ob an der Anschrift aus dem Impressum gearbeitet wird.': 'Xin cho biết người lao động có làm việc tại địa chỉ lấy từ trang web không.',
    'Bitte Straße und Nr. der Arbeitsstätte eintragen.': 'Xin điền tên đường và số nhà của cơ sở làm việc.',
    'Bitte die Telefonnummer der Arbeitsstätte eintragen.': 'Xin điền số điện thoại của cơ sở làm việc.',
    'Bitte die E-Mail-Adresse der Arbeitsstätte eintragen.': 'Xin điền email của cơ sở làm việc.',
    'Arbeitsstätte (abweichend vom Impressum)': 'Cơ sở làm việc (khác với thông tin trên trang web)',
    'unterste Entgeltgruppe für Tätigkeiten ohne Berufsausbildung': 'bậc lương thấp nhất cho công việc không cần bằng nghề',
    'Tarifgruppe: unterste Entgeltgruppe für Tätigkeiten ohne Berufsausbildung': 'Bậc lương theo thoả ước: bậc thấp nhất cho công việc không cần bằng nghề',
    'nach Tarif vorbelegt (berechneter Wert)': 'điền sẵn theo thoả ước lương (Tarif; con số tự tính)',
    'Status: im Tarifvertrag gelesen': 'Trạng thái: đọc trong văn bản thoả ước',
    'Status: aus einer Zusammenfassung gelesen': 'Trạng thái: đọc trong bản tóm tắt',
    'Status: berechnet': 'Trạng thái: tự tính',
    'Kennung in der Liste der Tarifverträge und Verbände': 'Mã trong danh mục thoả ước lương và hiệp hội',
    'selbst eingetragen': 'tự điền',
    'Lohn aus dem Tarif vorbelegt': 'Lương được điền sẵn từ thoả ước lương (Tarif)',
    'Ausbildungsvergütung aus dem Tarif vorbelegt': 'Lương học nghề được điền sẵn từ thoả ước lương (Tarif)',
    /* Unterlagen des Betriebs */
    'Damit wir die Anträge für Sie stellen können. Wir bereiten sie vor, Sie unterschreiben.': 'Để chúng tôi thay mặt doanh nghiệp nộp hồ sơ. Chúng tôi soạn sẵn, doanh nghiệp ký.',
    'Damit wir die Anträge für Sie stellen können. Wir bereiten sie vor, Sie unterschreiben. Im beschleunigten Fachkräfteverfahren zusätzlich eine Untervollmacht.':
      'Để chúng tôi thay mặt doanh nghiệp nộp hồ sơ. Chúng tôi soạn sẵn, doanh nghiệp ký. Trong thủ tục nhanh cho lao động lành nghề (beschleunigtes Fachkräfteverfahren) cần thêm một giấy uỷ quyền lại (Untervollmacht).',
    'Gültiger Tarifvertrag': 'Thoả ước lương đang có hiệu lực (Tarifvertrag)',
    'Für die Saisonkräfte: Die Arbeitsagentur verlangt ihn zum Antrag nach § 15d BeschV.': 'Cho lao động thời vụ: Sở Lao động Đức yêu cầu nộp kèm hồ sơ theo § 15d BeschV.',
    'Ausbildungsvertrag im Original': 'Hợp đồng đào tạo nghề bản gốc (Ausbildungsvertrag)',
    'Von allen unterschrieben und mit Firmenstempel – so verlangt ihn die Botschaft.': 'Có đủ chữ ký các bên và dấu công ty – đúng theo yêu cầu của Đại sứ quán.',
    'Eintragungsbestätigung der Kammer oder Bestätigung der Berufsschule': 'Giấy xác nhận đăng ký của Phòng nghề (Eintragungsbestätigung) hoặc giấy xác nhận của trường nghề',
    'Eines von beiden genügt der Botschaft.': 'Đại sứ quán chỉ cần một trong hai.',
    'Zustimmung der Pflegeschule in Textform': 'Văn bản chấp thuận của trường điều dưỡng',
    'Nötig, wenn Sie keine eigene Pflegeschule betreiben (§ 16 Abs. 6 PflBG).': 'Cần có nếu cơ sở không tự vận hành trường điều dưỡng (§ 16 Abs. 6 PflBG).',
    'Vereinbarung zur Anerkennungspartnerschaft': 'Thoả thuận đối tác công nhận văn bằng (Vereinbarung zur Anerkennungspartnerschaft)',
    'Von Ihnen und der Fachkraft unterschrieben. Wir bereiten sie vor.': 'Do doanh nghiệp và người thợ ký. Chúng tôi soạn sẵn.',
    'Nachweis, dass Ihr Betrieb ausbilden oder nachqualifizieren kann': 'Giấy tờ chứng minh doanh nghiệp có thể đào tạo hoặc bồi dưỡng bổ sung',
    'Zum Beispiel Ausbildungsberechtigung, Meisterbetrieb oder Eintragung in die Lehrlingsrolle.': 'Ví dụ giấy phép đào tạo nghề (Ausbildungsberechtigung), cơ sở có thợ cả (Meisterbetrieb) hoặc đã đăng ký trong sổ học viên (Lehrlingsrolle).',
    'Handelsregisterauszug oder Gewerbeanmeldung': 'Bản trích lục đăng ký thương mại (Handelsregisterauszug) hoặc giấy đăng ký kinh doanh (Gewerbeanmeldung)',
    'Brandenburg verlangt im beschleunigten Fachkräfteverfahren den Nachweis des Betriebssitzes im Land.': 'Trong thủ tục nhanh cho lao động lành nghề, bang Brandenburg yêu cầu chứng minh doanh nghiệp có trụ sở tại bang.',
    'Mietvertragsangebot für die Unterkunft': 'Đề nghị hợp đồng thuê nhà cho chỗ ở (Mietvertragsangebot)',
    'Brandenburg verlangt Unterlagen zum künftigen Wohnsitz.': 'Bang Brandenburg yêu cầu giấy tờ về nơi ở sắp tới.',
    'Rheinland-Pfalz verlangt im beschleunigten Fachkräfteverfahren den Nachweis der Geschäftsführung.': 'Trong thủ tục nhanh cho lao động lành nghề, bang Rheinland-Pfalz yêu cầu chứng minh người điều hành doanh nghiệp.',
    'Nachweis der Vertretungsberechtigung': 'Giấy tờ chứng minh quyền đại diện (Vertretungsberechtigung)',
    'Zum Beispiel über Prokura oder Handlungsvollmacht der Person, die unterschreibt (Rheinland-Pfalz).': 'Ví dụ giấy uỷ quyền Prokura hoặc Handlungsvollmacht của người ký (bang Rheinland-Pfalz).',
    'Stellenbeschreibung': 'Bản mô tả vị trí công việc (Stellenbeschreibung)',
    'Rheinland-Pfalz verlangt sie zusätzlich. Wir bereiten sie aus Ihren Angaben vor.': 'Bang Rheinland-Pfalz yêu cầu thêm giấy này. Chúng tôi soạn từ thông tin doanh nghiệp đã cung cấp.',
    'Gewerbeanmeldung': 'Giấy đăng ký kinh doanh (Gewerbeanmeldung)'
  };

  /* ---------- Texte mit eingesetzten Werten ---------- */
  /* Datum und Monat */
  X(new RegExp('^(\\d{1,2})\\. ' + MONRE + ' (\\d{4})$'), function (m) { return 'ngày ' + m[1] + ' tháng ' + monNr(m[2]) + ' năm ' + m[3]; });
  X(new RegExp('^' + MONRE + ' (\\d{4})$'), function (m) { return 'tháng ' + monNr(m[1]) + ' năm ' + m[2]; });
  X(/^(\d+(?:,\d+)?) Jahre?$/, '{1} năm');
  X(/^(\d+(?:,\d+)?) Jahre? \(regulär\)$/, '{1} năm (chuẩn)');
  X(/^(\d+) Prozent$/, '{1} phần trăm');
  X(/^(\d+) Monate?$/, '{1} tháng');
  X(/^(§.+), Empfehlung des BIBB$/, '{1}, khuyến nghị của BIBB');
  X(/^z\. B\. (.+)$/, 'vd {t1}');
  /* Anrede */
  X(/^Guten Tag, Frau (.+)\.$/, 'Xin chào bà {1}.');
  X(/^Guten Tag, Herr (.+)\.$/, 'Xin chào ông {1}.');
  X(/^Guten Tag, (.+)\.$/, 'Xin chào {1}.');
  X(/^Vielen Dank, Frau (.+)\.$/, 'Xin cảm ơn bà {1}.');
  X(/^Vielen Dank, Herr (.+)\.$/, 'Xin cảm ơn ông {1}.');
  X(/^Vielen Dank, (.+)\.$/, 'Xin cảm ơn {1}.');
  X(/^Frau (\S.*)$/, 'Bà {1}');
  X(/^Herr (\S.*)$/, 'Ông {1}');
  /* Stelle, Beträge, Zeiträume */
  X(/^(\d+) × (.+)$/, '{1} × {t2}');
  /* Kurzform (10.12.2026) – vor den allgemeinen Mustern, damit sie zuerst greifen */
  P('{}, {}, {}, {n} Arbeitstage je Woche', '{t1}, {t2}, {t3}, {4} ngày làm/tuần');
  P('{}, {n} Arbeitstage je Woche, {}', '{t1}, {2} ngày làm/tuần, {t3}');
  P('Befristet bis {d}', 'Có thời hạn đến {1}');
  P('Urlaub: nach Tarif, sonst gesetzlicher Mindesturlaub (4 Wochen = {n} Arbeitstage)', 'Nghỉ phép: theo thoả ước, nếu không có thì mức tối thiểu của luật (4 tuần = {1} ngày làm việc)');
  P('Urlaub: {n} Arbeitstage im Jahr, anteilig für den Zeitraum', 'Nghỉ phép: {1} ngày làm việc mỗi năm, tính theo số tháng làm');
  P('Arbeitszeit: {n} Tage je Woche, Pausen nach Gesetz', 'Giờ học nghề: {1} ngày/tuần, nghỉ giữa giờ theo luật');
  P('Arbeitszeit: {n} Stunden je Woche an {n} Tagen, Berufsschule eingerechnet', 'Giờ học nghề: {1} giờ/tuần, {2} ngày, đã gồm giờ học ở trường nghề');
  P('Erforderliche Deutschkenntnisse: {}', 'Trình độ tiếng Đức yêu cầu: {t1}');
  P('Deutschkenntnisse: {}', 'Tiếng Đức: {t1}');
  P('Dauer der Ausbildung: {} (verkürzt)', 'Thời gian đào tạo: {t1} (rút ngắn)');
  P('{n} Arbeitstage', '{1} ngày làm việc');
  P('{n} Stunden je Woche (Teilzeit)', '{1} giờ mỗi tuần (bán thời gian)');
  P('und {n} weitere', 'và {1} mục khác');
  P('Noch {n} Angaben offen', 'Còn {1} thông tin chưa điền');
  P('Noch {n} Angabe offen', 'Còn {1} thông tin chưa điền');
  P('Bundesland nach der Postleitzahl: {}', 'Bang (suy từ mã bưu chính): {1}');
  P('Für Bewerberinnen und Bewerber ohne anerkannten Abschluss gilt: mindestens {e} brutto im Jahr ({e} im Monat, Stand {n}) oder Tarifbindung', 'Với ứng viên có bằng chưa được công nhận: ít nhất {1} lương gộp mỗi năm ({2} mỗi tháng, mức năm {3}) hoặc doanh nghiệp có ràng buộc thoả ước');
  P('Bisher {n} Monate und jetzt {n} Monate geplant – zusammen {n} Monate. Erlaubt sind höchstens {n} Monate innerhalb von 12 Monaten. Möglich wären für die neuen Saisonkräfte höchstens {n} Monate, oder ein späterer Beginn. Wir klären das gemeinsam mit Ihnen', 'Trước đây đã có lao động thời vụ {1} tháng, lần này dự định {2} tháng – cộng lại {3} tháng. Luật chỉ cho tối đa {4} tháng trong mỗi khoảng 12 tháng. Vì vậy lao động thời vụ mới chỉ được làm tối đa {5} tháng, hoặc phải bắt đầu muộn hơn. Chúng tôi sẽ cùng doanh nghiệp sắp xếp lại');
  P('ja, in {n} Monaten', 'có, trong {1} tháng');
  P('ja, in {n} Monat', 'có, trong {1} tháng');
  P('ja, {n} Monate', 'có, {1} tháng');
  P('ja, {n} Monat', 'có, {1} tháng');
  P('Neukunde: {}', 'Khách mới: {t1}');
  P('{e} je Stunde', '{1} mỗi giờ');
  P('{e} im Monat', '{1} mỗi tháng');
  P('{e} im Jahr', '{1} mỗi năm');
  X(/^((?:[\d.]+(?:,\d+)? € \/ )+[\d.]+(?:,\d+)? €) \(1\. bis 3\. Ausbildungsjahr\)$/, '{1} (năm đào tạo thứ 1 đến 3)');
  P('wechselnde Einsatzorte: {}', 'nơi làm việc thay đổi: {1}');
  P('ab {d} bis {d}', 'từ {1} đến {2}');
  P('ab {d}', 'từ {1}');
  P('bis {d}', 'đến {1}');
  P('Stelle {n} von {n}', 'Vị trí {1} / {2}');
  P('Stelle {n}', 'Vị trí {1}');
  P('{n} Stelle', '{1} vị trí');
  P('{n} Stellen', '{1} vị trí');
  P('{n}. Person', 'Người thứ {1}');
  P('{n}. Jahr', 'Năm thứ {1}');
  /* Impressum */
  P('Gelesen aus Ihrem Impressum am {d}:', 'Đọc từ trang Impressum của doanh nghiệp ngày {1}:');
  P('{} (nach der Postleitzahl)', '{1} (theo mã bưu chính)');
  P('Im Impressum stehen mehrere Vertretungsberechtigte: {}.', 'Trang Impressum ghi nhiều người đại diện: {1}.');
  /* Personen */
  X(/^unterschreibt gemeinsam mit (\d+) weiteren Person(?:en)?$/, 'ký cùng {1} người khác');
  P('gemeinsam mit {}', 'ký cùng {1}');
  P('gemeinsam ({n})', 'ký chung ({1} người)');
  /* Betriebsnummer */
  X(/^Betriebsnummer (\d*)$/, 'Mã số cơ sở {1}');
  P('{n} Beschäftigte', '{1} người lao động');
  P('aus der Lohnabrechnung ({})', 'lấy từ bảng lương ({1})');
  P('Ihre Anfrage vom {d} ist bei uns angekommen. Sie können Ihre Angaben ergänzen und erneut senden.', 'Chúng tôi đã nhận được yêu cầu ngày {1}. Quý doanh nghiệp có thể bổ sung thông tin và gửi lại.');
  P('per E-Mail an {} oder telefonisch.', 'qua e-mail {1} hoặc điện thoại.');
  P('{n} Punkt besprechen wir mit Ihnen.', 'Có {1} điểm sẽ cùng trao đổi với Quý doanh nghiệp.');
  P('{n} Punkte besprechen wir mit Ihnen.', 'Có {1} điểm sẽ cùng trao đổi với Quý doanh nghiệp.');
  P('Weitergegeben am {d}. Sie können das Formular trotzdem absenden.', 'Đã chuyển ngày {1}. Quý doanh nghiệp vẫn có thể gửi biểu mẫu.');
  P('Beschäftigte aktuell ({n}, einschl. Inhaber/in, ohne Auszubildende)', 'Số người lao động hiện tại ({1}, tính cả chủ cơ sở, không tính học viên học nghề)');
  /* Tarifvertrag */
  P('Vorschlag übernehmen: {}', 'Dùng gợi ý: {1}');
  P('Vorschlag für Bäckereien übernehmen: {}', 'Dùng gợi ý cho tiệm bánh: {1}');
  P('Im Verzeichnis des Bundesarbeitsministeriums (Stand {d}) steht für das Gastgewerbe in {} ein allgemeinverbindlicher Entgelttarifvertrag.',
    'Theo danh mục của Bộ Lao động Liên bang Đức (cập nhật {1}), ngành nhà hàng – khách sạn tại bang {2} có thoả ước lương (Entgelttarifvertrag) hiệu lực chung toàn ngành.');
  P('Im Verzeichnis des Bundesarbeitsministeriums (Stand {d}) steht für das Gastgewerbe in {} nur der Manteltarifvertrag als allgemeinverbindlich, nicht der Entgelttarifvertrag. Wir klären das mit Ihnen.',
    'Theo danh mục của Bộ Lao động Liên bang Đức (cập nhật {1}), ngành nhà hàng – khách sạn tại bang {2} chỉ có thoả ước khung (Manteltarifvertrag) hiệu lực chung toàn ngành, không phải thoả ước lương (Entgelttarifvertrag). Chúng tôi sẽ làm rõ cùng quý doanh nghiệp.');
  P('Im Verzeichnis des Bundesarbeitsministeriums (Stand {d}) steht für das Gastgewerbe in {} kein allgemeinverbindlicher Tarifvertrag. Bitte prüfen Sie die Angabe – wir klären das gern mit Ihnen.',
    'Theo danh mục của Bộ Lao động Liên bang Đức (cập nhật {1}), ngành nhà hàng – khách sạn tại bang {2} không có thoả ước nào hiệu lực chung toàn ngành. Vui lòng kiểm tra lại thông tin – chúng tôi sẵn sàng làm rõ cùng quý doanh nghiệp.');
  /* Berufswahl */
  P('Häufig in {}', 'Thường gặp trong ngành {t1}');
  P('{n} weitere Treffer – bitte genauer eingeben.', 'Còn {1} kết quả khác – vui lòng gõ cụ thể hơn.');
  P('„{}“ als eigene Bezeichnung übernehmen', 'Dùng „{1}“ làm tên gọi riêng');
  P('Alle {n} Tätigkeiten nach Bereich anzeigen', 'Xem tất cả {1} công việc theo ngành');
  P('Alle {n} Berufe nach Bereich anzeigen', 'Xem tất cả {1} nghề theo ngành');
  P('Voraussetzung: mindestens {e} brutto im Jahr (Stand {n}) oder Tarifbindung mit Bezahlung nach Tarif (§ 6 Abs. 1 BeschV). Der Wert für 2027 ist noch nicht veröffentlicht.',
    'Điều kiện: lương gộp (brutto) ít nhất {1} mỗi năm (mức năm {2}), hoặc doanh nghiệp chịu ràng buộc thoả ước lương và trả theo Tarif (§ 6 Abs. 1 BeschV). Mức cho năm 2027 chưa được công bố.');
  /* Beginn und Ort */
  P('1 bis {n} Monate', 'Từ 1 đến {1} tháng');
  /* Arbeitszeit */
  P('{n} Std. je Woche', '{1} giờ/tuần');
  P('{n} Tage', '{1} ngày');
  P('{n} Tage (Teilzeit)', '{1} ngày (bán thời gian)');
  P('{n} Tage Urlaub', '{1} ngày phép');
  X(/^Probezeit (\d+) Monate?$/, 'Thử việc {1} tháng');
  P('Kündigung: {}', 'báo nghỉ việc: {t1}');
  P('Probezeit: {n} Monate, sofern Ihr Tarifvertrag nichts anderes regelt ({}).', 'Thử việc: {1} tháng, trừ khi thoả ước lương của doanh nghiệp quy định khác ({2}).');
  P('Mehr als {n} Stunden je Woche sind nicht zulässig', 'Không được vượt quá {1} giờ mỗi tuần');
  P('Für Saisonkräfte mindestens {n} Stunden je Woche', 'Lao động thời vụ phải làm ít nhất {1} giờ mỗi tuần');
  P('Mindestens {n} Stunden je Woche erforderlich', 'Bắt buộc ít nhất {1} giờ mỗi tuần');
  P('Mindestens {n} Stunden je Woche', 'Ít nhất {1} giờ mỗi tuần');
  P('{n} Stunden je Woche', '{1} giờ mỗi tuần');
  P('Gesetzlicher Mindesturlaub: {n} Arbeitstage', 'Số ngày phép tối thiểu theo luật: {1} ngày làm việc');
  P('{n} bis {n} Monate zulässig', 'Cho phép từ {1} đến {2} tháng');
  P('Weniger als der gesetzliche Mindesturlaub von {n} Arbeitstagen', 'Thấp hơn mức tối thiểu theo luật là {1} ngày làm việc');
  P('Gesetzlicher Mindesturlaub bei {n} Arbeitstagen pro Woche: {n} Tage', 'Mức tối thiểu theo luật khi làm {1} ngày mỗi tuần: {2} ngày');
  X(/^Anteilig für (\d+) Monate?:$/, 'Tính theo tỷ lệ cho {1} tháng:');
  /* Vergütung */
  P('Mindestens {e}', 'Ít nhất {1}');
  P('Unter dem gesetzlichen Mindestlohn von {e} je Stunde', 'Thấp hơn lương tối thiểu theo luật ({1} mỗi giờ)');
  P('Unter dem gesetzlichen Mindestlohn von {e} je Stunde (mindestens {e} im Monat)', 'Thấp hơn lương tối thiểu theo luật ({1} mỗi giờ; ít nhất phải {2} mỗi tháng)');
  P('Für Berufserfahrene (§ 6 BeschV) reicht dieser Lohn nicht. Es gibt zwei Wege: Sie zahlen mindestens {e} im Monat ({e} im Jahr, Stand {n}) – oder Ihr Betrieb ist tarifgebunden und zahlt nach Tarif.',
    'Quá thấp đối với diện có kinh nghiệm làm nghề theo § 6 BeschV. Có hai cách: trả ít nhất {1} mỗi tháng ({2} mỗi năm, mức năm {3}) – hoặc doanh nghiệp chịu ràng buộc thoả ước lương và trả theo Tarif.');
  P('Gesetzlicher Mindestlohn ab {d}: {e} je Stunde', 'Lương tối thiểu theo luật từ {1}: {2} mỗi giờ');
  P('Gesetzlicher Mindestlohn: {e} je Stunde', 'Lương tối thiểu theo luật: {1} mỗi giờ');
  P('bei {n} Wochenstunden.', 'với {1} giờ mỗi tuần.');
  P('Über dem gesetzlichen Mindestlohn von {e}', 'Cao hơn lương tối thiểu theo luật ({1})');
  P('Entspricht dem gesetzlichen Mindestlohn von {e}', 'Bằng đúng lương tối thiểu theo luật ({1})');
  P('Zur Orientierung – {}', 'Để tham khảo – {t1}');
  P('Saisonkräfte: mindestens der gesetzliche Mindestlohn von {e} je Stunde (ab {d}), das sind rund {e} im Monat bei {n} Wochenstunden. Gilt für Ihren Betrieb ein höherer Tariflohn, zählt dieser', 'Lao động thời vụ: ít nhất bằng lương tối thiểu theo luật {1} mỗi giờ (từ {2}), tương đương khoảng {3} mỗi tháng với {4} giờ mỗi tuần. Nếu thoả ước của doanh nghiệp quy định cao hơn thì áp dụng mức thoả ước');
  P('Saisonkräfte: mindestens der gesetzliche Mindestlohn von {e} je Stunde, das sind rund {e} im Monat bei {n} Wochenstunden. Gilt für Ihren Betrieb ein höherer Tariflohn, zählt dieser', 'Lao động thời vụ: ít nhất bằng lương tối thiểu theo luật {1} mỗi giờ, tương đương khoảng {2} mỗi tháng với {3} giờ mỗi tuần. Nếu thoả ước của doanh nghiệp quy định cao hơn thì áp dụng mức thoả ước');
  P('Höchster Wert aus: Mindestausbildungsvergütung · Lebensunterhalt für das Visum ({e} brutto im Monat) · Sie können mehr zahlen', 'Lấy mức cao nhất trong: lương học nghề tối thiểu theo luật · mức sinh hoạt phí để xin visa ({1} trước thuế mỗi tháng) · doanh nghiệp có thể trả cao hơn');
  P('Höchster Wert aus: Mindestausbildungsvergütung · Lebensunterhalt für das Visum ({e} brutto im Monat) · 80 % des Tarifs Gastgewerbe {} · Sie können mehr zahlen', 'Lấy mức cao nhất trong: lương học nghề tối thiểu theo luật · mức sinh hoạt phí để xin visa ({1} trước thuế mỗi tháng) · 80 % thoả ước nhà hàng – khách sạn bang {t2} · doanh nghiệp có thể trả cao hơn');
  P('Höchster Wert aus: Mindestausbildungsvergütung · Lebensunterhalt für das Visum ({e} brutto im Monat) · Tarif Gastgewerbe {} · Sie können mehr zahlen', 'Lấy mức cao nhất trong: lương học nghề tối thiểu theo luật · mức sinh hoạt phí để xin visa ({1} trước thuế mỗi tháng) · thoả ước nhà hàng – khách sạn bang {t2} · doanh nghiệp có thể trả cao hơn');
  P('Höchster Wert aus: Mindestausbildungsvergütung · Lebensunterhalt für das Visum ({e} brutto im Monat) · 80 % des Tarifs Gastgewerbe {} · bisherige Tariftabelle, die neuen Beträge sind noch nicht veröffentlicht und liegen höher · Sie können mehr zahlen', 'Lấy mức cao nhất trong: lương học nghề tối thiểu theo luật · mức sinh hoạt phí để xin visa ({1} trước thuế mỗi tháng) · 80 % thoả ước nhà hàng – khách sạn bang {t2} · đây là bảng lương CŨ, bảng mới chưa công bố và sẽ cao hơn · doanh nghiệp có thể trả cao hơn');
  P('Höchster Wert aus: Mindestausbildungsvergütung · Lebensunterhalt für das Visum ({e} brutto im Monat) · Tarif Gastgewerbe {} · bisherige Tariftabelle, die neuen Beträge sind noch nicht veröffentlicht und liegen höher · Sie können mehr zahlen', 'Lấy mức cao nhất trong: lương học nghề tối thiểu theo luật · mức sinh hoạt phí để xin visa ({1} trước thuế mỗi tháng) · thoả ước nhà hàng – khách sạn bang {t2} · đây là bảng lương CŨ, bảng mới chưa công bố và sẽ cao hơn · doanh nghiệp có thể trả cao hơn');
  P('Tarif Gastgewerbe {}, Einstieg Fachkraft · Ohne Tarifbindung prüft die Bundesagentur für Arbeit, ob der Lohn dem vergleichbarer Fachkräfte entspricht – der Tariflohn ist dafür der sichere Maßstab', 'Thoả ước nhà hàng – khách sạn bang {t1}, bậc khởi điểm của thợ có bằng · Doanh nghiệp không có thoả ước thì Sở Lao động kiểm tra xem lương có bằng mức của thợ tương đương không – lương thoả ước là mốc an toàn nhất');
  P('Tarif Gastgewerbe {}, Einstieg Fachkraft (bisherige Tabelle) · Ohne Tarifbindung prüft die Bundesagentur für Arbeit, ob der Lohn dem vergleichbarer Fachkräfte entspricht – der Tariflohn ist dafür der sichere Maßstab', 'Thoả ước nhà hàng – khách sạn bang {t1}, bậc khởi điểm của thợ có bằng (bảng cũ) · Doanh nghiệp không có thoả ước thì Sở Lao động kiểm tra xem lương có bằng mức của thợ tương đương không – lương thoả ước là mốc an toàn nhất');
  P('nein – mit dem Tariflohn für Fachkräfte als Orientierung vorbelegt (Tarif Gastgewerbe {})', 'không – điền sẵn bằng lương thoả ước cho thợ có bằng để tham khảo (thoả ước nhà hàng – khách sạn bang {t1})');
  P('Tarif des öffentlichen Dienstes, gültig ab {d} · Viele Pflegeeinrichtungen zahlen danach; ohne Tarifbindung muss die Vergütung angemessen sein (§ 19 PflBG)', 'Thoả ước khu vực công, áp dụng từ {1} · Nhiều cơ sở điều dưỡng trả theo mức này; doanh nghiệp không có thoả ước thì lương học nghề phải ở mức hợp lý (§ 19 PflBG)');
  P('Pflegefachkräfte: {e} je Stunde ab {d} · gilt in der Altenpflege; Kliniken zahlen meist nach TVöD-P und damit mehr', 'Điều dưỡng có bằng: {1} mỗi giờ từ {2} · áp dụng trong chăm sóc người già; bệnh viện thường trả theo thoả ước TVöD-P nên cao hơn');
  P('Qualifizierte Pflegehilfskräfte: {e} je Stunde ab {d} · gilt in der Altenpflege; Kliniken zahlen meist nach TVöD-P und damit mehr', 'Trợ lý điều dưỡng có đào tạo: {1} mỗi giờ từ {2} · áp dụng trong chăm sóc người già; bệnh viện thường trả theo thoả ước TVöD-P nên cao hơn');
  P('Gilt ab {d} · Ihr Tarifvertrag kann einen höheren Stundenlohn vorsehen', 'Áp dụng từ {1} · thoả ước của doanh nghiệp có thể quy định lương giờ cao hơn');
  P('Mit anerkanntem Abschluss (§ 18a, § 18b): Die Arbeitsagentur stimmt nur zu, wenn der Lohn dem Tarif oder dem ortsüblichen Lohn für Fachkräfte entspricht. Im Gastgewerbe liegen die geprüften Tarifwerte je nach Bundesland zwischen {e} und {e} im Monat bei {n} Wochenstunden', 'Ứng viên có bằng đã được công nhận (§ 18a, § 18b): Sở Lao động Đức chỉ chấp thuận khi lương bằng mức thoả ước hoặc mức thông thường của thợ lành nghề tại địa phương. Trong ngành nhà hàng khách sạn, các mức thoả ước đã kiểm chứng nằm trong khoảng {1} đến {2} mỗi tháng tuỳ bang, với {3} giờ mỗi tuần');
  P('Der gesetzliche Mindestlohn ({e} im Monat bei {n} Wochenstunden) ist nur die unterste Grenze und reicht für Fachkräfte in der Regel nicht. Den genauen Wert für {} prüfen wir und melden uns bei Ihnen', 'Lương tối thiểu theo luật ({1} mỗi tháng với {2} giờ mỗi tuần) chỉ là mức sàn thấp nhất và thường KHÔNG đủ cho thợ lành nghề. Mức chính xác cho {t3} chúng tôi sẽ kiểm tra và liên hệ với doanh nghiệp');
  P('Mit anerkanntem Abschluss (§ 18a, § 18b) in {}: mindestens {e} im Monat nach Tarif Gastgewerbe bei {n} Wochenstunden', 'Ứng viên có bằng đã được công nhận (§ 18a, § 18b) tại bang {t1}: ít nhất {2} mỗi tháng theo thoả ước ngành nhà hàng khách sạn, với {3} giờ mỗi tuần');
  P('Mit anerkanntem Abschluss (§ 18a, § 18b): mindestens {e} im Monat bei {n} Wochenstunden (gesetzlicher Mindestlohn)', 'Ứng viên có bằng đã được công nhận (§ 18a, § 18b): ít nhất {1} mỗi tháng với {2} giờ mỗi tuần (lương tối thiểu theo luật)');
  P('Die Arbeitsagentur verlangt außerdem den Lohn, der in {} für diese Arbeit üblich ist. Einen geprüften Tarifwert für dieses Bundesland haben wir noch nicht', 'Sở Lao động Đức còn yêu cầu mức lương thông thường cho công việc này tại {t1}. Chúng tôi chưa có mức thoả ước đã kiểm chứng cho bang này');
  P('Ohne Tarifbindung in {}: mindestens {} im Monat (80 % des Tarifs)', 'Doanh nghiệp không có thoả ước tại bang {t1}: ít nhất {t2} mỗi tháng (80 % mức thoả ước)');
  P('Für Bewerberinnen und Bewerber ab 45 Jahren gilt bei der ersten Erteilung des Aufenthaltstitels: mindestens {e} brutto im Jahr ({e} im Monat, Stand {n}) oder der Nachweis einer angemessenen Altersversorgung',
    'Với ứng viên từ 45 tuổi, khi cấp giấy phép lần đầu: lương gộp (brutto) ít nhất {1} mỗi năm ({2} mỗi tháng, mức năm {3}) hoặc phải chứng minh có chế độ hưu trí phù hợp');
  P('Mindestausbildungsvergütung bei Beginn {n}: {}', 'Mức tối thiểu theo luật nếu bắt đầu năm {1}: {2}');
  P('Für das Visum gilt der Lebensunterhalt ab {e} brutto im Monat als gesichert (Stand {n}; {}). Eine kostenlose Unterkunft wird angerechnet',
    'Để xin visa, sinh hoạt phí được coi là bảo đảm khi lương gộp (brutto) từ {1} mỗi tháng (mức năm {2}; {t3}). Chỗ ở miễn phí được tính vào');
  P('{}: {e}, Botschaft: {e} – wir rechnen mit dem höheren Wert', '{t1}: {2}, Đại sứ quán: {3} – chúng tôi tính theo mức cao hơn');
  X(/^Ihr Betrieb ist tarifgebunden: (.+)$/, 'Doanh nghiệp chịu ràng buộc thoả ước lương (tarifgebunden): {1}');
  /* Ausbildung */
  P('Ausbilder/in: {}', 'Người đào tạo: {1}');
  P('Kann nicht höher sein als die Zahl der Beschäftigten ({n}).', 'Không thể lớn hơn tổng số người lao động ({1}).');
  P('Zuständig: {}', 'Cơ quan phụ trách: {t1}');
  P('{n} Auszubildende', '{1} học viên học nghề');
  /* Saison */
  P('höchstens {n} von 12 Monaten', 'tối đa {1} trên 12 tháng');
  P('In unserem Betrieb arbeiten solche Saisonkräfte in höchstens {n} von 12 Monaten.', 'Tại doanh nghiệp chúng tôi, lao động thời vụ diện này chỉ làm việc trong tối đa {1} trên 12 tháng.');
  /* Zusammenfassung */
  P('{n} Arbeitstage im Jahr', '{1} ngày làm việc mỗi năm');
  P('{n} Arbeitstage im Jahr (anteilig {n})', '{1} ngày làm việc mỗi năm (tính theo tỷ lệ: {2})');
  P('bis {n} Stunden im Monat, Ausgleich: {}', 'tối đa {1} giờ mỗi tháng, bù bằng: {t2}');
  P('Miete {e}', 'tiền thuê {1}');
  X(/^miete ([\d.]+(?:,\d+)? €)$/, 'thuê {1}');
  X(/^(.+) \(([\d.]+(?:,\d+)? €) im Monat\)$/, '{t1} ({2} mỗi tháng)');
  X(/^(.+) \(([\d.]+(?:,\d+)? €) im Jahr\)$/, '{t1} ({2} mỗi năm)');
  P('erforderlich: {}', 'bắt buộc: {1}');
  X(/^(.+), geb\. (\d\d\.\d\d\.\d{4})$/, '{1}, sinh ngày {2}');
  P('Sie müssen jetzt nichts hochladen. Wir fordern die Unterlagen einzeln an; die Liste richtet sich nach Ihren Stellen und nach Ihrem Bundesland ({}). Die zuständige Behörde kann im Einzelfall Weiteres verlangen.',
    'Hiện chưa cần tải gì lên. Chúng tôi sẽ đề nghị từng giấy tờ sau; danh sách tuỳ theo các vị trí tuyển dụng và theo quy định của bang {1}. Cơ quan phụ trách có thể yêu cầu thêm giấy tờ trong từng trường hợp.');
  P('{} ändern', 'Sửa mục {t1}');
  /* Offene Punkte */
  P('Berufsausübungserlaubnis erforderlich ({})', 'cần giấy phép hành nghề (Berufsausübungserlaubnis) ({1})');
  X(/^(\d+) offener? Punkte?$/, 'còn {1} điểm cần làm rõ');
  X(/^Noch (\d+) Abschnitte? offen$/, 'Còn {1} mục chưa xong');
  /* Seiten */
  P('Abgesendet am {d}. Wenn Sie etwas ändern, senden Sie die Angaben bitte erneut ab.', 'Đã gửi ngày {1}. Nếu có thay đổi, vui lòng gửi lại.');
  X(/^und melden uns zu (\d+) offenen Punkt(?:en)?\.$/, 'và sẽ liên hệ về {1} điểm cần làm rõ.');
  P('an {}. Bitte drucken Sie sie aus, unterschreiben Sie eigenhändig mit Stift und senden Sie sie an uns zurück – für den Visumantrag sind handschriftlich unterschriebene Verträge nötig, eine elektronische Signatur reicht dafür nicht.', 'gửi tới {1}. Xin in ra, tự ký tay bằng bút rồi gửi lại cho chúng tôi – hồ sơ xin visa cần hợp đồng có chữ ký tay, chữ ký điện tử không dùng được.');
  P('Die Angaben sind bei {} eingetragen.', 'Thông tin đã được ghi vào hồ sơ của {t1}.');
  P('{} bittet um zwei Angaben', '{t1} cần quý văn phòng cung cấp hai thông tin');
  P('Rechtsstand {d}', 'Căn cứ pháp lý cập nhật ngày {1}');
  P('„{}“ wird entfernt.', '„{t1}“ sẽ bị xoá.');
  P('Bitte zuerst „{}“ vervollständigen.', 'Vui lòng hoàn tất „{t1}“ trước.');
  P('Zwei Angaben für die Arbeitsagentur – {}', 'Hai thông tin cho Sở Lao động Đức – {1}');
  /* Datensatz */
  P('{n} Std./Monat, {}', '{1} giờ/tháng, {t2}');
  X(/^Zusatzblatt ([AD]), (\d+)$/, 'Phụ lục {1} (Zusatzblatt {1}), mục {2}');
  /* Prüfregeln */
  P('Unter der gesetzlichen Mindestvergütung (1. Jahr {e})', 'Thấp hơn mức lương học nghề tối thiểu theo luật (năm thứ 1: {1})');
  P('Unter {e} brutto im 1. Jahr ist für das Visum ein weiterer Nachweis zum Lebensunterhalt nötig, zum Beispiel ein Sperrkonto ({})',
    'Nếu lương gộp (brutto) năm thứ 1 dưới {1} thì hồ sơ visa cần thêm chứng minh sinh hoạt phí, ví dụ tài khoản phong toả (Sperrkonto) ({t2})');
  X(/^(\d+) Auszubildende \((\d+) bestehend, (\d+) neu\) bei (\d+) Fachkr(?:aft|äften) – als angemessen (?:gilt|gelten) in der Regel höchstens (\d+)\. Die Abweichung muss gegenüber Kammer und Arbeitsagentur begründet werden$/,
    '{1} học viên ({2} đang học, {3} mới) trên {4} thợ lành nghề – thường chỉ tối đa {5} được coi là phù hợp. Phải giải trình sự chênh lệch này với Phòng nghề và Sở Lao động Đức');
  X(/^(\d+) Auszubildende bei (\d+) Fachkr(?:aft|äften) – angemessenes Verhältnis$/, '{1} học viên trên {2} thợ lành nghề – tỷ lệ phù hợp');
  P('{e} je Stunde – über dem Mindestlohn ({e})', '{1} mỗi giờ – cao hơn lương tối thiểu ({2})');
  P('{e} je Stunde – entspricht dem Mindestlohn ({e})', '{1} mỗi giờ – bằng lương tối thiểu ({2})');
  P('{e} im Jahr – erreicht die Gehaltsschwelle für Berufserfahrene ({e}, Stand {n})', '{1} mỗi năm – đạt ngưỡng lương cho diện có kinh nghiệm làm nghề ({2}, mức năm {3})');
  P('Unter der Gehaltsschwelle für Berufserfahrene ({e} im Jahr, Stand {n}) – nur zulässig, weil Ihr Betrieb tarifgebunden ist und nach Tarif zahlt',
    'Thấp hơn ngưỡng lương cho diện có kinh nghiệm làm nghề ({1} mỗi năm, mức năm {2}) – chỉ được phép vì doanh nghiệp chịu ràng buộc thoả ước lương và trả theo Tarif');
  P('Unter der Gehaltsschwelle für Berufserfahrene von {e} im Jahr (Stand {n})', 'Thấp hơn ngưỡng lương cho diện có kinh nghiệm làm nghề: {1} mỗi năm (mức năm {2})');
  P('Unter dem gesetzlichen Mindesturlaub von {n} Arbeitstagen', 'Thấp hơn số ngày phép tối thiểu theo luật ({1} ngày làm việc)');
  P('{n} Arbeitstage Urlaub (Minimum {n})', '{1} ngày phép (tối thiểu {2})');
  P('Die Probezeit beträgt {n} Monate', 'Thời gian thử việc là {1} tháng');
  P('Probezeit: {n} bis {n} Monate zulässig', 'Thử việc: cho phép từ {1} đến {2} tháng');
  P('Höchstens {n} Monate innerhalb von 12 Monaten', 'Tối đa {1} tháng trong vòng 12 tháng');
  X(/^(\d+) Monate? \(höchstens (\d+)\)$/, '{1} tháng (tối đa {2})');
  P('Im Betrieb höchstens {n} von 12 Monaten', 'Tại doanh nghiệp tối đa {1} trên 12 tháng');
  P('Höchstens {n} von 12 Monaten im Betrieb', 'Tối đa {1} trên 12 tháng tại doanh nghiệp');
  /* Tarif Gastgewerbe zur Orientierung. Der Rest hinter „gültig ab …“ besteht aus ganzen Sätzen (Kennzeichen „berechnet“, Stand des Tarifvertrags):
     jeder Satz wird einzeln übersetzt. */
  function saetze(rest, t) {
    var teile = String(rest || '').split('. '), out = [], akt = '';
    for (var i = 0; i < teile.length; i++) {
      var x = teile[i] + (i < teile.length - 1 ? '.' : '');
      if (akt && /^[A-ZÄÖÜ]/.test(teile[i])) { out.push(akt); akt = x; } else akt = akt ? akt + ' ' + x : x;
    }
    if (akt) out.push(akt);
    return out.map(function (x) { return t(x); }).join(' ');
  }
  X(/^Tarif Gastgewerbe (.+?), Ausbildungsvergütung: (.+?) \(1\. bis 3\. Ausbildungsjahr\), gültig ab (\d\d\.\d\d\.\d{4})\.(?: (.+))?$/, function (m, t) {
    return 'Tarif ngành nhà hàng – khách sạn bang ' + m[1] + ', lương học nghề: ' + m[2] + ' (năm đào tạo thứ 1 đến 3), áp dụng từ ' + m[3] + '.' + (m[4] ? ' ' + saetze(m[4], t) : '');
  });
  X(/^Tarif Gastgewerbe (.+?), Ausbildungsvergütung bis (\d\d\.\d\d\.\d{4}): (.+?)\. (Seitdem .+)$/, function (m, t) {
    return 'Tarif ngành nhà hàng – khách sạn bang ' + m[1] + ', lương học nghề đến ' + m[2] + ': ' + m[3] + '. ' + saetze(m[4], t);
  });
  X(/^Tarif Gastgewerbe (.+?), (.+): ([\d.]+(?:,\d+)? €) (je Stunde|im Monat), gültig ab (\d\d\.\d\d\.\d{4})\.(?: (.+))?$/, function (m, t) {
    return 'Tarif ngành nhà hàng – khách sạn bang ' + m[1] + ', ' + t(m[2]) + ': ' + m[3] + (m[4] === 'je Stunde' ? ' mỗi giờ' : ' mỗi tháng') + ', áp dụng từ ' + m[5] + '.' + (m[6] ? ' ' + saetze(m[6], t) : '');
  });
  /* Tarif-Einstieg als Monatswert, Entgeltatlas, Vorbelegung */
  X(/^Mit anerkanntem Abschluss \(§ 18a, § 18b\) in (.+?): Tarif-Einstieg im Gastgewerbe ([\d.]+(?:,\d+)? €) im Monat \((.+)\)$/, function (m, t) {
    return 'Ứng viên có bằng đã được công nhận (§ 18a, § 18b) tại bang ' + m[1] + ': lương khởi điểm theo thoả ước ngành nhà hàng – khách sạn là ' + m[2] + ' mỗi tháng (' + t(m[3]) + ')';
  });
  P('Tabellenwert bei {n} Wochenstunden', 'mức trong bảng lương, tính cho {1} giờ mỗi tuần');
  P('Tabellenwert bei {n} Stunden im Monat', 'mức trong bảng lương, tính cho {1} giờ mỗi tháng');
  P('{e} je Stunde, umgerechnet auf {n} Wochenstunden', '{1} mỗi giờ, quy đổi theo {2} giờ mỗi tuần');
  P('anteilig für {n} Wochenstunden; Tabellenwert {e} bei {n} Wochenstunden', 'tính theo tỉ lệ cho {1} giờ mỗi tuần; mức trong bảng lương là {2} cho {3} giờ mỗi tuần');
  P('anteilig für {n} Wochenstunden; Tabellenwert {e} bei {n} Stunden im Monat', 'tính theo tỉ lệ cho {1} giờ mỗi tuần; mức trong bảng lương là {2} cho {3} giờ mỗi tháng');
  P('Orientierung: mittlerer Lohn laut Entgeltatlas der Bundesagentur für Arbeit für Köchinnen und Köche in {}: {e} brutto im Monat (Vollzeit, Datenstand {n}). Die Arbeitsagentur vergleicht Ihr Angebot mit dem, was vergleichbare inländische Beschäftigte am Ort verdienen',
    'Để tham khảo: mức lương trung vị của đầu bếp tại bang {1} theo Entgeltatlas (bảng tra lương của Sở Lao động Đức): {2} lương gộp (brutto) mỗi tháng (toàn thời gian, số liệu năm {3}). Sở Lao động Đức so mức lương doanh nghiệp đề nghị với mức mà người lao động trong nước làm công việc tương đương tại địa phương đang nhận');
  P('Ihr Lohn liegt unter dem mittleren Lohn für Köchinnen und Köche in {}. Die Arbeitsagentur kann dann nachfragen', 'Mức lương này thấp hơn lương trung vị của đầu bếp tại bang {1}. Khi đó Sở Lao động Đức có thể hỏi lại');
  P('Ihr Lohn liegt unter dem mittleren Lohn für Köchinnen und Köche in {}. Nach unserer Erfahrung werden Anträge in der Praxis häufig erst ab etwa diesem Wert bewilligt; eine feste Grenze ist das nicht',
    'Mức lương này thấp hơn lương trung vị của đầu bếp tại bang {1}. Theo kinh nghiệm của chúng tôi, trên thực tế hồ sơ thường chỉ được chấp thuận từ khoảng mức này trở lên; đây không phải là một ngưỡng cố định');
  P('Der gesetzliche Mindestlohn ({e} im Monat bei {n} Wochenstunden) ist nur die unterste Grenze und reicht für Fachkräfte in der Regel nicht', 'Lương tối thiểu theo luật ({1} mỗi tháng với {2} giờ mỗi tuần) chỉ là mức sàn thấp nhất và thường không đủ cho thợ lành nghề');
  P('Lohn unter dem Tarif-Einstieg im Gastgewerbe {} ({e} im Monat) – die Arbeitsagentur kann ablehnen', 'Lương thấp hơn mức khởi điểm theo thoả ước ngành nhà hàng – khách sạn bang {1} ({2} mỗi tháng) – Sở Lao động Đức có thể từ chối');
  P('Tarif Gastgewerbe {}, gültig ab {d}', 'Tarif ngành nhà hàng – khách sạn bang {1}, áp dụng từ {2}');
  /* Unterlagen nach Land */
  X(/^(Bayern|Niedersachsen) verlangt sie nur, wenn Ihr Betrieb in keinem öffentlichen Register steht und kein Impressum im Internet hat\.$/,
    'Bang {1} chỉ yêu cầu giấy này nếu doanh nghiệp không có trong sổ đăng ký công khai nào và không có trang Impressum trên internet.');

  /* ---------- Übersetzungen, die nur an einer Stelle gelten ---------- */
  var monLang = {}, monKurz = {};
  MON.forEach(function (m, i) { monLang[m] = 'Tháng ' + (i + 1); });
  ['Jan', 'Feb', 'März', 'Apr', 'Mai', 'Juni', 'Juli', 'Aug', 'Sept', 'Okt', 'Nov', 'Dez'].forEach(function (m, i) { monKurz[m] = 'Th' + (i + 1); });
  var crm = {
    'neu': 'mới',
    'neu (Vertretungsregelung)': 'mới (quy định về quyền đại diện)',
    'Konto · Firma': 'Konto · Firma (Tài khoản · Tên công ty)',
    'Konto · Adresse': 'Konto · Adresse (Tài khoản · Địa chỉ)',
    'Konto · Bundesland': 'Konto · Bundesland (Tài khoản · Bang)',
    'Konto · Amtsgericht, Handelsregister-/Vereinsregister-Nr': 'Konto · Amtsgericht, Handelsregister-/Vereinsregister-Nr (Tài khoản · Toà đăng ký, số đăng ký thương mại/hiệp hội)',
    'Konto · Gründungsjahr': 'Konto · Gründungsjahr (Tài khoản · Năm thành lập)',
    'Konto · Betriebsnummer': 'Konto · Betriebsnummer (Tài khoản · Mã số cơ sở)',
    'Konto · Anzahl der Mitarbeiter': 'Konto · Anzahl der Mitarbeiter (Tài khoản · Số nhân viên)',
    'Abschluss · Tarifvertrag vorhanden?': 'Abschluss · Tarifvertrag vorhanden? (Giao dịch · Có thoả ước lương không?)',
    'Abschluss · Name des Tarifvertrags': 'Abschluss · Name des Tarifvertrags (Giao dịch · Tên thoả ước lương)',
    'Fulfillment · Arbeitgeberverband': 'Fulfillment · Arbeitgeberverband (Thực hiện · Hiệp hội chủ sử dụng lao động)',
    'Kontakt': 'Kontakt (Liên hệ)',
    'Konto · Geschlecht GF': 'Konto · Geschlecht GF (Tài khoản · Giới tính giám đốc)',
    'Konto · Ust-ID': 'Konto · Ust-ID (Tài khoản · Mã số thuế GTGT)',
    'Personalbedarf · Beschäftigungsart': 'Personalbedarf · Beschäftigungsart (Nhu cầu nhân sự · Diện tuyển)',
    'Personalbedarf · Genaue Stellenbezeichnung': 'Personalbedarf · Genaue Stellenbezeichnung (Nhu cầu nhân sự · Tên vị trí chính xác)',
    'Personalbedarf · Anzahl an Vermittlungen': 'Personalbedarf · Anzahl an Vermittlungen (Nhu cầu nhân sự · Số người cần giới thiệu)',
    'Personalbedarf · Gewünschter Arbeitsbeginn': 'Personalbedarf · Gewünschter Arbeitsbeginn (Nhu cầu nhân sự · Ngày bắt đầu mong muốn)',
    'Abschluss · Befristet bis': 'Abschluss · Befristet bis (Giao dịch · Có thời hạn đến)',
    'Fulfillment · Arbeitsortangaben': 'Fulfillment · Arbeitsortangaben (Thực hiện · Thông tin nơi làm việc)',
    'Personalbedarf · Wöchentliche Arbeitszeit': 'Personalbedarf · Wöchentliche Arbeitszeit (Nhu cầu nhân sự · Giờ làm mỗi tuần)',
    'Fulfillment · Arbeitstage die Woche': 'Fulfillment · Arbeitstage die Woche (Thực hiện · Ngày làm mỗi tuần)',
    'Personalbedarf · Urlaubstage': 'Personalbedarf · Urlaubstage (Nhu cầu nhân sự · Số ngày phép)',
    'Abschluss · Überstunden / neu (Ausgleich)': 'Abschluss · Überstunden (Giao dịch · Làm thêm giờ) / mới (hình thức bù)',
    'Personalbedarf · Stundenlohn (in brutto)': 'Personalbedarf · Stundenlohn (in brutto) (Nhu cầu nhân sự · Lương giờ gộp)',
    'Personalbedarf · Monatsgehalt (brutto)': 'Personalbedarf · Monatsgehalt (brutto) (Nhu cầu nhân sự · Lương tháng gộp)',
    'Abschluss · Entgeltgruppe': 'Abschluss · Entgeltgruppe (Giao dịch · Nhóm lương)',
    'Personalbedarf · Vergütung 1.–3. Ausbildungsjahr': 'Personalbedarf · Vergütung 1.–3. Ausbildungsjahr (Nhu cầu nhân sự · Lương học nghề năm 1–3)',
    'Personalbedarf · Name des Ausbilders': 'Personalbedarf · Name des Ausbilders (Nhu cầu nhân sự · Tên người đào tạo)',
    'Personalbedarf · Geburtstag des Ausbilders': 'Personalbedarf · Geburtstag des Ausbilders (Nhu cầu nhân sự · Ngày sinh người đào tạo)',
    'Konto · IHK-/HWK-Nummer': 'Konto · IHK-/HWK-Nummer (Tài khoản · Mã số IHK/HWK)',
    'Fulfillment · Wer schreibt die Ausbildungsverträge?': 'Fulfillment · Wer schreibt die Ausbildungsverträge? (Thực hiện · Ai soạn hợp đồng đào tạo nghề?)',
    'Fulfillment · Wohnung gestellt?': 'Fulfillment · Wohnung gestellt? (Thực hiện · Có bố trí nhà ở không?)',
    'Fulfillment · Höhe der geldwerten Leistungen': 'Fulfillment · Höhe der geldwerten Leistungen (Thực hiện · Giá trị phúc lợi quy ra tiền)',
    'Konto · Steuer-/SV-Rückstände': 'Konto · Steuer-/SV-Rückstände (Tài khoản · Nợ thuế/bảo hiểm xã hội)',
    /* gespeicherte Kennwörter in der Spalte „Wert“ */
    'verband': 'thành viên hiệp hội (verband)', 'haus': 'thoả ước riêng (haus)', 'ave': 'hiệu lực chung (ave)', 'freiwillig': 'tự nguyện (freiwillig)',
    'unklar': 'chưa rõ (unklar)', 'vollzeit': 'toàn thời gian', 'teilzeit': 'bán thời gian', 'frei': 'miễn phí', 'miete': 'có thu tiền thuê',
    'kunde': 'doanh nghiệp', 'eingabe': 'tự điền', 'upload': 'bảng lương tải lên', 'stb': 'văn phòng thuế', 'teilweise': 'một phần',
    'freizeit': 'nghỉ bù', 'bezahlung': 'trả tiền', 'beides': 'cả hai', 'Hw': 'HWK', 'IH': 'IHK'
  };
  var ort = [
    ['option', monLang],
    ['.mons', monKurz],
    ['.tbl td', crm]
  ];

  /* ---------- Tätigkeiten ohne Berufsabschluss (daten.js, V.HELFER): Name → [Name, Aufgaben] ---------- */
  var helfer = {
    'Küchenhilfe': ['Phụ bếp', 'Sơ chế nguyên liệu, hỗ trợ đầu bếp, rửa dụng cụ, vệ sinh bếp theo kế hoạch vệ sinh.'],
    'Servicekraft': ['Nhân viên phục vụ', 'Phục vụ khách, nhận gọi món, mang đồ ăn và đồ uống ra bàn, dọn và bày bàn.'],
    'Eisverkäufer/Eisverkäuferin': ['Nhân viên bán kem', 'Bán kem tại quầy, chia phần, thu tiền, bổ sung kem vào tủ trưng bày, vệ sinh khu vực bán hàng.'],
    'Hilfskraft in der Eisherstellung': ['Phụ việc sản xuất kem', 'Phụ giúp sản xuất kem, cân nguyên liệu, vận hành máy làm kem, vệ sinh theo kế hoạch vệ sinh.'],
    'Spülkraft': ['Nhân viên rửa bát', 'Rửa bát đĩa và dụng cụ nấu, vận hành máy rửa bát, vệ sinh khu vực làm việc.'],
    'Theken- und Barkraft': ['Nhân viên quầy và quầy bar', 'Pha chế và phục vụ đồ uống, phục vụ tại quầy, thu tiền, bổ sung hàng và vệ sinh.'],
    'Zimmerreinigung (Housekeeping)': ['Nhân viên dọn phòng', 'Dọn và chuẩn bị phòng khách, thay ga gối và khăn, bổ sung vật dụng tiêu hao.'],
    'Hilfskraft in der Backstube': ['Phụ việc xưởng bánh', 'Phụ giúp trong xưởng bánh, chuẩn bị bột và khay nướng, xếp bánh vào lò theo hướng dẫn, vệ sinh.'],
    'Verkaufshilfe Bäckerei/Konditorei': ['Phụ bán hàng tiệm bánh', 'Bán bánh, phục vụ khách, thu tiền, bổ sung hàng lên quầy, vệ sinh khu vực bán hàng.'],
    'Hilfskraft in der Lebensmittelherstellung': ['Phụ việc sản xuất thực phẩm', 'Phụ giúp sản xuất, chiết rót, đóng gói và dán nhãn hàng hoá, vệ sinh thiết bị.'],
    'Hilfskraft im Gartenbau': ['Phụ việc làm vườn', 'Trồng, chăm sóc và thu hoạch cây trồng, tưới nước, chuẩn bị hàng để bán.'],
    'Hilfskraft in der Tierhaltung': ['Phụ việc chăn nuôi', 'Cho ăn và chăm sóc vật nuôi, vệ sinh chuồng trại, phụ giúp việc chăm sóc hằng ngày.'],
    'Lagerhilfskraft': ['Phụ kho', 'Nhận hàng, nhập kho và soạn hàng theo đơn, đóng gói, bốc xếp hàng.'],
    'Produktionshilfskraft': ['Phụ việc sản xuất', 'Cấp liệu và vận hành máy theo hướng dẫn, kiểm tra bằng mắt, đóng gói sản phẩm.'],
    'Bauhilfskraft': ['Phụ việc xây dựng', 'Hỗ trợ thợ lành nghề tại công trường, vận chuyển vật liệu, làm các việc chuẩn bị và hoàn thiện đơn giản.'],
    'Verkaufshilfe': ['Phụ bán hàng', 'Xếp hàng lên kệ, phục vụ khách, thu tiền, kiểm tra hàng hoá.'],
    'Reinigungskraft': ['Nhân viên vệ sinh', 'Vệ sinh định kỳ phòng và bề mặt, thu gom rác, bổ sung vật tư tiêu hao.']
  };

  /* ---------- Mehrzeilige Texte (derzeit keine) ---------- */
  var lang = [];

  V.VI = {
    titel: 'Dành cho doanh nghiệp tại Đức · Deutsch Connect Center (DCC)',
    glosse: 'Nghĩa tiếng Việt: ',
    text: text, muster: muster, ort: ort, helfer: helfer, lang: lang
  };
})();
