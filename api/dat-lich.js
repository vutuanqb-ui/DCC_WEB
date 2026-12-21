// Vercel serverless function: nhận biểu mẫu "Đặt lịch tư vấn" của web DCC mới → ghi vào Notion.
// Dùng CHUNG kho "DCC – Lead đăng ký tư vấn" và CHUNG hai biến môi trường với /api/lead của web DCC hiện tại:
//   NOTION_TOKEN, NOTION_DATABASE_ID (= ccd3012c59ce49cb819088f50ff13612)
// KHÁC /api/lead: KHÔNG ghi bản sao sang kho chia sẻ đối tác Đức, vì biểu mẫu hứa
// "Thông tin chỉ dùng để liên hệ tư vấn".
//
// Sau khi ghi Notion xong, hàm báo sang máy Sóng (Mac mini) để nhắn Zalo tư vấn viên (anh Vũ dặn 20/12/2026).
// Cần thêm biến môi trường SONG_BAO_KEY (khóa "datLichKhoa" trong jarvis/manychat/config.json). Chưa đặt thì bỏ qua bước báo.
// SONG_BAO_URL đổi địa chỉ nhận (mặc định https://jarvis.app-nuvora.com/mc/datlich).
//
// Hai lượt gọi:
//   { action: 'tao', ...các ô }            → tạo một dòng, trả { ok, id, lookup_code }
//   { action: 'sua', id, ...các ô }        → khách chốt giờ hoặc sửa lại thông tin: ghi đè vào CHÍNH dòng đó
//                                           (cùng số điện thoại), không tạo dòng thứ hai

const NOTION = 'https://api.notion.com/v1';
const NOTION_VERSION = '2022-06-28';

// Ô "Bạn quan tâm điều gì" của web mới → lựa chọn "Chương trình" sẵn có trong kho Lead.
const CHUONG_TRINH = {
  'Học tiếng Đức từ đầu': 'Học tiếng Đức',
  'Luyện thi B1': 'Học tiếng Đức',
  'Lớp B2': 'Học tiếng Đức',
  'Khóa tiếng tại Đức § 16f': 'Học tiếng Đức',
  'Học nghề § 16a': 'Du học nghề Đức',
  'Tìm chỗ học nghề § 17': 'Du học nghề Đức',
  'Thợ lành nghề § 18a, § 18b': 'Chuyển đổi văn bằng 18B',
  'Việc ngắn hạn 8 tháng § 15d': 'Thời vụ 8 tháng',
  'Au Pair': 'Au-pair Đức',
  'Chưa biết, cần tư vấn': 'Chưa biết – cần tư vấn',
  // khối "Đăng ký tư vấn nhanh" (21/12/2026)
  'Học tiếng Đức tại DCC': 'Học tiếng Đức',
  'Du học nghề Đức (Ausbildung)': 'Du học nghề Đức',
  'Thợ lành nghề 18a, 18b (chuyển đổi văn bằng)': 'Chuyển đổi văn bằng 18B',
  'Sang Đức xin việc': 'Sang Đức xin việc',
  'Visa 17, sang Đức tìm chỗ học nghề': 'Du học nghề Đức',
  'Việc ngắn hạn 8 tháng': 'Thời vụ 8 tháng',
  'Khóa tiếng tại Đức': 'Học tiếng Đức',
  'Chưa rõ, cần tư vấn': 'Chưa biết – cần tư vấn',
};
const TRINH_DO = ['Chưa học', 'A1', 'A2', 'B1', 'B2'];
const CACH = { 'chon-gio': 'Hẹn đúng giờ (khách tự chọn giờ)', 'goi-lai': 'Gọi lại trong 24 giờ', 'zalo': 'Nhắn Zalo' };

const clean = (v) => (v == null ? '' : String(v)).trim().slice(0, 500);
const so = (v) => clean(v).replace(/\D/g, '');
// Số điện thoại chuẩn 10 chữ số như biểu mẫu kiểm: +84 912… → 0912…
const sdtChuan = (v) => { const s = so(v); return s.length === 11 && s.startsWith('84') ? '0' + s.slice(2) : s; };
const chu = (v) => { const s = clean(v); return s ? [{ text: { content: s.slice(0, 2000) } }] : []; };
const chon = (v) => { const s = clean(v).replace(/,/g, ' –').replace(/\s+/g, ' ').trim(); return s ? { name: s.slice(0, 100) } : null; };
const boGach = (id) => clean(id).replace(/-/g, '').toLowerCase();

function thongTinThem(d) {
  const dn = [d.dn_ten, d.dn_tp, d.dn_nganh].map(clean).filter(Boolean).join(' · ');
  const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid']
    .filter((k) => clean(d[k])).map((k) => `${k}=${clean(d[k])}`).join(' ');
  return [
    ['Biểu mẫu', clean(d.bieu_mau) ? `${clean(d.bieu_mau)} (web mới)` : 'Đặt lịch tư vấn (web mới)'],
    ['Cách liên hệ', CACH[clean(d.cach)] || clean(d.cach)],
    ['Giờ hẹn gọi', d.gio_hen],
    ['Bạn là', d.ban_la],
    ['Năm sinh', d.nam_sinh],
    ['Bằng cấp', d.bang_cap],
    ['Đang học lớp', d.lop],
    ['Doanh nghiệp', dn],
    ['Quan tâm', d.quan_tam],
    ['Ngành nghề mong muốn', d.nghe],
    ['Ghi chú của khách', d.ghi_chu],
    ['Ký túc xá', d.ktx],
    ['Biết DCC qua', [d.biet_qua, d.biet_khac].map(clean).filter(Boolean).join(': ')],
    ['Quảng cáo', utm],
  ].filter(([, v]) => clean(v)).map(([k, v]) => `${k}: ${clean(v)}`).join('\n');
}

async function goi(duong, cach, token, than) {
  const r = await fetch(NOTION + duong, {
    method: cach,
    headers: { Authorization: `Bearer ${token}`, 'Notion-Version': NOTION_VERSION, 'Content-Type': 'application/json' },
    body: than ? JSON.stringify(than) : undefined,
  });
  const text = await r.text();
  let json = {}; try { json = JSON.parse(text); } catch { /* bỏ qua */ }
  return { ok: r.ok, status: r.status, json, text };
}

// Báo sang máy Sóng để nhắn Zalo tư vấn viên. Đây là bước PHỤ: chậm hay lỗi cũng không làm hỏng lượt gửi của khách,
// vì Notion mới là nơi lưu chính. Máy Sóng trả lời ngay rồi tự gom tin (khách chọn giờ sau thì gộp vào một tin).
const BAO_TRUONG = ['ho_ten', 'cach', 'gio_hen', 'ban_la', 'tinh', 'xa', 'email', 'nam_sinh', 'bang_cap', 'lop', 'trinh_do',
  'dn_ten', 'dn_tp', 'dn_nganh', 'quan_tam', 'ktx', 'biet_qua', 'biet_khac', 'nghe', 'ghi_chu', 'bieu_mau'];
async function baoSong(d, id, lan) {
  const key = process.env.SONG_BAO_KEY;
  if (!key) return;
  const gui = { id, lan, sdt: sdtChuan(d.sdt) };
  for (const k of BAO_TRUONG) if (clean(d[k])) gui[k] = clean(d[k]);
  if (process.env.SONG_BAO_THU) gui.thu = process.env.SONG_BAO_THU; // chỉ dùng khi chạy thử: 'log' = không nhắn ai
  try {
    const r = await fetch(process.env.SONG_BAO_URL || 'https://jarvis.app-nuvora.com/mc/datlich', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Song-Key': key },
      body: JSON.stringify(gui), signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) console.error('dat-lich: báo Sóng lỗi', r.status);
  } catch (err) {
    console.error('dat-lich: báo Sóng không tới', String(err).slice(0, 120));
  }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  const token = process.env.NOTION_TOKEN;
  const kho = process.env.NOTION_DATABASE_ID;
  if (!token || !kho) return res.status(500).json({ ok: false, error: 'Máy chủ chưa cấu hình Notion.' });

  let d = req.body;
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch { d = {}; } }
  d = d || {};

  if (clean(d.website)) return res.status(200).json({ ok: true }); // ô bẫy máy gửi rác: giả vờ xong, không ghi

  const ten = clean(d.ho_ten);
  const sdt = sdtChuan(d.sdt);
  if (!ten || sdt.length !== 10) return res.status(400).json({ ok: false, error: 'Thiếu họ tên hoặc số điện thoại chưa đủ 10 chữ số.' });
  if (d.dong_y !== true && d.dong_y !== 'true' && d.dong_y !== 'on') return res.status(400).json({ ok: false, error: 'Chưa đồng ý cho trung tâm liên hệ.' });

  try {
    const tinh = [d.xa, d.tinh].map(clean).filter(Boolean).join(', ');
    const props = {
      'Họ và tên': { title: [{ text: { content: ten.slice(0, 200) } }] },
      'Số điện thoại': { phone_number: sdt },
      'Tỉnh/thành': { rich_text: chu(tinh) },
      'Thông tin thêm': { rich_text: chu(thongTinThem(d)) },
    };
    const email = clean(d.email);
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) props['Email'] = { email };
    const ct = chon(CHUONG_TRINH[clean(d.quan_tam)] || d.quan_tam);
    if (ct) props['Chương trình'] = { select: ct };
    if (TRINH_DO.includes(clean(d.trinh_do))) props['Trình độ tiếng Đức'] = { select: { name: clean(d.trinh_do) } };

    // Lượt sau (chốt giờ, sửa lại thông tin): ghi đè vào đúng dòng đã tạo nếu cùng kho và cùng số điện thoại.
    if (clean(d.action) === 'sua' && clean(d.id)) {
      const duong = `/pages/${encodeURIComponent(clean(d.id))}`;
      const cu = await goi(duong, 'GET', token);
      const cung = cu.ok && boGach(cu.json?.parent?.database_id) === boGach(kho)
        && sdtChuan(cu.json?.properties?.['Số điện thoại']?.phone_number) === sdt;
      if (cung) {
        const sua = await goi(duong, 'PATCH', token, { properties: props });
        if (sua.ok) { await baoSong(d, cu.json.id, 'sua'); return res.status(200).json({ ok: true, id: cu.json.id }); }
        console.error('dat-lich: ghi đè lỗi', sua.status, sua.text.slice(0, 300));
        return res.status(502).json({ ok: false, error: 'Không ghi được vào Notion.' });
      }
      // Không khớp (khách đổi số điện thoại, hoặc dòng đã bị xóa) → tạo dòng mới, khỏi mất khách.
    }

    const ma = `DCC-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    props['Mã tra cứu'] = { rich_text: chu(ma) };
    props['Nguồn'] = { select: { name: 'Website' } };
    props['Trạng thái lead'] = { status: { name: 'Chưa bắt đầu' } };

    const tao = await goi('/pages', 'POST', token, { parent: { database_id: kho }, properties: props });
    if (!tao.ok) {
      console.error('dat-lich: ghi Notion lỗi', tao.status, tao.text.slice(0, 300));
      return res.status(502).json({ ok: false, error: 'Không ghi được vào Notion.' });
    }
    await baoSong(d, tao.json.id, 'tao');
    return res.status(200).json({ ok: true, id: tao.json.id, lookup_code: ma });
  } catch (err) {
    console.error('dat-lich: lỗi máy chủ', err);
    return res.status(500).json({ ok: false, error: 'Lỗi máy chủ.' });
  }
};
