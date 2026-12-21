/* DCC · Bereich für Betriebe – Tätigkeitsbeschreibung für Fachkräfte im Gastgewerbe (§ 18a / § 18b AufenthG)
   Aufbau wie die üblichen Tätigkeitsbeschreibungen, die mit Arbeitsvertrag und Erklärung zum Beschäftigungsverhältnis eingereicht werden
   (Muster: „Tätigkeitsbeschreibung Fachkraft Küche“, 10/2026):
     1. Aufgabenprofil (kurzer Absatz) · 2. Aufgaben, nach Bereichen gegliedert · 3. Bezug zur fachlichen Vorbildung · 4. Ziel der Tätigkeit.
   Keine Zeitanteile, keine einzelnen Gerichte. Die Beschreibung entsteht automatisch aus dem Beruf (und der Fachrichtung).
   Jeder Satz ist ein eigener Eintrag; die vietnamesische Bedeutung wird in V.VI.text eingetragen. */
(function () {
  'use strict';
  var V = window.DCCB = window.DCCB || {};
  var vi = (V.VI && V.VI.text) || null;

  /* Satz: [de, vi] · Bereich: [Überschrift, [Sätze]] · Beruf: { profil: Satz, bereiche: [...], ziel: Satz } */
  var KUECHE_LAGER = ['Warenannahme und Lagerung', [
    ['Annahme angelieferter Lebensmittel und Kontrolle von Menge, Verpackungszustand, Frische und Verbrauchs- beziehungsweise Mindesthaltbarkeitsdaten.',
      'Nhận thực phẩm được giao và kiểm tra số lượng, tình trạng bao bì, độ tươi và hạn sử dụng.'],
    ['Ordnungsgemäße Kennzeichnung, Lagerung und Kühlung der Lebensmittel unter Beachtung der vorgeschriebenen Temperaturen und der betrieblichen Lagerordnung.',
      'Dán nhãn, bảo quản và làm lạnh thực phẩm đúng quy định, theo nhiệt độ bắt buộc và quy định kho của cơ sở.'],
    ['Verbrauch nach dem First-in-first-out-Prinzip, Kontrolle der Bestände und rechtzeitige Meldung fehlender oder zu bestellender Waren.',
      'Dùng hàng theo nguyên tắc nhập trước xuất trước, kiểm tra tồn kho và báo kịp thời hàng còn thiếu hoặc cần đặt.']
  ]];
  var KUECHE_HYGIENE = ['Hygiene, Qualität und Arbeitssicherheit', [
    ['Einhaltung der Hygienevorgaben beim Umgang mit Lebensmitteln, insbesondere Trennung roher und verzehrfertiger Lebensmittel sowie sachgerechte Reinigung der Arbeitsflächen und Geräte.',
      'Tuân thủ quy định vệ sinh khi xử lý thực phẩm, nhất là tách riêng thực phẩm sống và thực phẩm ăn ngay, vệ sinh đúng cách bề mặt làm việc và dụng cụ.'],
    ['Durchführung und Dokumentation der Temperatur-, Reinigungs- und Kontrollmaßnahmen nach den betrieblichen HACCP-Vorgaben.',
      'Thực hiện và ghi chép việc kiểm tra nhiệt độ, vệ sinh và các bước kiểm soát theo quy định HACCP của cơ sở.'],
    ['Sichere Haltung des Arbeitsplatzes und sorgfältiger Umgang mit Messern, Maschinen und Küchengeräten.',
      'Giữ chỗ làm việc an toàn, cẩn thận khi dùng dao, máy móc và dụng cụ bếp.'],
    ['Beachtung der Vorgaben zum Arbeits- und Gesundheitsschutz und Meldung festgestellter Mängel an die Küchenleitung.',
      'Tuân thủ quy định an toàn và bảo vệ sức khoẻ lao động, báo cho bếp trưởng khi phát hiện sai sót.']
  ]];
  var SERVICE_KASSE = ['Abrechnung und Warenwirtschaft', [
    ['Abrechnung mit den Gästen bar und unbar über das Kassensystem sowie Durchführung des Tagesabschlusses.',
      'Thanh toán với khách bằng tiền mặt và không dùng tiền mặt qua máy tính tiền, chốt sổ cuối ngày.'],
    ['Kontrolle der Bestände im Service, rechtzeitige Meldung fehlender Waren und Mitwirkung bei der Inventur.',
      'Kiểm tra hàng tồn ở bộ phận phục vụ, báo kịp thời hàng còn thiếu và tham gia kiểm kê.']
  ]];
  var SERVICE_HYGIENE = ['Hygiene, Qualität und Arbeitssicherheit', [
    ['Einhaltung der Hygienevorgaben im Service und Auskunft zu Allergenen nach der Lebensmittelinformationsverordnung.',
      'Tuân thủ quy định vệ sinh ở bộ phận phục vụ, giải thích cho khách về chất gây dị ứng theo quy định thông tin thực phẩm.'],
    ['Beachtung des Jugendschutzes beim Ausschank alkoholischer Getränke sowie der Vorgaben zum Arbeits- und Gesundheitsschutz.',
      'Tuân thủ quy định bảo vệ trẻ vị thành niên khi bán đồ uống có cồn và quy định an toàn, bảo vệ sức khoẻ lao động.']
  ]];

  var BERUFE = {
    'koch-koechin': {
      profil: ['Die Fachkraft ist für die fachgerechte Vor- und Zubereitung der angebotenen Speisen verantwortlich und sorgt gemeinsam mit dem Küchenteam für einen geordneten, hygienischen und qualitätsbewussten Ablauf. Die Tätigkeit findet überwiegend in der Küche statt und richtet sich nach den Rezepturen, Qualitätsstandards und betrieblichen Abläufen.',
        'Người lao động chịu trách nhiệm sơ chế và chế biến các món của cơ sở đúng chuyên môn, cùng đội bếp giữ công việc trật tự, vệ sinh và đúng chất lượng. Công việc chủ yếu diễn ra trong bếp, theo công thức, tiêu chuẩn chất lượng và quy trình của cơ sở.'],
      bereiche: [
        ['Vorbereitung und Zubereitung von Speisen', [
          ['Planung der täglichen Vorbereitungsarbeiten (Mise en place) anhand des Speiseangebots und des erwarteten Arbeitsaufkommens.',
            'Lên kế hoạch công việc chuẩn bị hằng ngày (Mise en place) theo thực đơn và lượng khách dự kiến.'],
          ['Fachgerechtes Putzen, Schneiden und Portionieren von Gemüse, Fleisch und Fisch sowie Herstellung von Fonds, Saucen, Suppen und Beilagen.',
            'Làm sạch, cắt và chia phần rau, thịt, cá đúng kỹ thuật; nấu nước dùng, nước sốt, súp và món ăn kèm.'],
          ['Zubereitung warmer und kalter Speisen sowie Desserts nach den Rezepturen des Betriebs unter Anwendung der passenden Garverfahren.',
            'Chế biến món nóng, món nguội và món tráng miệng theo công thức của cơ sở, dùng cách nấu phù hợp.'],
          ['Anrichten und Portionieren der Gerichte sowie Kontrolle von Geschmack, Temperatur, Konsistenz und optischer Qualität vor der Ausgabe.',
            'Bày món và chia phần, kiểm tra hương vị, nhiệt độ, độ sánh và hình thức trước khi ra món.'],
          ['Abstimmung mit dem Küchenteam und dem Service, damit Bestellungen in der richtigen Reihenfolge und in angemessener Zeit fertiggestellt werden.',
            'Phối hợp với đội bếp và bộ phận phục vụ để các món được làm đúng thứ tự và kịp thời gian.']
        ]],
        ['Speiseplanung und Kalkulation', [
          ['Mitwirkung bei der Gestaltung von Speisekarte, Tagesgerichten und saisonalen Angeboten.',
            'Tham gia xây dựng thực đơn, món trong ngày và món theo mùa.'],
          ['Berechnung von Mengen und Mitwirkung bei der Kalkulation der Gerichte.',
            'Tính định lượng và tham gia tính giá thành món ăn.']
        ]],
        KUECHE_LAGER, KUECHE_HYGIENE
      ],
      ziel: ['Ziel der Tätigkeit ist eine zuverlässige tägliche Speisenproduktion in gleichbleibender Qualität. Durch fachgerechte Vorbereitung und Zubereitung, Qualitätskontrolle und die Einhaltung der Hygiene- und Sicherheitsvorgaben trägt die Fachkraft zu reibungslosen Abläufen in der Küche bei.',
        'Mục tiêu của công việc là bảo đảm việc chế biến món ăn hằng ngày ổn định với chất lượng đồng đều. Nhờ sơ chế và chế biến đúng chuyên môn, kiểm tra chất lượng và tuân thủ quy định vệ sinh, an toàn, người lao động góp phần giúp bếp vận hành trơn tru.']
    },
    'fachkraft-kueche': {
      profil: ['Die Fachkraft wirkt bei der Vorbereitung und Zubereitung der angebotenen Speisen mit und sorgt gemeinsam mit dem Küchenteam für einen geordneten, hygienischen und qualitätsbewussten Ablauf. Die Tätigkeit findet überwiegend in der Küche statt und orientiert sich an den Rezepturen, Qualitätsstandards und betrieblichen Abläufen.',
        'Người lao động tham gia sơ chế và chế biến các món của cơ sở, cùng đội bếp giữ công việc trật tự, vệ sinh và đúng chất lượng. Công việc chủ yếu diễn ra trong bếp, theo công thức, tiêu chuẩn chất lượng và quy trình của cơ sở.'],
      bereiche: [
        ['Vorbereitung und Zubereitung von Speisen', [
          ['Planung der täglichen Vorbereitungsarbeiten (Mise en place) anhand des Speiseangebots und des erwarteten Arbeitsaufkommens.',
            'Lên kế hoạch công việc chuẩn bị hằng ngày (Mise en place) theo thực đơn và lượng khách dự kiến.'],
          ['Reinigung, Waschen, Schälen und fachgerechtes Schneiden von Gemüse, Fleisch, Fisch und weiteren Zutaten sowie Herstellung von Beilagen, Salaten und Grundzubereitungen.',
            'Làm sạch, rửa, gọt và cắt đúng kỹ thuật rau, thịt, cá và các nguyên liệu khác; làm món ăn kèm, salad và các phần sơ chế cơ bản.'],
          ['Zubereitung und Fertigstellung der Speisen nach den Rezepturen und Vorgaben des Betriebs; sachgerechte Nutzung von Küchengeräten und Maschinen.',
            'Chế biến và hoàn thiện món theo công thức và quy định của cơ sở; sử dụng đúng cách dụng cụ và máy móc nhà bếp.'],
          ['Anrichten und Portionieren der Gerichte sowie Kontrolle von Geschmack, Temperatur, Konsistenz und optischer Qualität vor der Ausgabe.',
            'Bày món và chia phần, kiểm tra hương vị, nhiệt độ, độ sánh và hình thức trước khi ra món.'],
          ['Abstimmung mit dem Küchenteam und dem Service, damit Bestellungen in der richtigen Reihenfolge und in angemessener Zeit fertiggestellt werden.',
            'Phối hợp với đội bếp và bộ phận phục vụ để các món được làm đúng thứ tự và kịp thời gian.']
        ]],
        KUECHE_LAGER, KUECHE_HYGIENE
      ],
      ziel: ['Ziel der Tätigkeit ist es, die tägliche Speisenproduktion zuverlässig zu unterstützen. Durch sorgfältige Vorbereitung, fachgerechte Zubereitung, Qualitätskontrolle und die Einhaltung der Hygiene- und Sicherheitsvorgaben trägt die Fachkraft zu reibungslosen Abläufen und gleichbleibender Speisenqualität bei.',
        'Mục tiêu của công việc là hỗ trợ ổn định việc chế biến món ăn hằng ngày. Nhờ chuẩn bị cẩn thận, chế biến đúng chuyên môn, kiểm tra chất lượng và tuân thủ quy định vệ sinh, an toàn, người lao động góp phần giúp bếp vận hành trơn tru và món ăn có chất lượng đồng đều.']
    },
    'fachmann-fachfrau-fuer-restaurants-und-veranstaltungsgastronomie': {
      profil: ['Die Fachkraft betreut die Gäste im Restaurant und bei Veranstaltungen und sorgt gemeinsam mit dem Serviceteam für einen freundlichen, reibungslosen und qualitätsbewussten Service. Die Tätigkeit findet überwiegend im Gastraum und bei Veranstaltungen statt und richtet sich nach den Servicestandards des Betriebs.',
        'Người lao động phục vụ khách tại nhà hàng và trong các sự kiện, cùng đội phục vụ bảo đảm khách được phục vụ thân thiện, trơn tru và đúng chất lượng. Công việc chủ yếu diễn ra ở phòng ăn và tại sự kiện, theo tiêu chuẩn phục vụ của cơ sở.'],
      bereiche: [
        ['Service und Gästebetreuung', [
          ['Empfang und Platzierung der Gäste sowie Beratung zu Speisen und Getränken einschließlich passender Weinempfehlungen.',
            'Đón và xếp chỗ cho khách, tư vấn món ăn và đồ uống, kể cả gợi ý rượu vang phù hợp.'],
          ['Aufnahme der Bestellungen im Kassensystem sowie fachgerechtes Servieren und Abräumen.',
            'Nhận gọi món trên máy tính tiền, phục vụ món và dọn bàn đúng kỹ thuật.'],
          ['Zubereitung und Ausgabe von Getränken wie Kaffeespezialitäten, gezapftem Bier und Mischgetränken.',
            'Pha chế và phục vụ đồ uống như các loại cà phê, bia tươi và đồ uống pha trộn.'],
          ['Vorbereitung der Gasträume: Eindecken der Tische, Dekoration sowie Vorbereitung von Office und Buffet.',
            'Chuẩn bị phòng ăn: bày bàn, trang trí, chuẩn bị khu vực phục vụ và quầy buffet.'],
          ['Bearbeitung von Gästewünschen und Reklamationen.',
            'Giải quyết yêu cầu và khiếu nại của khách.']
        ]],
        ['Veranstaltungen', [
          ['Beratung der Kunden und Mitwirkung bei Angeboten für Feiern, Bankette und Veranstaltungen.',
            'Tư vấn khách và tham gia lập báo giá cho tiệc, yến tiệc và sự kiện.'],
          ['Planung, Vorbereitung und Durchführung der Veranstaltungen (Ablauf, Menü, Getränke, Raum) und Nachbereitung.',
            'Lên kế hoạch, chuẩn bị và tổ chức sự kiện (trình tự, thực đơn, đồ uống, phòng) và tổng kết sau sự kiện.']
        ]],
        SERVICE_KASSE, SERVICE_HYGIENE
      ],
      ziel: ['Ziel der Tätigkeit ist ein zuverlässiger und gästeorientierter Service im Restaurant und bei Veranstaltungen. Durch fachkundige Beratung, sorgfältigen Service und die Einhaltung der Hygiene- und Sicherheitsvorgaben trägt die Fachkraft zur Zufriedenheit der Gäste und zu reibungslosen Abläufen bei.',
        'Mục tiêu của công việc là phục vụ chu đáo, lấy khách làm trọng tại nhà hàng và trong sự kiện. Nhờ tư vấn đúng chuyên môn, phục vụ cẩn thận và tuân thủ quy định vệ sinh, an toàn, người lao động góp phần làm khách hài lòng và giúp công việc trơn tru.']
    },
    'fachkraft-fuer-gastronomie': {
      profil: ['Die Fachkraft betreut die Gäste im Restaurant und sorgt gemeinsam mit dem Team für einen freundlichen, hygienischen und reibungslosen Ablauf. Die Tätigkeit richtet sich nach den Servicestandards und betrieblichen Abläufen.',
        'Người lao động phục vụ khách tại nhà hàng, cùng đội ngũ giữ công việc thân thiện, vệ sinh và trơn tru. Công việc theo tiêu chuẩn phục vụ và quy trình của cơ sở.'],
      bereiche: [
        ['Service und Gästebetreuung', [
          ['Empfang der Gäste, Beratung zu Speisen und Getränken und Aufnahme der Bestellungen im Kassensystem.',
            'Đón khách, tư vấn món ăn và đồ uống, nhận gọi món trên máy tính tiền.'],
          ['Fachgerechtes Servieren und Abräumen sowie Zubereitung und Ausgabe von Heiß- und Kaltgetränken.',
            'Phục vụ món và dọn bàn đúng kỹ thuật, pha chế và phục vụ đồ uống nóng và lạnh.'],
          ['Vorbereitung der Gasträume, Eindecken der Tische sowie Aufbau und Betreuung von Buffets.',
            'Chuẩn bị phòng ăn, bày bàn, dựng và trông quầy buffet.'],
          ['Zubereitung einfacher Speisen wie Frühstück, Salate und Snacks.',
            'Chế biến món đơn giản như bữa sáng, salad và món ăn nhẹ.']
        ]],
        SERVICE_KASSE, SERVICE_HYGIENE
      ],
      ziel: ['Ziel der Tätigkeit ist ein zuverlässiger und gästeorientierter Service. Durch sorgfältige Arbeit und die Einhaltung der Hygiene- und Sicherheitsvorgaben trägt die Fachkraft zur Zufriedenheit der Gäste und zu reibungslosen Abläufen bei.',
        'Mục tiêu của công việc là phục vụ chu đáo, lấy khách làm trọng. Nhờ làm việc cẩn thận và tuân thủ quy định vệ sinh, an toàn, người lao động góp phần làm khách hài lòng và giúp công việc trơn tru.']
    },
    'fachmann-fachfrau-fuer-systemgastronomie': {
      profil: ['Die Fachkraft steuert die Abläufe im Restaurant nach den Standards des Systems und sorgt mit dem Team für gleichbleibende Qualität, schnellen Service und Wirtschaftlichkeit.',
        'Người lao động điều phối công việc trong nhà hàng theo tiêu chuẩn của chuỗi, cùng đội ngũ bảo đảm chất lượng đồng đều, phục vụ nhanh và hiệu quả kinh doanh.'],
      bereiche: [
        ['Betriebsabläufe und Gästeservice', [
          ['Steuerung von Produktion, Ausgabe und Gästeservice in der Schicht nach den Systemvorgaben.',
            'Điều phối khâu chế biến, ra món và phục vụ khách trong ca theo quy chuẩn của chuỗi.'],
          ['Kontrolle von Produktqualität, Portionsgrößen und Servicezeiten.',
            'Kiểm tra chất lượng sản phẩm, định lượng và thời gian phục vụ.'],
          ['Bearbeitung von Gästewünschen und Reklamationen.',
            'Giải quyết yêu cầu và khiếu nại của khách.']
        ]],
        ['Personal und Organisation', [
          ['Planung des Personaleinsatzes sowie Einarbeitung und Anleitung von Mitarbeitenden.',
            'Lên lịch làm việc cho nhân viên, đào tạo nhân viên mới và hướng dẫn nhân viên.'],
          ['Umsetzung von Verkaufsaktionen und Marketingmaßnahmen im Restaurant.',
            'Triển khai các chương trình bán hàng và tiếp thị tại nhà hàng.']
        ]],
        ['Warenwirtschaft und Kennzahlen', [
          ['Bedarfsplanung, Bestellung, Annahme und Lagerung der Waren sowie Inventur.',
            'Dự trù nhu cầu, đặt hàng, nhận và bảo quản hàng, kiểm kê.'],
          ['Auswertung von Kennzahlen wie Umsatz, Wareneinsatz und Personalkosten.',
            'Phân tích các chỉ số như doanh thu, chi phí nguyên liệu và chi phí nhân sự.']
        ]],
        ['Hygiene, Qualität und Arbeitssicherheit', [
          ['Sicherstellung der Hygiene nach den HACCP-Vorgaben sowie des Arbeits- und Gesundheitsschutzes.',
            'Bảo đảm vệ sinh theo quy định HACCP và an toàn, bảo vệ sức khoẻ lao động.']
        ]]
      ],
      ziel: ['Ziel der Tätigkeit ist ein reibungsloser, wirtschaftlicher Restaurantbetrieb nach den Standards des Systems.',
        'Mục tiêu của công việc là nhà hàng vận hành trơn tru, hiệu quả theo tiêu chuẩn của chuỗi.']
    },
    'hotelfachmann-hotelfachfrau': {
      profil: ['Die Fachkraft arbeitet in den Bereichen Empfang, Restaurant, Veranstaltungen und Housekeeping und sorgt mit dem Team für einen gästeorientierten und reibungslosen Hotelbetrieb.',
        'Người lao động làm việc ở các bộ phận lễ tân, nhà hàng, sự kiện và buồng phòng, cùng đội ngũ bảo đảm khách sạn vận hành trơn tru, lấy khách làm trọng.'],
      bereiche: [
        ['Empfang und Reservierung', [
          ['Bearbeitung von Reservierungen sowie An- und Abreise der Gäste im Hotelprogramm.',
            'Xử lý đặt phòng, làm thủ tục nhận và trả phòng cho khách trên phần mềm khách sạn.'],
          ['Auskunft und Beratung der Gäste sowie Bearbeitung von Wünschen und Reklamationen.',
            'Cung cấp thông tin và tư vấn cho khách, giải quyết yêu cầu và khiếu nại.'],
          ['Erstellung von Rechnungen und Kassenabschluss.',
            'Lập hoá đơn và chốt quỹ.']
        ]],
        ['Restaurant und Veranstaltungen', [
          ['Service im Restaurant, beim Frühstück und bei Banketten.',
            'Phục vụ ở nhà hàng, bữa sáng và tiệc.'],
          ['Planung und Betreuung von Veranstaltungen und Tagungen.',
            'Lên kế hoạch và phục vụ sự kiện, hội nghị.']
        ]],
        ['Housekeeping und Warenwirtschaft', [
          ['Kontrolle der Zimmer und öffentlichen Bereiche sowie Planung der Reinigung.',
            'Kiểm tra phòng và khu vực công cộng, lên kế hoạch dọn dẹp.'],
          ['Bestellung, Annahme und Lagerung von Waren sowie Mitwirkung bei der Inventur.',
            'Đặt hàng, nhận và bảo quản hàng, tham gia kiểm kê.']
        ]],
        ['Hygiene, Qualität und Arbeitssicherheit', [
          ['Einhaltung der Hygienevorgaben sowie des Arbeits- und Gesundheitsschutzes in allen Bereichen.',
            'Tuân thủ quy định vệ sinh và an toàn, bảo vệ sức khoẻ lao động ở mọi bộ phận.']
        ]]
      ],
      ziel: ['Ziel der Tätigkeit ist ein gästeorientierter und reibungsloser Hotelbetrieb in allen Abteilungen.',
        'Mục tiêu của công việc là khách sạn vận hành trơn tru, lấy khách làm trọng ở mọi bộ phận.']
    },
    'kaufmann-kauffrau-fuer-hotelmanagement': {
      profil: ['Die Fachkraft übernimmt kaufmännische und organisatorische Aufgaben im Hotel und arbeitet in den operativen Abteilungen mit.',
        'Người lao động đảm nhận công việc kinh doanh và tổ chức trong khách sạn, đồng thời làm việc ở các bộ phận vận hành.'],
      bereiche: [
        ['Kaufmännische Aufgaben', [
          ['Kalkulation von Preisen, Auswertung von Kennzahlen und Mitwirkung an Budget und Controlling.',
            'Tính giá, phân tích chỉ số và tham gia lập ngân sách, kiểm soát chi phí.'],
          ['Einkauf, Warenwirtschaft und Bearbeitung von Rechnungen.',
            'Mua hàng, quản lý hàng và xử lý hoá đơn.']
        ]],
        ['Verkauf, Marketing und Personal', [
          ['Bearbeitung von Anfragen, Erstellung von Angeboten und Steuerung von Belegung und Preisen.',
            'Xử lý yêu cầu, lập báo giá, điều tiết công suất phòng và giá.'],
          ['Planung und Umsetzung von Marketingmaßnahmen.',
            'Lên kế hoạch và triển khai hoạt động tiếp thị.'],
          ['Planung des Personaleinsatzes und Mitwirkung bei der Einarbeitung von Mitarbeitenden.',
            'Lên lịch làm việc và tham gia đào tạo nhân viên mới.']
        ]],
        ['Operative Abteilungen', [
          ['Mitarbeit am Empfang, im Restaurant und bei Veranstaltungen.',
            'Làm việc tại lễ tân, nhà hàng và sự kiện.']
        ]]
      ],
      ziel: ['Ziel der Tätigkeit ist ein wirtschaftlich erfolgreicher und gästeorientierter Hotelbetrieb.',
        'Mục tiêu của công việc là khách sạn kinh doanh hiệu quả và lấy khách làm trọng.']
    }
  };
  var VORBILDUNG = ['Den Bezug zur fachlichen Vorbildung der Fachkraft ergänzen wir anhand ihrer Unterlagen (Abschluss, Berufserfahrung).',
    'Phần liên hệ với trình độ chuyên môn của người lao động chúng tôi bổ sung theo hồ sơ của người đó (bằng cấp, kinh nghiệm làm việc).'];
  var UEB = {
    'Tätigkeitsbeschreibung': 'Bản mô tả công việc',
    '1. Aufgabenprofil': '1. Tóm tắt nhiệm vụ',
    '2. Aufgaben': '2. Các nhiệm vụ',
    '3. Bezug zur fachlichen Vorbildung': '3. Liên hệ với trình độ chuyên môn',
    '4. Ziel der Tätigkeit': '4. Mục tiêu của công việc',
    'Automatisch erstellt nach dem Berufsbild. Sie wird dem Arbeitsvertrag und der Erklärung zum Beschäftigungsverhältnis als gesondertes Blatt beigefügt.':
      'Tự động soạn theo chuẩn nghề. Bản này được đính kèm hợp đồng lao động và tờ khai quan hệ lao động dưới dạng tờ riêng.',
    'Aufgaben: Tätigkeitsbeschreibung nach Berufsbild (siehe Stelle)': 'Nhiệm vụ: bản mô tả công việc theo chuẩn nghề (xem ở thẻ vị trí)'
  };

  function fuer(st) {
    if (!st || st.art !== 'fachkraft') return null;
    var b = BERUFE[st.berufId];
    if (st.berufId === 'fachkraft-fuer-gastronomie' && st.fach === 'Systemgastronomie') b = BERUFE['fachmann-fachfrau-fuer-systemgastronomie'];
    return b || null;
  }

  /* { einleitung, profil, bereiche: [{ titel, saetze: [] }], vorbildung, ziel, text } oder null */
  V.aufgaben = function (st, S) {
    var b = fuer(st);
    if (!b) return null;
    var firma = String(((S && S.firma) || {}).name || '').trim();
    var einl = 'Die Fachkraft wird als ' + st.beruf + (firma ? ' im Betrieb ' + firma : '') + ' beschäftigt.';
    var out = {
      einleitung: einl, profil: b.profil[0], vorbildung: VORBILDUNG[0], ziel: b.ziel[0],
      bereiche: b.bereiche.map(function (x) { return { titel: x[0], saetze: x[1].map(function (s) { return s[0]; }) }; })
    };
    var zeilen = ['1. Aufgabenprofil', einl + ' ' + out.profil, '2. Aufgaben'];
    out.bereiche.forEach(function (x) { zeilen.push(x.titel); x.saetze.forEach(function (s) { zeilen.push('• ' + s); }); });
    zeilen.push('3. Bezug zur fachlichen Vorbildung', out.vorbildung, '4. Ziel der Tätigkeit', out.ziel);
    out.text = zeilen.join('\n');
    if (vi) {
      var tr = function (z) { return z.indexOf('• ') === 0 ? '• ' + (vi[z.slice(2)] || z.slice(2)) : (vi[z] || z); };
      var vn = ((V.VI_BERUFE || {}).n || {})[st.berufId], einlVi = 'Người lao động được tuyển làm ' + (vn ? vn + ' (' + st.beruf + ')' : st.beruf) + (firma ? ' tại doanh nghiệp ' + firma : '') + '.';
      var tv = zeilen.map(function (z, i) { return i === 1 ? einlVi + ' ' + (vi[out.profil] || out.profil) : tr(z); }).join('\n');
      vi[out.text] = tv; vi[out.text.replace(/\s+/g, ' ')] = tv.replace(/\s+/g, ' ');
    }
    return out;
  };

  if (vi) {
    var add = function (s) { if (s && s[1]) vi[s[0]] = s[1]; };
    Object.keys(BERUFE).forEach(function (k) {
      var b = BERUFE[k];
      add(b.profil); add(b.ziel);
      b.bereiche.forEach(function (x) { x[1].forEach(add); });
    });
    add(VORBILDUNG);
    Object.keys(UEB).forEach(function (k) { vi[k] = UEB[k]; });
    var bt = { 'Vorbereitung und Zubereitung von Speisen': 'Sơ chế và chế biến món ăn', 'Speiseplanung und Kalkulation': 'Lên thực đơn và tính giá',
      'Warenannahme und Lagerung': 'Nhận hàng và bảo quản', 'Hygiene, Qualität und Arbeitssicherheit': 'Vệ sinh, chất lượng và an toàn lao động',
      'Abrechnung und Warenwirtschaft': 'Thanh toán và quản lý hàng', 'Service und Gästebetreuung': 'Phục vụ và chăm sóc khách', 'Veranstaltungen': 'Sự kiện',
      'Betriebsabläufe und Gästeservice': 'Vận hành và phục vụ khách', 'Personal und Organisation': 'Nhân sự và tổ chức', 'Warenwirtschaft und Kennzahlen': 'Quản lý hàng và chỉ số',
      'Empfang und Reservierung': 'Lễ tân và đặt phòng', 'Restaurant und Veranstaltungen': 'Nhà hàng và sự kiện', 'Housekeeping und Warenwirtschaft': 'Buồng phòng và quản lý hàng',
      'Kaufmännische Aufgaben': 'Công việc kinh doanh', 'Verkauf, Marketing und Personal': 'Bán hàng, tiếp thị và nhân sự', 'Operative Abteilungen': 'Các bộ phận vận hành' };
    Object.keys(bt).forEach(function (k) { vi[k] = bt[k]; });
  }
  /* Einleitungssatz mit Beruf und Firmenname: als Muster übersetzen ({t1} = Beruf übersetzt, {2} = Firmenname unverändert) */
  if (V.VI && V.VI.muster) {
    V.VI.muster.push([/^Die Fachkraft wird als (.+) im Betrieb (.+) beschäftigt\.$/, 'Người lao động được tuyển làm {t1} tại doanh nghiệp {2}.']);
    V.VI.muster.push([/^Die Fachkraft wird als (.+) beschäftigt\.$/, 'Người lao động được tuyển làm {t1}.']);
  }
})();
