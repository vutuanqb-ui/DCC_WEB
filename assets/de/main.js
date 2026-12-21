/* BẢN TIẾNG ĐỨC — dựng tự động bởi ma-de/dung_de.py từ assets/main.js và noi-dung/de/dich-lo-*.json. KHÔNG sửa tay tệp này. */
/* DCC — mã tự viết. Hành vi dựng lại theo mo-xe/2-tuong-tac-hieu-ung.md:
   mọi thứ mở/đóng tức thì; chuyển động chỉ ở chi tiết nhỏ (CSS). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  /* xem bản sạch: thêm ?sach vào địa chỉ thì ẩn mọi nhãn ⟦CHỜ ANH⟧ */
  if (/[?&]sach\b/.test(location.search)) document.documentElement.classList.add('an-cho');
  var giamCD = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var luu = {
    doc: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    ghi: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- hộp thoại: mở bằng data-mo="#id", đóng bằng [data-dong], Esc, bấm nền ---------- */
  var nguoiMo = null;
  function moHop(d, nut) {
    if (!d || d.open) return;
    nguoiMo = nut || document.activeElement;
    d.showModal();
    var nx = d.querySelector('.ngan-x'); if (nx) nx.focus(); // ngăn kéo: tiêu điểm vào nút đóng
    if (d.hasAttribute('data-khoa-cuon')) document.documentElement.style.overflow = 'hidden';
  }
  function dongHop(d) { if (d && d.open) d.close(); }
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target === d) { // bấm vào nền tối: tọa độ nằm ngoài khung hộp
        var r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dongHop(d);
      }
      if (e.target.closest('[data-dong]')) dongHop(d);
    });
    d.addEventListener('close', function () {
      document.documentElement.style.overflow = '';
      var kv = $('.khung-video', d);
      if (kv && kv.dataset.goc) { kv.innerHTML = kv.dataset.goc; } // gỡ hẳn khung phim để tắt tiếng
      if (nguoiMo && nguoiMo.focus) nguoiMo.focus();
      nguoiMo = null;
      capNhatDinhDay();
    });
  });
  document.addEventListener('click', function (e) {
    var n = e.target.closest('[data-mo]');
    if (!n) return;
    e.preventDefault();
    var d = $(n.getAttribute('data-mo'));
    if (d && d.id === 'hop-video') napPhim(d, n);
    moHop(d, n);
  });

  /* phim: chỉ tạo khung phát lúc bấm. CHỖ NỐI SAU: đặt data-youtube="MÃ_VIDEO" hoặc data-mp4="đường dẫn" lên nút phát. */
  function napPhim(d, nut) {
    var kv = $('.khung-video', d);
    if (!kv) return;
    if (!kv.dataset.goc) kv.dataset.goc = kv.innerHTML;
    var yt = nut.getAttribute('data-youtube'), mp4 = nut.getAttribute('data-mp4');
    if (yt) {
      kv.innerHTML = '<iframe title="Video" width="100%" height="100%" style="border:0;width:100%;height:100%" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(yt) + '?autoplay=1&rel=0"></iframe>';
      kv.style.padding = '0';
    } else if (mp4) {
      kv.innerHTML = '<video src="' + mp4 + '" controls autoplay playsinline style="width:100%;height:100%"></video>';
      kv.style.padding = '0';
    }
  }

  /* ---------- thanh trên cùng ---------- */
  var dauTrang = $('.dau-trang');
  var nutDongTin = $('.tb-dong');
  if (nutDongTin) nutDongTin.addEventListener('click', function () {
    $('.tb-tin').hidden = true; nutDongTin.hidden = true;
    var nt = $('.tb-nut-tin'); if (nt) nt.hidden = true;
    dauTrang.classList.add('dong-tin'); // ≤767px: cả thanh trên ẩn (CSS)
  });
  // tin hết hạn tự ẩn
  $$('[data-het-han]').forEach(function (a) {
    var h = new Date(a.getAttribute('data-het-han'));
    if (!isNaN(h) && h < new Date()) a.hidden = true;
  });

  /* ---------- chọn ngôn ngữ (thay hộp chọn vùng) ---------- */
  $$('#hop-ngon-ngu .chon').forEach(function (b) {
    if (b.tagName === 'A') return; /* "Deutsch" là liên kết sang khu doanh nghiệp Đức (21/12/2026), không phải nút chọn */
    b.addEventListener('click', function () {
      var tt = $('#nn-trang-thai');
      if (b.getAttribute('aria-disabled') === 'true') {
        tt.textContent = '' + b.getAttribute('data-ten') + ' – folgt in Kürze. Diese Seite wird derzeit auf Deutsch angezeigt.';
        return;
      }
      luu.ghi('dcc-ngon-ngu', 'de');
      tt.textContent = 'Diese Seite wird auf Deutsch angezeigt.';
      dongHop($('#hop-ngon-ngu'));
    });
  });

  /* ---------- thực đơn lớn ---------- */
  var cacMuc = $$('.td details');
  var phu = $('.phu');
  function dongThucDon(tru) {
    cacMuc.forEach(function (d) { if (d !== tru) d.open = false; });
  }
  function capNhatPhu() {
    var co = cacMuc.some(function (d) { return d.open; });
    if (phu) phu.hidden = !co;
    var hd = $('.hd');
    if (hd) document.documentElement.style.setProperty('--day-hd', Math.max(0, hd.getBoundingClientRect().bottom) + 'px');
  }
  cacMuc.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) dongThucDon(d);
      capNhatPhu();
    });
    var s = $('summary', d);
    s.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault(); d.open = true;
        var a = $('.mm-bang a', d); if (a) a.focus();
      }
    });
  });
  if (phu) phu.addEventListener('click', function () { dongThucDon(null); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var mo = cacMuc.filter(function (d) { return d.open; })[0];
    if (mo) { mo.open = false; $('summary', mo).focus(); }
    $$('details.hero-bc[open]').forEach(function (d) { d.open = false; });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.td')) dongThucDon(null);
    else if (e.target.closest('.mm-bang a')) dongThucDon(null);
  });
  document.addEventListener('focusin', function (e) {
    if (cacMuc.length && !e.target.closest('.td')) dongThucDon(null);
  });

  /* ---------- ngăn kéo điện thoại ---------- */
  var ngan = $('#ngan-keo');
  if (ngan) {
    var goc = $('.ngan-goc', ngan), con = $('.ngan-con', ngan), than = $('.ngan-than', ngan);
    var veGoc = function () { con.hidden = true; goc.hidden = false; than.scrollTop = 0; };
    $$('.ngan-hang[data-bang]', ngan).forEach(function (h) {
      h.addEventListener('click', function () {
        // một nguồn nội dung dùng hai nơi: sao chép bảng xổ của máy tính
        var nguon = $('#' + h.getAttribute('data-bang') + ' .mm-in');
        var noi = $('.ngan-con-nd', con);
        var ban = nguon.cloneNode(true);
        $$('[id]', ban).forEach(function (x) { x.removeAttribute('id'); });
        $$('img', ban).forEach(function (x) { x.loading = 'eager'; });
        noi.replaceChildren(ban);
        $('h2', con).textContent = h.firstChild.textContent.trim();
        goc.hidden = true; con.hidden = false; than.scrollTop = 0;
        $('h2', con).focus();
      });
    });
    $('.ngan-ve', ngan).addEventListener('click', veGoc);
    ngan.addEventListener('close', veGoc);
    ngan.addEventListener('click', function (e) { if (e.target.closest('a[href]')) dongHop(ngan); });
    window.matchMedia('(min-width: 992px)').addEventListener('change', function (m) { if (m.matches) dongHop(ngan); });
  }

  /* ---------- bảng cookie + nút đặt lịch dính đáy ---------- */
  var ck = $('.ck'), dinhDay = $('.dinh-day');
  var daChon = luu.doc('dcc-cookie');
  function chonCookie(v) {
    daChon = v; luu.ghi('dcc-cookie', v);
    if (ck) ck.hidden = true;
    // CHỖ NỐI SAU: nếu v === 'dong-y' thì mới nạp mã đo lường (hiện web chưa gắn mã nào).
    capNhatDinhDay();
  }
  if (ck) {
    if (!daChon) ck.hidden = false;
    $('.ck-dong-y', ck).addEventListener('click', function () { chonCookie('dong-y'); });
    $('.ck-tu-choi', ck).addEventListener('click', function () { chonCookie('tu-choi'); });
    $('.ck-x', ck).addEventListener('click', function () { ck.hidden = true; });
  }
  var nutHero = $('.hero-nut .nut');
  function capNhatDinhDay() {
    if (!dinhDay) return;
    var hopMo = !!$('dialog[open]');
    var quaHero = nutHero ? nutHero.getBoundingClientRect().bottom < 0 : window.scrollY >= 80;
    var hien = !!daChon && window.scrollY >= 80 && quaHero && !hopMo;
    dinhDay.classList.toggle('hien', hien);
    document.body.classList.toggle('co-dinh-day', hien && window.matchMedia('(max-width: 991px)').matches);
  }
  // bàn phím ảo mở thì ẩn dải đáy
  document.addEventListener('focusin', function (e) {
    if (dinhDay && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) dinhDay.classList.remove('hien');
  });

  /* ---------- băng chuyền ---------- */
  $$('[data-bang-chuyen]').forEach(function (khoi) {
    var bang = $('.bang', khoi), lui = $('.bc-mt.lui', khoi), toi = $('.bc-mt.sau', khoi);
    var nutCa = $$('[data-xem-ca]', khoi), tt = $('.bc-tt', khoi);
    var n = bang.children.length;
    function buoc() {
      var a = bang.children[0], b = bang.children[1];
      return b ? b.getBoundingClientRect().left - a.getBoundingClientRect().left : a.getBoundingClientRect().width;
    }
    function capNhat() {
      var dau = bang.scrollLeft <= 2, cuoi = bang.scrollLeft + bang.clientWidth >= bang.scrollWidth - 2;
      lui.setAttribute('aria-disabled', dau); toi.setAttribute('aria-disabled', cuoi);
      var i = Math.round(bang.scrollLeft / buoc()) + 1, thay = Math.max(1, Math.round(bang.clientWidth / buoc()));
      if (tt) tt.textContent = (thay > 1 ? 'Karten ' + i + ' bis ' + Math.min(n, i + thay - 1) : 'Karte ' + i) + ' von insgesamt ' + n + '';
    }
    function di(h) { bang.scrollTo({ left: bang.scrollLeft + h * buoc(), behavior: giamCD ? 'auto' : 'smooth' }); }
    lui.addEventListener('click', function () { if (lui.getAttribute('aria-disabled') !== 'true') di(-1); });
    toi.addEventListener('click', function () { if (toi.getAttribute('aria-disabled') !== 'true') di(1); });
    bang.addEventListener('scroll', function () { window.requestAnimationFrame(capNhat); }, { passive: true });
    bang.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); di(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); di(-1); }
      if (e.key === 'Home') { e.preventDefault(); bang.scrollTo({ left: 0 }); }
      if (e.key === 'End') { e.preventDefault(); bang.scrollTo({ left: bang.scrollWidth }); }
    });
    nutCa.forEach(function (b) {
      b.addEventListener('click', function () {
        var mo = bang.classList.toggle('luoi');
        khoi.classList.toggle('mo', mo);
        nutCa.forEach(function (x) { $('span', x).textContent = mo ? 'Weniger anzeigen' : x.getAttribute('data-xem-ca'); x.setAttribute('aria-expanded', mo); });
        if (!mo) bang.scrollLeft = 0;
        if (window.matchMedia('(max-width: 767px)').matches) khoi.scrollIntoView();
        capNhat();
      });
    });
    window.addEventListener('resize', capNhat);
    capNhat();
  });

  /* ---------- "Xem thêm 2 điều" (điện thoại) ---------- */
  $$('.ev-them button').forEach(function (b) {
    b.addEventListener('click', function () { b.closest('.wrap').querySelector('.ev-luoi').classList.add('het'); });
  });

  /* ---------- chân trang: máy tính luôn mở, điện thoại gập ---------- */
  var mqDt = window.matchMedia('(max-width: 767px)');
  var nhomChan = $$('.ft-db details');
  function datChan() { nhomChan.forEach(function (d) { d.open = !mqDt.matches; }); }
  if (nhomChan.length) {
    datChan(); mqDt.addEventListener('change', datChan);
    nhomChan.forEach(function (d) {
      $('summary', d).addEventListener('click', function (e) { if (!mqDt.matches) e.preventDefault(); });
    });
  }

  /* ---------- liên kết neo trong trang: cuộn mượt, không thêm lịch sử ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey) return;
    var id = a.getAttribute('href').slice(1); if (!id) return;
    var dich = document.getElementById(id); if (!dich) return;
    e.preventDefault();
    if (dich.tagName === 'DETAILS') dich.open = true;
    dich.scrollIntoView({ behavior: giamCD ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + id);
  });

  /* ---------- hiệu ứng cuộn DUY NHẤT: dải dây trong khung kêu gọi trượt ngang 8 % ---------- */
  var day = $('.kg-day'), khungKg = $('.khung-kg');
  var hienTai = giamCD ? 0 : -8, dich = hienTai, dangChay = false;
  function tinhDay() {
    if (!day) return;
    var top = khungKg.getBoundingClientRect().top, vh = window.innerHeight;
    var p = Math.min(1, Math.max(0, (0.9 - top / vh) / 0.6));
    dich = giamCD ? 0 : -8 + 8 * p;
    if (!dangChay) { dangChay = true; window.requestAnimationFrame(veDay); }
  }
  function veDay() {
    hienTai += (dich - hienTai) * 0.12; // bám theo có trễ, gần với độ trễ 0,8 giây của mẫu
    if (Math.abs(dich - hienTai) < 0.02) { hienTai = dich; dangChay = false; }
    day.style.transform = 'translateX(' + hienTai.toFixed(2) + '%)';
    if (dangChay) window.requestAnimationFrame(veDay);
  }

  var cho = false;
  window.addEventListener('scroll', function () {
    if (cho) return; cho = true;
    window.requestAnimationFrame(function () { cho = false; capNhatDinhDay(); tinhDay(); });
  }, { passive: true });
  window.addEventListener('resize', function () { capNhatDinhDay(); tinhDay(); });
  capNhatDinhDay(); tinhDay();
})();
