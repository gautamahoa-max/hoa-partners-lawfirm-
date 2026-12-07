export const SHOPEE_SHOP_URL = 'https://shopee.vn/haichurong1712';

export function buildShopeeUrl({ campaign = 'bieu_mau', content = 'shop' } = {}) {
  const params = new URLSearchParams({
    utm_source: 'hoabestrong',
    utm_medium: 'referral',
    utm_campaign: String(campaign || 'bieu_mau'),
    utm_content: String(content || 'shop'),
  });
  return `${SHOPEE_SHOP_URL}?${params.toString()}`;
}

export const FORM_NICHE_SLUGS = new Set([
  'hon-nhan-ly-hon',
  'dat-coc-bds-thue-nha',
  'dan-su-uy-quyen',
]);

export const LEGAL_FORM_NICHES = [
  {
    id: 'hon-nhan-ly-hon',
    num: '01',
    practiceIds: ['family'],
    articleIds: [
      'nguyen-tac-phan-chia-tai-san-ly-hon-doanh-nghiep',
      'bang-tra-cuu-an-phi-thoi-hieu-khoi-kien-dan-su',
    ],
    vi: {
      tabLabel: 'Hôn nhân & Ly hôn',
      badge: 'NQ 01/2017 & 04/2018/NQ-HĐTP • CẬP NHẬT 2026',
      title: 'Bộ Đơn Ly Hôn & Hồ Sơ Hôn Nhân In Sẵn',
      shortTitle: 'Hôn nhân & Ly hôn',
      summary:
        'Ấn phẩm giấy A4 dày sắc nét gồm mẫu đơn ly hôn thuận tình, đơn phương, đơn không hòa giải và tờ khai xác nhận cư trú — kèm tờ hướng dẫn điền từng ô, hộp mực lăn tay và đóng gói niêm phong bọc kín tên sản phẩm.',
      priceRange: '49.000 – 129.000 VNĐ',
      calloutDesc:
        'Checklist giấy tờ miễn phí & combo 2–5 bộ đơn A4 in sẵn kèm hộp mực lăn tay, đóng gói kín đáo trên Shopee.',
      checklistTitle: 'Checklist chuẩn bị trước khi điền & nộp hồ sơ',
      checklist: [
        'Đối chiếu tên Tòa án nhân dân khu vực nơi cư trú / bị đơn cư trú theo địa giới hành chính năm 2026 trước khi ghi mục "Kính gửi".',
        'Chuẩn bị bản chính Giấy chứng nhận kết hôn, bản sao CCCD hai bên và bản sao Giấy khai sinh của con (nếu có con chung).',
        'Phân biệt đúng mẫu: Thuận tình (hai bên cùng ký vào Đơn yêu cầu) hoặc Đơn phương (một bên nộp Đơn khởi kiện).',
        'Kẹp kèm Đơn đề nghị không tiến hành hòa giải (nếu không muốn hòa giải) và Giấy xác nhận thông tin cư trú khi cần nộp bổ sung.',
      ],
      tiers: [
        {
          id: 't1-49k',
          badge: 'Gói Cơ Bản',
          name: 'Bộ 02 Đơn Ly Hôn A4 2026',
          price: '49.000',
          currency: 'VNĐ',
          highlight: false,
          items: [
            '02 bộ đơn ly hôn A4 giấy 80gsm (chọn Thuận tình hoặc Đơn phương)',
            '01 tờ hướng dẫn kỹ thuật điền từng ô & cách tra Tòa khu vực 2026',
            '01 bìa kẹp hồ sơ & bọc túi niêm phong kín tên sản phẩm',
          ],
          ctaLabel: 'Đặt bản in trên Shopee',
        },
        {
          id: 't2-79k',
          badge: 'Phổ biến nhất',
          name: 'Combo 04 Bộ Hồ Sơ + Hộp Mực',
          price: '79.000',
          currency: 'VNĐ',
          highlight: true,
          items: [
            '04 bộ hồ sơ đầy đủ (Đơn chính, Đơn không hòa giải, Tờ khai cư trú)',
            '01 hộp mực lăn tay màu đỏ tiện dùng tại nhà',
            '01 tờ hướng dẫn điền từng dòng & danh mục giấy tờ đính kèm',
            '01 bìa hồ sơ cứng, đóng gói niêm phong kín đáo',
          ],
          ctaLabel: 'Đặt Combo 79K trên Shopee',
        },
        {
          id: 't3-129k',
          badge: 'Bộ Toàn Diện',
          name: 'Trọn Bộ 05 Loại Đơn + Phụ Kiện',
          price: '129.000',
          currency: 'VNĐ',
          highlight: false,
          items: [
            '05 bộ hồ sơ ly hôn A4 + Đơn đề nghị Tòa thu thập tài liệu chứng cứ',
            '01 hộp mực lăn tay đỏ + 01 bút bi ký hồ sơ',
            '01 túi đựng hồ sơ chống nước + tờ hướng dẫn chi tiết từng bước',
            'Đóng gói bọc kín toàn phần, che tên sản phẩm trên phiếu gửi',
          ],
          ctaLabel: 'Đặt Bộ 129K trên Shopee',
        },
      ],
    },
    en: {
      tabLabel: 'Divorce & Family',
      badge: 'RES. 01/2017 & 04/2018/NQ-HDTP • 2026 EDITION',
      title: 'Printed Divorce Petition & Family Dossier Packs',
      shortTitle: 'Divorce & Family',
      summary:
        'Crisp 80gsm A4 printed packs covering mutual consent and unilateral divorce petitions, non-mediation requests, and residence declaration sheets — paired with step-by-step filling notes, ink pad, and discreet sealed packaging.',
      priceRange: '49,000 – 129,000 VND',
      calloutDesc:
        'Free document checklist and physical A4 printed packs (2–5 sets with fingerprint ink pad & discreet packaging) on Shopee.',
      checklistTitle: 'Pre-Filing Document & Entry Checklist',
      checklist: [
        'Verify the exact 2026 Regional People’s Court name before completing the recipient heading.',
        'Prepare the original Marriage Certificate, certified IDs (CCCD), and children’s Birth Certificates (if applicable).',
        'Select the right template type: Mutual Consent Petition (joint signatures) or Unilateral Statement of Claim.',
        'Include a Non-Mediation Request Form and Residence Confirmation Sheet where required for local filing.',
      ],
      tiers: [
        {
          id: 't1-49k',
          badge: 'Entry Pack',
          name: '02-Set A4 Divorce Petition Pack',
          price: '49,000',
          currency: 'VND',
          highlight: false,
          items: [
            '02 A4 printed sets (Mutual Consent or Unilateral Petition)',
            '01 field-by-field filling guide & 2026 Regional Court lookup note',
            '01 dossier folder & discreet opaque shipping pouch',
          ],
          ctaLabel: 'Order Pack on Shopee',
        },
        {
          id: 't2-79k',
          badge: 'Most Popular',
          name: '04-Set Dossier + Ink Pad Combo',
          price: '79,000',
          currency: 'VND',
          highlight: true,
          items: [
            '04 complete A4 dossier sets (Main Petition, Non-Mediation, Residence)',
            '01 red fingerprint ink pad ready for execution',
            '01 line-by-line guide sheet & filing checklist',
            '01 rigid dossier folder in discreet sealed packaging',
          ],
          ctaLabel: 'Order 79K Combo on Shopee',
        },
        {
          id: 't3-129k',
          badge: 'Full Dossier',
          name: '05-Type Comprehensive Pack + Pouch',
          price: '129,000',
          currency: 'VND',
          highlight: false,
          items: [
            '05 A4 dossier sets + Evidence Collection Request Form',
            '01 red ink pad + 01 black signing pen',
            '01 waterproof document pouch + detailed filling guide',
            'Privacy-sealed outer packaging with neutral stationery labeling',
          ],
          ctaLabel: 'Order 129K Set on Shopee',
        },
      ],
    },
  },
  {
    id: 'dat-coc-bds-thue-nha',
    num: '02',
    practiceIds: ['real-estate', 'contract'],
    articleIds: [
      'bay-phap-ly-hop-dong-dat-coc-luat-dat-dai-2024',
      'rui-ro-hop-dong-dat-coc-mua-ban-nha-dat',
      'giai-quyet-tranh-chap-ranh-gioi-dat-dai',
    ],
    vi: {
      tabLabel: 'Đặt cọc BĐS & Thuê nhà',
      badge: 'LUẬT ĐẤT ĐAI 2024 • NQ 03/2026/NQ-HĐTP • NĐ 96/2024',
      title: 'Sổ Đặt Cọc BĐS Carbon & Hợp Đồng Thuê Nhà 2026',
      shortTitle: 'Đặt cọc BĐS & Thuê nhà',
      summary:
        'Sổ hợp đồng đặt cọc nhà đất giấy carbon tự hằn 2–3 liên (cập nhật mục thỏa thuận phạt cọc & sự kiện khách quan theo Nghị quyết 03/2026/NQ-HĐTP) và bộ hợp đồng thuê nhà A4 theo khung Phụ lục II Nghị định 96/2024/NĐ-CP.',
      priceRange: '49.000 – 159.000 VNĐ',
      calloutDesc:
        'Checklist kiểm tra cọc theo NQ 03/2026/NQ-HĐTP & Sổ đặt cọc carbon 2–3 liên / Hợp đồng thuê nhà NĐ 96/2024 in sẵn.',
      checklistTitle: 'Checklist kiểm tra trước khi xuống tiền cọc hoặc bàn giao nhà',
      checklist: [
        'Đối chiếu bản chính Sổ đỏ, tình trạng thế chấp/quy hoạch và chữ ký đầy đủ của tất cả đồng sở hữu (hoặc văn bản ủy quyền hợp lệ).',
        'Ghi rõ cơ chế xử lý tiền cọc, mức phạt cọc và các trường hợp bất khả kháng / trở ngại khách quan theo tinh thần NQ 03/2026/NQ-HĐTP.',
        'Chốt ngày hẹn ký công chứng chuyển nhượng, số tài khoản nhận tiền chính chủ và giữ chứng từ chuyển khoản ghi rõ nội dung đặt cọc.',
        'Với thuê nhà/phòng trọ: lập đủ Bảng kê hiện trạng nội thất và chốt chỉ số công tơ điện, nước ngày nhận phòng theo khung NĐ 96/2024.',
      ],
      tiers: [
        {
          id: 't1-49k',
          badge: 'Thuê Nhà A4',
          name: 'Bộ 03 Hợp Đồng Thuê Nhà NĐ 96/2024',
          price: '49.000',
          currency: 'VNĐ',
          highlight: false,
          items: [
            '03 bộ Hợp đồng thuê nhà / phòng trọ A4 theo khung Phụ lục II NĐ 96/2024',
            'Tích hợp Bảng kê tài sản bàn giao & chốt chỉ số điện nước',
            '01 tờ hướng dẫn điền từng mục + 01 bìa kẹp hồ sơ',
          ],
          ctaLabel: 'Đặt Bộ Thuê Nhà 49K',
        },
        {
          id: 't2-79k',
          badge: 'Phổ biến nhất',
          name: 'Sổ Đặt Cọc Carbon 2 Liên (50 Bộ)',
          price: '79.000',
          currency: 'VNĐ',
          highlight: true,
          items: [
            '01 cuốn Sổ đặt cọc carbon tự hằn 2 liên (50 bộ / 100 tờ), kèm bìa lót chống lem',
            'Bố cục rõ mục phạt cọc, ngày công chứng & ô điểm chỉ xác nhận',
            '01 tờ kiểm tra thông tin cọc (Sổ đỏ, người nhận cọc, chuyển khoản)',
            '01 bút bi ký hồ sơ gọn gàng khi chốt giao dịch tại chỗ',
          ],
          ctaLabel: 'Đặt Sổ 2 Liên 79K',
        },
        {
          id: 't3-159k',
          badge: 'Môi Giới & Chủ Trọ',
          name: 'Combo 02 Cuốn 3 Liên (100 Bộ) + Mực',
          price: '159.000',
          currency: 'VNĐ',
          highlight: false,
          items: [
            '02 cuốn Sổ đặt cọc carbon 3 liên bìa cứng (100 bộ / 300 tờ cho 3 bên giữ)',
            '01 hộp mực lăn tay đỏ + 01 bút bi ký',
            'Bìa sổ sạch trang nhã, không in SĐT/link cá nhân gây mất thẩm mỹ khi ký',
            'Tờ kiểm tra thông tin đặt cọc & lưu ý giao nhận tiền',
          ],
          ctaLabel: 'Đặt Combo 159K',
        },
      ],
    },
    en: {
      tabLabel: 'Property Deposit & Lease',
      badge: 'LAND LAW 2024 • RES. 03/2026 • DECREE 96/2024',
      title: 'Carbonless Real Estate Deposit Books & Lease Packs',
      shortTitle: 'Property Deposit & Lease',
      summary:
        'Self-copying 2-ply and 3-ply carbonless deposit agreement books (structured around Res. 03/2026/NQ-HDTP penalty & objective obstacle clauses) alongside A4 residential lease sets aligned with Appendix II of Decree 96/2024/ND-CP.',
      priceRange: '49,000 – 159,000 VND',
      calloutDesc:
        'Free deposit verification checklist plus 2–3 ply carbonless deposit books and Decree 96/2024 A4 lease packs on Shopee.',
      checklistTitle: 'Pre-Deposit & Handover Verification Checklist',
      checklist: [
        'Inspect the original Land Use Right Certificate (Red Book), mortgage status, and signatures of all co-owners.',
        'Specify deposit forfeiture, penalty amounts, and objective obstacles clearly pursuant to Res. 03/2026/NQ-HDTP.',
        'Record the scheduled notarization date, beneficiary bank account details, and retain clear transfer receipts.',
        'For residential leases: complete the Furniture Handover Inventory and record initial electricity/water meter readings.',
      ],
      tiers: [
        {
          id: 't1-49k',
          badge: 'A4 Lease Pack',
          name: '03-Set Lease Agreement (Decree 96/2024)',
          price: '49,000',
          currency: 'VND',
          highlight: false,
          items: [
            '03 A4 lease agreement sets referencing Appendix II of Decree 96/2024',
            'Integrated handover inventory & utility meter sheet',
            '01 filling guide + 01 dossier folder',
          ],
          ctaLabel: 'Order 49K Lease Pack',
        },
        {
          id: 't2-79k',
          badge: 'Most Popular',
          name: '2-Ply Carbonless Deposit Book (50 Sets)',
          price: '79,000',
          currency: 'VND',
          highlight: true,
          items: [
            '01 book of 50 self-copying 2-ply sets (100 sheets) with backing board',
            'Includes penalty terms, notarization deadline & thumbprint boxes',
            '01 property title & deposit verification sheet',
            '01 signing ballpoint pen for field execution',
          ],
          ctaLabel: 'Order 79K Deposit Book',
        },
        {
          id: 't3-159k',
          badge: 'Broker Pro Pack',
          name: '02 Books 3-Ply (100 Sets) + Ink Pad',
          price: '159,000',
          currency: 'VND',
          highlight: false,
          items: [
            '02 hardcover 3-ply carbonless books (100 sets / 300 sheets for 3 parties)',
            '01 red fingerprint ink pad + 01 signing pen',
            'Clean unbranded cover suitable for formal client signings',
            'Deposit & bank-transfer verification sheet included',
          ],
          ctaLabel: 'Order 159K Pro Combo',
        },
      ],
    },
  },
  {
    id: 'dan-su-uy-quyen',
    num: '03',
    practiceIds: ['inheritance', 'litigation', 'tort'],
    articleIds: [
      'ky-cong-chung-chuyen-nhuong-de-vay-tien-lan-ranh-mat-trang',
      'lap-di-chuc-hop-phap-phan-chia-di-san-thua-ke',
      'tranh-chap-di-san-thua-ke-sai-lam-kinh-dien-thoi-hieu-cong-suc',
      'can-cu-xac-dinh-thiet-hai-khoi-kien-boi-thuong',
      'nhung-thay-doi-thue-tncn-chuyen-nhuong-co-phan',
    ],
    vi: {
      tabLabel: 'Dân sự, Di chúc & Ủy quyền',
      badge: 'BỘ LUẬT DÂN SỰ 2015 • ĐIỂM CHỈ & LÀM CHỨNG 2026',
      title: 'Giấy Vay Tiền, Ủy Quyền & Bộ Di Chúc Tham Khảo A4',
      shortTitle: 'Dân sự, Di chúc & Ủy quyền',
      summary:
        'Ấn phẩm A4 định lượng dày chữ rõ nét gồm Giấy vay tiền / mượn tài sản có khung điểm chỉ, Giấy ủy quyền cá nhân & mua bán tài sản, và Bộ Di chúc tham khảo có phần người làm chứng kèm hộp mực lăn tay đỏ.',
      priceRange: '49.000 – 129.000 VNĐ',
      calloutDesc:
        'Checklist giao dịch vay tiền, ủy quyền & di chúc kèm bộ giấy in sẵn có ô điểm chỉ, hộp mực lăn tay trên Shopee.',
      checklistTitle: 'Checklist an toàn khi lập giấy vay tiền, ủy quyền hoặc di chúc',
      checklist: [
        'Giấy vay tiền: ghi thống nhất số tiền bằng số và bằng chữ, số tài khoản giải ngân, ngày hẹn trả và có chứng từ chuyển khoản đính kèm.',
        'Giấy ủy quyền: xác định rõ phạm vi công việc được ủy quyền, thời hạn hiệu lực và kiểm tra trường hợp buộc phải chứng thực chữ ký tại UBND/Công chứng.',
        'Di chúc tham khảo: người lớn tuổi cần chữ to thoáng, đủ ngày tháng năm lập, họ tên người làm chứng và ô lăn tay/điểm chỉ xác nhận.',
        'Với giao dịch chuyển nhượng nhà đất hoặc tài sản lớn phức tạp: luôn thực hiện công chứng tại Tổ chức hành nghề công chứng thay cho giấy viết tay.',
      ],
      tiers: [
        {
          id: 't1-49k',
          badge: 'Gói Cơ Bản',
          name: 'Bộ 03 Giấy Vay Tiền / Mượn Tài Sản',
          price: '49.000',
          currency: 'VNĐ',
          highlight: false,
          items: [
            '03 bộ Giấy vay tiền / mượn tài sản khổ A4 2026 hai bên giữ bản gốc',
            'Chia sẵn ô CCCD, STK nhận tiền, hạn trả & khung điểm chỉ',
            '01 tờ hướng dẫn điền từng dòng + 01 bìa kẹp hồ sơ',
          ],
          ctaLabel: 'Đặt Bộ Giấy Vay 49K',
        },
        {
          id: 't2-79k',
          badge: 'Phổ biến nhất',
          name: 'Combo 04 Bộ Ủy Quyền + Hộp Mực',
          price: '79.000',
          currency: 'VNĐ',
          highlight: true,
          items: [
            '04 bộ Giấy ủy quyền cá nhân / Giấy mua bán xe & tài sản A4 2026',
            '01 hộp mực lăn tay màu đỏ + 01 bìa hồ sơ cứng',
            'Tờ hướng dẫn ghi phạm vi, thời hạn ủy quyền & lưu ý chứng thực',
          ],
          ctaLabel: 'Đặt Combo 79K trên Shopee',
        },
        {
          id: 't3-129k',
          badge: 'Bộ Đầy Đủ',
          name: 'Bộ Di Chúc & Ủy Quyền (08 Bộ) + Mực',
          price: '129.000',
          currency: 'VNĐ',
          highlight: false,
          items: [
            '04 bộ Di chúc tham khảo chữ to rõ ràng + 04 bộ Giấy ủy quyền cá nhân',
            'Giấy biên nhận bàn giao tài sản / giấy tờ quan trọng',
            '01 hộp mực lăn tay đỏ + 01 bìa hồ sơ cứng + tờ hướng dẫn chi tiết',
          ],
          ctaLabel: 'Đặt Bộ 129K trên Shopee',
        },
      ],
    },
    en: {
      tabLabel: 'Civil, Wills & POA',
      badge: 'CIVIL CODE 2015 • WITNESS & THUMBPRINT READY',
      title: 'Printed Loan IOU, Power of Attorney & Reference Will Packs',
      shortTitle: 'Civil, Wills & POA',
      summary:
        'Thick, clear-print A4 civil document packs covering Loan/Asset IOUs with thumbprint boxes, Individual Power of Attorney & Asset Sale sheets, and Reference Will sets with witness sections plus red fingerprint ink pads.',
      priceRange: '49,000 – 129,000 VND',
      calloutDesc:
        'Free transaction checklist plus A4 Loan, Power of Attorney, and Reference Will packs with ink pads on Shopee.',
      checklistTitle: 'Safety Checklist for Loans, Powers of Attorney & Wills',
      checklist: [
        'Loan IOUs: write amounts consistently in digits and words, beneficiary bank account, repayment date, and keep wire transfer receipts.',
        'Power of Attorney: define authorized scope and expiration date clearly; verify when signature certification at a Notary or People’s Committee is mandatory.',
        'Reference Wills: use clean, large-print layouts with exact execution date, witness details, and thumbprint verification fields.',
        'For real estate transfers or high-value estates, always complete formal notarization rather than relying on private stationery forms.',
      ],
      tiers: [
        {
          id: 't1-49k',
          badge: 'Entry Pack',
          name: '03-Set A4 Loan & Asset IOU Pack',
          price: '49,000',
          currency: 'VND',
          highlight: false,
          items: [
            '03 A4 Loan / Asset IOU sets for dual original retention',
            'Dedicated CCCD, bank account, due date & thumbprint boxes',
            '01 filling guide sheet + 01 dossier folder',
          ],
          ctaLabel: 'Order 49K Loan Pack',
        },
        {
          id: 't2-79k',
          badge: 'Most Popular',
          name: '04-Set POA & Asset Sale + Ink Pad',
          price: '79,000',
          currency: 'VND',
          highlight: true,
          items: [
            '04 A4 Individual Power of Attorney & Asset/Vehicle Sale sets',
            '01 red fingerprint ink pad + 01 rigid dossier folder',
            'Guide covering authorization scope, term limits & certification rules',
          ],
          ctaLabel: 'Order 79K POA Combo',
        },
        {
          id: 't3-129k',
          badge: 'Full Set',
          name: 'Reference Will & POA Pack (08 Sets)',
          price: '129,000',
          currency: 'VND',
          highlight: false,
          items: [
            '04 large-print Reference Will sets + 04 Individual POA sets',
            'Asset & document handover receipt sheet included',
            '01 red fingerprint ink pad + rigid folder + detailed guide',
          ],
          ctaLabel: 'Order 129K Full Set',
        },
      ],
    },
  },
];

export function getFormNicheById(id) {
  return LEGAL_FORM_NICHES.find((item) => item.id === id) || null;
}

export function getFormNicheForPractice(practiceId) {
  return LEGAL_FORM_NICHES.find((item) => item.practiceIds.includes(practiceId)) || LEGAL_FORM_NICHES[0];
}

export function getFormNicheForArticle(articleId) {
  return LEGAL_FORM_NICHES.find((item) => item.articleIds.includes(articleId)) || LEGAL_FORM_NICHES[0];
}
