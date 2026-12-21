/* BẢN TIẾNG ĐỨC — dựng tự động bởi ma-de/dung_de.py từ assets/tu-van-nhanh.js và noi-dung/de/dich-lo-*.json. KHÔNG sửa tay tệp này. */
/* DCC — khối ĐĂNG KÝ TƯ VẤN NHANH (21/12/2026): chọn chương trình → chọn ngành nghề, họ tên, số điện thoại, ghi chú.
   Gửi về Notion qua /api/dat-lich (cùng kho "DCC – Lead đăng ký tư vấn"), máy chủ báo tiếp cho tư vấn viên.
   Xem thử trên máy (127.0.0.1, localhost) thì KHÔNG gửi, trừ khi thêm ?gui vào địa chỉ. */
(function () {
  'use strict';
  /* chữ HIỂN THỊ của các giá trị dữ liệu (dữ liệu gửi đi vẫn là chữ Việt) */
  var __DE = {"Ngành khác (ghi ở phần ghi chú)": "Anderer Beruf (bitte unter „Anmerkungen“ angeben)", "Điều dưỡng": "Pflege", "Nhà hàng, khách sạn": "Gastronomie und Hotellerie", "Đầu bếp": "Koch/Köchin", "Làm bánh": "Bäckerhandwerk", "Chế biến thực phẩm": "Lebens­mittel­verarbeitung", "Bán hàng": "Verkauf", "Kho vận": "Lagerlogistik", "Cơ khí, cơ điện tử": "Metalltechnik, Mechatronik", "Điện, điện tử": "Elektrotechnik, Elektronik", "Xây dựng": "Bauwesen", "Cơ khí ô tô": "Kfz-Technik", "Công nghệ thông tin": "Informationstechnik", "Trợ lý nha khoa": "Zahn­medizinische Fach­angestellte", "Làm tóc, làm đẹp": "Friseurhandwerk, Kosmetik", "Giáo dục mầm non": "Frühkindliche Erziehung", "Làm vườn": "Gartenbau", "Điều dưỡng, y tế": "Pflege, Gesundheitswesen", "Đầu bếp, nhà hàng, khách sạn": "Küche, Gastronomie, Hotellerie", "Kỹ sư cơ khí": "Ingenieurwesen: Maschinenbau", "Kỹ sư điện, tự động hóa": "Ingenieurwesen: Elektrotechnik, Automatisierung", "Kỹ sư xây dựng": "Ingenieurwesen: Bauwesen", "Kỹ thuật ô tô": "Fahrzeugtechnik", "Hàn, gia công kim loại": "Schweißen, Metallbearbeitung", "Kế toán, tài chính": "Buchhaltung, Finanzen", "Đóng gói, kho hàng": "Verpackung, Lager"};
  var __de = function (s) { return Object.prototype.hasOwnProperty.call(__DE, s) ? __DE[s] : s; };
  var f = document.getElementById('dk-form'); if (!f) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var khung = $('#dk-khung'), xong = $('#dk-xong'), loi = $('#dk-loi');
  var o = function (t) { return $('[data-o="' + t + '"]', f); };
  var v = function (t) { var e = f.elements[t]; return e ? String(e.value || '').trim() : ''; };
  var NGHE = {}; try { NGHE = JSON.parse(f.getAttribute('data-nghe') || '{}'); } catch (e) { NGHE = {}; }

  var q = new URLSearchParams(location.search);
  ['utm_source', 'utm_campaign', 'utm_medium', 'utm_term', 'utm_content', 'fbclid', 'gclid'].forEach(function (k) { if (q.get(k) && f.elements[k]) f.elements[k].value = q.get(k); });

  /* chọn chương trình → hiện đúng danh sách ngành nghề của chương trình đó */
  var selCT = f.elements.quan_tam, selNghe = f.elements.nghe;
  function capNhatNghe() {
    var op = selCT.options[selCT.selectedIndex], nhom = op ? op.getAttribute('data-nghe') : '', ds = NGHE[nhom] || [];
    selNghe.innerHTML = '';
    var dau = document.createElement('option'); dau.value = ''; dau.textContent = 'Beruf wählen'; selNghe.appendChild(dau);
    ds.concat(ds.length ? ['Ngành khác (ghi ở phần ghi chú)'] : []).forEach(function (n) { var x = document.createElement('option'); x.value = n; x.textContent = __de(n); selNghe.appendChild(x); });
    o('nghe').hidden = !ds.length;
  }
  selCT.addEventListener('change', capNhatNghe); capNhatNghe();

  var LUAT = {
    quan_tam: function () { return !!v('quan_tam'); },
    ho_ten: function () { return v('ho_ten').replace(/\s+/g, ' ').length >= 2 && /\S\s*\S/.test(v('ho_ten')); },
    sdt: function () { return v('sdt').replace(/\D/g, '').replace(/^84/, '0').length === 10; },
    dong_y: function () { return f.elements.dong_y.checked; }
  };
  function kiem(t) {
    var el = o(t), ok = LUAT[t]();
    el.classList.toggle('sai', !ok);
    var inp = $('input,select', el); if (inp) inp.setAttribute('aria-invalid', !ok);
    return ok;
  }
  Object.keys(LUAT).forEach(function (t) {
    var el = o(t);
    el.addEventListener('change', function () { if (el.classList.contains('sai')) kiem(t); });
    el.addEventListener('focusout', function () { if (t !== 'dong_y' && v(t)) kiem(t); });
  });

  function hien(ten) {
    f.hidden = ten !== 'form'; xong.hidden = ten !== 'xong'; loi.hidden = ten !== 'loi';
    var d = ten === 'form' ? f : (ten === 'xong' ? xong : loi);
    khung.scrollIntoView({ block: 'center' });
    if (d.focus) d.focus({ preventScroll: true });
  }

  var API = window.DCC_DAT_LICH_API || '/api/dat-lich';
  var XEM_THU = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname) && !/[?&]gui\b/.test(location.search);
  function gom() {
    var d = { action: 'tao', bieu_mau: 'Đăng ký tư vấn nhanh', cach: 'goi-lai', trang: location.pathname, dong_y: f.elements.dong_y.checked };
    ['quan_tam', 'nghe', 'ho_ten', 'sdt', 'ghi_chu', 'website', 'utm_source', 'utm_campaign', 'utm_medium', 'utm_term', 'utm_content', 'fbclid', 'gclid'].forEach(function (k) { d[k] = v(k); });
    return d;
  }
  var dangGui = false;
  function gui() {
    if (dangGui) return; dangGui = true;
    var d = gom(), nut = $('button[type=submit]', f); nut.disabled = true;
    var p;
    if (d.website) p = Promise.resolve();                                     // ô bẫy máy gửi rác: giả vờ xong
    else if (XEM_THU) { window.__dccDangKy = d; p = Promise.resolve(); }      // xem thử trên máy: không rời khỏi máy
    else p = fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || r.status); }); });
    p.then(function () { hien('xong'); }).catch(function () { hien('loi'); }).then(function () { dangGui = false; nut.disabled = false; });
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var sai = Object.keys(LUAT).filter(function (t) { return !kiem(t); });
    if (sai.length) { var el = o(sai[0]); el.scrollIntoView({ block: 'center' }); var i = $('input,select', el); if (i) i.focus({ preventScroll: true }); return; }
    gui();
  });
  $('[data-dk-gui-lai]').addEventListener('click', gui);
  $('[data-dk-lai]').addEventListener('click', function () { f.reset(); capNhatNghe(); hien('form'); });
})();
