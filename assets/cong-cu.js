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
      var canB1 = t >= 3 ? 'Bạn đã có B1. Xin lưu ý, chứng chỉ không được cũ quá 12 tháng tại thời điểm nộp hồ sơ.' :
        (t === 0 ? 'Hồ sơ yêu cầu chứng chỉ tiếng Đức B1. Nếu bắt đầu từ A1, thời gian học lên B1 khoảng 7 đến 9 tháng.' : 'Hồ sơ yêu cầu chứng chỉ tiếng Đức B1, bạn chỉ cần học tiếp từ trình độ đang có.');
      if (g.tuoi === 'u18') {
        kq.innerHTML = '<small>Gợi ý dành cho bạn</small><p>DCC nhận học viên từ 18 tuổi. Các bạn học sinh lớp 11, 12 có thể làm quen với tiếng Đức ở lớp A1 dịp hè, khi hè đó có lớp. Học sinh lớp 12 được đăng ký giữ chỗ trước, để thi tốt nghiệp xong là vào học ngay.</p><a class="nut chinh" href="#cap-ba">Xem phần dành cho học sinh cấp ba</a>';
        kq.hidden = false; return;
      }
      var coBang = g.bang === 'nghe' || g.bang === 'dh';
      if (coBang) {
        duoc.push(['tho-lanh-nghe', 'Thợ lành nghề ' + (g.bang === 'dh' ? '§ 18b' : '§ 18a'),
          'Với ' + (g.bang === 'dh' ? 'bằng đại học' : 'bằng nghề') + ' đang có, đây là diện bạn nên xem trước tiên. Bạn cần một hợp đồng việc làm tại Đức và văn bằng được Đức công nhận hoặc tương đương. Hồ sơ visa không bắt buộc chứng chỉ tiếng Đức, nhưng doanh nghiệp Đức thường mong bạn giao tiếp được bằng tiếng Đức.' +
          (g.tuoi === '45' ? ' Với người từ 45 tuổi xin lần đầu, lương phải từ 55.770 euro một năm (mức 2026), hoặc phải chứng minh được lương hưu.' : '')]);
      } else khong.push('Thợ lành nghề § 18a, § 18b: diện này cần bằng nghề, cao đẳng hoặc đại học.');
      if (g.bang !== 'chua') duoc.push(['hoc-nghe', 'Học nghề § 16a', 'Với bằng tốt nghiệp cấp ba, diện này rộng mở với bạn. ' + canB1]);
      else khong.push('Học nghề § 16a và tìm chỗ học nghề § 17: hai diện này cần bằng tốt nghiệp cấp ba.');
      if (g.bang !== 'chua') {
        if (g.tuoi === '18' || g.tuoi === '27') duoc.push(['visa-17', 'Sang Đức tìm chỗ học nghề § 17', 'Chưa đến 35 tuổi, bạn vẫn trong độ tuổi luật cho phép. ' + canB1 + ' Ngoài ra, bạn cần tài khoản phong tỏa 1.091 euro cho mỗi tháng ở Đức, hoặc có người ở Đức bảo lãnh.']);
        else khong.push('Tìm chỗ học nghề § 17: luật chỉ áp dụng cho người dưới 35 tuổi.');
      }
      duoc.push(['khoa-tieng', 'Khóa tiếng tại Đức § 16f', 'Luật không đặt điều kiện về bằng cấp và không bắt buộc chứng chỉ tiếng Đức. Bạn cần chứng minh tài chính ở mức 1.091 euro cho mỗi tháng ở Đức.']);
      duoc.push(['thoi-vu', 'Việc ngắn hạn 8 tháng § 15d', 'Diện này không cần bằng nghề, hồ sơ cũng không yêu cầu chứng chỉ tiếng Đức. Kết thúc hợp đồng, bạn trở về nước và không gia hạn tại Đức.']);
      if (g.tuoi === '18') duoc.push(['au-pair', 'Au Pair', t >= 1 ? 'Bạn đang trong độ tuổi từ 18 đến chưa đủ 27 và đã có tiếng Đức từ A1.' : 'Bạn đang trong độ tuổi từ 18 đến chưa đủ 27. Chương trình cần tiếng Đức A1.']);
      else khong.push('Au Pair: chương trình dành cho người từ 18 đến chưa đủ 27 tuổi.');
      var h = '<small>Gợi ý dành cho bạn · các diện bạn đủ điều kiện theo luật Đức</small><ul>' + duoc.map(function (d) {
        return '<li><b><a class="lk" style="min-height:0" href="#' + d[0] + '">' + d[1] + '</a></b><br>' + d[2] + '</li>';
      }).join('') + '</ul>';
      if (khong.length) h += '<p><b>Theo luật Đức, những diện sau hiện chưa áp dụng cho trường hợp của bạn:</b></p><ul>' + khong.map(function (k) { return '<li>' + k + '</li>'; }).join('') + '</ul>';
      h += '<p style="font-size:13px">Kết quả trên là gợi ý dựa theo điều kiện ghi trên trang và không thay cho buổi tư vấn. Mỗi doanh nghiệp, mỗi hợp đồng có thể có thêm yêu cầu riêng.</p><a class="nut chinh" href="../dat-lich-tu-van/">Trao đổi kết quả này với tư vấn viên</a>';
      kq.innerHTML = h; kq.hidden = false;
    });
  }

  /* ---------- (2) Bộ tính học phí ---------- */
  var hp = $('#cc-hoc-phi');
  if (hp) {
    var TEN = ['Chưa học', 'A1', 'A2', 'B1', 'B2'];
    var GIA = [0, 15, 15, 15, 20]; // triệu đồng cho từng trình độ A1, A2, B1, B2 [tệp 3]
    var TG = { '0-1': ['khoảng 3 tháng', 3, 3], '0-2': ['khoảng 4 đến 6 tháng', 4, 6], '0-3': ['khoảng 7 đến 9 tháng', 7, 9], '3-4': ['khoảng 3 đến 3,5 tháng', 3, 3.5], '0-4': ['khoảng 10 đến 12,5 tháng', 10, 12.5],
      /* các chặng giữa: anh Vũ duyệt 21/12/2026 */
      '1-2': ['khoảng 2 đến 3 tháng', 2, 3], '1-3': ['khoảng 4 đến 6 tháng', 4, 6], '2-3': ['khoảng 3 tháng', 3, 3], '1-4': ['khoảng 7 đến 9,5 tháng', 7, 9.5], '2-4': ['khoảng 6 đến 6,5 tháng', 6, 6.5] };
    var GHI = { '0-3': 'Học phí đã gồm sách và tháng ôn bộ đề thi.', '3-4': 'Học phí đã gồm phần ôn thi, chưa gồm sách.' };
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
      var h = '<small>Học phí của bạn · ' + (a === 0 ? 'từ đầu' : 'đã xong ' + TEN[a]) + ' → ' + TEN[b] + '</small><div class="so-lon">' + tong + ' triệu đồng</div>';
      h += '<p>Thời gian học dự kiến ' + (tg ? tg[0] : '') + '. ' + (GHI[k] || '') + '</p>';
      if (b === 4 && a < 3) h += '<p>Học phí lên B2 gồm học phí các trình độ còn lại và khóa B2 20 triệu đồng (khóa B2 chưa gồm sách).</p>';
      if (g.ktx === '1') {
        h += '<p>Ký túc xá 500 nghìn đồng một tháng, điện nước miễn phí.' + (tg ? ' Với ' + so(tg[1]) + (tg[1] !== tg[2] ? ' đến ' + so(tg[2]) : '') + ' tháng lưu trú, khoản này là ' + so(tg[1] * 0.5) + (tg[1] !== tg[2] ? ' đến ' + so(tg[2] * 0.5) : '') + ' triệu đồng.' : ' Tổng chi phí được tính theo số tháng học.') + '</p>';
      }
      h += '<p style="font-size:13px">Con số trên chưa gồm lệ phí thi. Khoản này bạn đóng trực tiếp cho đơn vị tổ chức thi.</p><a class="nut chinh" href="../dat-lich-tu-van/">Đặt lịch tư vấn với kết quả này</a>';
      kq2.innerHTML = h; kq2.hidden = false;
    });
  }

  /* ---------- (3) Khoảng cách tới trung tâm ---------- */
  var cdg = $('#cc-duong');
  if (cdg) {
    var NOI = [['Sân bay Đồng Hới', 5, '7 phút'], ['Hoàn Lão', 6, '8 phút'], ['Trung tâm Đồng Hới', 11, '15 đến 20 phút'], ['Bảo Ninh', 14, '25 phút'], ['Thanh Trạch', 19, '25 phút'], ['Quán Hàu', 20, '25 phút'], ['Hưng Trạch', 24, '30 phút'], ['Ba Đồn', 33, '45 phút'], ['Roòn, Quảng Đông', 40, '50 phút'], ['Phong Nha', 41, '55 phút'], ['Vạn Ninh', 41, '50 phút'], ['Kiến Giang', 50, '1 giờ'], ['Sen Thủy', 60, '1 giờ 5 phút'], ['Tiến Hóa', 62, ''], ['Hồ Xá', 76, ''], ['Đồng Lê', 90, ''], ['Kỳ Anh', 92, ''], ['Quy Đạt', 98, ''], ['Đông Hà', 115, ''], ['Thành phố Hà Tĩnh', 167, ''], ['Huế', 186, ''], ['Vinh', 200, ''], ['Đà Nẵng', 290, '']];
    var sel = $('#noi-o'), kq3 = $('.cc-kq', cdg);
    NOI.forEach(function (n, i) { var o = document.createElement('option'); o.value = i; o.textContent = n[0]; sel.appendChild(o); });
    sel.addEventListener('change', function () {
      if (sel.value === '') { kq3.hidden = true; return; }
      var n = NOI[+sel.value];
      var loi = n[1] < 10 ? 'Quãng đường thuận tiện để bạn đi về hằng ngày.' : n[1] < 30 ? 'Bạn có thể đi về hằng ngày, hoặc chọn ở ký túc xá để tiện việc học.' : n[1] <= 60 ? 'Bạn nên ở ký túc xá trong tuần và về nhà dịp cuối tuần.' : 'Ký túc xá gần lớp học sẽ là chỗ ở thuận tiện nhất cho bạn.';
      kq3.innerHTML = '<small>Từ ' + n[0] + ' tới trung tâm DCC</small><div class="so-lon">khoảng ' + n[1] + ' km</div><p>' + (n[2] ? 'Thời gian đi xe khoảng ' + n[2] + '. ' : '') + loi + '</p>' + (n[1] >= 10 ? '<a class="lk" href="#ky-tuc-xa">Xem ký túc xá</a>' : '');
      kq3.hidden = false;
    });
  }
})();
