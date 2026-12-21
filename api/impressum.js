// Vercel serverless function:  GET /api/impressum?url=www.gasthaus-xyz.de
// Đọc Impressum trên trang web của doanh nghiệp Đức và CHỈ trả về các ô đã rút ra (không bao giờ trả lại nội dung trang).
// Khu "Doanh nghiệp Đức" (web/doanh-nghiep-duc) gọi đường này để điền sẵn tên, địa chỉ, người đại diện.
//
// Trả lời (luôn là JSON):
//   { ok: true, quelle, felder, hinweise }        thêm &debug=1 → có thêm debug (các dòng chữ đã dùng để rút từng ô)
//   { ok: false, fehler, meldung }                fehler: eingabe | gesperrt | nicht_erreichbar | blockiert | kein_impressum
//                                                         | nichts_gefunden | herkunft | zu_viele | methode
// Mã trạng thái: 200 (kể cả khi không đọc được trang), 400 (địa chỉ nhập sai dạng), 403 (gọi từ trang khác),
//                405 (không phải GET), 429 (gọi quá nhiều).
//
// Bộ đọc nằm ở lib/impressum.mjs (viết kiểu ESM) nên nạp bằng import() động. Khi deploy, thư mục lib/ phải nằm cạnh api/.
//
// Hai lớp giữ an toàn thêm so với bộ đọc:
//   1. Mỗi địa chỉ IP tối đa IMPRESSUM_MAX (mặc định 20) lần trong IMPRESSUM_PHUT (mặc định 10) phút. Đếm trong bộ nhớ của hàm,
//      nên chỉ là mức cố gắng: mỗi bản chạy của Vercel đếm riêng và khởi động lại là mất số đếm.
//   2. Hạn giờ: bộ đọc tự dừng sau IMPRESSUM_HAN_GIAY (mặc định 26, tối thiểu 3) giây; hàm trả lời muộn nhất sau đó 2 giây.
//      Vì vậy hàm này cần maxDuration ít nhất 30 giây (xem vercel.json).

const dns = require('node:dns').promises;

const MELDUNG = {
  eingabe: 'Das sieht nicht nach einer Webadresse aus. Bitte so eintragen: www.ihr-betrieb.de',
  nicht_erreichbar: 'Wir konnten die Webseite gerade nicht erreichen. Bitte prüfen Sie die Adresse – oder tragen Sie die Angaben selbst ein.',
  zu_viele: 'Zu viele Abfragen in kurzer Zeit. Bitte versuchen Sie es in einigen Minuten erneut – oder tragen Sie die Angaben selbst ein.',
};

const soNguyen = (v, macDinh, nhoNhat, lonNhat) => {
  const n = parseInt(v, 10);
  return Math.min(lonNhat, Math.max(nhoNhat, Number.isFinite(n) ? n : macDinh));
};

// ---- đếm số lần gọi theo IP (trong bộ nhớ) ----
const LUOT = new Map(); // ip → [mốc thời gian các lần gọi còn trong khoảng đếm]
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

let boDoc; // nạp một lần cho mỗi bản chạy
const napBoDoc = () => (boDoc = boDoc || import('../lib/impressum.mjs'));

function thamSo(req, ten) {
  let v = req.query && req.query[ten];
  if (v === undefined) { try { v = new URL(req.url, 'http://x').searchParams.get(ten); } catch { v = ''; } }
  if (Array.isArray(v)) v = v[0];
  return v == null ? '' : String(v);
}

module.exports = async (req, res) => {
  const tra = (ma, than) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(ma).json(than);
  };

  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return tra(405, { ok: false, fehler: 'methode', meldung: 'Nicht erlaubt.' }); }

  // chỉ nhận lượt gọi từ chính biểu mẫu (trình duyệt tự gửi Sec-Fetch-Site)
  const site = req.headers && req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin' && site !== 'none') return tra(403, { ok: false, fehler: 'herkunft', meldung: 'Nicht erlaubt.' });

  const url = thamSo(req, 'url');
  if (!url.trim() || url.length > 200) return tra(400, { ok: false, fehler: 'eingabe', meldung: MELDUNG.eingabe });

  const cho = conPhaiCho(ipCua(req), soNguyen(process.env.IMPRESSUM_MAX, 20, 1, 100000), soNguyen(process.env.IMPRESSUM_PHUT, 10, 1, 1440) * 60000);
  if (cho) { res.setHeader('Retry-After', String(cho)); return tra(429, { ok: false, fehler: 'zu_viele', meldung: MELDUNG.zu_viele }); }

  const hanMs = soNguyen(process.env.IMPRESSUM_HAN_GIAY, 26, 3, 26) * 1000;
  let hen;
  try {
    const lib = await napBoDoc();
    // Tên miền trỏ về địa chỉ nội bộ (127.0.0.1, 10.x, 192.168.x, 169.254.x …) thì không tải.
    const hostPruefung = async (host) => {
      try {
        const tatCa = await dns.lookup(host, { all: true });
        return tatCa.length > 0 && tatCa.every((a) => !lib.privateAdresse(a.address));
      } catch { return true; } // tên không tồn tại: lượt tải sẽ tự báo "không tới được"
    };
    const kq = await Promise.race([
      lib.leseImpressum(url, (u, init) => fetch(u, init), { hostPruefung, debug: thamSo(req, 'debug') === '1', gesamtMs: hanMs }),
      new Promise((xong) => { hen = setTimeout(() => xong(null), hanMs + 2000); }),
    ]);
    if (!kq) return tra(200, { ok: false, fehler: 'nicht_erreichbar', meldung: MELDUNG.nicht_erreichbar });
    return tra(200, kq);
  } catch (err) {
    console.error('impressum: lỗi', String((err && err.message) || err).slice(0, 200));
    return tra(200, { ok: false, fehler: 'nicht_erreichbar', meldung: MELDUNG.nicht_erreichbar });
  } finally {
    clearTimeout(hen);
  }
};
