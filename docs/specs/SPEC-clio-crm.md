# Spec: HQVN Legal CRM (Clio Grow + Clio Manage Style)

> **Trạng thái:** Chờ duyệt (Phase 0 Capability Map + Phase 1 Specify — chưa viết code triển khai)  
> **Phạm vi:** Nâng cấp `/quan-tri/` thành CRM chuẩn mô hình Clio (Nhận Lead → Chuyển thành Khách hàng & Vụ việc → Công việc & Lịch tòa → Thu phí nhiều đợt) trên hạ tầng **0đ/tháng**.

---

## 1. Objective & Approved Design Decisions

Xây dựng hệ thống quản trị hành nghề luật sư gọn, thoáng mắt theo chuẩn Clio trên `/quan-tri/`, đồng bộ chặt chẽ với luồng tiếp nhận khách từ `hoabestrong.com/lien-he/` và bảo toàn toàn bộ bằng chứng chấp thuận PDPL.

**9 quyết định đã chốt qua `/grill-me`:**
1. **Phạm vi:** Kết hợp lõi **Clio Grow + Clio Manage** trong duy nhất ứng dụng `/quan-tri/`.
2. **Hạ tầng (0đ/tháng):** Giữ **Firebase Spark** (tách chuẩn hóa các collection `consultations`, `contacts`, `matters`, `tasks`, `payments`, `activities`) + **Cloudflare Pages Free** + **Cloudflare Zero Trust Access**.
3. **Người dùng & quyền:** 1 tài khoản điều hành chính (`gautamahoa@gmail.com`) + trường gán tên Luật sư/Trợ lý trên từng vụ việc và công việc (thiết kế schema sẵn sàng mở rộng đa vai trò sau này).
4. **Dữ liệu Vụ việc & Xung đột:** Tách rõ Lead (`consultations`) → bấm 1 nút **"Chuyển thành Vụ việc"** tạo đồng bộ `Contact` + `Matter` kèm đặc thù tố tụng Việt Nam (*Bên đối phương*, *Tòa án / Cơ quan thụ lý*, *Số thụ lý*, *Giai đoạn tố tụng*, *Check xung đột*).
5. **Công việc & Lịch tòa:** Tab Công việc/Lịch tòa theo từng vụ việc + trang **Lịch & Việc** toàn văn phòng (Quá hạn / Hôm nay / 7 ngày / Lịch tháng) + nút tải file `.ics` đưa thẳng vào Apple Calendar / Google Calendar (0đ).
6. **Tài chính & Thu phí:** Quản lý nhiều **Đợt thanh toán** (kèm ngày hẹn thu, trạng thái, chi phí tạm ứng/tố tụng) + mẫu **Giấy đề nghị thanh toán** in/lưu PDF chuẩn HQVN.
7. **Giao diện & điều hướng:** Sidebar xanh navy thương hiệu HQVN (`#0F2144`) gồm 6 mục gọn (`Tổng quan`, `Leads`, `Vụ việc`, `Danh bạ`, `Lịch & Việc`, `Tài chính`) + bấm vào 1 Vụ việc mở trang chi tiết toàn màn hình gồm 5 tab.
8. **Tài liệu:** 1 link **Thư mục Google Drive chính** + danh sách link tài liệu gắn nhãn (*Hợp đồng*, *Đơn khởi kiện*, *Bản án*, *Ủy quyền*, *Khác* — chỉ chấp nhận HTTPS `drive.google.com` / `docs.google.com`, chi phí 0đ).
9. **Nhịp triển khai:** Cuốn chiếu **3 Đợt**, mỗi đợt đều chạy đủ TDD + kiểm chứng trước khi sang đợt kế tiếp.

---

## 2. Capability Map & 3-Phase Build Order (Phase 0)

| Module ID | Trách nhiệm | Phụ thuộc | Đợt |
|---|---|---|---|
| `firestore-schema` | Rules & contracts cho `contacts`, `matters`, `tasks`, `payments`, `activities`; bảo toàn bất biến `consultations` & PDPL | — | Đợt 1 |
| `clio-shell` | Khung 6 mục Sidebar Navy HQVN, điều hướng Toàn màn hình trang Vụ việc (5 tab), hỗ trợ Light/Dark & Mobile | — | Đợt 1 |
| `leads-intake` | Quản lý Lead từ web/Zalo/Hotline/VP, check trùng/xung đột sơ bộ, chuyển đổi atomic sang Contact + Matter | `firestore-schema`, `clio-shell` | Đợt 1 |
| `contacts-conflict` | Danh bạ khách hàng & bên liên quan chuẩn hóa, tìm kiếm xung đột lợi ích toàn văn phòng (theo tên/SĐT/bên đối phương) | `firestore-schema`, `clio-shell` | Đợt 1 |
| `matters-core` | Hồ sơ Vụ việc (tố tụng VN, mã `YYYY-<MÃ>-NNN`, giai đoạn, Drive folder + doc links, Nhật ký hoạt động) | `firestore-schema`, `contacts-conflict`, `clio-shell` | Đợt 1 |
| `tasks-calendar` | Công việc & Lịch phiên tòa/hạn chót trong Matter + Lịch văn phòng (Quá hạn/Hôm nay/7 ngày/Tháng) + xuất `.ics` | `matters-core` | Đợt 2 |
| `billing-invoices` | Đợt thanh toán, chi phí tạm ứng, theo dõi công nợ quá hạn & mẫu in Giấy đề nghị thanh toán HQVN | `matters-core`, `contacts-conflict` | Đợt 3 |

**Thứ tự build bắt buộc (không vòng lặp):**
- **Đợt 1 (Nền tảng Clio + Vụ việc):** `firestore-schema` → `clio-shell` + `contacts-conflict` + `leads-intake` → `matters-core`
- **Đợt 2 (Lịch tòa & Thời hiệu):** `tasks-calendar` (cập nhật thêm thẻ Lịch tòa hôm nay/7 ngày lên `Tổng quan`)
- **Đợt 3 (Tài chính & Đề nghị thanh toán):** `billing-invoices` (tự động tổng hợp Đã thu / Công nợ lên `Tổng quan` & tab Tài chính)

---

## 3. Tech Stack, Commands & Project Structure

- **Stack:** React `^19.0.0`, Vite `^8.2.0`, Tailwind CSS `^3.4.1`, Firebase JS SDK `^13.2.0`, Node.js ESM (`>=22`, `node --test`). Không cài thêm npm package mới cho toàn bộ 3 đợt.
- **Commands:**
  - Dev: `npm run dev`
  - Unit & Integration tests: `npm test` (tự quét `**/*.test.{js,mjs}`)
  - Behavioral Firestore Rules tests: `npm run test:rules` (`node scripts/verify-firestore-rules.mjs`)
  - Full Build Gate: `npm run build` (`npm test && vite build && node scripts/prerender.mjs`)
  - CRM Standalone Prototype: `npm run prototype:crm`
- **Project Structure:**
  - `firestore.rules` → Rules bảo mật (bắt buộc sửa qua subagent `firestore-rules-author`)
  - `scripts/verify-firestore-rules.mjs` → Test hành vi rules bằng Google Firebase Rules `:test` API
  - `src/services/consultations.js`, `src/services/crmEntities.js` (dự kiến cho `contacts`, `matters`, `tasks`, `payments`, `activities`) → Giao tiếp Firestore + validate biên
  - `src/utils/crm.js`, `src/utils/crmKpi.js`, `src/utils/ics.js` (Đợt 2), `src/utils/crmBilling.js` (Đợt 3) → Logic thuần + `*.test.js` đi kèm
  - `src/components/crm/` → UI CRM trên desktop & mobile

---

## 4. Data Model Contracts (Firestore)

- **`consultations/{leadId}` (Leads — giữ nguyên schema hiện tại + tương thích ngược):**
  - Thêm tối đa 2 trường optional khi chuyển đổi: `convertedMatterId` (`string <= 128`), `convertedContactId` (`string <= 128`), `convertedAt` (`timestamp | string`).
  - Toàn bộ trường PDPL (`consentVersion`, `consentAcceptedAt`, `consentSeq`, `consentNumber`) và `createdAt` giữ bất biến tuyệt đối.
- **`contacts/{contactId}` (Danh bạ):**
  - `fullName` (`string 1..150`), `phone` (`string 5..25`), `normalizedPhone` (`string`), `email` (`<= 150`), `type` (`'client' | 'opposing' | 'witness' | 'other'`), `idNumber` (`string <= 30`, CCCD/MST tùy chọn), `address` (`<= 300`), `notes` (`<= 2000`), `createdAt`, `updatedAt`, `updatedBy`.
- **`matters/{matterId}` (Hồ sơ vụ việc):**
  - `matterCode` (`1..40`, vd `2026-DD-001`), `title` (`1..200`), `contactId` (`string 1..128`), `contactName` (`1..150`), `leadId` (`string <= 128`), `practiceArea` (`'litigation' | 'real-estate' | 'inheritance' | 'contract' | 'family' | 'tort' | ''`), `status` (`'open' | 'pending' | 'closed'`), `stage` (`'intake' | 'pre_litigation' | 'first_instance' | 'appeal' | 'execution' | 'closed'`), `assignedLawyer` (`<= 120`), `opposingParty` (`<= 200`), `courtName` (`<= 200`), `docketNumber` (`<= 80`), `conflictCheck` (`'pending' | 'clear' | 'conflict'`), `contractSigned` (`bool`), `feeQuoted` (`int 0..100000000000`), `driveFolderUrl` (`''` hoặc HTTPS Google Drive/Docs `<= 300`), `docLinks` (`list <= 30` map `{ label, url, category }`), `createdAt`, `updatedAt`, `updatedBy`.
- **`tasks/{taskId}` (Đợt 2 — Công việc & Lịch tòa):**
  - `matterId`, `matterCode`, `title` (`1..200`), `kind` (`'task' | 'hearing' | 'deadline' | 'meeting'`), `dueAt` (`ISO string | timestamp`), `location` (`<= 200`, tên Tòa án/phòng xử), `assignee` (`<= 120`), `status` (`'todo' | 'done'`), `priority` (`'normal' | 'high' | 'urgent'`), `createdAt`, `updatedAt`, `updatedBy`.
- **`payments/{paymentId}` (Đợt 3 — Đợt thanh toán & Tạm ứng):**
  - `matterId`, `matterCode`, `kind` (`'fee' | 'expense'`), `label` (`1..150`, vd `Đợt 1 - Ký HĐ`), `amount` (`int 0..100000000000`), `dueDate` (`<= 50`), `paidAt` (`<= 50`), `status` (`'unpaid' | 'paid'`), `method` (`'bank_transfer' | 'cash' | 'other'`), `notes` (`<= 500`), `createdAt`, `updatedAt`, `updatedBy`.
- **`activities/{activityId}` (Nhật ký xử lý vụ việc):**
  - `matterId`, `type` (`'note' | 'call' | 'email' | 'hearing' | 'status_change' | 'billing' | 'system'`), `summary` (`1..2000`), `occurredAt`, `actor` (`<= 150`), `createdAt`.

---

## 5. Code Style & Testing Strategy

- **Code style:** Pure functions tách khỏi UI React để kiểm thử không cần DOM; dùng early return, `try/catch` rõ ràng ở biên Firestore; sanitize toàn bộ input chữ trước khi ghi và validate link HTTPS Google Drive/Docs.
  ```js
  // Pure converter kept out of React components so node --test covers it cleanly
  export function deriveMatterFromLead(lead, { matterCode, contactId }) {
    if (!lead?.fullName || !contactId) throw createValidationError('Missing lead or contact');
    return {
      matterCode,
      title: `${lead.fullName} — ${lead.service || 'Tư vấn pháp lý'}`,
      contactId,
      leadId: lead.id || '',
      status: 'open',
      stage: 'intake',
    };
  }
  ```
- **Testing strategy:**
  - Mọi helper thuần mới (`crmEntities` validation, conflict matching, `.ics` RFC 5545 generator, billing installment rollup) đều viết bằng TDD **RED → GREEN** trong `src/utils/*.test.js`.
  - Mọi collection mới trong `firestore.rules` bắt buộc có test `ALLOW`/`DENY` tương ứng trong `scripts/verify-firestore-rules.mjs` và pass `100%` qua `npm run test:rules`.
  - Mỗi đợt kết thúc bằng `npm run build` (`npm test` + Vite + prerender) và deploy kiểm chứng thực tế.

---

## 6. Boundaries

- **Always do:** Giữ nguyên web công khai (`hoabestrong.com`), `/lien-he/`, `/api/submit-consultation`, và tính năng lưu/tải Thư chấp thuận PDPL không suy giảm; giữ toàn bộ chi phí vận hành 0đ; giữ nút **"Chuyển thành Vụ việc"** idempotent (không tạo trùng 2 Matter cho 1 Lead).
- **Ask first:** Bất kỳ thay đổi nào cần nâng gói Blaze/tính phí, cài thêm thư viện npm mới, thay đổi luồng đăng nhập Zero Trust Access, hoặc migrate/xóa dữ liệu `consultations` cũ trong production DB.
- **Never do:** Không sửa `firestore.rules` trực tiếp mà không gọi subagent `firestore-rules-author`; không cho phép visitor chưa đăng nhập đọc/ghi `contacts`, `matters`, `tasks`, `payments`, `activities`; không commit bí mật hay để lộ dữ liệu khách hàng trong test/URL.

---

## 7. Success Criteria (Testable Acceptance per Đợt)

### Đợt 1 — Khung Clio + Leads + Danh bạ + Vụ việc + Tài liệu & Nhật ký
- [ ] `firestore.rules` cập nhật đủ rules cho `contacts`, `matters`, `activities` + `converted*` trên `consultations` và pass `100%` trên `npm run test:rules`.
- [ ] Giao diện `/quan-tri/` dùng Sidebar Navy HQVN 6 mục; trang `Tổng quan` giữ gọn 4 thẻ + dải cảnh báo + nút xem chi tiết.
- [ ] Từ 1 Lead trên `Leads`, bấm **"Chuyển thành Vụ việc"** tạo 1 `Contact` + 1 `Matter` atomically (hoặc tái sử dụng `Contact` theo SĐT chuẩn hóa), đánh dấu Lead đã chuyển và chặn chuyển trùng lần 2.
- [ ] Bấm vào bất kỳ `Matter` nào mở trang chi tiết toàn màn hình gồm 5 tab (**Tổng quan vụ việc**, **Tài liệu Drive**, **Nhật ký xử lý**, **Công việc & Lịch** [placeholder cho Đợt 2], **Thu phí** [liên kết Đợt 3]).
- [ ] Thanh tìm kiếm toàn cục tìm được trùng khớp cả Khách hàng lẫn Bên đối phương (`opposingParty`) để kiểm tra xung đột lợi ích.
- [ ] `npm run build` (bao gồm `npm test`) pass `100%`; dữ liệu `consultations` cũ trước đó vẫn xem/sửa bình thường ở mục `Leads`.

### Đợt 2 — Công việc, Lịch tòa & Xuất `.ics`
- [ ] Tạo/sửa/đóng Công việc & Lịch tòa trong tab **Công việc & Lịch** của từng Matter và ở màn hình **Lịch & Việc** toàn văn phòng (chia rõ *Quá hạn / Hôm nay / 7 ngày / Lịch tháng*).
- [ ] Bấm xuất `.ics` tạo chuỗi `BEGIN:VCALENDAR...BEGIN:VEVENT...END:VCALENDAR` chuẩn múi giờ `Asia/Ho_Chi_Minh`, có unit test xác nhận escape ký tự và thời gian GMT+7.
- [ ] Mục `Tổng quan` hiển thị thẻ nhắc phiên tòa / hạn chót trong 7 ngày tới; `npm run test:rules` & `npm run build` pass `100%`.

### Đợt 3 — Thu phí nhiều đợt & Giấy đề nghị thanh toán
- [ ] Ghi nhận nhiều đợt thanh toán (`fee`) và chi phí tạm ứng (`expense`) theo từng Matter; tự động cập nhật `Đã thu` / `Còn phải thu` mà không cần sửa tay tổng tiền.
- [ ] Bấm **"In Đề nghị thanh toán"** mở bản in A4 chuẩn HQVN gồm thông tin Khách hàng, Mã vụ việc, các đợt đã thu/cần thu và thông tin chuyển khoản.
- [ ] Mục `Tài chính` liệt kê toàn bộ công nợ sắp tới hạn / quá hạn và lọc 1 chạm; `npm run test:rules` & `npm run build` pass `100%`.

---

## 8. Open Questions (Cần xác nhận trước hoặc trong Đợt 3)
1. **Dữ liệu hiện có trong Firestore (`consultations`):** Có cần giữ nguyên ở tab `Leads` để bạn tự chọn hồ sơ nào bấm *"Chuyển thành Vụ việc"* (an toàn nhất, không tự sinh Matter ảo), hay muốn thêm nút *"Chuyển hàng loạt các hồ sơ Đang thụ lý/Đã hoàn tất"*? *(Mặc định Đợt 1: chuyển từng hồ sơ theo ý bạn để đảm bảo sạch dữ liệu).*
2. **Thông tin tài khoản ngân hàng HQVN trên Giấy đề nghị thanh toán (Đợt 3):** Tên chủ TK, số TK, chi nhánh ngân hàng sẽ chốt ngay khi bắt đầu Đợt 3.
