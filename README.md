# deutschconnectcenter.com — web DCC (bản 21/12/2026)

Trang tĩnh (5 trang tiếng Việt + 5 trang tiếng Đức ở /de/ + khu doanh nghiệp Đức ở /doanh-nghiep-duc/) và hàm Vercel trong api/:
- api/dat-lich.js — biểu mẫu Đặt lịch tư vấn và khối Đăng ký tư vấn → Notion (kho "DCC – Lead đăng ký tư vấn"; biến NOTION_TOKEN, NOTION_DATABASE_ID).
- api/doanh-nghiep.js — biểu mẫu của doanh nghiệp Đức → cùng kho Notion (nguồn "Website – Doanh nghiệp Đức").
- api/impressum.js (+ lib/impressum.mjs) — đọc Impressum trang web doanh nghiệp để điền sẵn.
- Biến tuỳ chọn: SONG_BAO_KEY (báo Zalo qua máy Sóng; chưa đặt thì bỏ qua bước báo).

Mã nguồn để sửa nằm ở dự án dcc-web-cambri trên Mac mini (ma-dung/*.py, ma-css/, noi-dung/de/), đóng gói bằng tools/dong-goi-deploy.py. Không sửa trực tiếp các tệp ở đây.
