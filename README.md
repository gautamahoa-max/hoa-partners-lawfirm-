# HQVN — CÔNG TY LUẬT TNHH HOÀ QUYÊN | HOA QUYEN LAW FIRM LLC

> **Hãng luật Chuyên sâu Tranh tụng & Tư vấn Pháp luật Dân sự**
> *"Tận tâm - Bản lĩnh - Hiệu quả"*
> Luật sư Sáng lập & Điều hành: **Luật sư Võ Văn Hoà**
> 🌐 **Website trực tuyến:** [https://hoabestrong.com/](https://hoabestrong.com/)

---

## Giới Thiệu

Website chính thức của **Công ty Luật TNHH Hoà Quyên (HQVN)** (*Hoa Quyen Law Firm LLC*), phát triển dưới dạng Single Page Application song ngữ (Việt – Anh) kết hợp pre-render tĩnh, giao diện **Dark Mode tự động** theo hệ điều hành (`prefers-color-scheme: dark`), tra cứu biểu phí minh bạch, cổng quản trị CRM nội bộ và tuân thủ bảo vệ dữ liệu cá nhân.

### Lĩnh Vực Hành Nghề Cốt Lõi
- **Tranh tụng Dân sự tại Tòa án các cấp** ([`/linh-vuc/tranh-tung-dan-su`](./src/components/PracticeAreaPage.jsx))
- **Tranh chấp Đất đai & Bất động sản** (`/linh-vuc/tranh-chap-dat-dai`)
- **Thừa kế & Phân chia Di sản** (`/linh-vuc/thua-ke-di-san`)
- **Hợp đồng Dân sự & Nghĩa vụ tài sản** (`/linh-vuc/hop-dong-dan-su`)
- **Hôn nhân & Gia đình** (`/linh-vuc/hon-nhan-gia-dinh`)
- **Bồi thường thiệt hại ngoài hợp đồng** (`/linh-vuc/boi-thuong-thiet-hai`)

### Trụ Sở & Văn Phòng
- **Trụ sở chính (Đắk Lắk):** 9/12 Chu Huy Mân, phường Tân An, tỉnh Đắk Lắk
- **Văn phòng đại diện (TP. Hồ Chí Minh):** 2A đường 33, phường Bình Trưng, TP. Hồ Chí Minh
- **Hotline 24/7:** `098.888.6447` (`+84 98.888.6447`) | **Email:** `gautamahoa@gmail.com`

---

## Kiến Trúc Kỹ Thuật & Tuân Thủ Pháp Lý

- **Frontend, Dark Mode & SSG:** React 19, Vite, Tailwind CSS (`@fontsource/be-vietnam-pro` cho UI & `@fontsource/lora` cho tiêu đề biên tập, self-hosted hoàn toàn), Clean URLs (`History API`) kèm [`scripts/prerender.mjs`](./scripts/prerender.mjs) xuất 24 route công khai và `/quan-tri` (`noindex` + iOS PWA manifest) ra HTML tĩnh trước khi phục vụ trên **Cloudflare Pages** với HTTP Security Headers ([`public/_headers`](./public/_headers): `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `HSTS`). Giao diện tự động chuyển Light/Dark theo `darkMode: 'media'` ([`tailwind.config.js`](./tailwind.config.js)), quy tắc [`src/index.css`](./src/index.css) và biểu trưng kép [`BrandEmblem.jsx`](./src/components/BrandEmblem.jsx).
- **Backend, Thông báo & Bảo mật (`Firebase` + Cloudflare Functions):** Cloud Firestore + Firebase Auth + App Check ([`src/services/firebase.js`](./src/services/firebase.js), [`src/services/consultations.js`](./src/services/consultations.js)); xác thực quyền quản trị phía máy chủ trong [`firestore.rules`](./firestore.rules) qua custom claim `admin == true` hoặc email xác thực trong danh sách được cấp phép; đánh số Thư chấp thuận theo giao dịch nguyên tử `counters/consent_YYYY` (hiện giữ hậu tố chứng từ `XX/2026/TCT-HCS`). Bổ sung endpoint server-side [`functions/api/submit-consultation.js`](./functions/api/submit-consultation.js) xác thực Origin + App Check RS256 JWKS + honeypot và ghi Firestore qua REST transaction (tự động fallback về client transaction nếu chưa cấu hình Service Account trên Cloudflare), cùng Cloudflare Pages Function [`functions/api/notify-telegram.js`](./functions/api/notify-telegram.js) báo tin nhắn Telegram không kèm `notes`.
- **Cổng Quản Trị CRM & Dashboard KPI (`/quan-tri`, `/admin`):** Xử lý hồ sơ thời gian thực theo kiến trúc desktop & mobile iPhone cố định đáy màn hình ([`AdminPage.jsx`](./src/components/AdminPage.jsx), [`src/components/crm/`](./src/components/crm/CrmWorkspace.jsx)), gồm: Dashboard KPI 3 tầng + tổng hợp thù lao/công nợ + cấu hình mục tiêu ([`CrmKpiDashboard.jsx`](./src/components/crm/CrmKpiDashboard.jsx), [`src/utils/crmKpi.js`](./src/utils/crmKpi.js)), Kanban Pipeline, Bảng danh sách, trình kiểm tra & cập nhật xung đột/lịch hẹn, **mã vụ việc (`matterCode`), phân công luật sư, trạng thái ký HĐ, thù lao/công nợ, liên kết Google Drive và cảnh báo quá hạn lưu trữ 24 tháng PDPL** (`CrmInspector`), tạo hồ sơ ngoại tuyến Zalo/Hotline/VP (`ManualLeadSheet`), xuất CSV an toàn công thức (`buildConsultationsCsv`, 24 cột) và xuất PDF Thư chấp thuận từng hồ sơ.
- **Tuân thủ PDPL (`91/2025/QH15` & `356/2025/NĐ-CP`):**
  - Chính sách bảo mật dữ liệu cá nhân (`/chinh-sach-bao-mat`) & Điều khoản sử dụng (`/dieu-khoan-su-dung`) tại [`LegalPolicyPage.jsx`](./src/components/LegalPolicyPage.jsx).
  - Trình xem Thư chấp thuận chỉ xem mẫu `HP-PDPL-03/2026` ([`PdfConsentModal.jsx`](./src/components/PdfConsentModal.jsx)) trước khi gửi biểu mẫu tư vấn tại [`/lien-he`](./src/components/ContactPage.jsx).
  - Hồ sơ đánh giá tác động DPIA/CTIA lưu tại [`docs/compliance/ho-so-dpia-ctia-nd356-2026.md`](./docs/compliance/ho-so-dpia-ctia-nd356-2026.md).

---

## Lệnh Phát Triển Cục Bộ

```bash
npm install            # Cài đặt phụ thuộc (xem package.json)
npm run dev            # Khởi chạy máy chủ phát triển Vite
npm test               # Chạy 70 kiểm thử đơn vị (node --test)
npm run build          # Biên dịch bản production và pre-render HTML (dist/)
npm run prototype:crm  # Build bản mẫu CRM độc lập (dist-prototype/crm-prototype.html)
npm run preview        # Xem trước bản build production
npm run deploy         # Chạy predeploy (npm run build) & deploy dist/ qua gh-pages
```

---

&copy; 2026 **Công ty Luật TNHH Hoà Quyên (HQVN)** (*Hoa Quyen Law Firm LLC*).
