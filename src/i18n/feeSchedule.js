export { FEE_HOMEPAGE_GROUPS } from './feeHomepageGroups.js';

export const FEE_CATEGORIES = [
  { id: 'all', label: { vi: 'Tất cả (10)', en: 'All (10)' } },
  { id: 'advisory', label: { vi: 'Tư vấn & Soạn thảo (3)', en: 'Advisory & Drafting (3)' } },
  { id: 'representation', label: { vi: 'Đại diện Ngoài tố tụng (4)', en: 'Pre-Litigation & Representation (4)' } },
  { id: 'litigation', label: { vi: 'Tranh tụng & Thi hành án (3)', en: 'Litigation & Enforcement (3)' } },
];

// shortcut: reusing 3 studio visuals across 10 cards while image quota resets, replace with 10 unique assets when quota is available
export const FEE_SCHEDULE_ITEMS = [
  // Nhóm 1: Tư vấn & Soạn thảo (3 mục)
  {
    stt: 1,
    category: 'advisory',
    image: '/fee-cards/fee-01-consultation.webp',
    service: {
      vi: 'Tư vấn trực tiếp với Luật sư',
      en: 'Direct Consultation with Attorney',
    },
    fee: {
      vi: 'Từ 1.000.000',
      en: 'From 1,000,000',
    },
    note: {
      vi: 'Phiên tối đa 60 phút. Khấu trừ 100% khi ký Hợp đồng dịch vụ pháp lý.',
      en: 'Up to 60 minutes per session. 100% credited upon signing a Legal Service Contract.',
    },
  },
  {
    stt: 2,
    category: 'advisory',
    image: '/fee-cards/fee-02-drafting.webp',
    service: {
      vi: 'Soạn thảo & Rà soát đơn từ, hợp đồng, di chúc',
      en: 'Drafting & Reviewing Pleadings, Contracts & Wills',
    },
    fee: {
      vi: 'Từ 1.000.000',
      en: 'From 1,000,000',
    },
    note: {
      vi: 'Đơn khởi kiện, khiếu nại từ 1 triệu; hợp đồng dân sự, di chúc từ 2 triệu.',
      en: 'Pleadings and appeals from 1M VND; civil contracts and wills from 2M VND.',
    },
  },
  {
    stt: 3,
    category: 'advisory',
    image: '/fee-cards/fee-01-consultation.webp',
    service: {
      vi: 'Thẩm định hồ sơ & Thư tư vấn bằng văn bản',
      en: 'Written Legal Opinion & Case Assessment',
    },
    fee: {
      vi: 'Từ 3.000.000',
      en: 'From 3,000,000',
    },
    note: {
      vi: 'Đánh giá rủi ro, xác suất thắng kiện và lộ trình xử lý bằng văn bản.',
      en: 'Written assessment of legal risks, litigation odds, and case strategy.',
    },
  },

  // Nhóm 2: Đại diện Ngoài tố tụng (4 mục)
  {
    stt: 4,
    category: 'representation',
    image: '/fee-cards/fee-02-drafting.webp',
    service: {
      vi: 'Thủ tục Ly hôn thuận tình',
      en: 'Uncontested Mutual Divorce',
    },
    fee: {
      vi: 'Từ 6.000.000',
      en: 'From 6,000,000',
    },
    note: {
      vi: 'Soạn trọn bộ hồ sơ không tranh chấp tài sản lớn, bảo mật tuyệt đối.',
      en: 'Complete filing for uncontested divorce with strict confidentiality.',
    },
  },
  {
    stt: 5,
    category: 'representation',
    image: '/fee-cards/fee-05-inheritance-land.webp',
    service: {
      vi: 'Khai nhận thừa kế & Sang tên, cấp đổi Sổ đỏ',
      en: 'Inheritance Probate & Land Title Transfer',
    },
    fee: {
      vi: 'Từ 10.000.000',
      en: 'From 10,000,000',
    },
    note: {
      vi: 'Hỗ trợ sang tên hoặc trọn gói khai nhận di sản tại Đắk Lắk và TP.HCM.',
      en: 'Title transfer or bundled inheritance probate in Dak Lak and HCMC.',
    },
  },
  {
    stt: 6,
    category: 'representation',
    image: '/fee-cards/fee-01-consultation.webp',
    service: {
      vi: 'Đại diện hòa giải, đàm phán, thu hồi nợ & thu thập chứng cứ',
      en: 'Mediation, Negotiation, Debt Recovery & Evidence Collection',
    },
    fee: {
      vi: 'Từ 5.000.000',
      en: 'From 5,000,000',
    },
    note: {
      vi: 'Đại diện hòa giải UBND xã/phường, đàm phán công nợ và trích lục hồ sơ.',
      en: 'Communal mediation, debt negotiation, and official dossier collection.',
    },
  },
  {
    stt: 7,
    category: 'representation',
    image: '/fee-cards/fee-02-drafting.webp',
    service: {
      vi: 'Cố vấn pháp lý thường xuyên cho Gia đình & Doanh nghiệp',
      en: 'Ongoing Legal Retainer for Families & Businesses',
    },
    fee: {
      vi: 'Từ 8.000.000',
      en: 'From 8,000,000',
    },
    unit: {
      vi: '/tháng',
      en: '/month',
    },
    note: {
      vi: 'Rà soát hợp đồng, công nợ và tài sản định kỳ 8–12 giờ luật sư/tháng.',
      en: 'Ongoing contract, debt, and asset review (8–12 attorney hours/month).',
    },
  },

  // Nhóm 3: Tranh tụng & Thi hành án (3 mục)
  {
    stt: 8,
    category: 'litigation',
    image: '/fee-cards/fee-01-consultation.webp',
    service: {
      vi: 'Tranh tụng Dân sự, Hợp đồng, Bồi thường & Ly hôn đơn phương',
      en: 'Civil, Contract, Damages & Contested Divorce Litigation',
    },
    fee: {
      vi: 'Từ 20.000.000',
      en: 'From 20,000,000',
    },
    note: {
      vi: 'Đại diện 01 cấp xét xử sơ thẩm cho tranh chấp vay nợ, đặt cọc, ly hôn.',
      en: 'First-instance courtroom representation for contract, debt, or contested divorce.',
    },
  },
  {
    stt: 9,
    category: 'litigation',
    image: '/fee-cards/fee-05-inheritance-land.webp',
    service: {
      vi: 'Tranh tụng Đất đai, Thừa kế, Phúc thẩm & Hành chính đất đai',
      en: 'Land, Inheritance, Appellate & Land Administrative Litigation',
    },
    fee: {
      vi: 'Từ 25.000.000',
      en: 'From 25,000,000',
    },
    note: {
      vi: 'Đại diện 01 cấp xét xử sơ thẩm hoặc phúc thẩm (ưu đãi giảm phí khi theo từ đầu).',
      en: 'First-instance or appellate representation for land and inheritance suits.',
    },
  },
  {
    stt: 10,
    category: 'litigation',
    image: '/fee-cards/fee-02-drafting.webp',
    service: {
      vi: 'Đại diện Thi hành án dân sự & Các vụ việc theo yêu cầu',
      en: 'Civil Judgment Enforcement & Other Civil Matters',
    },
    fee: {
      vi: 'Theo thỏa thuận',
      en: 'By Agreement',
    },
    note: {
      vi: 'Đôn đốc thi hành án từ 10 triệu hoặc thỏa thuận theo % giá trị thu hồi.',
      en: 'Enforcement follow-up from 10M VND or agreed percentage of recovery.',
    },
  },
];
