export { FEE_HOMEPAGE_GROUPS } from './feeHomepageGroups.js';

export const FEE_CATEGORIES = [
  { id: 'all', label: { vi: 'Tất cả (20)', en: 'All (20)' } },
  { id: 'advisory', label: { vi: 'Tư vấn & Soạn thảo (6)', en: 'Advisory & Drafting (6)' } },
  { id: 'representation', label: { vi: 'Đại diện Ngoài tố tụng (6)', en: 'Pre-Litigation & Representation (6)' } },
  { id: 'litigation', label: { vi: 'Tranh tụng tại Tòa án (8)', en: 'Courtroom Litigation (8)' } },
];

export const FEE_SCHEDULE_ITEMS = [
  // Nhóm 1: Tư vấn & Soạn thảo (Từ 1.000.000 VNĐ)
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
      vi: 'Soạn đơn khiếu nại, kiến nghị & văn bản gửi bên thứ ba',
      en: 'Drafting Complaints, Petitions & Formal Notices',
    },
    fee: {
      vi: '1.000.000 – 3.000.000',
      en: '1,000,000 – 3,000,000',
    },
    note: {
      vi: 'Áp dụng cho đơn đề nghị, khiếu nại hành chính đất đai, dân sự, thừa kế, hôn nhân và văn bản phản hồi; kèm hướng dẫn gửi cơ quan có thẩm quyền.',
      en: 'Covers civil petitions, land administrative complaints, inheritance, family matters, and formal replies; includes filing guidance.',
    },
  },
  {
    stt: 3,
    category: 'advisory',
    service: {
      vi: 'Soạn Đơn khởi kiện, Kháng cáo & Bản tự bảo vệ',
      en: 'Drafting Claims, Appeals & Defense Briefs',
    },
    fee: {
      vi: '2.000.000 – 5.000.000',
      en: '2,000,000 – 5,000,000',
    },
    note: {
      vi: 'Bao gồm cả đơn đề nghị giám đốc thẩm (riêng hồ sơ bản án dày báo phí cụ thể theo khối lượng tài liệu), rà soát thời hiệu khởi kiện, đánh giá chứng cứ và lập luận theo Bộ luật Tố tụng Dân sự 2015.',
      en: 'Includes cassation petitions (extensive appellate/trial dossiers quoted based on volume), statute-of-limitations checks, evidence review, and pleadings under the Civil Procedure Code 2015.',
    },
  },
  {
    stt: 4,
    category: 'advisory',
    service: {
      vi: 'Soạn thảo & Rà soát Hợp đồng dân sự',
      en: 'Drafting & Reviewing Civil Contracts',
    },
    fee: {
      vi: '2.000.000 – 10.000.000',
      en: '2,000,000 – 10,000,000',
    },
    note: {
      vi: 'Áp dụng cho hợp đồng đặt cọc, chuyển nhượng nhà đất nhiều bên/phức tạp, vay tài sản, thế chấp bảo lãnh; kiểm soát rủi ro vô hiệu và phạt vi phạm (chưa gồm phí công chứng, dịch thuật).',
      en: 'Covers real estate deposit, complex/multi-party property transfer, loan, and security contracts; screens nullity risks and penalty clauses (excludes notarization and translation fees).',
    },
  },
  {
    stt: 5,
    category: 'advisory',
    service: {
      vi: 'Soạn Di chúc & Văn bản phân chia tài sản',
      en: 'Drafting Wills & Asset Division Deeds',
    },
    fee: {
      vi: '3.000.000 – 8.000.000',
      en: '3,000,000 – 8,000,000',
    },
    note: {
      vi: 'Bao gồm di chúc hợp pháp, thỏa thuận tài sản vợ chồng và phân chia di sản; đã gồm tư vấn hàng thừa kế (chưa gồm phí công chứng, dịch thuật và phụ phí đi làm chứng/công chứng ngoài trụ sở nếu có).',
      en: 'Includes statutory wills, marital property agreements, and inheritance distribution deeds; includes heir consultation (excludes notarization, translation, and off-site witnessing fees if requested).',
    },
  },
  {
    stt: 6,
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

  // Nhóm 2: Đại diện Ngoài tố tụng (Từ 5.000.000 VNĐ)
  {
    stt: 7,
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
    stt: 8,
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
      vi: 'Phân tách theo phạm vi chỉ sang tên hoặc trọn gói khai nhận di sản + sang tên tại Đắk Lắk và TP.HCM tùy tính chất hồ sơ đất đai; chưa bao gồm thuế, lệ phí trước bạ, đo đạc và công chứng.',
      en: 'Scoped separately for title transfer alone or bundled probate + title transfer in Dak Lak and HCMC based on dossier complexity; excludes taxes, stamp duty, survey, and notary fees.',
    },
  },
  {
    stt: 9,
    category: 'representation',
    service: {
      vi: 'Đại diện hòa giải đất đai, đàm phán & thu hồi nợ',
      en: 'Land Mediation, Negotiation & Debt Recovery',
    },
    fee: {
      vi: '5.000.000 – 20.000.000',
      en: '5,000,000 – 20,000,000',
    },
    note: {
      vi: 'Từ 5 triệu đồng cho đại diện 01 phiên hòa giải đất đai tại UBND xã/phường và 8–20 triệu đồng cho đàm phán, thu hồi nợ nhiều phiên; thỏa thuận gắn % thu hồi (nếu có) quy định rõ trong Hợp đồng.',
      en: 'From 5 million VND for single-session communal land mediation and 8–20 million VND for multi-round negotiation or pre-suit debt recovery; recovery-% terms (if any) are explicitly set by contract.',
    },
  },
  {
    stt: 10,
    category: 'representation',
    service: {
      vi: 'Thu thập chứng cứ, trích lục hồ sơ & lập vi bằng',
      en: 'Evidence Collection, Cadastral Extracts & Bailiff Records',
    },
    fee: {
      vi: '8.000.000 – 20.000.000',
      en: '8,000,000 – 20,000,000',
    },
    note: {
      vi: 'Xác minh hồ sơ, trích lục bản đồ địa chính, thông tin quy hoạch và phối hợp lập vi bằng tại Đắk Lắk – TP.HCM; lệ phí nhà nước, phí Thừa phát lại bên thứ ba và công tác phí ngoại tỉnh tính riêng theo chứng từ thực tế.',
      en: 'Evidence verification, cadastral extracts, zoning records, and bailiff coordination in Dak Lak & HCMC; government charges, third-party bailiff fees, and out-of-province travel are billed separately at actual receipts.',
    },
  },
  {
    stt: 11,
    category: 'representation',
    service: {
      vi: 'Giải quyết tranh chấp tài sản & vụ việc có yếu tố nước ngoài',
      en: 'Out-of-Court Property & Cross-Border Civil Representation',
    },
    fee: {
      vi: 'Từ 15.000.000',
      en: 'From 15,000,000',
    },
    note: {
      vi: 'Báo giá trọn gói theo hồ sơ thực tế, đặc biệt các vụ việc có ủy thác tư pháp quốc tế hoặc đương sự ở nước ngoài; chưa gồm hợp pháp hóa lãnh sự, dịch thuật, phí ủy thác tư pháp và công tác phí ngoại tỉnh.',
      en: 'Quoted by dossier based on scope, especially matters requiring international judicial assistance or overseas parties; excludes consular legalization, translation, judicial-assistance fees, and inter-provincial travel.',
    },
  },
  {
    stt: 12,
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

  // Nhóm 3: Tranh tụng tại Tòa án (Từ 20.000.000 VNĐ)
  {
    stt: 13,
    category: 'litigation',
    service: {
      vi: 'Tranh tụng Hợp đồng dân sự (vay nợ, đặt cọc, mua bán)',
      en: 'Civil Contract Litigation (Loans, Deposits, Sales)',
    },
    fee: {
      vi: 'Từ 20.000.000',
      en: 'From 20,000,000',
    },
    note: {
      vi: 'Tính cho 01 cấp xét xử sơ thẩm (gồm cả thế chấp, bảo lãnh); có thể chọn phí cố định hoặc phí cơ sở + % kết quả theo Điều 55 Luật Luật sư.',
      en: 'Covers one first-instance court stage (including mortgages and guarantees); fixed fee or base fee + success % under Art. 55.',
    },
  },
  {
    stt: 14,
    category: 'litigation',
    service: {
      vi: 'Tranh tụng Đất đai & Bất động sản',
      en: 'Land & Real Estate Litigation',
    },
    fee: {
      vi: 'Từ 25.000.000',
      en: 'From 25,000,000',
    },
    note: {
      vi: 'Tranh chấp ranh giới, lối đi, đòi lại nhà đất, hủy hợp đồng chuyển nhượng cho 01 cấp xét xử; chưa gồm án phí NQ 326, đo đạc và định giá tài sản.',
      en: 'Covers boundary, easement, property restitution, and transfer cancellation disputes for one court instance; excludes Res. 326 court fees, survey, and appraisal costs.',
    },
  },
  {
    stt: 15,
    category: 'litigation',
    service: {
      vi: 'Tranh tụng Thừa kế & Phân chia di sản',
      en: 'Inheritance & Estate Partition Litigation',
    },
    fee: {
      vi: 'Từ 25.000.000',
      en: 'From 25,000,000',
    },
    note: {
      vi: 'Áp dụng cho chia di sản theo di chúc hoặc theo pháp luật (01 cấp xét xử); mức cụ thể căn cứ số đồng thừa kế, khối lượng tài sản và yêu cầu giám định.',
      en: 'Covers contested wills or statutory estate partition (one court instance); exact fee depends on number of heirs, asset scope, and forensic verification needs.',
    },
  },
  {
    stt: 16,
    category: 'litigation',
    service: {
      vi: 'Tranh tụng Ly hôn đơn phương, nuôi con & chia tài sản',
      en: 'Contested Divorce, Custody & Asset Litigation',
    },
    fee: {
      vi: 'Từ 20.000.000',
      en: 'From 20,000,000',
    },
    note: {
      vi: 'Áp dụng cho ly hôn đơn phương có tranh chấp quyền nuôi con hoặc tài sản chung (vụ việc đơn phương không tranh chấp tài sản lớn báo phí linh hoạt theo hồ sơ); điều chỉnh theo giá trị tài sản hoặc yếu tố nước ngoài.',
      en: 'Applies to contested divorce involving custody or marital property disputes (uncontested-asset unilateral filings quoted flexibly by dossier); adjusted for disputed estate value or cross-border elements.',
    },
  },
  {
    stt: 17,
    category: 'litigation',
    service: {
      vi: 'Tranh tụng Bồi thường thiệt hại ngoài hợp đồng',
      en: 'Non-Contractual Civil Damages Litigation',
    },
    fee: {
      vi: 'Từ 20.000.000',
      en: 'From 20,000,000',
    },
    note: {
      vi: 'Áp dụng cho thiệt hại tài sản, sức khỏe, tính mạng, danh dự, uy tín; bao gồm định lượng theo Nghị quyết 02/2022/NQ-HĐTP và tranh luận tại phiên tòa.',
      en: 'Covers property, health, life, and reputation damages; includes quantification under Res. 02/2022/NQ-HDTP and trial advocacy.',
    },
  },
  {
    stt: 18,
    category: 'litigation',
    service: {
      vi: 'Kháng cáo Phúc thẩm, Giám đốc thẩm & Hành chính đất đai',
      en: 'Appeals, Cassation Review & Land Administrative Suits',
    },
    fee: {
      vi: 'Từ 25.000.000',
      en: 'From 25,000,000',
    },
    note: {
      vi: 'Áp dụng cho xét xử phúc thẩm (ưu đãi giảm 30%–40% phí phúc thẩm nếu Luật sư đã tham gia từ cấp sơ thẩm), đề nghị giám đốc thẩm/tái thẩm hoặc khởi kiện quyết định hành chính về đất đai; báo phí chính xác sau khi nghiên cứu bản án.',
      en: 'Applies to appellate trials (30%–40% discount on appellate fees when retained since first instance), cassation petitions, or administrative land suits; exact fee confirmed upon judgment review.',
    },
  },
  {
    stt: 19,
    category: 'litigation',
    service: {
      vi: 'Đại diện Thi hành án dân sự & Thu hồi tài sản',
      en: 'Civil Judgment Enforcement & Asset Recovery',
    },
    fee: {
      vi: 'Theo thỏa thuận',
      en: 'By Agreement',
    },
    note: {
      vi: 'Tổ chức thu hồi thực tế theo bản án có hiệu lực (mức tham chiếu khởi điểm từ 10.000.000 VNĐ cho đôn đốc hồ sơ cơ bản hoặc cố định kết hợp tỷ lệ % giá trị thu hồi ghi trong Hợp đồng); tách riêng phí thi hành án nộp Nhà nước.',
      en: 'Post-judgment asset recovery under enforceable rulings (reference floor from 10,000,000 VND for basic enforcement follow-up, or fixed fee plus % of actual recovery stated in Contract); statutory enforcement fees excluded.',
    },
  },
  {
    stt: 20,
    category: 'litigation',
    service: {
      vi: 'Các vụ việc Dân sự, Đất đai khác theo yêu cầu',
      en: 'Other Specialized Civil & Property Matters',
    },
    fee: {
      vi: 'Theo thỏa thuận',
      en: 'By Agreement',
    },
    note: {
      vi: 'Đánh giá hồ sơ và thông báo thù lao minh bạch bằng văn bản ngay tại thời điểm tiếp nhận vụ việc.',
      en: 'Assessed and quoted transparently in writing at initial intake.',
    },
  },
];
