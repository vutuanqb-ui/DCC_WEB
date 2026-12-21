/* BẢN TIẾNG ĐỨC — dựng tự động bởi ma-de/dung_de.py từ assets/dat-lich.js và noi-dung/de/dich-lo-*.json. KHÔNG sửa tay tệp này. */
/* DCC — biểu mẫu đặt lịch tư vấn nhiều bước (mã tự viết).
   Gửi về Notion qua /api/dat-lich (kho "DCC – Lead đăng ký tư vấn", 20/12/2026). Xem hàm guiDi() bên dưới. */
(function () {
  'use strict';
  /* chữ HIỂN THỊ của các giá trị dữ liệu (dữ liệu gửi đi vẫn là chữ Việt) */
  var __DE = {"Chủ nhật": "Sonntag", "Thứ Hai": "Montag", "Thứ Ba": "Dienstag", "Thứ Tư": "Mittwoch", "Thứ Năm": "Donnerstag", "Thứ Sáu": "Freitag", "Thứ Bảy": "Samstag", "8 đến 9 giờ": "8 bis 9 Uhr", "9 đến 10 giờ": "9 bis 10 Uhr", "10 đến 11 giờ": "10 bis 11 Uhr", "14 đến 15 giờ": "14 bis 15 Uhr", "15 đến 16 giờ": "15 bis 16 Uhr", "16 đến 17 giờ": "16 bis 17 Uhr"};
  var __de = function (s) { return Object.prototype.hasOwnProperty.call(__DE, s) ? __DE[s] : s; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var f = $('#bm-form'); if (!f) return;
  var SDT = '+84 868 578 098';
  var man = { gio: $('#man-gio'), xong: $('#man-xong'), loi: $('#man-loi') };
  var o = function (t) { return $('[data-o="' + t + '"]', f); };
  var v = function (t) { var e = f.elements[t]; return e ? String(e.value || '').trim() : ''; };

  // nguồn quảng cáo từ địa chỉ trang + chọn sẵn "Doanh nghiệp" khi tới từ thẻ Für Arbeitgeber
  var q = new URLSearchParams(location.search);
  ['utm_source', 'utm_campaign', 'utm_medium', 'utm_term', 'utm_content', 'fbclid', 'gclid'].forEach(function (k) { if (q.get(k)) f.elements[k].value = q.get(k); });
  if (q.get('ban-la') === 'doanh-nghiep') f.elements.ban_la.value = 'Doanh nghiệp';

  /* ô phụ thuộc: chỉ hiện khi cần */
  function capNhatAn() {
    var dn = v('ban_la') === 'Doanh nghiệp';
    $('#nhom-doanh-nghiep').hidden = !dn; $('#nhom-nguoi-hoc').hidden = dn;
    o('lop').hidden = v('bang_cap') !== 'Đang học cấp ba';
    $('#gy-lop12').hidden = v('lop') !== 'Lớp 12';
    o('biet_khac').hidden = v('biet_qua') !== 'Khác';
  }
  f.addEventListener('change', capNhatAn); capNhatAn();

  /* kiểm từng ô, lỗi hiện ngay dưới ô */
  var LUAT = {
    ho_ten: function () { return v('ho_ten').replace(/\s+/g, ' ').length >= 2 && /\S\s*\S/.test(v('ho_ten')); },
    sdt: function () { return v('sdt').replace(/\D/g, '').replace(/^84/, '0').length === 10; },
    ban_la: function () { return !!v('ban_la'); },
    tinh: function () { return !!v('tinh'); },
    email: function () { return !v('email') || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')); },
    nam_sinh: function () { return !!v('nam_sinh'); },
    bang_cap: function () { return !!v('bang_cap'); },
    lop: function () { return !!v('lop'); },
    dn_ten: function () { return v('dn_ten').length >= 2; },
    dn_tp: function () { return v('dn_tp').length >= 2; },
    dn_nganh: function () { return v('dn_nganh').length >= 2; },
    quan_tam: function () { return !!v('quan_tam'); },
    biet_qua: function () { return !!v('biet_qua'); },
    biet_khac: function () { return v('biet_khac').length >= 2; },
    cach: function () { return !!v('cach'); },
    dong_y: function () { return f.elements.dong_y.checked; }
  };
  function dangHien(el) { return el && !el.hidden && !(el.closest('fieldset') && el.closest('fieldset').hidden); }
  function kiem(t) {
    var el = o(t); if (!dangHien(el)) return true;
    var ok = LUAT[t]();
    el.classList.toggle('sai', !ok);
    var inp = $('input,select', el); if (inp) inp.setAttribute('aria-invalid', !ok);
    return ok;
  }
  Object.keys(LUAT).forEach(function (t) {
    var el = o(t); if (!el) return;
    el.addEventListener('change', function () { if (el.classList.contains('sai')) kiem(t); });
    el.addEventListener('focusout', function () { if ($('input,select', el) && v(t)) kiem(t); });
  });

  function hien(ten) {
    f.hidden = ten !== 'form';
    Object.keys(man).forEach(function (k) { man[k].hidden = k !== ten; });
    var d = ten === 'form' ? f : man[ten];
    $('#bieu-mau').scrollIntoView({ block: 'start' });
    if (d.focus) d.focus({ preventScroll: true });
  }

  /* ====== GỬI ĐI (nối 20/12/2026) ======
     Lượt 1 (bấm Tiếp tục): /api/dat-lich tạo một dòng trong Notion "DCC – Lead đăng ký tư vấn", trả mã dòng.
     Lượt sau (chốt giờ, hoặc sửa lại thông tin rồi gửi): gửi kèm mã dòng → máy chủ ghi đè vào CHÍNH dòng đó, không tạo dòng thứ hai.
     Xem thử trên máy (127.0.0.1, localhost) thì KHÔNG gửi, trừ khi thêm ?gui vào địa chỉ. */
  var API = window.DCC_DAT_LICH_API || '/api/dat-lich';
  var XEM_THU = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname) && !/[?&]gui\b/.test(location.search);
  var maDong = null;
  function guiDi(duLieu) {
    if (duLieu.website) return Promise.resolve(); // ô bẫy máy gửi rác: giả vờ xong
    if (XEM_THU) { window.__dccBanNhap = duLieu; return Promise.resolve(); } // xem thử trên máy: không rời khỏi máy
    var than = Object.assign({}, duLieu, { action: maDong ? 'sua' : 'tao', id: maDong });
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(than) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || r.status); return j; }); })
      .then(function (j) { if (j.id) maDong = j.id; });
  }
  function gom() {
    var d = {};
    $$('input,select', f).forEach(function (e) {
      if (!e.name) return;
      if (e.type === 'radio') { if (e.checked) d[e.name] = e.value; }
      else if (e.type === 'checkbox') d[e.name] = e.checked;
      else d[e.name] = e.value;
    });
    return d;
  }
  function xong(cach, gio) {
    var td = $('#xong-td'), cau = $('#xong-cau');
    if (cach === 'chon-gio') { td.textContent = 'Vielen Dank. Ihr Termin ist vorgemerkt.'; cau.textContent = 'Unser Beratungsteam ruft Sie an: ' + gio + '. Der Anruf kommt von der Nummer ' + SDT + '. Bitte speichern Sie diese Nummer, damit Sie den Anruf gleich erkennen.'; }
    else if (cach === 'goi-lai') { td.textContent = 'Vielen Dank. Wir rufen Sie bald zurück.'; cau.textContent = 'Unser Beratungsteam ruft Sie innerhalb von 24 Stunden an, und zwar von der Nummer ' + SDT + '. Falls Sie den Anruf verpassen, rufen Sie diese Nummer einfach zurück – wir sind gern für Sie da.'; }
    else { td.textContent = 'Vielen Dank. Sie erhalten in Kürze eine Nachricht per Zalo.'; cau.textContent = 'Die Nachricht kommt vom Zalo-Konto des DCC. Zu Ihrer Sicherheit: Das DCC fragt niemals nach Passwörtern oder OTP-Codes.'; }
    hien('xong');
  }
  function gui() {
    var d = gom(); f.elements.cach_lien_he.value = d.cach || '';
    guiDi(d).then(function () {
      if (d.cach === 'chon-gio') { hien('gio'); dungLich(); } else xong(d.cach);
    }).catch(function () { hien('loi'); });
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var sai = Object.keys(LUAT).filter(function (t) { return !kiem(t); });
    if (sai.length) {
      var el = o(sai[0]); el.scrollIntoView({ block: 'center' });
      var i = $('input,select', el); if (i) i.focus({ preventScroll: true });
      return;
    }
    gui();
  });
  $('#gui-lai').addEventListener('click', gui);
  $('[data-sua]').addEventListener('click', function () { hien('form'); });

  /* lưới chọn giờ: tạm dùng giờ lớp học, chờ anh Vũ chốt khung giờ tư vấn */
  var ngayChon = null, gioChon = null;
  function dungLich() {
    var luoi = $('#luoi-lich'), tai = $('#dang-tai');
    luoi.hidden = true; tai.hidden = false; ngayChon = gioChon = null;
    setTimeout(function () {
      var hN = $('#chon-ngay'), hG = $('#chon-gio'), thu = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
      hN.innerHTML = ''; hG.innerHTML = '';
      var d = new Date(), dem = 0;
      while (dem < 6) {
        d.setDate(d.getDate() + 1);
        if (d.getDay() === 0 || d.getDay() === 6) continue;
        var b = document.createElement('button'); b.type = 'button';
        b.textContent = __de(thu[d.getDay()]) + ', ' + d.getDate() + '.' + (d.getMonth() + 1) + '.';
        b.dataset.v = thu[d.getDay()].toLowerCase() + ' ngày ' + d.getDate() + '/' + (d.getMonth() + 1);
        hN.appendChild(b); dem++;
      }
      ['8 đến 9 giờ', '9 đến 10 giờ', '10 đến 11 giờ', '14 đến 15 giờ', '15 đến 16 giờ', '16 đến 17 giờ'].forEach(function (g) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = __de(g); b.dataset.v = g; hG.appendChild(b);
      });
      tai.hidden = true; luoi.hidden = false;
    }, 350);
  }
  function chon(hop, e, dat) {
    var b = e.target.closest('button'); if (!b) return;
    $$('button', hop).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    dat(b.dataset.v); $('#loi-gio').hidden = true;
  }
  $('#chon-ngay').addEventListener('click', function (e) { chon(this, e, function (x) { ngayChon = x; }); });
  $('#chon-gio').addEventListener('click', function (e) { chon(this, e, function (x) { gioChon = x; }); });
  $('#chot-gio').addEventListener('click', function () {
    if (!ngayChon || !gioChon) { $('#loi-gio').hidden = false; return; }
    var d = gom(); d.gio_hen = gioChon + ', ' + ngayChon;
    guiDi(d).then(function () { xong('chon-gio', $('#chon-ngay [aria-pressed="true"]').textContent + ', ' + __de(gioChon)); }).catch(function () { hien('loi'); });
  });
})();
