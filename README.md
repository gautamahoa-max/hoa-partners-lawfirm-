# CÔNG TY LUẬT TNHH HOÀ VÀ CỘNG SỰ | HOA & ASSOCIATES LAW FIRM LLC

> **Hãng luật Chuyên sâu Tranh tụng & Tư vấn Pháp luật Dân sự**
> *"Tận tâm - Bản lĩnh - Hiệu quả"*
> Luật sư Sáng lập & Điều hành: **Luật sư Võ Văn Hoà**
> 🌐 **Website trực tuyến:** [https://hoabestrong.com/](https://hoabestrong.com/)

---

## Giới Thiệu

Website chính thức của **Công ty Luật TNHH Hoà và Cộng sự** (*Hoa & Associates Law Firm LLC*), phát triển dưới dạng Single Page Application song ngữ (Việt – Anh) với trọng tâm là trải nghiệm tra cứu pháp lý minh bạch, tốc độ tải nhanh và tuân thủ bảo vệ dữ liệu cá nhân.

### Lĩnh Vực Hành Nghề Cốt Lõi
- **Tranh tụng Dân sự tại Tòa án các cấp** (sơ thẩm, phúc thẩm, giám đốc thẩm & thi hành án dân sự)
- **Tranh chấp Đất đai & Bất động sản** (quyền sử dụng đất, ranh giới, đặt cọc, hợp đồng chuyển nhượng)
- **Thừa kế & Phân chia Di sản** (di chúc, khai nhận thừa kế, giải quyết tranh chấp đồng thừa kế)
- **Hợp đồng Dân sự & Vay mượn tài sản** (tín dụng, thế chấp, bảo lãnh, thu hồi công nợ)
- **Hôn nhân & Gia đình** (ly hôn, quyền nuôi con, phân chia tài sản chung vợ chồng)
- **Bồi thường thiệt hại ngoài hợp đồng** & **Đại diện ngoài tố tụng**

### Trụ Sở & Văn Phòng
- **Trụ sở chính (Đắk Lắk):** 9/12 Chu Huy Mân, phường Tân An, tỉnh Đắk Lắk
- **Văn phòng đại diện (TP. Hồ Chí Minh):** 2A đường 33, phường Bình Trưng, TP. Hồ Chí Minh
- **Hotline 24/7:** `098.888.6447` (`+84 98.888.6447`) | **Email:** `gautamahoa@gmail.com`

---

## Kiến Trúc Kỹ Thuật & Tuân Thủ Pháp Lý

- **Frontend & SSG:** React 19, Vite, Tailwind CSS (`@fontsource/be-vietnam-pro` cho giao diện UI & `@fontsource/lora` cho tiêu đề biên tập, self-hosted hoàn toàn), Clean URLs (`History API`) kèm kịch bản pre-render tĩnh (`scripts/prerender.mjs`) xuất toàn bộ route ra HTML trước khi phục vụ trên **Cloudflare Pages** với HTTP Security Headers (`public/_headers`: `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `HSTS`).
- **Backend & Bảo mật (`Firebase`):** Cloud Firestore + Firebase Auth + App Check (`firestore.rules` xác thực quyền quản trị phía máy chủ qua Firebase Auth custom claim `admin == true` hoặc email xác thực trong quy tắc; đánh số Thư chấp thuận tự động theo giao dịch `counters/consent_YYYY` dạng `XX/2026/TCT-HCS`).
- **Tuân thủ PDPL (`91/2025/QH15` & `356/2025/NĐ-CP`):**
  - Chính sách bảo mật dữ liệu cá nhân (`/chinh-sach-bao-mat`) & Điều khoản sử dụng (`/dieu-khoan-su-dung`).
  - Trình xem Thư chấp thuận chỉ xem mẫu `HP-PDPL-03/2026` trước khi gửi biểu mẫu tư vấn tại `/lien-he`.
  - Hồ sơ đánh giá tác động DPIA/CTIA lưu tại [`docs/compliance/ho-so-dpia-ctia-nd356-2026.md`](./docs/compliance/ho-so-dpia-ctia-nd356-2026.md).

---

## Lệnh Phát Triển Cục Bộ

```bash
npm install      # Cài đặt phụ thuộc
npm run dev      # Khởi chạy máy chủ phát triển Vite
npm test         # Chạy kiểm thử đơn vị (node --test)
npm run build    # Biên dịch bản production (dist/)
npm run preview  # Xem trước bản build production
```

---

&copy; 2026 **Công ty Luật TNHH Hoà và Cộng sự** (*Hoa & Associates Law Firm LLC*).
