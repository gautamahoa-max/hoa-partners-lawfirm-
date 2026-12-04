# HỒ SƠ TUÂN THỦ BẢO VỆ DỮ LIỆU CÁ NHÂN (DPIA & CTIA)
**Áp dụng theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định số 356/2025/NĐ-CP**

- **Đơn vị lập hồ sơ:** Công ty Luật TNHH Hoà Quyên (HQVN) (*Hoa Quyen Law Firm LLC*)
- **Mã phiên bản Thư chấp thuận tương ứng:** `HP-PDPL-03/2026` *(lưu ý: hậu tố mã chứng từ tự động trong hệ thống hiện vẫn sử dụng định dạng `XX/2026/TCT-HCS`)*
- **Hệ thống áp dụng:** Website giới thiệu (`https://hoabestrong.com/`) & Biểu mẫu tiếp nhận yêu cầu tư vấn / Cổng CRM nội bộ (`hoa-partners` / Google Firebase)
- **Ngày cập nhật hồ sơ dự thảo:** 03/12/2026 *(Cần Luật sư Giám đốc rà soát các mục `[Điền: ...]`, ký ban hành nội bộ và nộp tới Cục A05 theo quy định)*

---

## PHẦN I. THẨM ĐỊNH NGHĨA VỤ PHÁP LÝ & ĐIỀU KIỆN MIỄN TRỪ

### 1. Căn cứ pháp lý áp dụng (hiệu lực từ 01/01/2026)
- **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15** (Điều 9, Điều 21, Điều 22, Điều 23, Điều 33, Điều 38).
- **Nghị định số 356/2025/NĐ-CP** ngày 31/12/2025 của Chính phủ quy định chi tiết một số điều và biện pháp thi hành Luật Bảo vệ dữ liệu cá nhân (Điều 5, Điều 17, Điều 18, Điều 19, Điều 29, Điều 41 và Phụ lục biểu mẫu **Mẫu số 08, Mẫu số 09, Mẫu số 10**).
- **Luật Luật sư** (Điều 25 về nghĩa vụ giữ bí mật thông tin của khách hàng).

### 2. Phân tích lý do KHÔNG áp dụng miễn trừ đối với Công ty Luật
Theo Điều 38 Luật 91/2025/QH15 và Điều 41 Nghị định 356/2025/NĐ-CP, doanh nghiệp nhỏ và doanh nghiệp khởi nghiệp được lựa chọn miễn/hoãn thực hiện hồ sơ đánh giá tác động trong 05 năm, còn hộ kinh doanh và doanh nghiệp siêu nhỏ được miễn trừ, **NGOẠI TRỪ** trường hợp tổ chức có hoạt động:
1. Kinh doanh dịch vụ xử lý dữ liệu cá nhân;
2. **Trực tiếp xử lý dữ liệu cá nhân nhạy cảm**; hoặc
3. Xử lý dữ liệu cá nhân đạt quy mô từ 100.000 chủ thể dữ liệu trở lên.

**Kết luận thẩm định:** Hoạt động hành nghề luật sư trong lĩnh vực Dân sự, Đất đai – Bất động sản, Thừa kế, Hợp đồng, Hôn nhân và Gia đình, Bồi thường thiệt hại thường xuyên **trực tiếp tiếp nhận và xử lý dữ liệu cá nhân nhạy cảm** (thông tin bí mật đời tư, quan hệ gia đình, quyền tài sản/nhà đất, thông tin tài chính, hồ sơ sức khỏe/thương tật, hồ sơ tố tụng). Đồng thời, website tiếp nhận yêu cầu tư vấn lưu trữ bản ghi trên nền tảng **Google Firebase / Cloud Firestore (`projectId: hoa-partners`)** có máy chủ đặt ngoài lãnh thổ Việt Nam. Do đó, Công ty Luật thuộc ngoại lệ không được miễn trừ và cần lập đầy đủ cả **Mẫu số 10 (DPIA)** và **Mẫu số 09 (CTIA)**, cùng phương án ứng phó sự cố **Mẫu số 08**.

---

## PHẦN II. DỰ THẢO BÁO CÁO ĐÁNH GIÁ TÁC ĐỘNG XỬ LÝ DỮ LIỆU CÁ NHÂN (MẪU SỐ 10)
*(Tham chiếu Phụ lục Nghị định số 356/2025/NĐ-CP — Điều 19 Nghị định 356/2025/NĐ-CP)*

### 1. Thông tin Bên kiểm soát và xử lý dữ liệu cá nhân
- **Tên tổ chức:** Công ty Luật TNHH Hoà Quyên (HQVN) (*Hoa Quyen Law Firm LLC*)
- **Giấy đăng ký hoạt động số:** `[Điền: Số Giấy ĐKHĐ do Sở Tư pháp cấp]`
- **Trụ sở chính:** 9/12 Chu Huy Mân, phường Tân An, tỉnh Đắk Lắk
- **Văn phòng đại diện:** 2A Đường 33, phường Bình Trưng, TP. Hồ Chí Minh
- **Người đại diện theo pháp luật / Luật sư Giám đốc:** Luật sư Võ Văn Hoà
- **Điện thoại liên hệ:** 098.888.6447 (`+84 98.888.6447`) | **Email:** gautamahoa@gmail.com
- **Bên xử lý dữ liệu (Hạ tầng lưu trữ đám mây):** Google LLC / Google Cloud – Firebase (`projectId: hoa-partners`, xem [`src/services/firebase.js`](../../src/services/firebase.js)), phạm vi cung cấp hạ tầng cơ sở dữ liệu Cloud Firestore, Firebase Authentication và Firebase App Check (opt-in theo biến môi trường build `VITE_FIREBASE_APPCHECK_SITE_KEY`) cho cổng tiếp nhận & quản trị.

### 2. Thông tin Bộ phận / Nhân sự bảo vệ dữ liệu cá nhân
- **Nhân sự phụ trách chính:** Luật sư Võ Văn Hoà — Giám đốc Công ty Luật *(hoặc `[Điền: Họ tên nhân sự/bộ phận phụ trách BVDLCN theo tiêu chuẩn Điều 19 NĐ 356/2025/NĐ-CP]`)*
- **Kênh tiếp nhận yêu cầu của Chủ thể dữ liệu:** Hotline `098.888.6447` | Email `gautamahoa@gmail.com`

### 3. Mục đích, phân loại dữ liệu và thời hạn xử lý
- **Mục đích Nhóm A (Thiết yếu tiếp nhận & cung ứng dịch vụ pháp lý):**
  1. Xác minh danh tính & kiểm tra xung đột lợi ích theo Luật Luật sư;
  2. Tiếp nhận, nghiên cứu tình tiết vụ việc, phản hồi tư vấn và thực hiện dịch vụ pháp lý theo yêu cầu;
  3. Lưu trữ hồ sơ hành nghề, thực hiện nghĩa vụ thuế, kế toán và yêu cầu hợp pháp của cơ quan có thẩm quyền;
  4. Bảo vệ quyền và lợi ích hợp pháp của Khách hàng và Công ty Luật.
- **Mục đích Nhóm B (Vận hành nền tảng trực tuyến & hỗ trợ liên lạc):**
  1. Vận hành, bảo mật biểu mẫu trực tuyến chống bot/spam và truy cập trái phép;
  2. Chủ động liên hệ qua điện thoại, Zalo hoặc email theo thông tin khách hàng tự nguyện gửi để giải đáp tư vấn (không gửi quảng cáo đại trà).
- **Danh mục dữ liệu cá nhân thu thập qua Biểu mẫu website & Nhập liệu nội bộ (`consultations` trong [`firestore.rules`](../../firestore.rules) & [`src/services/consultations.js`](../../src/services/consultations.js)):**
  - *Dữ liệu cá nhân cơ bản (khi gửi từ web / nhập thủ công):* Họ và tên (`fullName`, client giới hạn `<= 120` ký tự / rules `<= 150`), Số điện thoại chuẩn hóa (`phone`, `5..25` ký tự), Email tùy chọn (`email`, `<= 150`), Chủ đề tùy chọn (`topic`, `<= 100` theo schema rules), Dịch vụ quan tâm tùy chọn (`service`, `<= 100`), ngôn ngữ giao diện (`lang`), nguồn tiếp nhận (`source`), trạng thái khởi tạo (`status: 'new'`), mốc thời gian gửi (`createdAt`), bằng chứng xác nhận đồng ý đối với hồ sơ web (`consentVersion: HP-PDPL-03/2026`, `consentAcceptedAt`, `consentSeq`, `consentNumber` định dạng `XX/2026/TCT-HCS`).
  - *Dữ liệu cá nhân có khả năng phát sinh dữ liệu nhạy cảm:* Nội dung tóm tắt vụ việc (`notes`, client giới hạn `<= 2000` ký tự / rules `<= 3000`) do khách hàng chủ động mô tả (hoặc luật sư ghi nhận khi khách gọi Zalo/Hotline/đến trực tiếp); sau khi ký Hợp đồng dịch vụ pháp lý mới tiếp nhận hồ sơ chi tiết tại văn phòng/kênh bảo mật riêng.
  - *Trường nghiệp vụ quản trị nội bộ CRM (chỉ quản trị viên `isAdmin()` được cập nhật sau tiếp nhận):* `lawyerNotes` (`<= 5000`), `practiceArea`, `priority`, `conflictCheck`, `conflictNotes` (`<= 1000`), `nextActionAt`, `nextActionNote` (`<= 300`), `matterCode` (`<= 40`), `assignedLawyer` (`<= 120`), `contractSigned` (`bool`), `feeQuoted` / `feePaid` (`int`), `billingStatus` (`unquoted`/`quoted`/`partial`/`paid`), `driveUrl` (chỉ nhận link `https://drive.google.com/...` hoặc `https://docs.google.com/...`), `updatedAt`, `updatedBy`.
- **Thời hạn lưu trữ & Cơ chế xóa:**
  - Yêu cầu tư vấn sơ bộ không ký hợp đồng dịch vụ pháp lý: cam kết nội bộ lưu tối đa **24 tháng** kể từ lần liên hệ cuối cùng (phục vụ kiểm tra xung đột lợi ích) hoặc xóa sớm hơn ngay khi nhận được yêu cầu hợp lệ. *Cơ chế vận hành hiện tại:* Cổng `/quan-tri` tích hợp **bộ lọc & cảnh báo đỏ tự động** (`retention_expired`, tính từ `updatedAt || createdAt` đối với hồ sơ `contractSigned != true`) để Luật sư Điều hành rà soát và thực hiện xóa thủ công qua `deleteConsultation` (do đang dùng Firebase Spark plan chưa có scheduled Cloud Function).
  - Hồ sơ vụ việc đã giao kết Hợp đồng dịch vụ pháp lý: lưu theo thời hạn hợp đồng, thời hiệu khởi kiện/giải quyết tranh chấp và quy định lưu trữ hồ sơ luật sư.

### 4. Sơ đồ luồng xử lý dữ liệu (Data Mapping)
1. **Minh bạch trước khi thu thập (`/chinh-sach-bao-mat` & `/dieu-khoan-su-dung`):** Website công bố đầy đủ Chính sách Bảo vệ Dữ liệu Cá nhân và Điều khoản Sử dụng & Miễn trừ Trách nhiệm song ngữ Việt – Anh; phông chữ lưu cục bộ (self-hosted `@fontsource/be-vietnam-pro` & `@fontsource/lora`), không đặt cookie theo dõi quảng cáo và chỉ nạp nhúng Google Maps khi người dùng cuộn tới hoặc chủ động nhấn tải bản đồ ([`src/components/LocationSection.jsx`](../../src/components/LocationSection.jsx)).
2. **Thu thập (Frontend SPA/SSG — Cloudflare Pages `https://hoabestrong.com/` / HTTPS):** Khách hàng truy cập `/lien-he` ([`src/components/ContactPage.jsx`](../../src/components/ContactPage.jsx)), mở xem toàn văn chỉ xem PDF `Thư chấp thuận (Mã HP-PDPL-03/2026)`, tự tay đánh dấu đồng ý (`consent` mặc định `false`, ghi nhận `consentVersion` + `consentAcceptedAt`) và gửi Biểu mẫu.
3. **Làm sạch, kiểm soát chống lạm dụng & bộ nhớ trình duyệt ([`src/utils/security.js`](../../src/utils/security.js)):** Loại bỏ thẻ HTML/ký tự điều khiển (`sanitizeInput`), kiểm tra định dạng SĐT (`isValidPhone`) và email tùy chọn (`isValidEmail`), chặn gửi tự động bằng Honeypot (`botField`) và giới hạn tần suất theo phiên (`cooldown 60s`, tối đa `5` lần/phiên qua `sessionStorage` keys `hp_rate_limit_ts`, `hp_rate_limit_count`, kèm prefill tạm `hp_prefill_*` tự xóa khi đọc). **Không** lưu PII khách hàng vào `localStorage` (`purgeLegacySensitiveStorage` chủ động xóa key cũ `hp_consultations`; `localStorage` chỉ lưu cấu hình phi PII gồm `'site_lang'` và `'hpl_crm_kpi_targets_v1'` trên cổng quản trị).
4. **Truyền tải & Đánh số chứng từ ([`functions/api/submit-consultation.js`](../../functions/api/submit-consultation.js) & Google Cloud Firestore `hoa-partners`):** Truyền tải qua kết nối mã hóa TLS/HTTPS; khi biến môi trường Service Account được cấu hình trên Cloudflare Pages, toàn bộ lượt gửi đi qua endpoint máy chủ `/api/submit-consultation` (xác thực Origin + App Check RS256 JWKS + honeypot trước khi thực thi Firestore REST transaction nguyên tử trên `counters/consent_YYYY`, có fallback sang client transaction khi chưa cấu hình secret); kiểm tra cấu trúc nghiêm ngặt tại tầng máy chủ bằng [`firestore.rules`](../../firestore.rules) (`isValidConsultationCreate` kiểm soát danh sách trường cho phép và khóa bất biến `createdAt`, `consentVersion`, `consentAcceptedAt`, `consentSeq`, `consentNumber`).
5. **Khai thác & Quản trị nội bộ (`/quan-tri` / `/admin`):** Ủy quyền hoàn toàn phía máy chủ thông qua `isAdmin()` trong [`firestore.rules`](../../firestore.rules) (yêu cầu tài khoản Google có custom claim `admin == true` hoặc `email_verified == true` thuộc tài khoản quản trị được cấp phép trong rules; mã nguồn client không chứa danh sách email quản trị). Quản trị viên được phép đọc, cập nhật trạng thái (`new`, `contacted`, `in_progress`, `completed`), phân loại chuyên môn (`practiceArea`), mã vụ việc (`matterCode`), luật sư phụ trách (`assignedLawyer`), trạng thái ký hợp đồng (`contractSigned`), theo dõi thù lao/công nợ, mức độ ưu tiên (`priority`), kiểm tra xung đột (`conflictCheck`), lịch hẹn (`nextActionAt`), thêm `lawyerNotes`, tạo hồ sơ ngoại tuyến (`zalo`, `hotline`, `office` qua `createManualConsultation`), lọc hồ sơ quá hạn 24 tháng (`retention_expired`), xuất CSV 24 cột (`buildConsultationsCsv` chống lỗi CSV Formula Injection + gắn đầy đủ bằng chứng đồng thuận và thông tin vụ việc) hoặc xóa bản ghi.
6. **Thông báo vận hành tức thời (tùy chọn, [`functions/api/notify-telegram.js`](../../functions/api/notify-telegram.js) trên Cloudflare Pages Functions):** Khi `VITE_FIREBASE_APPCHECK_SITE_KEY` được cấu hình khi build và trình duyệt lấy được App Check token, sau khi hồ sơ đã ghi nhận thành công lên Firestore, ứng dụng chỉ gửi siêu dữ liệu tối thiểu (`consentNumber`, `fullName`, `phone`, `email` tùy chọn, `service`, `source`, `lang`) kèm xác thực chữ ký RS256 JWKS `X-Firebase-AppCheck` để báo tin nhắn cho Luật sư Điều hành kèm liên kết `/quan-tri`; trường `notes` (nội dung vụ việc nhạy cảm) **không** được truyền sang Telegram nhằm bảo đảm nguyên tắc giảm thiểu dữ liệu và bí mật nghề nghiệp theo Điều 25 Luật Luật sư.

### 5. Đánh giá rủi ro và biện pháp bảo vệ áp dụng
| Nguy cơ / Tác động tiềm ẩn | Mức độ | Biện pháp giảm thiểu đã & đang áp dụng |
| :--- | :--- | :--- |
| Lộ lọt thông tin vụ việc nhạy cảm qua truy cập trái phép | Cao | Khóa quyền đọc/sửa/xóa toàn bộ collection `consultations` cho tới khi xác thực `isAdmin()` phía máy chủ + `email_verified`; chặn toàn bộ collection khác (`allow read, write: if false`). |
| Không chứng minh được sự đồng ý hợp lệ (Khoản 3 Điều 9) | Cao | Checkbox không tick sẵn; hiển thị toàn văn PDF chỉ xem (`HP-PDPL-03/2026`); ghi nhận trường bất biến `consentSeq`, `consentNumber`, `consentVersion` & `consentAcceptedAt` trong mỗi document Firestore và CSV kiểm toán. |
| Gửi dữ liệu giả mạo, clickjacking, XSS hoặc rò rỉ yêu cầu bên thứ ba | Trung bình | HTTP Security Headers trên Cloudflare Pages ([`public/_headers`](../../public/_headers): `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'`, `font-src 'self' data:`, `HSTS`); `sanitizeInput` lọc HTML/script; không lưu PII khách vào `localStorage`; Google Maps lazy-mount; xuất CSV thoát công thức (`= + - @`); RS256 JWKS kiểm tra token App Check tại `/api/notify-telegram`. |
| Chậm giải quyết yêu cầu rút đồng ý / xóa dữ liệu | Trung bình | Quy trình nội bộ cam kết phản hồi trong **02 ngày làm việc**, xóa/ngừng xử lý thủ công trong **15 ngày** (hoặc **20 ngày** nếu liên quan bên thứ ba) trên trang `/quan-tri`. |

---

## PHẦN III. DỰ THẢO BÁO CÁO ĐÁNH GIÁ TÁC ĐỘNG CHUYỂN DỮ LIỆU CÁ NHÂN XUYÊN BIÊN GIỚI (MẪU SỐ 09)
*(Tham chiếu Phụ lục Nghị định số 356/2025/NĐ-CP — Điều 17 & Điều 18 Nghị định 356/2025/NĐ-CP)*

### 1. Thông tin Bên chuyển dữ liệu & Bên tiếp nhận dữ liệu
- **Bên chuyển dữ liệu (tại Việt Nam):** Công ty Luật TNHH Hoà Quyên (HQVN) — 9/12 Chu Huy Mân, phường Tân An, tỉnh Đắk Lắk.
- **Bên tiếp nhận lưu trữ hạ tầng (ngoài lãnh thổ Việt Nam):** Google LLC (đơn vị cung cấp nền tảng Google Cloud / Firebase) — Mã dự án: `hoa-partners` (`authDomain: hoa-partners.firebaseapp.com`).
  - *Vị trí lưu trữ dữ liệu (Firestore GCP Location):* `[Điền: Kiểm tra tại Firebase Console -> Project Settings -> Default GCP resource location, ví dụ: asia-southeast1 (Singapore) hoặc nam5 (United States)]`
  - *Thỏa thuận xử lý dữ liệu ràng buộc:* Google Cloud Data Processing Addendum (CDPA) & Firebase Data Processing and Security Terms tích hợp trong hợp đồng sử dụng dịch vụ điện toán đám mây của dự án `hoa-partners`.

### 2. Phạm vi, mục đích & luồng chuyển dữ liệu xuyên biên giới
- **Mục đích chuyển:** Chỉ nhằm mục đích lưu trữ an toàn cơ sở dữ liệu trực tuyến phục vụ tiếp nhận yêu cầu đặt lịch tư vấn từ website (`web_contact_form`, `bang_gia:#XX`, `trang_chu:*`, `linh_vuc:*`, `kien_thuc`, `luat_su`), nhập liệu nội bộ từ quản trị viên (`zalo`, `hotline`, `office`) và đồng bộ tức thời cho Luật sư Điều hành thụ lý qua Cổng quản trị (`/quan-tri`). Công ty Luật không bán, không chia sẻ dữ liệu khách hàng cho bên thứ ba thương mại và **không đưa dữ liệu vụ việc vào huấn luyện các mô hình AI công cộng**.
- **Nhóm dữ liệu chuyển ra nước ngoài:** Họ tên, Số điện thoại, Email tùy chọn, Chủ đề / Dịch vụ quan tâm tùy chọn, Tóm tắt nội dung vụ việc, Ngôn ngữ, Nguồn tiếp nhận, Thời điểm gửi, Bằng chứng đồng ý (`consentSeq`, `consentNumber`, `consentVersion`, `consentAcceptedAt`) và các ghi chú xử lý nội bộ trên CRM.
- **Sơ đồ luồng:** Trình duyệt Khách hàng (Việt Nam) $\xrightarrow{\text{HTTPS / TLS 1.3}}$ Cloud Firestore (`hoa-partners`, `[Điền: GCP Region]`) $\xrightarrow{\text{OAuth 2.0 HTTPS}}$ Trình duyệt Luật sư Điều hành tại Việt Nam (`/quan-tri`).

### 3. Cơ chế đồng ý của Chủ thể dữ liệu
- Khách hàng được thông báo công khai tại **Điều 3 mục 3** của `Thư chấp thuận (Mã HP-PDPL-03/2026)` và mục tương ứng trong `/chinh-sach-bao-mat` về việc dữ liệu biểu mẫu trực tuyến lưu trên hạ tầng Google Firebase / Google Cloud đặt máy chủ ngoài lãnh thổ Việt Nam.
- Ngoài ra, **Điều 2** của Thư chấp thuận nêu rõ lựa chọn thay thế không chuyển dữ liệu qua biểu mẫu cloud: Khách hàng có thể gọi trực tiếp Hotline **098.888.6447** hoặc đến trực tiếp Trụ sở/Văn phòng đại diện.

### 4. Đánh giá rủi ro xuyên biên giới & Biện pháp bảo vệ
- **Rủi ro:** Độ trễ hoặc gián đoạn kết nối quốc tế; nguy cơ phụ thuộc hạ tầng nhà cung cấp đám mây nước ngoài; yêu cầu tiếp cận từ cơ quan tài phán nước ngoài (nếu có).
- **Biện pháp bảo vệ:**
  1. Dữ liệu trên Cloud Firestore được Google mã hóa mặc định khi truyền tải (in-transit TLS) và khi lưu trữ (at-rest AES-256).
  2. Hạn chế tối đa lượng dữ liệu đẩy lên cloud (nguyên tắc tối thiểu hóa — biểu mẫu web chỉ thu Họ tên, SĐT, Email tùy chọn và Tóm tắt ngắn; chứng cứ, CCCD, Sổ đỏ, hồ sơ bệnh án chỉ tiếp nhận trực tiếp sau khi ký hợp đồng).
  3. Toàn bộ quyền quản trị Firebase Console và `/quan-tri` giới hạn cho tài khoản xác thực đa lớp (2FA) đáp ứng điều kiện `isAdmin()` trên [`firestore.rules`](../../firestore.rules).
  4. Thực hiện xóa bản ghi ngay trên Cloud Firestore tại `/quan-tri` khi hết mục đích xử lý hoặc khi có yêu cầu rút đồng ý/xóa dữ liệu hợp lệ.

---

## PHẦN IV. QUY TRÌNH ỨNG PHÓ SỰ CỐ 72 GIỜ (MẪU SỐ 08) & CHECKLIST THỰC THI

### 1. Quy trình xử lý khi phát hiện vi phạm / lộ lọt dữ liệu (Điều 23 Luật 91/2025 & Điều 29 NĐ 356/2025)
1. **0 – 4 giờ đầu (Cô lập sự cố):**
   - Thu hồi phiên đăng nhập quản trị, kiểm tra log truy cập bất thường trên Firebase Console / Google Account.
   - Đổi mật khẩu, thu hồi quyền custom claim / cập nhật danh sách trong [`firestore.rules`](../../firestore.rules) hoặc tạm khóa `allow read, write: if false;` nếu phát hiện lỗ hổng cấu hình.
2. **4 – 48 giờ (Đánh giá phạm vi & khắc phục):**
   - Thống kê số lượng hồ sơ tư vấn và loại dữ liệu cá nhân (cơ bản/nhạy cảm) bị ảnh hưởng; lập biên bản ghi nhận nguyên nhân và biện pháp khắc phục kỹ thuật.
3. **Chậm nhất 72 giờ kể từ khi phát hiện (Báo cáo bắt buộc):**
   - Lập **Thông báo vi phạm quy định về bảo vệ dữ liệu cá nhân theo Mẫu số 08** (kèm thời gian, địa điểm, loại dữ liệu bị ảnh hưởng, hậu quả dự kiến, đầu mối liên hệ Luật sư Võ Văn Hoà và biện pháp khắc phục đã triển khai).
   - Gửi **Mẫu số 08** tới Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao (**A05 — Bộ Công an**) hoặc qua Cổng thông tin quốc gia về bảo vệ dữ liệu cá nhân.
   - Thông báo trực tiếp cho Chủ thể dữ liệu bị ảnh hưởng qua số điện thoại/email đã cung cấp theo đúng quy định.

### 2. Checklist hoàn tất thủ tục pháp lý (Dành cho Luật sư Điều hành)
- [ ] **Bước 1 (Kiểm tra vùng máy chủ):** Đăng nhập [Firebase Console](https://console.firebase.google.com/) $\rightarrow$ chọn dự án `hoa-partners` $\rightarrow$ *Project Settings* $\rightarrow$ ghi nhận chính xác **Default GCP resource location** điền vào Phần III mục 1 ở trên.
- [ ] **Bước 2 (Điền số Giấy ĐKHĐ & Tải CDPA):** Điền chính xác số Giấy Đăng ký hoạt động do Sở Tư pháp cấp vào Phần II mục 1 và lưu bản PDF *Google Cloud Data Processing Addendum (CDPA)* của tài khoản Google Workspace / Firebase làm tài liệu đính kèm bắt buộc của Hồ sơ Mẫu số 09 & Mẫu số 10.
- [ ] **Bước 3 (Ký ban hành & Lưu giữ / Nộp Cục A05):**
  - Hoàn thiện các phần `[Điền: ...]` theo mẫu chuẩn **Mẫu số 09** và **Mẫu số 10** ban hành kèm Phụ lục Nghị định 356/2025/NĐ-CP.
  - Ký đóng dấu **Công ty Luật TNHH Hoà Quyên**, lưu trữ sẵn 01 bộ tại Trụ sở chính (đáp ứng thanh tra/kiểm tra) và gửi thông báo nộp hồ sơ (theo Mẫu số 01a kèm hồ sơ chuyển dữ liệu xuyên biên giới) tới **Cục A05 — Bộ Công an** trong thời hạn **60 ngày** theo Điều 18 Nghị định 356/2025/NĐ-CP (qua Cổng thông tin quốc gia về BVDLCN hoặc nộp trực tiếp/bưu chính).

### 3. Triển khai kỹ thuật Firestore Security Rules
Sau khi rà soát [`firestore.rules`](../../firestore.rules), chạy lệnh sau từ thư mục gốc `hoa-partners-lawfirm` trên máy có đăng nhập Firebase CLI (`firebase login`):

```bash
npx firebase-tools deploy --only firestore:rules
```
