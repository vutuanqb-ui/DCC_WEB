// Vercel serverless function:  POST /api/doanh-nghiep
// Nhận biểu mẫu của khu "Doanh nghiệp Đức" (web/doanh-nghiep-duc) → ghi vào Notion → báo máy Sóng (Mac mini) để nhắn Zalo anh Vũ.
//
// Dùng CHUNG kho "DCC – Lead đăng ký tư vấn" và CHUNG hai biến môi trường với api/dat-lich.js:
//   NOTION_TOKEN, NOTION_DATABASE_ID
// Nguồn ghi là "Website – Doanh nghiệp Đức" (lựa chọn này Notion tự tạo ở lần ghi đầu). KHÔNG ghi ô "Chương trình",
// KHÔNG ghi sang kho nào khác.
//
// Hai loại biểu mẫu (thân JSON):
//   { loai:'hen', firma, berufe, telefon, email, website, ansprechpartner, nachricht, sprache, einwilligung:true, hp }
//       Biểu mẫu ngắn hẹn trao đổi. Bắt buộc: firma; email hợp lệ HOẶC số điện thoại; einwilligung = true.
//       hp là ô bẫy máy gửi rác: có chữ thì giả vờ đã nhận, không ghi gì.
//   { loai:'ho-so', quelle, gesendet, sprache, felder:[{bereich, angabe, wert, ezb, crm}], datensatz:{…} }
//       Toàn bộ thông tin tuyển dụng của ứng dụng biểu mẫu (đúng hình dạng gói của nút "Verbindlich absenden").
//       Tên, người liên hệ, liên lạc, nơi và danh sách vị trí rút từ datensatz; mọi dòng felder ghi thành nội dung trang Notion.
//
// Trả lời: { ok:true, id }  hoặc  { ok:false, fehler, error }  (error là câu ngắn tiếng Đức để hiện cho doanh nghiệp).
//   405 không phải POST · 403 gọi từ trang khác · 413 quá lớn · 429 gửi quá nhiều · 400 thiếu/sai ô
//   503 máy chủ chưa đặt Notion · 502 Notion không nhận · 500 lỗi khác
//
// Sau khi ghi Notion xong, báo máy Sóng (bước PHỤ, lỗi hay chậm quá 4 giây cũng không làm hỏng lượt gửi):
//   POST SONG_BAO_DN_URL (mặc định https://jarvis.app-nuvora.com/mc/doanhnghiep), header X-Song-Key = SONG_BAO_KEY
//   (chưa đặt SONG_BAO_KEY thì bỏ qua bước báo). SONG_BAO_THU chỉ dùng khi chạy thử ('log' = máy Sóng không nhắn ai).
//
// Biến môi trường tuỳ chọn: DN_MAX (mặc định 10) lượt gửi cho mỗi địa chỉ IP trong DN_PHUT (mặc định 10) phút.
// Đếm trong bộ nhớ của hàm nên chỉ là mức cố gắng (mỗi bản chạy của Vercel đếm riêng).

const NOTION = 'https://api.notion.com/v1';
const NOTION_VERSION = '2022-06-28';
const NGUON = 'Website – Doanh nghiệp Đức';
const MAX_THAN = 1000000;        // byte
const KHOI_MAX = 90;             // số khối nội dung trang tối đa
const KHOI_CHU = 1800;           // số ký tự tối đa mỗi khối
const BYTE_MAX = 350000;         // tổng dung lượng chữ của các khối (UTF-8)
const VI_TRI_MAX = 8;

const LOI = {
  methode: 'Methode nicht erlaubt.',
  herkunft: 'Nicht erlaubt.',
  groesse: 'Die Anfrage ist zu groß.',
  zu_viele: 'Zu viele Anfragen in kurzer Zeit. Bitte versuchen Sie es in einigen Minuten erneut.',
  format: 'Ungültige Anfrage.',
  loai: 'Unbekannte Formularart.',
  firma: 'Bitte geben Sie den Namen Ihres Betriebs an.',
  kontakt: 'Bitte geben Sie eine Telefonnummer oder eine E-Mail-Adresse an.',
  email: 'Bitte prüfen Sie die E-Mail-Adresse.',
  telefon: 'Bitte prüfen Sie die Telefonnummer.',
  einwilligung: 'Bitte stimmen Sie der Kontaktaufnahme zu.',
  datensatz: 'Die Angaben aus dem Formular fehlen.',
  nicht_eingerichtet: 'Der Dienst ist gerade nicht eingerichtet. Bitte versuchen Sie es später erneut.',
  speichern: 'Die Angaben konnten nicht gespeichert werden. Bitte versuchen Sie es erneut.',
  server: 'Serverfehler. Bitte versuchen Sie es erneut.',
};

const LAENDER = {
  BW: 'Baden-Württemberg', BY: 'Bayern', BE: 'Berlin', BB: 'Brandenburg', HB: 'Bremen', HH: 'Hamburg', HE: 'Hessen',
  MV: 'Mecklenburg-Vorpommern', NI: 'Niedersachsen', NW: 'Nordrhein-Westfalen', RP: 'Rheinland-Pfalz', SL: 'Saarland',
  SN: 'Sachsen', ST: 'Sachsen-Anhalt', SH: 'Schleswig-Holstein', TH: 'Thüringen',
};
// Diện của từng vị trí, viết tiếng Việt cho anh Vũ đọc.
const DIEN = { azubi: 'Học nghề', saison: 'Thời vụ' };
const DIEN_THO = { ausbildung: 'Thợ lành nghề 18a', studium: 'Thợ lành nghề 18b', erfahrung: 'Thợ có kinh nghiệm (§ 6 BeschV)', anerkennung: 'Thợ, công nhận bằng sau (§ 16d)' };

// ---- tiện ích ----
const clean = (v, n = 500) => (v == null ? '' : String(v)).replace(/\s+/g, ' ').trim().slice(0, n);
const nhieuDong = (v, n = 2000) => (v == null ? '' : String(v)).replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, n);
const emailDung = (s) => /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 200;
const soChuSo = (s) => String(s || '').replace(/\D/g, '').length;
const chu = (s, n = 2000) => { const t = String(s || '').slice(0, n); return t ? [{ text: { content: t } }] : []; };
const dongY = (v) => v === true || v === 'true' || v === 'on' || v === 'ja' || v === 1 || v === '1';
const laObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const tien = (n) => { const v = +n; if (!Number.isFinite(v) || v <= 0) return ''; const le = Math.round(v * 100) % 100 !== 0; return v.toLocaleString('de-DE', { minimumFractionDigits: le ? 2 : 0, maximumFractionDigits: 2 }); };
const ngay = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? `${m[3]}.${m[2]}.${m[1]}` : clean(s, 30); };

// ---- đếm lượt gửi theo IP ----
const LUOT = new Map();
function conPhaiCho(ip, max, khoangMs) {
  const gio = Date.now();
  const ds = (LUOT.get(ip) || []).filter((t) => gio - t < khoangMs);
  if (ds.length >= max) { LUOT.set(ip, ds); return Math.max(1, Math.ceil((khoangMs - (gio - ds[0])) / 1000)); }
  ds.push(gio); LUOT.set(ip, ds);
  if (LUOT.size > 4000) for (const [k, v] of LUOT) if (!v.length || gio - v[v.length - 1] >= khoangMs) LUOT.delete(k);
  return 0;
}
function ipCua(req) {
  const h = req.headers || {};
  const xff = String(h['x-forwarded-for'] || '').split(',')[0].trim();
  return String(h['x-real-ip'] || '').trim() || xff || (req.socket && req.socket.remoteAddress) || 'khong-ro';
}
const soNguyen = (v, macDinh, nhoNhat, lonNhat) => {
  const n = parseInt(v, 10);
  return Math.min(lonNhat, Math.max(nhoNhat, Number.isFinite(n) ? n : macDinh));
};

// ---- rút thông tin từ gói của ứng dụng biểu mẫu ----
function viTri(st) {
  if (!laObj(st)) return '';
  let dien = DIEN[st.art] || (st.art === 'fachkraft' ? DIEN_THO[st.weg || 'ausbildung'] || 'Thợ lành nghề' : clean(st.art, 30));
  if (st.art === 'saison' && st.saisonMonate > 0) dien += ` ${+st.saisonMonate} tháng`;
  const nghe = [clean(st.beruf, 80), clean(st.fach, 60)].filter(Boolean).join(' – ');
  const nguoi = +st.anzahl > 0 ? `${+st.anzahl} người` : '';
  const bd = st.start ? `từ ${ngay(st.start)}` : '';
  let luong = '';
  if (st.art === 'azubi') {
    const azv = (Array.isArray(st.azv) ? st.azv : []).map(tien).filter(Boolean);
    if (azv.length) luong = `lương học nghề ${azv.join(' / ')} €/tháng`;
  } else if (+st.lohn > 0) {
    luong = `lương ${tien(st.lohn)} €/${st.lohnArt === 'stunde' ? 'giờ' : 'tháng'}`;
  }
  return [dien, nghe, nguoi, bd, luong].filter(Boolean).join(' · ').slice(0, 180);
}

function tuHoSo(d) {
  const ds = d.datensatz;
  const f = laObj(ds.firma) ? ds.firma : {};
  const p = laObj(ds.personen) ? ds.personen : {};
  const u0 = Array.isArray(p.u) && laObj(p.u[0]) ? p.u[0] : {};
  const k = laObj(p.kontakt) ? p.kontakt : {};
  const rieng = p.kontaktGleich === false && clean(k.name);
  const web = laObj(ds.web) ? ds.web : {};
  const ten = [u0.anrede, u0.vorname, u0.nachname].map((x) => clean(x, 60)).filter(Boolean).join(' ');
  const ansprechpartner = rieng
    ? clean(k.name, 120) + (clean(k.funktion) ? ` (${clean(k.funktion, 60)})` : '')
    : ten + (ten && clean(u0.funktion) ? ` (${clean(u0.funktion, 60)})` : '');
  const nguoiKy = rieng && ten ? ten + (clean(u0.funktion) ? ` (${clean(u0.funktion, 60)})` : '') : '';
  const telefon = clean((rieng && k.telefon) || u0.telefon || f.stTelefon, 40);
  const email = clean((rieng && k.email) || u0.email || f.stEmail, 200);
  const land = LAENDER[clean(f.land)] || clean(f.land, 40);
  const ort = [clean(f.ort, 80), land].filter(Boolean).join(', ');
  const diaChi = [[clean(f.strasse, 80), clean(f.hausnr, 12)].filter(Boolean).join(' '), [clean(f.plz, 10), clean(f.ort, 80)].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const noiLam = f.standort === 'anders'
    ? [clean(f.stName, 100), clean(f.stStrasse, 100), [clean(f.stPlz, 10), clean(f.stOrt, 80)].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    : '';
  const stellen = Array.isArray(ds.stellen) ? ds.stellen.filter(laObj) : [];
  const viTriDs = stellen.map(viTri).filter(Boolean);
  const berufe = [...new Set(stellen.map((s) => clean(s.beruf, 80)).filter(Boolean))].join(', ').slice(0, 300);
  return {
    firma: clean(f.name, 200), ansprechpartner, nguoiKy, telefon, email,
    website: clean(web.url || web.quelle, 200), ort, diaChi, noiLam, berufe, viTriDs, soNguoi: stellen.reduce((s, x) => s + (+x.anzahl > 0 ? +x.anzahl : 0), 0),
  };
}

// Mọi dòng felder → các khối đoạn văn ≤ KHOI_CHU ký tự, tối đa KHOI_MAX khối (quá thì cắt và ghi chú).
function khoiNoiDung(dauTrang, felder) {
  const dong = [dauTrang];
  for (const r of felder) {
    if (!laObj(r)) continue;
    // Giữ xuống dòng của giá trị nhiều dòng (vd. bản mô tả công việc), mỗi dòng con xếp như một dòng riêng.
    const wert = (r.wert == null ? '' : String(r.wert)).replace(/\r\n?/g, '\n').split('\n').map((s) => s.replace(/[ \t\f\v]+/g, ' ').trim()).filter(Boolean);
    const ten = [clean(r.bereich, 80), clean(r.angabe, 200)].filter(Boolean).join(' – ') + (clean(r.ezb, 30) ? ` (EzB ${clean(r.ezb, 30)})` : '');
    dong.push(`${ten}: ${wert[0] || '–'}`, ...wert.slice(1));
  }
  const khoi = [];
  let hien = '';
  const day = (s) => { if (s) khoi.push(s); };
  for (let l of dong) {
    while (l.length > KHOI_CHU) {                        // một dòng quá dài: tách làm nhiều khối
      day(hien); hien = '';
      day(l.slice(0, KHOI_CHU)); l = l.slice(KHOI_CHU);
    }
    if (!hien) hien = l;
    else if (hien.length + 1 + l.length <= KHOI_CHU) hien += '\n' + l;
    else { day(hien); hien = l; }
  }
  day(hien);
  // Giới hạn số khối và tổng dung lượng (Notion nhận tối đa 100 khối và 500 KB mỗi lượt; chữ có dấu tốn 2–3 byte).
  let giu = 0, byte = 0;
  while (giu < khoi.length && giu < KHOI_MAX && byte + Buffer.byteLength(khoi[giu]) <= BYTE_MAX) byte += Buffer.byteLength(khoi[giu++]);
  if (giu < khoi.length) {
    if (giu >= KHOI_MAX) giu = KHOI_MAX - 1;               // chừa một khối cho dòng ghi chú
    const bo = khoi.length - giu;
    khoi.length = giu;
    khoi.push(`… Còn ${bo} khối nữa không ghi được vì quá dài (giới hạn ${KHOI_MAX} khối). Gói gửi có ${felder.length} dòng thông tin.`);
  }
  return khoi.map((t) => ({ object: 'block', type: 'paragraph', paragraph: { rich_text: chu(t, KHOI_CHU) } }));
}

async function goiNotion(duong, cach, token, than) {
  const r = await fetch(NOTION + duong, {
    method: cach,
    headers: { Authorization: `Bearer ${token}`, 'Notion-Version': NOTION_VERSION, 'Content-Type': 'application/json' },
    body: than ? JSON.stringify(than) : undefined,
  });
  const text = await r.text();
  let json = {}; try { json = JSON.parse(text); } catch { /* bỏ qua */ }
  return { ok: r.ok, status: r.status, json, text };
}

// Báo máy Sóng. Bước PHỤ: chậm hay lỗi không làm hỏng lượt gửi, vì Notion mới là nơi lưu chính.
async function baoSong(goi) {
  const key = process.env.SONG_BAO_KEY;
  if (!key) return;
  const than = {};
  for (const [k, v] of Object.entries(goi)) {
    if (Array.isArray(v) ? v.length : v !== '' && v != null) than[k] = v;
  }
  if (process.env.SONG_BAO_THU) than.thu = process.env.SONG_BAO_THU;
  try {
    const r = await fetch(process.env.SONG_BAO_DN_URL || 'https://jarvis.app-nuvora.com/mc/doanhnghiep', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Song-Key': key },
      body: JSON.stringify(than), signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) console.error('doanh-nghiep: báo Sóng lỗi', r.status);
  } catch (err) {
    console.error('doanh-nghiep: báo Sóng không tới', String((err && err.name) || err).slice(0, 60));
  }
}

module.exports = async (req, res) => {
  const tra = (ma, than) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.status(ma).json(than);
  };
  const loi = (ma, fehler) => tra(ma, { ok: false, fehler, error: LOI[fehler] || LOI.server });

  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return loi(405, 'methode'); }

  // chỉ nhận lượt gửi từ chính trang của mình (trình duyệt tự gửi Sec-Fetch-Site)
  const site = req.headers && req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin') return loi(403, 'herkunft');

  let d = req.body;
  if (typeof d === 'string') {
    if (d.length > MAX_THAN) return loi(413, 'groesse');
    try { d = JSON.parse(d); } catch { return loi(400, 'format'); }
  }
  if (!laObj(d)) return loi(400, 'format');
  let co = 0; try { co = JSON.stringify(d).length; } catch { return loi(400, 'format'); }
  if (co > MAX_THAN) return loi(413, 'groesse');

  const loai = clean(d.loai, 10) || (laObj(d.datensatz) ? 'ho-so' : '');
  if (loai !== 'hen' && loai !== 'ho-so') return loi(400, 'loai');

  if (clean(d.hp)) return tra(200, { ok: true });       // ô bẫy: giả vờ xong, không ghi

  const cho = conPhaiCho(ipCua(req), soNguyen(process.env.DN_MAX, 10, 1, 100000), soNguyen(process.env.DN_PHUT, 10, 1, 1440) * 60000);
  if (cho) { res.setHeader('Retry-After', String(cho)); return loi(429, 'zu_viele'); }

  const sprache = clean(d.sprache, 5) === 'vi' ? 'vi' : 'de';
  let x;   // các ô đã rút: firma, ansprechpartner, telefon, email, website, ort, berufe, nachricht, viTriDs …
  if (loai === 'hen') {
    const berufe = Array.isArray(d.berufe) ? d.berufe.map((b) => clean(b, 80)).filter(Boolean).join(', ') : clean(d.berufe, 300);
    x = {
      firma: clean(d.firma, 200), ansprechpartner: clean(d.ansprechpartner, 120), telefon: clean(d.telefon, 40),
      email: clean(d.email, 200), website: clean(d.website, 200), berufe: berufe.slice(0, 300), nachricht: nhieuDong(d.nachricht, 1500),
      ort: clean(d.ort, 120), viTriDs: [],
    };
    if (!x.firma) return loi(400, 'firma');
    if (x.email && !emailDung(x.email)) return loi(400, 'email');
    if (!x.email && !x.telefon) return loi(400, 'kontakt');
    if (!x.email && soChuSo(x.telefon) < 6) return loi(400, 'telefon');
    if (!dongY(d.einwilligung)) return loi(400, 'einwilligung');
  } else {
    if (!laObj(d.datensatz)) return loi(400, 'datensatz');
    x = tuHoSo(d);
    x.nachricht = '';
    if (!x.firma) return loi(400, 'firma');
  }

  const token = process.env.NOTION_TOKEN;
  const kho = process.env.NOTION_DATABASE_ID;
  if (!token || !kho) return loi(503, 'nicht_eingerichtet');

  try {
    const felder = loai === 'ho-so' && Array.isArray(d.felder) ? d.felder : [];
    const tom = [
      ['Biểu mẫu', loai === 'hen' ? 'Doanh nghiệp Đức – hẹn trao đổi (web mới)' : 'Doanh nghiệp Đức – gửi thông tin tuyển dụng (web mới)'],
      ['Ngôn ngữ khi điền', sprache === 'vi' ? 'tiếng Việt' : 'tiếng Đức'],
      ['Người liên hệ', x.ansprechpartner],
      ['Người ký', x.nguoiKy],
      ['Điện thoại', x.telefon],
      ['Trang web', x.website],
      ['Địa chỉ', x.diaChi],
      ['Nơi làm việc (khác trụ sở)', x.noiLam],
      ['Ngành nghề', x.berufe],
    ].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
    if (x.viTriDs.length) tom.push(`Vị trí (${x.viTriDs.length}${x.soNguoi ? `, tổng ${x.soNguoi} người` : ''}):\n` + x.viTriDs.map((v) => '- ' + v).join('\n'));
    if (loai === 'ho-so') tom.push(`Đầy đủ ${felder.length} dòng thông tin: xem nội dung trang này.`);
    let thongTin = tom.join('\n');
    if (x.nachricht) thongTin += `\nLời nhắn: ${x.nachricht}`;
    if (thongTin.length > 2000) thongTin = thongTin.slice(0, 1998) + ' …';

    const ma = `DN-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const props = {
      'Họ và tên': { title: [{ text: { content: x.firma.slice(0, 200) } }] },
      'Tỉnh/thành': { rich_text: chu(x.ort, 200) },
      'Thông tin thêm': { rich_text: chu(thongTin) },
      'Mã tra cứu': { rich_text: chu(ma) },
      'Nguồn': { select: { name: NGUON } },
      'Trạng thái lead': { status: { name: 'Chưa bắt đầu' } },
    };
    if (x.telefon) props['Số điện thoại'] = { phone_number: x.telefon };
    if (emailDung(x.email)) props['Email'] = { email: x.email };

    const than = { parent: { database_id: kho }, properties: props };
    if (loai === 'ho-so') {
      const gui = clean(d.gesendet, 40);
      const dau = `Thông tin tuyển dụng doanh nghiệp gửi từ web${gui ? ` lúc ${gui}` : ''}${clean(d.quelle, 60) ? ` (nguồn: ${clean(d.quelle, 60)})` : ''}. Mỗi dòng: Bereich – Angabe (EzB = số ô trên tờ khai của Sở Lao động Đức): Wert.`;
      than.children = khoiNoiDung(dau, felder);
    }

    let tao;
    try { tao = await goiNotion('/pages', 'POST', token, than); } catch (err) {
      console.error('doanh-nghiep: không tới được Notion', String((err && err.message) || err).slice(0, 120));
      return loi(502, 'speichern');
    }
    if (!tao.ok || !tao.json.id) {
      console.error('doanh-nghiep: ghi Notion lỗi', tao.status, String(tao.json.code || '').slice(0, 60), String(tao.json.message || '').slice(0, 200));
      return loi(502, 'speichern');
    }

    await baoSong({
      id: tao.json.id, loai, firma: x.firma, ansprechpartner: x.ansprechpartner, telefon: x.telefon, email: x.email,
      website: x.website, berufe: x.berufe, nachricht: x.nachricht, ort: x.ort, vi_tri: x.viTriDs.slice(0, VI_TRI_MAX), sprache,
    });
    return tra(200, { ok: true, id: tao.json.id });
  } catch (err) {
    console.error('doanh-nghiep: lỗi máy chủ', String((err && err.message) || err).slice(0, 200));
    return loi(500, 'server');
  }
};
