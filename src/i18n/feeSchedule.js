export { FEE_HOMEPAGE_GROUPS } from './feeHomepageGroups.js';

export const FEE_CATEGORIES = [
  { id: 'all', label: { vi: 'Tất cả (10)', en: 'All (10)' } },
  { id: 'advisory', label: { vi: 'Tư vấn & Soạn thảo (3)', en: 'Advisory & Drafting (3)' } },
  { id: 'representation', label: { vi: 'Đại diện Ngoài tố tụng (4)', en: 'Pre-Litigation & Representation (4)' } },
  { id: 'litigation', label: { vi: 'Tranh tụng & Thi hành án (3)', en: 'Litigation & Enforcement (3)' } },
];

export const FEE_SCHEDULE_ITEMS = [
  // Nhóm 1: Tư vấn & Soạn thảo (3 mục)
  {
    stt: 1,
    category: 'advisory',
    service: {
      vi: 'Tư vấn trực tiếp với Luật sư',
      en: 'Direct Consultation with Attorney',
    },
    fee: {
      vi: '1.000.000 – 2.000.000',
      en: '1,000,000 – 2,000,000',
    },
    note: {
      vi: 'Tư vấn pháp luật Dân sự tối đa 60 phút (phần quá thời lượng tính theo block 30 phút). Khấu trừ 100% khi ký Hợp đồng dịch vụ pháp lý; hỗ trợ sàng lọc sơ bộ ban đầu qua điện thoại/Zalo.',
      en: 'Civil Law consultation up to 60 minutes per session (overtime billed in 30-minute blocks). Credited 100% upon signing a Legal Service Contract; includes initial phone/Zalo intake screening.',
    },
  },
  {
    stt: 2,
    category: 'advisory',
    service: {
      vi: 'Soạn thảo & Rà soát đơn từ, hợp đồng, di chúc',
      en: 'Drafting & Reviewing Pleadings, Contracts & Wills',
    },
    fee: {
      vi: '1.000.000 – 8.000.000',
      en: '1,000,000 – 8,000,000',
    },
    note: {
      vi: 'Đơn khiếu nại, khởi kiện, kháng cáo và bản tự bảo vệ: 1–5 triệu đồng; Hợp đồng dân sự (đặt cọc, chuyển nhượng, vay, thế chấp), di chúc và văn bản phân chia tài sản: 2–8 triệu đồng. Chưa gồm phí công chứng, dịch thuật và phụ phí ngoài trụ sở nếu có.',
      en: 'Complaints, claims, appeals, and defense briefs: 1–5 million VND; civil contracts (deposit, property transfer, loan, security), wills, and asset division deeds: 2–8 million VND. Excludes notarization, translation, and off-site fees if requested.',
    },
  },
  {
    stt: 3,
    category: 'advisory',
    service: {
      vi: 'Thẩm định hồ sơ & Thư tư vấn bằng văn bản',
      en: 'Written Legal Opinion & Case Assessment',
    },
    fee: {
      vi: '3.000.000 – 15.000.000',
      en: '3,000,000 – 15,000,000',
    },
    note: {
      vi: 'Từ 3–5 triệu đồng cho thẩm định hồ sơ sơ bộ và 8–15 triệu đồng cho Thư tư vấn bằng văn bản (Legal Opinion) đánh giá toàn diện rủi ro, xác suất thắng kiện và lộ trình giải quyết; được khấu trừ khi ký Hợp đồng tố tụng.',
      en: '3–5 million VND for initial dossier assessment and 8–15 million VND for a comprehensive written Legal Opinion evaluating risks, litigation odds, and roadmap; credited upon signing a litigation contract.',
    },
  },

  // Nhóm 2: Đại diện Ngoài tố tụng (4 mục)
  {
    stt: 4,
    category: 'representation',
    service: {
      vi: 'Thủ tục Ly hôn thuận tình',
      en: 'Uncontested Mutual Divorce',
    },
    fee: {
      vi: '6.000.000 – 12.000.000',
      en: '6,000,000 – 12,000,000',
    },
    note: {
      vi: 'Áp dụng cho ly hôn thuận tình không tranh chấp tài sản lớn, đã gồm thỏa thuận nuôi con rõ ràng và soạn trọn bộ hồ sơ, bảo mật tuyệt đối (chưa gồm lệ phí Tòa án 300.000 VNĐ theo Nghị quyết 326).',
      en: 'Covers uncontested mutual divorce without major asset disputes, including agreed child custody and complete filing preparation under strict confidentiality (excludes 300,000 VND statutory court fee under Res. 326).',
    },
  },
  {
    stt: 5,
    category: 'representation',
    service: {
      vi: 'Khai nhận thừa kế & Sang tên, cấp đổi Sổ đỏ',
      en: 'Inheritance Probate & Land Title Transfer',
    },
    fee: {
      vi: '10.000.000 – 35.000.000',
      en: '10,000,000 – 35,000,000',
    },
    note: {
      vi: 'Gồm phạm vi chỉ sang tên hoặc trọn gói khai nhận di sản + sang tên tại Đắk Lắk và TP.HCM (hồ sơ có yếu tố nước ngoài báo phí riêng theo thực tế). Chưa gồm thuế, lệ phí trước bạ, đo đạc, công chứng, Apostille và dịch thuật.',
      en: 'Covers title transfer alone or bundled probate + title transfer in Dak Lak and HCMC (cross-border dossiers quoted separately by scope). Excludes taxes, stamp duty, survey, notary, Apostille, and translation fees.',
    },
  },
  {
    stt: 6,
    category: 'representation',
    service: {
      vi: 'Đại diện hòa giải, đàm phán, thu hồi nợ & thu thập chứng cứ',
      en: 'Mediation, Negotiation, Debt Recovery & Evidence Collection',
    },
    fee: {
      vi: '5.000.000 – 20.000.000',
      en: '5,000,000 – 20,000,000',
    },
    note: {
      vi: 'Từ 5 triệu đồng cho đại diện 01 phiên hòa giải đất đai tại UBND xã/phường; 8–20 triệu đồng cho đàm phán, thu hồi nợ, trích lục hồ sơ địa chính và phối hợp lập vi bằng tại Đắk Lắk – TP.HCM (lệ phí nhà nước và phí Thừa phát lại tính riêng).',
      en: 'From 5 million VND for single-session communal land mediation; 8–20 million VND for negotiation, pre-suit debt recovery, cadastral extracts, and bailiff coordination in Dak Lak & HCMC (government and bailiff fees billed separately).',
    },
  },
  {
    stt: 7,
    category: 'representation',
    service: {
      vi: 'Cố vấn pháp lý thường xuyên cho Gia đình & Doanh nghiệp',
      en: 'Ongoing Legal Retainer for Families & Businesses',
    },
    fee: {
      vi: '8.000.000 – 16.000.000',
      en: '8,000,000 – 16,000,000',
    },
    unit: {
      vi: '/tháng',
      en: '/month',
    },
    note: {
      vi: 'Kiểm soát hợp đồng dân sự, công nợ và tài sản theo định mức tham chiếu 8–12 giờ luật sư/tháng (có gói linh hoạt cho gia đình, hộ kinh doanh tại TP.HCM – Đắk Lắk); được ưu đãi giảm phí khi phát sinh án tố tụng.',
      en: 'Monthly retainer covering civil contracts, debt, and assets at a 8–12 attorney-hour reference allocation (flexible packages for families and businesses in HCMC & Dak Lak); includes preferred discounts for subsequent litigation.',
    },
  },

  // Nhóm 3: Tranh tụng & Thi hành án (3 mục)
  {
    stt: 8,
    category: 'litigation',
    service: {
      vi: 'Tranh tụng Dân sự, Hợp đồng, Bồi thường & Ly hôn đơn phương',
      en: 'Civil, Contract, Damages & Contested Divorce Litigation',
    },
    fee: {
      vi: 'Từ 20.000.000',
      en: 'From 20,000,000',
    },
    note: {
      vi: 'Tính cho 01 cấp xét xử sơ thẩm đối với tranh chấp vay nợ, đặt cọc, mua bán, bồi thường ngoài hợp đồng (theo Nghị quyết 02/2022/NQ-HĐTP) và ly hôn đơn phương có tranh chấp nuôi con/tài sản; có thể chọn phí cố định hoặc phí cơ sở + % kết quả theo Điều 55 Luật Luật sư.',
      en: 'Covers one first-instance court stage for loans, deposits, sales, non-contractual damages (under Res. 02/2022/NQ-HDTP), and contested divorce/custody/property disputes; fixed fee or base fee + success % under Art. 55.',
    },
  },
  {
    stt: 9,
    category: 'litigation',
    service: {
      vi: 'Tranh tụng Đất đai, Thừa kế, Phúc thẩm & Hành chính đất đai',
      en: 'Land, Inheritance, Appellate & Land Administrative Litigation',
    },
    fee: {
      vi: 'Từ 25.000.000',
      en: 'From 25,000,000',
    },
    note: {
      vi: 'Áp dụng cho 01 cấp xét xử tranh chấp ranh giới, đòi nhà đất, chia di sản thừa kế, kháng cáo phúc thẩm, giám đốc thẩm và khởi kiện hành chính đất đai (ưu đãi giảm 30%–40% phí phúc thẩm nếu đã tham gia từ sơ thẩm). Chưa gồm án phí NQ 326, đo đạc và định giá.',
      en: 'Covers one court instance for boundary, property restitution, inheritance partition, appellate, cassation, and land administrative suits (30%–40% appellate discount when retained since first instance). Excludes Res. 326 court fees, survey, and appraisal.',
    },
  },
  {
    stt: 10,
    category: 'litigation',
    service: {
      vi: 'Đại diện Thi hành án dân sự & Các vụ việc theo yêu cầu',
      en: 'Civil Judgment Enforcement & Other Civil Matters',
    },
    fee: {
      vi: 'Theo thỏa thuận',
      en: 'By Agreement',
    },
    note: {
      vi: 'Mức tham chiếu khởi điểm từ 10.000.000 VNĐ cho đôn đốc thi hành án cơ bản hoặc phí cố định + % giá trị thu hồi thực tế ghi trong Hợp đồng (tách riêng phí thi hành án nộp Nhà nước). Các vụ việc dân sự đặc thù khác báo phí minh bạch bằng văn bản khi tiếp nhận.',
      en: 'Reference floor from 10,000,000 VND for basic enforcement follow-up or fixed fee + % of actual recovery stated in Contract (statutory enforcement fees excluded). Other specialized civil matters quoted transparently in writing at intake.',
    },
  },
];
