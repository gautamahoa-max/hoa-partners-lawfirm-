import { normalizeSearchText } from '../utils/feeFilter.js';

export const SHOPEE_SHOP_URL = 'https://shopee.vn/haichurong1712';

export function buildShopeeUrl({ campaign = 'bieu_mau', content = 'shop' } = {}) {
  const url = new URL(SHOPEE_SHOP_URL);
  url.searchParams.set('utm_source', 'hoabestrong');
  url.searchParams.set('utm_medium', 'referral');
  url.searchParams.set('utm_campaign', campaign);
  url.searchParams.set('utm_content', content);
  return url.toString();
}

export const FORM_NICHE_SLUGS = new Set([
  'hon-nhan-ly-hon',
  'dat-coc-bds-thue-nha',
  'dan-su-uy-quyen',
]);

export const QUICK_SEARCH_TAGS = {
  vi: [
    'ly hôn',
    'không hòa giải',
    'chia tài sản',
    'đặt cọc',
    'thuê nhà',
    'bàn giao',
    'đòi nợ',
    'giấy vay tiền',
    'ủy quyền',
    'di chúc',
  ],
  en: [
    'divorce',
    'mediation',
    'property split',
    'deposit',
    'lease',
    'handover',
    'debt claim',
    'loan note',
    'power of attorney',
    'will',
  ],
};

export const LEGAL_FORM_NICHES = [
  {
    id: 'hon-nhan-ly-hon',
    practiceIds: ['family-law'],
    articleIds: [
      'don-phuong-ly-hon-quyen-nuoi-con-2026',
      'thoa-thuan-tai-san-vo-chong-khi-ly-hon',
    ],
    vi: {
      badge: 'Nhóm 01 • Tòa án & Gia đình',
      title: 'Bộ Đơn Hôn nhân & Ly hôn',
      shortTitle: 'Hôn nhân & Ly hôn',
      priceRange: '49.000 – 129.000 VNĐ',
      summary:
        'Ấn phẩm in sẵn trên giấy A4 80gsm chuẩn bố cục mẫu Tòa án nhân dân (thuận tình, đơn phương, không hòa giải, chia tài sản vợ chồng), đóng gói phẳng chống quăn kèm hướng dẫn điền từng mục.',
      calloutDesc:
        'Kiểm tra nhanh checklist hồ sơ ly hôn trước khi nộp tại Tòa, hoặc đặt bộ đơn A4 in sẵn đóng hộp phẳng kèm hướng dẫn điền và hộp mực lăn tay trên Shopee.',
      checklistTitle: 'Checklist hồ sơ cần chuẩn bị khi đi nộp',
      checklist: [
        'Bản chính Giấy chứng nhận đăng ký kết hôn (nếu mất cần xin trích lục tại UBND nơi đã đăng ký).',
        'Bản sao có chứng thực Căn cước công dân của hai vợ chồng (hoặc của người nộp khi làm đơn phương).',
        'Bản sao Giấy khai sinh của các con chung và văn bản trình bày nguyện vọng của con từ đủ 7 tuổi trở lên.',
        'Giấy tờ chứng minh tài sản chung, nghĩa vụ nợ chung và xác nhận thông tin cư trú của bị đơn (nếu có yêu cầu giải quyết).',
      ],
      tiers: [
        {
          id: 'bm-01',
          code: 'BM-01',
          badge: 'Ấn phẩm A4 tiêu chuẩn',
          name: 'Bộ 02 Đơn Ly Hôn Thuận Tình / Đơn Phương A4',
          price: '49.000',
          currency: 'VNĐ',
          packCount: '02 bộ đơn A4 (4 bản in)',
          highlight: false,
          keywords: [
            'ly hon',
            'thuan tinh',
            'don phuong',
            'quyen nuoi con',
            'cap duong',
            'toa an',
          ],
          includedItems: [
            { label: '02 Đơn xin ly hôn thuận tình + 02 Đơn khởi kiện ly hôn đơn phương khổ A4 80gsm' },
            { label: '01 Bản hướng dẫn điền từng mục & liệt kê án phí dự kiến (bản in)', gift: true },
            { label: 'Túi hồ sơ A4 nút bấm chống nước đóng gói phẳng' },
          ],
          items: [
            '02 Đơn ly hôn thuận tình & 02 Đơn đơn phương A4 80gsm',
            'Tặng kèm hướng dẫn điền từng mục có ví dụ minh họa',
            'Đóng gói túi hồ sơ A4 chống gấp nếp',
          ],
          ctaLabel: 'Đặt bộ BM-01 trên Shopee',
          preview: {
            docType: 'MẪU ĐƠN A4 • TÒA ÁN NHÂN DÂN',
            heading: 'ĐƠN YÊU CẦU / KHỞI KIỆN LY HÔN',
            subheading: 'Kính gửi: Tòa án nhân dân khu vực có thẩm quyền giải quyết',
            sections: [
              {
                title: 'I. Thông tin người nộp đơn / hai vợ chồng',
                lines: [
                  'Họ và tên vợ/chồng: ..............................................  Năm sinh: ............',
                  'Số CCCD: ............................  Ngày cấp: ................  Nơi cấp: .................',
                  'Nơi cư trú hiện tại: ........................................................................',
                ],
              },
              {
                title: 'II. Nội dung yêu cầu giải quyết',
                lines: [
                  '1. Về quan hệ hôn nhân: Kết hôn năm ...... tại UBND ..............................',
                  '2. Về con chung: Có .... con chung. Thỏa thuận / đề nghị giao con: ................',
                  '3. Về tài sản chung & nợ chung: ..........................................................',
                ],
              },
              {
                title: 'III. Danh mục tài liệu kèm theo & Chữ ký',
                lines: [
                  '[ ] Bản chính ĐKKH   [ ] Bản sao CCCD   [ ] Khai sinh con   [ ] Cư trú',
                  'Người nộp đơn (Ký, ghi rõ họ tên): ...............................',
                ],
              },
            ],
            footerNote: 'Ấn phẩm giấy in sẵn đóng gói phẳng • Bộ có kèm ví dụ điền mẫu chi tiết.',
          },
        },
        {
          id: 'bm-02',
          code: 'BM-02',
          badge: 'Bổ trợ thủ tục',
          name: 'Bộ Đơn Không Hòa Giải & Xác Nhận Nơi Cư Trú A4',
          price: '49.000',
          currency: 'VNĐ',
          packCount: '06 tờ đơn A4 80gsm',
          highlight: false,
          keywords: [
            'khong hoa giai',
            'tu choi hoa giai',
            'xac nhan cu tru',
            'ct01',
            'bi don',
            'vang mat',
          ],
          includedItems: [
            { label: '03 Đơn đề nghị không tiến hành hòa giải / đối thoại tại Tòa án' },
            { label: '03 Đơn đề nghị xác minh / xác nhận nơi cư trú của đương sự' },
            { label: 'Checklist 5 trường hợp được miễn hòa giải tiền tố tụng', gift: true },
          ],
          items: [
            '03 Đơn đề nghị không hòa giải tại Tòa',
            '03 Đơn đề nghị xác minh nơi cư trú của bị đơn',
            'Tặng kèm checklist trường hợp không qua hòa giải',
          ],
          ctaLabel: 'Đặt bộ BM-02 trên Shopee',
          preview: {
            docType: 'MẪU ĐƠN BỔ TRỢ TỐ TỤNG • KHỔ A4',
            heading: 'ĐƠN ĐỀ NGHỊ KHÔNG TIẾN HÀNH HÒA GIẢI',
            subheading: 'Kính gửi: Tòa án nhân dân đang thụ lý giải quyết vụ việc',
            sections: [
              {
                title: 'I. Thông tin người đề nghị',
                lines: [
                  'Họ và tên: ........................................  Số CCCD: ........................',
                  'Là nguyên đơn / bị đơn trong vụ việc hôn nhân gia đình với: ....................',
                ],
              },
              {
                title: 'II. Lý do đề nghị không hòa giải & Yêu cầu hỗ trợ xác minh',
                lines: [
                  '- Đề nghị Tòa án không tiến hành hòa giải vì lý do chính đáng: ...................',
                  '- Kèm theo Tờ khai đề nghị xác nhận thông tin nơi cư trú (nếu bị đơn vắng mặt).',
                ],
              },
            ],
            footerNote: 'Giấy định lượng 80gsm rõ nét • Chừa sẵn lề trái đóng hồ sơ Tòa án.',
          },
        },
        {
          id: 'bm-03',
          code: 'BM-03',
          badge: 'Phổ biến nhất',
          name: 'Combo 04 Bộ Hồ Sơ Ly Hôn + Hộp Mực Lăn Tay',
          price: '79.000',
          currency: 'VNĐ',
          packCount: '04 bộ hồ sơ + 01 hộp mực',
          highlight: true,
          keywords: [
            'ly hon',
            'combo',
            'khong hoa giai',
            'hop muc lan tay',
            'diem chi',
            'nguyen vong con',
          ],
          includedItems: [
            { label: '02 Đơn thuận tình + 02 Đơn đơn phương + 02 Đơn từ chối hòa giải' },
            { label: '02 Bản trình bày nguyện vọng của con (trường hợp con từ đủ 7 tuổi)' },
            { label: '01 Hộp mực lăn tay chuyên dụng mực đỏ/xanh sắc nét, nhanh khô' },
            { label: 'Sổ tay hướng dẫn điền bộ 4 biểu mẫu có ghi chú lỗi thường bị trả đơn', gift: true },
          ],
          items: [
            '04 bộ đơn chính + đơn không hòa giải + bản nguyện vọng con',
            '01 hộp mực lăn tay đỏ/xanh chuyên dụng',
            'Tặng kèm hướng dẫn tránh lỗi bị Tòa trả lại đơn',
          ],
          ctaLabel: 'Đặt combo BM-03 trên Shopee',
          preview: {
            docType: 'COMBO HỒ SƠ ĐẦY ĐỦ • KÈM HỘP MỰC',
            heading: 'BỘ HỒ SƠ LY HÔN & BẢN NGUYỆN VỌNG CON',
            subheading: 'Đóng hộp phẳng kèm bản mẫu điền sẵn và hộp mực điểm chỉ',
            sections: [
              {
                title: 'I. Thành phần biểu mẫu in sẵn trong hộp',
                lines: [
                  '1. Đơn thuận tình / Đơn phương ly hôn (dự phòng viết sai khi ký).',
                  '2. Đơn đề nghị không tiến hành hòa giải & vắng mặt khi cần thiết.',
                  '3. Bản tự khai & Bản trình bày nguyện vọng của con (từ đủ 7 tuổi).',
                ],
              },
              {
                title: 'II. Khung xác nhận & Điểm chỉ rõ ràng',
                lines: [
                  'Chữ ký người khai: ....................   Điểm chỉ ngón trỏ phải: [  ]',
                ],
              },
            ],
            footerNote: 'Combo bán chạy nhất cho người tự điền và nộp hồ sơ trực tiếp.',
          },
        },
        {
          id: 'bm-04',
          code: 'BM-04',
          badge: 'Bộ toàn diện',
          name: 'Bộ Ly Hôn Toàn Diện & Thỏa Thuận Chia Tài Sản Vợ Chồng',
          price: '129.000',
          currency: 'VNĐ',
          packCount: '06 bộ biểu mẫu + 01 hộp mực + bìa cứng',
          highlight: false,
          keywords: [
            'chia tai san',
            'thoa thuan tai san',
            'no chung',
            'nha dat',
            'ly hon',
            'toan dien',
          ],
          includedItems: [
            { label: 'Trọn bộ đơn ly hôn, đơn không hòa giải, bản tự khai (mỗi loại 02 bản)' },
            { label: '03 Bộ Văn bản thỏa thuận phân chia tài sản chung & nghĩa vụ trả nợ' },
            { label: '01 Bìa còng/túi hồ sơ hộp cứng + 01 Hộp mực lăn tay' },
            { label: 'Bảng kê danh mục tài sản chung - riêng in sẵn hỗ trợ đối chiếu công chứng', gift: true },
          ],
          items: [
            'Đầy đủ bộ đơn tố tụng + 03 Văn bản thỏa thuận chia tài sản',
            '01 Bìa hồ sơ cứng + 01 Hộp mực lăn tay',
            'Tặng kèm bảng kê đối chiếu tài sản chung - riêng',
          ],
          ctaLabel: 'Đặt bộ BM-04 trên Shopee',
          preview: {
            docType: 'MẪU VĂN BẢN THỎA THUẬN • KHỔ A4',
            heading: 'VĂN BẢN THỎA THUẬN PHÂN CHIA TÀI SẢN VỢ CHỒNG',
            subheading: 'Lập để tự thỏa thuận trong thời kỳ hôn nhân hoặc trước khi ly hôn',
            sections: [
              {
                title: 'I. Bên lập thỏa thuận (Vợ và Chồng)',
                lines: [
                  'Ông: ...................................  CCCD: .........................',
                  'Bà: ....................................  CCCD: .........................',
                ],
              },
              {
                title: 'II. Danh mục tài sản chung & Phương án phân chia',
                lines: [
                  '1. Quyền sử dụng đất / Nhà ở theo GCN số: ....................................',
                  '2. Tài khoản tiết kiệm / Phương tiện / Cổ phần: ..............................',
                  '3. Nghĩa vụ tài chính & nợ chung (nếu có): ...................................',
                ],
              },
            ],
            footerNote: 'Gồm bảng kê tách bạch tài sản riêng - chung giúp chuẩn bị trước khi công chứng.',
          },
        },
      ],
    },
    en: {
      badge: 'Group 01 • Family & Court Filings',
      title: 'Marriage & Divorce Printed Form Packs',
      shortTitle: 'Marriage & Divorce',
      priceRange: '49,000 – 129,000 VND',
      summary:
        'Flat-packed 80gsm A4 court-ready printed templates (uncontested, unilateral, non-mediation request, and marital property split), bundled with line-by-line guide sheets.',
      calloutDesc:
        'Review the court filing checklist for free, or order flat-packed A4 printed packs with step-by-step filling guides and fingerprint ink pads on Shopee.',
      checklistTitle: 'Filing Checklist Before Court Submission',
      checklist: [
        'Original Marriage Certificate (or certified extract from the issuing People’s Committee if lost).',
        'Certified copies of National ID (CCCD) of both spouses (or petitioner ID for unilateral divorce).',
        'Certified Birth Certificates of shared children and written preference statement if age 7 or older.',
        'Supporting records of joint assets, shared debts, and residence confirmation if applicable.',
      ],
      tiers: [
        {
          id: 'bm-01',
          code: 'BM-01',
          badge: 'Standard A4 Pack',
          name: '02 Uncontested / Unilateral Divorce Petition Sets (A4)',
          price: '49.000',
          currency: 'VND',
          packCount: '02 A4 sets (4 copies)',
          highlight: false,
          keywords: ['divorce', 'uncontested', 'unilateral', 'custody', 'court'],
          includedItems: [
            { label: '02 Uncontested + 02 Unilateral divorce petitions (80gsm A4)' },
            { label: '01 Line-by-line filling guide with sample wording', gift: true },
            { label: 'Water-resistant flat snap folder' },
          ],
          items: [
            '02 Uncontested & 02 Unilateral A4 petitions',
            'Included sample-filled instruction sheet',
            'Water-resistant flat snap folder',
          ],
          ctaLabel: 'Order BM-01 on Shopee',
          preview: {
            docType: 'STANDARD A4 FORM • PEOPLE’S COURT',
            heading: 'PETITION FOR DIVORCE',
            subheading: 'To: Competent Regional People’s Court',
            sections: [
              {
                title: 'I. Petitioner / Spouse Information',
                lines: [
                  'Full name: ..........................................  DOB: ............',
                  'CCCD No.: ...........................  Residence: ..........................',
                ],
              },
              {
                title: 'II. Claims & Agreements',
                lines: [
                  '1. Marriage relationship & date of registration: ............................',
                  '2. Child custody & support proposal: ........................................',
                  '3. Marital property & debt allocation: ......................................',
                ],
              },
            ],
            footerNote: 'Flat-packed printed stationery • Sample guide sheet included.',
          },
        },
        {
          id: 'bm-02',
          code: 'BM-02',
          badge: 'Procedural Add-on',
          name: 'Non-Mediation Request & Residence Confirmation Set (A4)',
          price: '49.000',
          currency: 'VND',
          packCount: '06 printed A4 sheets',
          highlight: false,
          keywords: ['mediation', 'non-mediation', 'residence', 'verification', 'defendant'],
          includedItems: [
            { label: '03 Requests to decline pre-litigation court mediation' },
            { label: '03 Applications for respondent residence verification' },
            { label: 'Checklist of 5 statutory exemptions from mediation', gift: true },
          ],
          items: [
            '03 Non-mediation request forms',
            '03 Residence verification request forms',
            'Included mediation exemption checklist',
          ],
          ctaLabel: 'Order BM-02 on Shopee',
          preview: {
            docType: 'PROCEDURAL ADD-ON • A4 SHEET',
            heading: 'REQUEST TO WAIVE COURT MEDIATION',
            subheading: 'To: People’s Court handling the family matter',
            sections: [
              {
                title: 'I. Applicant Details',
                lines: [
                  'Full name: ......................................  CCCD: .................',
                  'Party role (Plaintiff/Respondent): ..........................................',
                ],
              },
              {
                title: 'II. Grounds & Supporting Verification',
                lines: [
                  '- Specific reason mediation cannot proceed: .................................',
                  '- Attached residence confirmation request where address is unclear.',
                ],
              },
            ],
            footerNote: 'Clean 80gsm A4 print with left margin reserved for court binding.',
          },
        },
        {
          id: 'bm-03',
          code: 'BM-03',
          badge: 'Most Popular',
          name: 'Combo 04 Divorce File Sets + Fingerprint Ink Pad',
          price: '79.000',
          currency: 'VND',
          packCount: '04 file sets + 01 ink pad',
          highlight: true,
          keywords: ['divorce', 'combo', 'ink pad', 'mediation', 'child preference'],
          includedItems: [
            { label: '02 Uncontested + 02 Unilateral + 02 Non-mediation request forms' },
            { label: '02 Child preference statement sheets (for children aged 7+)' },
            { label: '01 Quick-dry red/blue thumbprint ink pad' },
            { label: 'Common court rejection avoidance booklet', gift: true },
          ],
          items: [
            '04 full court form sets + child preference sheets',
            '01 quick-dry fingerprint ink pad',
            'Included guide on avoiding petition return errors',
          ],
          ctaLabel: 'Order BM-03 on Shopee',
          preview: {
            docType: 'FULL COMBO PACK • INK PAD INCLUDED',
            heading: 'DIVORCE PACK & CHILD PREFERENCE FORM',
            subheading: 'Boxed flat with sample entries and thumbprint pad',
            sections: [
              {
                title: 'I. Printed Forms in Box',
                lines: [
                  '1. Dual copies of Uncontested & Unilateral Divorce Petitions.',
                  '2. Non-mediation request & self-declaration templates.',
                  '3. Child preference statement form (age 7+).',
                ],
              },
            ],
            footerNote: 'Bestseller pack for self-filers preparing complete submissions.',
          },
        },
        {
          id: 'bm-04',
          code: 'BM-04',
          badge: 'Complete Bundle',
          name: 'Complete Divorce & Marital Property Split Agreement Pack',
          price: '129.000',
          currency: 'VND',
          packCount: '06 sets + ink pad + hard folder',
          highlight: false,
          keywords: ['property split', 'marital asset', 'debt', 'divorce', 'agreement'],
          includedItems: [
            { label: 'Full court divorce & non-mediation forms (02 copies each)' },
            { label: '03 Marital property & joint debt division agreement forms' },
            { label: '01 Hard archive binder + 01 Fingerprint ink pad' },
            { label: 'Joint vs. separate asset inventory worksheet for notarization prep', gift: true },
          ],
          items: [
            'All court forms + 03 Marital property split agreements',
            '01 Hard binder + 01 Fingerprint ink pad',
            'Included joint/separate asset inventory sheet',
          ],
          ctaLabel: 'Order BM-04 on Shopee',
          preview: {
            docType: 'MARITAL PROPERTY AGREEMENT • A4',
            heading: 'MARITAL ASSET & DEBT DIVISION AGREEMENT',
            subheading: 'For mutual agreement prior to divorce or notarized settlement',
            sections: [
              {
                title: 'I. Parties',
                lines: [
                  'Husband: ..............................  CCCD: .........................',
                  'Wife: .................................  CCCD: .........................',
                ],
              },
              {
                title: 'II. Asset & Debt Allocation Schedule',
                lines: [
                  '1. Real estate / Land Use Right Certificate No.: ..........................',
                  '2. Bank deposits, vehicles, and joint liabilities: ........................',
                ],
              },
            ],
            footerNote: 'Structured inventory worksheet assists smoother notary review.',
          },
        },
      ],
    },
  },
  {
    id: 'dat-coc-bds-thue-nha',
    practiceIds: ['real-estate', 'contract-law'],
    articleIds: [
      'hop-dong-dat-coc-nha-dat-vo-hieu-mat-coc',
      'hop-dong-thue-nha-van-phong-dieu-khoan-bao-ve-2026',
    ],
    vi: {
      badge: 'Nhóm 02 • BĐS & Cho thuê',
      title: 'Sổ Đặt Cọc Carbon & Hợp Đồng Thuê Nhà',
      shortTitle: 'Đặt cọc BĐS & Thuê nhà',
      priceRange: '49.000 – 159.000 VNĐ',
      summary:
        'Sổ Hợp đồng đặt cọc in giấy Carbon 2–3 liên tự hằn chữ (môi giới/chủ nhà ký là mỗi bên giữ 1 liên không cần photocopy), kèm bộ Hợp đồng thuê nhà & biên bản bàn giao tài sản khung NĐ 96/2024/NĐ-CP.',
      calloutDesc:
        'Xem nhanh 4 điểm kiểm tra trước khi đặt cọc mua bán hoặc ký thuê nhà, và đặt sổ đặt cọc carbon 2–3 liên / hợp đồng thuê nhà in sẵn trên Shopee.',
      checklistTitle: '4 điểm cần kiểm tra trước khi giao tiền đặt cọc / thuê nhà',
      checklist: [
        'Đối chiếu bản chính Sổ đỏ / Giấy chứng nhận và CCCD của người đứng tên ký hợp đồng.',
        'Tra cứu tình trạng quy hoạch, tranh chấp hoặc thế chấp ngân hàng tại Văn phòng đăng ký đất đai / công chứng.',
        'Ghi rõ thời hạn công chứng, điều kiện hoàn trả hoặc phạt cọc theo hướng dẫn của NQ 03/2026/NQ-HĐTP.',
        'Đính kèm biên bản bàn giao hiện trạng tài sản, chỉ số điện nước nếu ký hợp đồng thuê nhà ở hoặc phòng trọ.',
      ],
      tiers: [
        {
          id: 'bm-05',
          code: 'BM-05',
          badge: 'Chuẩn NĐ 96/2024',
          name: 'Bộ 03 Hợp Đồng Thuê Nhà / Phòng Trọ (NĐ 96/2024)',
          price: '49.000',
          currency: 'VNĐ',
          packCount: '03 bộ A4 đóng ghim gáy',
          highlight: false,
          keywords: [
            'thue nha',
            'phong tro',
            'nd 96',
            'luat nha o',
            'chu nha',
            'tien coc',
          ],
          includedItems: [
            { label: '03 Bộ Hợp đồng thuê nhà ở / căn hộ / phòng trọ 4 trang A4' },
            { label: 'Điều khoản rõ quyền chấm dứt trước hạn, phạt vi phạm & hoàn cọc' },
            { label: 'Bảng kê theo dõi tiền thuê, điện nước 12 tháng (bản in)', gift: true },
          ],
          items: [
            '03 Bộ hợp đồng thuê nhà khung Luật Nhà ở & NĐ 96/2024',
            'Đủ điều khoản chấm dứt trước hạn & hoàn trả tiền cọc',
            'Tặng kèm bảng theo dõi tiền thuê - điện nước 12 tháng',
          ],
          ctaLabel: 'Đặt bộ BM-05 trên Shopee',
          preview: {
            docType: 'HỢP ĐỒNG A4 • LUẬT NHÀ Ở & NĐ 96/2024',
            heading: 'HỢP ĐỒNG THUÊ NHÀ Ở / CĂN HỘ',
            subheading: 'Áp dụng cho chủ nhà cá nhân và người thuê tự ký kết',
            sections: [
              {
                title: 'Điều 1. Đối tượng cho thuê & Mục đích sử dụng',
                lines: [
                  'Địa chỉ nhà/phòng cho thuê: .........................................................',
                  'Thời hạn thuê: .... tháng, kể từ ngày ..../..../20.... đến ..../..../20....',
                ],
              },
              {
                title: 'Điều 2. Giá thuê, Tiền đặt cọc & Bàn giao lại mặt bằng',
                lines: [
                  'Giá thuê hàng tháng: ................ VNĐ. Tiền đặt cọc bảo đảm: ........... VNĐ.',
                  'Quy định báo trước .... ngày khi đơn phương chấm dứt & điều kiện hoàn cọc.',
                ],
              },
            ],
            footerNote: 'Đóng ghim sẵn từng bộ • Có sẵn cột chữ ký hai bên và người làm chứng.',
          },
        },
        {
          id: 'bm-06',
          code: 'BM-06',
          badge: 'Phổ biến nhất',
          name: 'Sổ Hợp Đồng Đặt Cọc Carbon 2 Liên (50 Bộ) — NQ 03/2026',
          price: '79.000',
          currency: 'VNĐ',
          packCount: '01 cuốn 50 bộ (100 tờ 2 liên)',
          highlight: true,
          keywords: [
            'dat coc',
            'carbon',
            '2 lien',
            'so dat coc',
            'moi gioi',
            'nq 03',
            'mua ban nha dat',
          ],
          includedItems: [
            { label: '01 Cuốn sổ carbonless 2 liên trắng - hồng gồm 50 bộ hợp đồng đặt cọc' },
            { label: 'Giấy tự hằn chữ sắc nét không cần lót giấy than riêng' },
            { label: 'Tấm bìa kê cứng ngăn hằn sang bộ dưới + bảng tóm tắt lưu ý NQ 03/2026', gift: true },
          ],
          items: [
            '01 cuốn 50 bộ hợp đồng đặt cọc carbon 2 liên trắng - hồng',
            'Tự hằn chữ sắc nét, không cần kê giấy than',
            'Tặng kèm bìa kê ngăn lem & tóm tắt lưu ý cọc NQ 03/2026',
          ],
          ctaLabel: 'Đặt sổ BM-06 trên Shopee',
          preview: {
            docType: 'SỔ CARBON 2 LIÊN • ĐÓNG RĂNG CƯA XÉ LIỀN',
            heading: 'HỢP ĐỒNG ĐẶT CỌC MUA BÁN / CHUYỂN NHƯỢNG',
            subheading: 'Liên 1 (Trắng): Bên nhận cọc giữ • Liên 2 (Hồng): Bên đặt cọc giữ',
            sections: [
              {
                title: '1. Thông tin thửa đất / Tài sản & Số tiền đặt cọc',
                lines: [
                  'Thửa đất số: ...... Tờ bản đồ: ...... Tại: .....................................',
                  'Số tiền đặt cọc đợt 1: ..................... VNĐ (Bằng chữ: .................).',
                ],
              },
              {
                title: '2. Thời hạn công chứng, Trách nhiệm pháp lý & Phạt cọc',
                lines: [
                  'Hẹn công chứng chậm nhất ngày ..../..../20.... tại VPCC .....................',
                  'Cam kết tài sản không tranh chấp, không kê biên; ghi rõ mức phạt cọc.',
                ],
              },
              {
                title: '3. Ký nhận & Điểm chỉ tại chỗ',
                lines: [
                  'Bên nhận cọc: ...............   Bên đặt cọc: ...............   Làm chứng: ...............',
                ],
              },
            ],
            footerNote: 'Đường xé răng cưa mịn • Đánh số thứ tự từng bộ chống thất lạc liên.',
          },
        },
        {
          id: 'bm-07',
          code: 'BM-07',
          badge: 'Chủ trọ & Căn hộ',
          name: 'Combo 05 Bộ Thuê Nhà & Biên Bản Bàn Giao Tài Sản',
          price: '79.000',
          currency: 'VNĐ',
          packCount: '05 bộ hợp đồng + 05 biên bản bàn giao',
          highlight: false,
          keywords: [
            'ban giao',
            'bien ban ban giao',
            'thue nha',
            'noi that',
            'dien nuoc',
            'kiem ke',
          ],
          includedItems: [
            { label: '05 Bộ Hợp đồng thuê nhà / căn hộ dịch vụ in A4 sắc nét' },
            { label: '05 Biên bản bàn giao hiện trạng nhà, nội thất & chốt chỉ số điện nước' },
            { label: '05 Biên nhận thu tiền cọc & tiền thuê tháng đầu', gift: true },
          ],
          items: [
            '05 Bộ hợp đồng thuê nhà + 05 Biên bản bàn giao tài sản',
            'Bảng kê chi tiết nội thất, khóa cửa, chỉ số điện - nước',
            'Tặng kèm 05 Phiếu biên nhận thu tiền cọc',
          ],
          ctaLabel: 'Đặt combo BM-07 trên Shopee',
          preview: {
            docType: 'BIÊN BẢN BÀN GIAO • KÈM HỢP ĐỒNG THUÊ',
            heading: 'BIÊN BẢN BÀN GIAO TÀI SẢN & HIỆN TRẠNG',
            subheading: 'Đính kèm không tách rời Hợp đồng thuê nhà số ........',
            sections: [
              {
                title: 'I. Chỉ số đồng hồ & Chìa khóa bàn giao',
                lines: [
                  'Chỉ số điện đầu kỳ: .......... kWh  |  Chỉ số nước đầu kỳ: .......... m3',
                  'Số lượng chìa khóa cổng / khóa phòng / thẻ từ: .........................',
                ],
              },
              {
                title: 'II. Danh mục trang thiết bị & Tình trạng thực tế',
                lines: [
                  '1. Máy lạnh / Tủ lạnh / Máy giặt: [  ] Tốt   Ghi chú: ......................',
                  '2. Tường sơn, thiết bị vệ sinh, rèm cửa: ....................................',
                ],
              },
            ],
            footerNote: 'Tránh tranh chấp khấu trừ tiền cọc khi thanh lý hợp đồng thuê.',
          },
        },
        {
          id: 'bm-08',
          code: 'BM-08',
          badge: 'Gói sàn giao dịch',
          name: 'Combo 02 Cuốn Sổ Đặt Cọc Carbon 3 Liên (100 Bộ) + Hộp Mực',
          price: '159.000',
          currency: 'VNĐ',
          packCount: '02 cuốn 3 liên (100 bộ) + 01 hộp mực',
          highlight: false,
          keywords: [
            'dat coc',
            '3 lien',
            'carbon',
            'san bat dong san',
            'moi gioi',
            'hop muc',
          ],
          includedItems: [
            { label: '02 Cuốn sổ đặt cọc carbon 3 liên (Trắng - Hồng - Vàng, tổng 100 bộ)' },
            { label: 'Liên 1: Bên bán • Liên 2: Bên mua • Liên 3: Môi giới / Lưu giữ' },
            { label: '01 Hộp mực lăn tay đỏ/xanh chuyên dụng đóng kèm' },
            { label: '02 Bảng kê kiểm tra pháp lý sổ đỏ & quy hoạch trước khi xuống cọc', gift: true },
          ],
          items: [
            '02 cuốn sổ đặt cọc carbon 3 liên (tổng 100 bộ hợp đồng)',
            '01 hộp mực lăn tay chuyên dụng cho giao dịch tiền tỷ',
            'Tặng kèm 02 Bảng kê kiểm tra pháp lý BĐS trước khi cọc',
          ],
          ctaLabel: 'Đặt combo BM-08 trên Shopee',
          preview: {
            docType: 'SỔ CARBON 3 LIÊN • BÊN BÁN - BÊN MUA - MÔI GIỚI',
            heading: 'HỢP ĐỒNG ĐẶT CỌC 3 BÊN (CARBON 3 LIÊN)',
            subheading: 'Liên 1 Trắng • Liên 2 Hồng • Liên 3 Vàng lưu hồ sơ làm chứng',
            sections: [
              {
                title: '1. Chủ thể giao dịch & Đại diện làm chứng',
                lines: [
                  'Bên nhận cọc (A): .....................  Bên đặt cọc (B): .....................',
                  'Bên môi giới / Làm chứng (C): ...............................................',
                ],
              },
              {
                title: '2. Tiến độ thanh toán & Phí môi giới',
                lines: [
                  'Đợt 1 (tại chỗ): ............ VNĐ  |  Đợt 2 (công chứng): ............ VNĐ',
                  'Cam kết thưởng phạt & trách nhiệm khi giao dịch không thành: ...............',
                ],
              },
            ],
            footerNote: 'Tiết kiệm chi phí cho nhóm môi giới và chủ đầu tư đất nền thường xuyên ký cọc.',
          },
        },
      ],
    },
    en: {
      badge: 'Group 02 • Real Estate & Leasing',
      title: 'Carbon Deposit Books & Lease Packs',
      shortTitle: 'Deposit & Lease',
      priceRange: '49,000 – 159,000 VND',
      summary:
        'Self-copying 2-ply & 3-ply carbonless deposit contract books (every party keeps an instant copy with no photocopier needed) alongside Decree 96/2024 residential lease packs and handover checklists.',
      calloutDesc:
        'Check 4 due-diligence points before paying a deposit or signing a lease, and order 2-ply/3-ply carbonless deposit books or printed lease forms on Shopee.',
      checklistTitle: '4 Checks Before Handing Over a Deposit or Signing a Lease',
      checklist: [
        'Inspect the original Land Use Right Certificate (Red Book) and owner CCCD in person.',
        'Verify zoning, mortgage status, and dispute records at the local land registry / notary office.',
        'Specify notarization deadlines, refund conditions, and deposit penalty terms clearly.',
        'Attach an itemized furniture, utility meter, and key handover log to every residential lease.',
      ],
      tiers: [
        {
          id: 'bm-05',
          code: 'BM-05',
          badge: 'Decree 96/2024 Aligned',
          name: '03 Residential / Studio Lease Agreement Packs (A4)',
          price: '49.000',
          currency: 'VND',
          packCount: '03 stitched A4 packs',
          highlight: false,
          keywords: ['lease', 'rent', 'landlord', 'tenant', 'decree 96', 'apartment'],
          includedItems: [
            { label: '03 Four-page A4 residential / apartment lease packs' },
            { label: 'Clear early-termination notice, penalty, and deposit return terms' },
            { label: '12-month rent & utility meter tracking sheet', gift: true },
          ],
          items: [
            '03 Decree 96/2024 residential lease agreements',
            'Clear notice & deposit return clauses',
            'Included 12-month rent & utility tracker',
          ],
          ctaLabel: 'Order BM-05 on Shopee',
          preview: {
            docType: 'A4 LEASE CONTRACT • DECREE 96/2024',
            heading: 'RESIDENTIAL LEASE AGREEMENT',
            subheading: 'For individual landlords and residential tenants',
            sections: [
              {
                title: 'Article 1. Premises & Term',
                lines: [
                  'Leased property address: .....................................................',
                  'Lease term: ..... months, from ..../..../20.... to ..../..../20....',
                ],
              },
              {
                title: 'Article 2. Monthly Rent, Security Deposit & Termination',
                lines: [
                  'Monthly rent: ................ VND | Security deposit: ................ VND',
                  'Advance notice period and deposit refund timeline upon return.',
                ],
              },
            ],
            footerNote: 'Pre-stitched 4-page pack with witness signature boxes.',
          },
        },
        {
          id: 'bm-06',
          code: 'BM-06',
          badge: 'Most Popular',
          name: 'Carbonless 2-Ply Deposit Contract Book (50 Sets) — Res. 03/2026',
          price: '79.000',
          currency: 'VND',
          packCount: '01 book / 50 2-ply sets',
          highlight: true,
          keywords: ['deposit', 'carbon', '2-ply', 'real estate', 'broker', 'res 03'],
          includedItems: [
            { label: '01 White-pink 2-ply carbonless book containing 50 deposit contracts' },
            { label: 'Crisp self-copying paper — no loose carbon sheets required' },
            { label: 'Backing board + Res. 03/2026 deposit clause quick card', gift: true },
          ],
          items: [
            '01 50-set white-pink carbonless 2-ply deposit book',
            'Self-copying crisp imprint without messy carbon sheets',
            'Included backing board & deposit clause summary card',
          ],
          ctaLabel: 'Order BM-06 on Shopee',
          preview: {
            docType: '2-PLY CARBONLESS BOOK • PERFORATED',
            heading: 'REAL ESTATE DEPOSIT CONTRACT',
            subheading: 'White Copy: Seller • Pink Copy: Buyer',
            sections: [
              {
                title: '1. Property Parcel & Deposit Amount',
                lines: [
                  'Parcel No.: ...... Map Sheet: ...... Location: .........................',
                  'Deposit paid: .................. VND (In words: .......................).',
                ],
              },
              {
                title: '2. Notarization Deadline & Penalty Terms',
                lines: [
                  'Target notarization date: ..../..../20.... at Notary Office: .............',
                  'Seller warranty against disputes & clear double-deposit / forfeit terms.',
                ],
              },
            ],
            footerNote: 'Clean perforated tear-out edge with sequential numbering.',
          },
        },
        {
          id: 'bm-07',
          code: 'BM-07',
          badge: 'Landlord Pack',
          name: 'Combo 05 Lease Agreements + Property Handover Checklists',
          price: '79.000',
          currency: 'VND',
          packCount: '05 leases + 05 handover logs',
          highlight: false,
          keywords: ['handover', 'lease', 'inventory', 'utilities', 'furniture'],
          includedItems: [
            { label: '05 Residential / serviced apartment lease agreements (A4)' },
            { label: '05 Property, furniture, key & utility meter handover logs' },
            { label: '05 Deposit & first-month rent receipt slips', gift: true },
          ],
          items: [
            '05 Lease agreements + 05 Handover inventory logs',
            'Pre-printed furniture, key count, and meter boxes',
            'Included 05 deposit receipt slips',
          ],
          ctaLabel: 'Order BM-07 on Shopee',
          preview: {
            docType: 'HANDOVER RECORD • LEASE ATTACHMENT',
            heading: 'PROPERTY & FURNITURE HANDOVER LOG',
            subheading: 'Attached as an integral appendix to Lease Agreement No. ......',
            sections: [
              {
                title: 'I. Opening Utility Meters & Keys',
                lines: [
                  'Electricity: ......... kWh  |  Water: ......... m3  |  Keys handed: ....',
                ],
              },
              {
                title: 'II. Appliances & Wall Condition',
                lines: [
                  '1. AC / Fridge / Washer: [ ] Good  Notes: ..............................',
                  '2. Paint, plumbing, locks & curtains: ....................................',
                ],
              },
            ],
            footerNote: 'Minimizes end-of-lease deposit deduction disputes.',
          },
        },
        {
          id: 'bm-08',
          code: 'BM-08',
          badge: 'Agency Pack',
          name: 'Combo 02 Carbonless 3-Ply Deposit Books (100 Sets) + Ink Pad',
          price: '159.000',
          currency: 'VND',
          packCount: '02 3-ply books (100 sets) + ink pad',
          highlight: false,
          keywords: ['deposit', '3-ply', 'carbon', 'agency', 'broker', 'ink pad'],
          includedItems: [
            { label: '02 White-pink-yellow 3-ply deposit books (100 total contracts)' },
            { label: 'Copy 1 Seller • Copy 2 Buyer • Copy 3 Broker / Witness archive' },
            { label: '01 Red/blue quick-dry thumbprint ink pad' },
            { label: '02 Title-deed & zoning pre-deposit verification cards', gift: true },
          ],
          items: [
            '02 3-ply carbonless deposit books (100 total contracts)',
            '01 Quick-dry fingerprint ink pad',
            'Included 02 real estate pre-deposit verification cards',
          ],
          ctaLabel: 'Order BM-08 on Shopee',
          preview: {
            docType: '3-PLY CARBONLESS • SELLER - BUYER - BROKER',
            heading: 'TRIPARTITE REAL ESTATE DEPOSIT CONTRACT',
            subheading: 'White: Seller • Pink: Buyer • Yellow: Broker / Witness',
            sections: [
              {
                title: '1. Contracting Parties & Broker Witness',
                lines: [
                  'Seller (A): .....................  Buyer (B): .....................',
                  'Broker / Witness (C): ............................................',
                ],
              },
              {
                title: '2. Payment Schedule & Commission Terms',
                lines: [
                  'Tranche 1: ............ VND  |  Tranche 2 (Notary): ............ VND',
                ],
              },
            ],
            footerNote: 'Built for property agencies and high-frequency field closings.',
          },
        },
      ],
    },
  },
  {
    id: 'dan-su-uy-quyen',
    practiceIds: ['litigation', 'inheritance-law', 'civil-disputes'],
    articleIds: [
      'khoi-kien-doi-no-vay-tai-san-thieu-giay-to-2026',
      'di-chuc-hop-phap-2026-va-tranh-chap-thua-ke',
    ],
    vi: {
      badge: 'Nhóm 03 • Dân sự, Đòi nợ & Di chúc',
      title: 'Giấy Vay Tiền, Khởi Kiện Đòi Nợ & Di Chúc',
      shortTitle: 'Dân sự & Đòi nợ',
      priceRange: '49.000 – 129.000 VNĐ',
      summary:
        'Tổng hợp giấy vay tiền có khung điểm chỉ, giấy ủy quyền, bộ đơn khởi kiện đòi nợ vay / đòi tiền góp vốn và bộ di chúc tham khảo giúp lưu chứng cứ rõ ràng khi giao dịch dân sự.',
      calloutDesc:
        'Kiểm tra checklist 4 chứng cứ trước khi giao tiền vay, góp vốn hoặc lập di chúc, và đặt bộ ấn phẩm A4 in sẵn + hộp mực lăn tay trên Shopee.',
      checklistTitle: '4 điểm cần ghi rõ để giao dịch dân sự & hồ sơ đòi nợ vững chắc',
      checklist: [
        'Ghi đầy đủ họ tên, số CCCD, địa chỉ thường trú và chỗ ở hiện nay của hai bên cùng chữ ký, dấu vân tay ngón trỏ phải.',
        'Thể hiện rõ số tiền bằng số và bằng chữ, thời hạn hoàn trả, lãi suất thỏa thuận (không vượt trần Bộ luật Dân sự) và chứng từ chuyển khoản.',
        'Nếu khởi kiện đòi nợ vay hoặc đòi tiền góp vốn: tập hợp sao kê ngân hàng, tin nhắn/Zalo xác nhận nợ và địa chỉ cư trú của bị đơn.',
        'Đối với di chúc tự viết hoặc di chúc có người làm chứng: kiểm tra kỹ điều kiện về năng lực hành vi dân sự và quy định người thừa kế không phụ thuộc di chúc.',
      ],
      tiers: [
        {
          id: 'bm-09',
          code: 'BM-09',
          badge: 'Giao dịch cá nhân',
          name: 'Bộ 03 Giấy Vay Tiền / Mượn Tài Sản Có Khung Điểm Chỉ',
          price: '49.000',
          currency: 'VNĐ',
          packCount: '03 bộ giấy vay tiền A4 (6 bản)',
          highlight: false,
          keywords: [
            'giay vay tien',
            'muon tai san',
            'diem chi',
            'chuyen khoan',
            'lai suat',
            'dan su',
          ],
          includedItems: [
            { label: '03 Bộ Giấy biên nhận vay tiền / mượn tài sản khổ A4 (mỗi bộ 2 bản)' },
            { label: 'Thiết kế sẵn ô ghi nội dung chuyển khoản & khung điểm chỉ hai bên' },
            { label: 'Bản lưu ý mức trần lãi suất hợp pháp & chứng từ kèm theo', gift: true },
          ],
          items: [
            '03 Bộ giấy vay tiền có sẵn khung ký & điểm chỉ ngón trỏ',
            'Có ô ghi mã giao dịch chuyển khoản ngân hàng',
            'Tặng kèm hướng dẫn kiểm tra trần lãi suất dân sự',
          ],
          ctaLabel: 'Đặt bộ BM-09 trên Shopee',
          preview: {
            docType: 'BIÊN NHẬN DÂN SỰ • KHUNG ĐIỂM CHỈ',
            heading: 'GIẤY BIÊN NHẬN VAY TIỀN / MƯỢN TÀI SẢN',
            subheading: 'Lập thành 02 bản có giá trị ngang nhau, mỗi bên giữ 01 bản',
            sections: [
              {
                title: 'I. Bên cho vay & Bên vay tiền',
                lines: [
                  'Bên cho vay (A): ............................  CCCD: .......................',
                  'Bên vay (B): ................................  CCCD: .......................',
                ],
              },
              {
                title: 'II. Số tiền vay, Hình thức giao nhận & Cam kết hoàn trả',
                lines: [
                  'Số tiền: ................... VNĐ (Bằng chữ: ................................).',
                  'Giao qua: [ ] Tiền mặt  [ ] Chuyển khoản STK: .............. Mã GD: ..........',
                  'Ngày trả cuối cùng: ..../..../20....  Lãi suất (nếu có): ....... %/năm.',
                ],
              },
              {
                title: 'III. Chữ ký & Điểm chỉ ngón trỏ phải',
                lines: [
                  'Bên cho vay (Ký, điểm chỉ): [    ]      Bên vay (Ký, điểm chỉ): [    ]',
                ],
              },
            ],
            footerNote: 'Có sẵn khung trống lớn cho dấu vân tay ngón trỏ phải tránh mờ nhòe.',
          },
        },
        {
          id: 'bm-10',
          code: 'BM-10',
          badge: 'Phổ biến nhất',
          name: 'Combo 04 Bộ Giấy Ủy Quyền & Mua Bán Tài Sản + Hộp Mực',
          price: '79.000',
          currency: 'VNĐ',
          packCount: '04 bộ biểu mẫu + 01 hộp mực',
          highlight: true,
          keywords: [
            'uy quyen',
            'giay uy quyen',
            'mua ban tai san',
            'xe may',
            'hop muc',
            'lan tay',
          ],
          includedItems: [
            { label: '02 Giấy ủy quyền cá nhân + 02 Giấy mua bán / chuyển nhượng tài sản' },
            { label: '01 Hộp mực lăn tay đỏ/xanh bám giấy tốt, nhanh khô' },
            { label: 'Phụ lục phân biệt phạm vi ủy quyền cần công chứng vs. viết tay', gift: true },
          ],
          items: [
            '02 Giấy ủy quyền + 02 Giấy mua bán tài sản A4',
            '01 Hộp mực lăn tay đỏ/xanh chuyên dụng',
            'Tặng kèm lưu ý trường hợp bắt buộc công chứng',
          ],
          ctaLabel: 'Đặt combo BM-10 trên Shopee',
          preview: {
            docType: 'COMBO ỦY QUYỀN & CHUYỂN NHƯỢNG • KÈM HỘP MỰC',
            heading: 'GIẤY ỦY QUYỀN DÂN SỰ / CHUYỂN NHƯỢNG TÀI SẢN',
            subheading: 'Dùng để ghi nhận ủy quyền công việc hoặc giao dịch tài sản thông thường',
            sections: [
              {
                title: 'I. Bên ủy quyền & Bên được ủy quyền',
                lines: [
                  'Bên ủy quyền: ...................................  CCCD: ....................',
                  'Bên nhận ủy quyền: ..............................  CCCD: ....................',
                ],
              },
              {
                title: 'II. Phạm vi công việc, Thời hạn & Thù lao',
                lines: [
                  'Nội dung ủy quyền cụ thể: ....................................................',
                  'Thời hạn: Từ ngày ..../..../20.... đến ngày ..../..../20....',
                ],
              },
            ],
            footerNote: 'Ghi chú rõ các giao dịch BĐS/xe cơ giới cần ra tổ chức hành nghề công chứng.',
          },
        },
        {
          id: 'bm-11',
          code: 'BM-11',
          badge: 'Bộ khởi kiện mới',
          name: 'Bộ Hồ Sơ Khởi Kiện Đòi Nợ Vay & Đòi Tiền Góp Vốn',
          price: '79.000',
          currency: 'VNĐ',
          packCount: '04 bộ hồ sơ tố tụng A4',
          highlight: false,
          keywords: [
            'doi no',
            'khoi kien',
            'doi no vay',
            'gop von',
            'hop tac kinh doanh',
            'toa an',
            'sao ke',
          ],
          includedItems: [
            { label: '02 Đơn khởi kiện đòi nợ vay tài sản + 02 Đơn khởi kiện đòi tiền góp vốn / hợp tác' },
            { label: '02 Bản tự khai & 02 Bảng kê danh mục tài liệu, sao kê, tin nhắn nộp Tòa' },
            { label: 'Hướng dẫn 4 bước lập vi bằng tin nhắn & tính án phí dự kiến (bản in)', gift: true },
          ],
          items: [
            '02 Đơn khởi kiện đòi nợ vay + 02 Đơn đòi tiền góp vốn',
            '02 Bản tự khai + 02 Bảng kê chứng cứ sao kê & tin nhắn',
            'Tặng kèm hướng dẫn trích xuất chứng cứ & dự tính án phí',
          ],
          ctaLabel: 'Đặt bộ BM-11 trên Shopee',
          preview: {
            docType: 'BỘ ĐƠN KHỞI KIỆN DÂN SỰ • KHỔ A4',
            heading: 'ĐƠN KHỞI KIỆN ĐÒI NỢ VAY / ĐÒI TIỀN GÓP VỐN',
            subheading: 'Kính gửi: Tòa án nhân dân có thẩm quyền nơi bị đơn cư trú',
            sections: [
              {
                title: 'I. Người khởi kiện & Người bị kiện',
                lines: [
                  'Nguyên đơn: .............................  Địa chỉ: ...........................',
                  'Bị đơn: .................................  Địa chỉ cư trú: .....................',
                ],
              },
              {
                title: 'II. Tóm tắt giao dịch & Yêu cầu Tòa án giải quyết',
                lines: [
                  '1. Ngày giao tiền / góp vốn & chứng từ chứng minh: ..........................',
                  '2. Buộc bị đơn hoàn trả số tiền gốc: ............ VNĐ & lãi chậm trả: ......',
                ],
              },
              {
                title: 'III. Danh mục chứng cứ đính kèm',
                lines: [
                  '[ ] Giấy vay / Biên bản góp vốn   [ ] Sao kê chuyển khoản   [ ] Tin nhắn',
                ],
              },
            ],
            footerNote: 'Chuẩn bố cục đơn khởi kiện dân sự • Chừa sẵn bảng liệt kê tiền gốc và lãi.',
          },
        },
        {
          id: 'bm-12',
          code: 'BM-12',
          badge: 'Bộ lưu giữ gia đình',
          name: 'Bộ Di Chúc Tham Khảo & Ủy Quyền Dân Sự (08 Bộ) + Hộp Mực',
          price: '129.000',
          currency: 'VNĐ',
          packCount: '08 bộ ấn phẩm + bìa cứng + hộp mực',
          highlight: false,
          keywords: [
            'di chuc',
            'thua ke',
            'uy quyen',
            'vay tien',
            'hop muc',
            'gia dinh',
          ],
          includedItems: [
            { label: '02 Mẫu Di chúc tham khảo có phần người làm chứng (in A4 trang trọng)' },
            { label: '03 Giấy vay tiền có khung điểm chỉ + 03 Giấy ủy quyền dân sự' },
            { label: '01 Bìa hồ sơ bảo quản lâu dài + 01 Hộp mực lăn tay đỏ/xanh' },
            { label: 'Checklist kiểm tra hiệu lực di chúc & hàng thừa kế thứ nhất', gift: true },
          ],
          items: [
            '02 Mẫu Di chúc tham khảo + 03 Giấy vay + 03 Ủy quyền',
            '01 Bìa hồ sơ lưu giữ + 01 Hộp mực lăn tay',
            'Tặng kèm checklist điều kiện di chúc hợp pháp',
          ],
          ctaLabel: 'Đặt bộ BM-12 trên Shopee',
          preview: {
            docType: 'MẪU DI CHÚC THAM KHẢO • KHỔ A4',
            heading: 'BẢN DI CHÚC THAM KHẢO (CÓ NGƯỜI LÀM CHỨNG)',
            subheading: 'Tham khảo bố cục trước khi tự viết tay hoặc công chứng/chứng thực',
            sections: [
              {
                title: 'I. Thông tin người lập di chúc (minh mẫn, tự nguyện)',
                lines: [
                  'Họ và tên: .....................................  Sinh năm: ................',
                  'Số CCCD: ...........................  Nơi cư trú: ..........................',
                ],
              },
              {
                title: 'II. Tài sản định đoạt & Người thừa kế chỉ định',
                lines: [
                  '1. Mô tả tài sản thuộc quyền sở hữu hợp pháp: ..............................',
                  '2. Chỉ định phần tài sản trao cho người thừa kế: ............................',
                ],
              },
              {
                title: 'III. Xác nhận của người làm chứng (nếu không công chứng)',
                lines: [
                  'Làm chứng 1 (Ký, điểm chỉ): [   ]   Làm chứng 2 (Ký, điểm chỉ): [   ]',
                ],
              },
            ],
            footerNote: 'Kèm hướng dẫn rõ điểm khác biệt giữa di chúc tự viết và di chúc công chứng.',
          },
        },
      ],
    },
    en: {
      badge: 'Group 03 • Civil, Debt & Wills',
      title: 'Loan Notes, Debt Claim Filings & Wills',
      shortTitle: 'Civil & Debt Claims',
      priceRange: '49,000 – 129,000 VND',
      summary:
        'A4 printed loan notes with thumbprint boxes, power-of-attorney sheets, debt / capital-contribution claim petition kits, and reference wills to document private civil transactions cleanly.',
      calloutDesc:
        'Review 4 evidentiary safeguards before lending money, investing capital, or drafting a will, and order A4 printed forms + ink pads on Shopee.',
      checklistTitle: '4 Evidentiary Essentials for Civil Loans & Debt Claims',
      checklist: [
        'Record full names, CCCD numbers, registered and current addresses, handwritten signatures, and right index thumbprints.',
        'State principal amount in figures and words, due date, interest rate within Civil Code caps, and bank transfer reference.',
        'For debt or capital-contribution lawsuits, organize bank statements, chat acknowledgments, and respondent address proof.',
        'For reference wills, double-check capacity rules and mandatory forced-heirship protections under the Civil Code.',
      ],
      tiers: [
        {
          id: 'bm-09',
          code: 'BM-09',
          badge: 'Personal Transaction',
          name: '03 Loan / Asset Borrowing Notes with Thumbprint Box (A4)',
          price: '49.000',
          currency: 'VND',
          packCount: '03 loan note sets (6 sheets)',
          highlight: false,
          keywords: ['loan note', 'borrow', 'thumbprint', 'interest', 'bank transfer'],
          includedItems: [
            { label: '03 Dual-copy A4 loan / asset borrowing receipt sets' },
            { label: 'Dedicated bank transfer reference & right-thumbprint boxes' },
            { label: 'Legal interest-cap & evidence check note', gift: true },
          ],
          items: [
            '03 Loan note sets with signature & thumbprint boxes',
            'Dedicated bank transfer transaction field',
            'Included Civil Code interest-cap summary note',
          ],
          ctaLabel: 'Order BM-09 on Shopee',
          preview: {
            docType: 'CIVIL RECEIPT • THUMBPRINT BOX',
            heading: 'LOAN / ASSET BORROWING RECEIPT',
            subheading: 'Executed in 02 equal copies, one retained by each party',
            sections: [
              {
                title: 'I. Lender & Borrower',
                lines: [
                  'Lender (A): .............................  CCCD: .........................',
                  'Borrower (B): ...........................  CCCD: .........................',
                ],
              },
              {
                title: 'II. Principal, Transfer Method & Repayment Date',
                lines: [
                  'Amount: ................. VND (In words: .................................).',
                  'Via: [ ] Cash  [ ] Bank Transfer Ref: .............  Due date: ..../..../20..',
                ],
              },
            ],
            footerNote: 'Oversized thumbprint box keeps smudges clear.',
          },
        },
        {
          id: 'bm-10',
          code: 'BM-10',
          badge: 'Most Popular',
          name: 'Combo 04 Power of Attorney & Asset Sale Forms + Ink Pad',
          price: '79.000',
          currency: 'VND',
          packCount: '04 form sets + 01 ink pad',
          highlight: true,
          keywords: ['power of attorney', 'poa', 'asset sale', 'ink pad'],
          includedItems: [
            { label: '02 Personal power-of-attorney forms + 02 Asset sale sheets' },
            { label: '01 Red/blue quick-dry thumbprint ink pad' },
            { label: 'Appendix separating notarized vs. private authorization scope', gift: true },
          ],
          items: [
            '02 POA forms + 02 Asset sale forms (A4)',
            '01 Quick-dry fingerprint ink pad',
            'Included notarization requirement guide',
          ],
          ctaLabel: 'Order BM-10 on Shopee',
          preview: {
            docType: 'POA & SALE COMBO • INK PAD INCLUDED',
            heading: 'POWER OF ATTORNEY / ASSET TRANSFER FORM',
            subheading: 'For documenting routine personal authorizations or chattel transfers',
            sections: [
              {
                title: 'I. Principal & Authorized Agent',
                lines: [
                  'Principal: ..................................  CCCD: .....................',
                  'Authorized Agent: ...........................  CCCD: .....................',
                ],
              },
              {
                title: 'II. Authorized Scope & Duration',
                lines: [
                  'Authorized acts: ...........................................................',
                  'Effective term: From ..../..../20.... to ..../..../20....',
                ],
              },
            ],
            footerNote: 'Clearly flags transfers that legally require public notarization.',
          },
        },
        {
          id: 'bm-11',
          code: 'BM-11',
          badge: 'New Litigation Kit',
          name: 'Debt & Capital-Contribution Lawsuit Petition Pack (A4)',
          price: '79.000',
          currency: 'VND',
          packCount: '04 court filing sets (A4)',
          highlight: false,
          keywords: ['debt claim', 'lawsuit', 'petition', 'capital contribution', 'court'],
          includedItems: [
            { label: '02 Debt recovery petitions + 02 Capital-contribution claim petitions' },
            { label: '02 Self-statements + 02 Evidence & bank-statement index tables' },
            { label: '4-step chat evidence & court fee estimation guide', gift: true },
          ],
          items: [
            '02 Debt claim + 02 Capital-contribution lawsuit petitions',
            '02 Self-statements + 02 Evidence index schedules',
            'Included chat evidence & court-fee estimation guide',
          ],
          ctaLabel: 'Order BM-11 on Shopee',
          preview: {
            docType: 'CIVIL LAWSUIT PETITION • A4',
            heading: 'PETITION FOR DEBT OR CAPITAL RECOVERY',
            subheading: 'To: Competent People’s Court at Respondent’s Residence',
            sections: [
              {
                title: 'I. Claimant & Respondent',
                lines: [
                  'Plaintiff: .............................  Address: .........................',
                  'Defendant: .............................  Residence: .......................',
                ],
              },
              {
                title: 'II. Principal & Late-Payment Interest Claim',
                lines: [
                  '1. Loan / contribution date & bank transfer record: .........................',
                  '2. Claimed principal: ............ VND  |  Statutory interest: ............',
                ],
              },
            ],
            footerNote: 'Formatted with structured principal and interest claim schedule.',
          },
        },
        {
          id: 'bm-12',
          code: 'BM-12',
          badge: 'Family Archive',
          name: 'Reference Will & Civil Authorization Bundle (08 Sets) + Ink Pad',
          price: '129.000',
          currency: 'VND',
          packCount: '08 sets + archive folder + ink pad',
          highlight: false,
          keywords: ['will', 'inheritance', 'poa', 'loan note', 'family'],
          includedItems: [
            { label: '02 Reference Will templates with witness execution section (A4)' },
            { label: '03 Loan notes with thumbprint boxes + 03 Civil POA forms' },
            { label: '01 Archive folder + 01 Red/blue quick-dry ink pad' },
            { label: 'Will validity & forced-heirship checklist', gift: true },
          ],
          items: [
            '02 Reference Wills + 03 Loan notes + 03 POA forms',
            '01 Archive folder + 01 Quick-dry ink pad',
            'Included will validity checklist',
          ],
          ctaLabel: 'Order BM-12 on Shopee',
          preview: {
            docType: 'REFERENCE WILL • A4 ARCHIVE PACK',
            heading: 'REFERENCE WILL TEMPLATE (WITNESSED)',
            subheading: 'Layout reference prior to handwritten drafting or notarization',
            sections: [
              {
                title: 'I. Testator Details',
                lines: [
                  'Full name: ..................................  DOB: ......................',
                  'CCCD No.: ...........................  Address: ............................',
                ],
              },
              {
                title: 'II. Estate Assets & Beneficiaries',
                lines: [
                  '1. Lawfully owned assets described for distribution: .......................',
                  '2. Named beneficiaries & shares: ...........................................',
                ],
              },
            ],
            footerNote: 'Highlights key rules distinguishing handwritten vs. notarized wills.',
          },
        },
      ],
    },
  },
];

export function getFormNicheById(id) {
  return LEGAL_FORM_NICHES.find((niche) => niche.id === id) || null;
}

export function getFormNicheForPractice(practiceId) {
  return LEGAL_FORM_NICHES.find((niche) => niche.practiceIds.includes(practiceId)) || null;
}

export function getFormNicheForArticle(articleId) {
  return LEGAL_FORM_NICHES.find((niche) => niche.articleIds.includes(articleId)) || null;
}

export function getAllFormItems(locale = 'vi') {
  const safeLocale = locale === 'en' ? 'en' : 'vi';
  return LEGAL_FORM_NICHES.flatMap((niche) =>
    niche[safeLocale].tiers.map((tier) => ({
      ...tier,
      nicheId: niche.id,
      nicheTitle: niche[safeLocale].title,
    }))
  );
}

export function filterFormNiches({ nicheId = null, query = '', locale = 'vi' } = {}) {
  const safeLocale = locale === 'en' ? 'en' : 'vi';
  const normalizedQuery = normalizeSearchText(query);

  const scopedNiches =
    nicheId && FORM_NICHE_SLUGS.has(nicheId)
      ? LEGAL_FORM_NICHES.filter((niche) => niche.id === nicheId)
      : LEGAL_FORM_NICHES;

  if (!normalizedQuery) {
    return scopedNiches;
  }

  return scopedNiches
    .map((niche) => {
      const content = niche[safeLocale];
      const matchingTiers = content.tiers.filter((tier) => {
        const includedText = (tier.includedItems || []).map((item) => item.label).join(' ');
        const haystack = normalizeSearchText(
          `${tier.code} ${tier.badge} ${tier.name} ${tier.packCount || ''} ${(tier.keywords || []).join(' ')} ${includedText}`
        );
        return haystack.includes(normalizedQuery);
      });

      if (matchingTiers.length === 0) return null;

      return {
        ...niche,
        [safeLocale]: {
          ...content,
          tiers: matchingTiers,
        },
      };
    })
    .filter(Boolean);
}
