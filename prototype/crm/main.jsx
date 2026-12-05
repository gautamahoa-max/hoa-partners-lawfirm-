import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import CrmWorkspace from '../../src/components/crm/CrmWorkspace';
import { isValidPhone, normalizePhone, sanitizeInput } from '../../src/utils/security';
import {
  validateContactPayload,
  validateMatterPayload,
  validateMatterPatch,
  validateActivityPayload,
  validateTaskPayload,
  validateTaskPatch,
  deriveMatterFromLead,
} from '../../src/utils/crmClio';
import {
  validatePaymentPayload,
  validatePaymentPatch,
} from '../../src/utils/crmBilling';

const daysOffset = (days, hour = 9) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 15, 0, 0);
  return d;
};

const INITIAL_MOCK_INQUIRIES = [
  {
    id: 'mock-01',
    fullName: 'Trần Minh Khôi',
    phone: '0988886447',
    email: 'khoi.tran@saigonland.vn',
    service: 'Tranh chấp Đất đai & Bất động sản',
    practiceArea: 'real-estate',
    matterCode: '2026-DD-001',
    assignedLawyer: 'LS. Võ Văn Hoà',
    contractSigned: false,
    feeQuoted: 35000000,
    feePaid: 0,
    billingStatus: 'quoted',
    priority: 'urgent',
    conflictCheck: 'clear',
    conflictNotes: 'Đã kiểm tra danh sách đương sự 2020–2026: không trùng bên đối lập.',
    nextActionAt: daysOffset(1, 14).toISOString(),
    nextActionNote: 'Gặp khách hàng ký Hợp đồng dịch vụ pháp lý tại VP TP.HCM',
    notes:
      'Tranh chấp ranh giới thửa đất 420m² tại phường Hiệp Bình Chánh, TP. Thủ Đức. Hàng xóm xây tường lấn 1,2m ngang đã lập vi bằng thừa phát lại.',
    lawyerNotes: 'Đã xem trích lục đo vẽ hiện trạng. Đề xuất gửi thông báo thương lượng lần cuối trước khi nộp đơn TAND TP. Thủ Đức.',
    status: 'new',
    source: 'linh_vuc:real-estate',
    lang: 'vi',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: daysOffset(0, 8),
    consentNumber: '14/2026/TCT-HCS',
    consentSeq: 14,
    createdAt: daysOffset(0, 8),
  },
  {
    id: 'mock-02',
    fullName: 'Nguyễn Ngọc Ánh',
    phone: '0903451822',
    email: 'ngocanh.nguyen@gmail.com',
    service: 'Hôn nhân & Gia đình',
    practiceArea: 'family',
    priority: 'high',
    conflictCheck: 'pending',
    nextActionAt: daysOffset(-1, 10).toISOString(), // overdue demo
    nextActionNote: 'Gọi lại hẹn lịch nộp hồ sơ tại TAND Quận 7',
    notes:
      'Yêu cầu tư vấn ly hôn đơn phương và phân chia tài sản chung gồm 01 căn hộ tại Quận 7 và cổ phần công ty TNHH hai thành viên.',
    lawyerNotes: '',
    status: 'new',
    source: 'web_contact_form',
    lang: 'vi',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: daysOffset(-1, 14),
    consentNumber: '13/2026/TCT-HCS',
    consentSeq: 13,
    createdAt: daysOffset(-1, 14),
  },
  {
    id: 'mock-03',
    fullName: 'Lê Quốc Bảo',
    phone: '0918772304',
    service: 'Tư vấn hợp đồng dân sự',
    practiceArea: 'contract',
    priority: 'high',
    conflictCheck: 'clear',
    conflictNotes: 'Không đại diện cho bên bán trong bất kỳ giao dịch nào.',
    nextActionAt: daysOffset(2, 15).toISOString(),
    nextActionNote: 'Xem bản gốc GCNQSDĐ tại VP Buôn Ma Thuột',
    notes:
      'Rà soát hợp đồng đặt cọc mua nhà 12 tỷ đồng tại Buôn Ma Thuột, Đắk Lắk; kiểm tra điều khoản phạt cọc và giải chấp ngân hàng.',
    lawyerNotes: 'Hẹn 15h chiều thứ Năm tại văn phòng Buôn Ma Thuột xem bản gốc GCNQSDĐ.',
    status: 'contacted',
    source: 'bang_gia:#04',
    lang: 'vi',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: daysOffset(-2, 10),
    consentNumber: '12/2026/TCT-HCS',
    consentSeq: 12,
    createdAt: daysOffset(-2, 10),
    updatedAt: daysOffset(-1, 16),
    updatedBy: 'gautamahoa@gmail.com',
  },
  {
    id: 'mock-04',
    fullName: 'Trần Minh Khôi',
    phone: '+84988886447',
    practiceArea: 'real-estate',
    priority: 'normal',
    conflictCheck: 'clear',
    notes: 'Khách gửi bổ sung ảnh chụp sổ đỏ cấp năm 2018 qua Zalo cá nhân của luật sư.',
    lawyerNotes: 'Gộp chung bộ hồ sơ thửa đất Thủ Đức.',
    status: 'contacted',
    source: 'zalo',
    lang: 'vi',
    createdAt: daysOffset(0, 11),
    updatedAt: daysOffset(0, 12),
    updatedBy: 'gautamahoa@gmail.com',
  },
  {
    id: 'mock-05',
    fullName: 'Phạm Hoàng Yến',
    phone: '0977234901',
    email: 'yen.pham@phuongnamcorp.com',
    service: 'Thừa kế & Phân chia Di sản',
    practiceArea: 'inheritance',
    matterCode: '2026-TK-001',
    assignedLawyer: 'LS. Võ Văn Hoà',
    contractSigned: true,
    feeQuoted: 50000000,
    feePaid: 25000000,
    billingStatus: 'partial',
    priority: 'normal',
    conflictCheck: 'clear',
    nextActionAt: daysOffset(5, 9).toISOString(),
    nextActionNote: 'Nộp trích lục hộ tịch tại UBND huyện Cư Mgar',
    notes:
      'Cha mất không để lại di chúc, 4 anh chị em không thống nhất chia quyền sử dụng đất nông nghiệp và nhà ở tại huyện Cư Mgar.',
    lawyerNotes: 'Đã ký hợp đồng dịch vụ pháp lý giai đoạn tiền tố tụng. Đang thu thập giấy xác nhận quan hệ nhân thân.',
    status: 'in_progress',
    source: 'linh_vuc:inheritance',
    lang: 'vi',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: daysOffset(-4, 9),
    consentNumber: '11/2026/TCT-HCS',
    consentSeq: 11,
    createdAt: daysOffset(-4, 9),
    updatedAt: daysOffset(-2, 17),
    updatedBy: 'vovanhoa.bank@gmail.com',
  },
  {
    id: 'mock-06',
    fullName: 'Vũ Đức Thịnh',
    phone: '0938119205',
    service: 'Tranh tụng Dân sự tại Tòa án các cấp',
    practiceArea: 'litigation',
    priority: 'urgent',
    conflictCheck: 'conflict',
    conflictNotes: 'Bên nguyên đơn từng tư vấn sơ bộ tháng 03/2025 — cần từ chối hoặc xin văn bản miễn trừ xung đột.',
    notes:
      'Đại diện bị đơn trong vụ án đòi lại tài sản cho mượn đứng tên hộ trị giá 3,4 tỷ đồng tại TAND Quận Bình Thạnh.',
    lawyerNotes: 'Đã nộp bản tự bảo vệ và chứng cứ sao kê chuyển khoản 2019–2023. Chờ lịch hòa giải tiếp theo.',
    status: 'in_progress',
    source: 'linh_vuc:litigation',
    lang: 'vi',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: daysOffset(-6, 15),
    consentNumber: '10/2026/TCT-HCS',
    consentSeq: 10,
    createdAt: daysOffset(-6, 15),
    updatedAt: daysOffset(-1, 9),
    updatedBy: 'gautamahoa@gmail.com',
  },
  {
    id: 'mock-07',
    fullName: 'Đặng Thị Thu Thảo',
    phone: '0909654321',
    practiceArea: 'tort',
    priority: 'normal',
    conflictCheck: 'pending',
    notes: 'Gọi hotline hỏi thủ tục khởi kiện bồi thường thiệt hại ngoài hợp đồng do tai nạn lao động.',
    lawyerNotes: 'Đã tư vấn sơ bộ về giám định tỷ lệ thương tật và thời hiệu khởi kiện 3 năm.',
    status: 'new',
    source: 'hotline',
    lang: 'vi',
    createdAt: daysOffset(-1, 17),
  },
  {
    id: 'mock-08',
    fullName: 'Hoàng Văn Nam',
    phone: '0962448910',
    email: 'nam.hoang@daklakcoffee.vn',
    service: 'Hợp đồng Dân sự & Nghĩa vụ tài sản',
    practiceArea: 'contract',
    priority: 'high',
    conflictCheck: 'clear',
    notes:
      'Thu hồi công nợ hợp đồng cung ứng cà phê nhân quá hạn thanh toán 18 tháng, tổng gốc 850 triệu đồng.',
    lawyerNotes: 'Đã gửi thư yêu cầu thanh toán lần 1. Bên nợ đề nghị trả góp 3 đợt.',
    status: 'contacted',
    source: 'web_contact_form',
    lang: 'vi',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: daysOffset(-5, 11),
    consentNumber: '09/2026/TCT-HCS',
    consentSeq: 9,
    createdAt: daysOffset(-5, 11),
    updatedAt: daysOffset(-3, 10),
    updatedBy: 'gautamahoa@gmail.com',
  },
  {
    id: 'mock-09',
    fullName: 'Bùi Thị Mỹ Linh',
    phone: '0914228765',
    practiceArea: 'inheritance',
    priority: 'low',
    conflictCheck: 'clear',
    notes: 'Khách đến trực tiếp văn phòng TP.HCM nhờ thẩm định di chúc viết tay của ông nội trước khi khai nhận di sản.',
    lawyerNotes: 'Đã hoàn tất văn bản tư vấn và hướng dẫn thủ tục công chứng niêm yết.',
    status: 'completed',
    source: 'office',
    lang: 'vi',
    createdAt: daysOffset(-9, 10),
    updatedAt: daysOffset(-5, 16),
    updatedBy: 'vovanhoa.bank@gmail.com',
  },
  {
    id: 'mock-10',
    fullName: 'Nguyễn Thành Đạt',
    phone: '0945110283',
    email: 'dat.nt@gmail.com',
    service: 'Bồi thường thiệt hại ngoài hợp đồng',
    practiceArea: 'tort',
    priority: 'normal',
    conflictCheck: 'pending',
    notes: 'Công trình liền kề thi công ép cọc gây nứt tường nhà cấp 4, cần giám định xây dựng và yêu cầu bồi thường.',
    lawyerNotes: 'Đang chờ kết quả kiểm định chất lượng công trình.',
    status: 'in_progress',
    source: 'web_contact_form',
    lang: 'vi',
    createdAt: daysOffset(-14, 13),
    updatedAt: daysOffset(-8, 11),
    updatedBy: 'gautamahoa@gmail.com',
  },
  {
    id: 'mock-11',
    fullName: 'Đỗ Thị Kim Chi',
    phone: '0983556712',
    email: 'kimchi.do@yahoo.com',
    service: 'Thừa kế & Phân chia Di sản',
    practiceArea: 'inheritance',
    priority: 'normal',
    conflictCheck: 'clear',
    notes: 'Hoàn tất thủ tục khai nhận di sản thừa kế căn nhà tại quận Phú Nhuận cho 3 đồng thừa kế.',
    lawyerNotes: 'Đã cập nhật biến động sang tên sổ hồng cho khách hàng.',
    status: 'completed',
    source: 'trang_chu:representation',
    lang: 'vi',
    consentVersion: 'HP-PDPL-02/2026',
    consentAcceptedAt: daysOffset(-18, 9),
    consentNumber: '06/2026/TCT-HCS',
    consentSeq: 6,
    createdAt: daysOffset(-18, 9),
    updatedAt: daysOffset(-4, 15),
    updatedBy: 'gautamahoa@gmail.com',
  },
  {
    id: 'mock-12',
    fullName: 'Trương Quang Vinh',
    phone: '0971330945',
    practiceArea: 'contract',
    priority: 'low',
    conflictCheck: 'clear',
    notes: 'Tư vấn điều chỉnh hợp đồng thuê mặt bằng thương mại 5 năm tại Quận 1 và điều khoản chấm dứt sớm.',
    lawyerNotes: 'Đã giao dự thảo phụ lục sửa đổi hợp đồng thuê mặt bằng.',
    status: 'completed',
    source: 'zalo',
    lang: 'vi',
    createdAt: daysOffset(-22, 14),
    updatedAt: daysOffset(-15, 11),
    updatedBy: 'vovanhoa.bank@gmail.com',
  },
  {
    id: 'mock-13',
    fullName: 'Phan Thanh Tùng',
    phone: '0908112233',
    email: 'tung.phan@minhlong.vn',
    service: 'Tranh tụng Dân sự tại Tòa án các cấp',
    practiceArea: 'litigation',
    priority: 'high',
    conflictCheck: 'clear',
    nextActionAt: daysOffset(3, 8).toISOString(),
    nextActionNote: 'Phiên tòa phúc thẩm TAND TP. Hồ Chí Minh',
    notes: 'Kháng cáo bản án dân sự sơ thẩm về tranh chấp hợp đồng hợp tác đầu tư góp vốn kinh doanh.',
    lawyerNotes: 'Đang tổng hợp luận cứ phúc thẩm gửi TAND TP. Hồ Chí Minh.',
    status: 'in_progress',
    source: 'bang_gia:#18',
    lang: 'vi',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: daysOffset(-11, 10),
    consentNumber: '08/2026/TCT-HCS',
    consentSeq: 8,
    createdAt: daysOffset(-11, 10),
    updatedAt: daysOffset(-2, 10),
    updatedBy: 'gautamahoa@gmail.com',
  },
  {
    id: 'mock-14',
    fullName: 'Nguyễn Minh Quân',
    phone: '0919887766',
    email: 'quan.nguyen@gmail.com',
    service: 'Hôn nhân & Gia đình',
    practiceArea: 'family',
    priority: 'normal',
    conflictCheck: 'clear',
    notes: 'Xin tư vấn thay đổi người trực tiếp nuôi con sau ly hôn và điều chỉnh mức cấp dưỡng hàng tháng.',
    lawyerNotes: '',
    status: 'contacted',
    source: 'linh_vuc:family',
    lang: 'vi',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: daysOffset(-3, 16),
    consentNumber: '07/2026/TCT-HCS',
    consentSeq: 7,
    createdAt: daysOffset(-3, 16),
    updatedAt: daysOffset(-2, 9),
    updatedBy: 'gautamahoa@gmail.com',
  },
  {
    id: 'mock-15',
    fullName: 'Lý Minh Tuấn',
    phone: '0902771884',
    service: 'Hợp đồng Dân sự & Nghĩa vụ tài sản',
    practiceArea: 'contract',
    contractSigned: false,
    priority: 'low',
    conflictCheck: 'clear',
    notes: 'Yêu cầu tư vấn sơ bộ hợp đồng đặt cọc mua đất năm 2024 nhưng chưa ký hợp đồng dịch vụ.',
    lawyerNotes: 'Khách đã tự thương lượng xong, hồ sơ lưu trữ quá 24 tháng — cần rà soát xóa theo PDPL.',
    status: 'completed',
    source: 'web_contact_form',
    lang: 'vi',
    consentVersion: 'HP-PDPL-02/2026',
    consentAcceptedAt: daysOffset(-760, 10),
    consentNumber: '01/2024/TCT-HCS',
    consentSeq: 1,
    createdAt: daysOffset(-760, 10),
    updatedAt: daysOffset(-750, 15),
    updatedBy: 'gautamahoa@gmail.com',
  },
];

const MOCK_USER = {
  displayName: 'Luật sư Võ Văn Hoà',
  email: 'gautamahoa@gmail.com',
  photoURL: '',
};

const INITIAL_MOCK_CONTACTS = [
  {
    id: 'contact-01',
    fullName: 'Phạm Hoàng Yến',
    phone: '0977234901',
    normalizedPhone: '0977234901',
    email: 'yen.pham@phuongnamcorp.com',
    type: 'client',
    idNumber: '079185004411',
    address: 'Quận 3, TP. Hồ Chí Minh',
    notes: 'Khách hàng đại diện đồng thừa kế tại Q.3.',
  },
  {
    id: 'contact-02',
    fullName: 'Ông Nguyễn Văn Hùng',
    phone: '0903111222',
    normalizedPhone: '0903111222',
    type: 'opposing',
    idNumber: '079072009988',
    address: 'TP. Thủ Đức, TP. Hồ Chí Minh',
    notes: 'Bên bị đơn trong tranh chấp ranh giới đất tại Hiệp Bình Chánh.',
  },
];

const INITIAL_MOCK_MATTERS = [
  {
    id: 'matter-01',
    matterCode: '2026-TK-001',
    title: 'Phạm Hoàng Yến — Khai nhận & phân chia di sản thừa kế',
    contactId: 'contact-01',
    contactName: 'Phạm Hoàng Yến',
    contactPhone: '0977234901',
    leadId: 'mock-05',
    practiceArea: 'inheritance',
    status: 'open',
    stage: 'first_instance',
    assignedLawyer: 'LS. Võ Văn Hoà',
    opposingParty: 'Ông Phạm Hoàng Nam',
    courtName: 'TAND Quận 3, TP. HCM',
    docketNumber: '88/2026/TLST-DS',
    conflictCheck: 'clear',
    contractSigned: true,
    feeQuoted: 50000000,
    driveFolderUrl: 'https://drive.google.com/drive/folders/demo-tk-001',
    docLinks: [
      {
        label: 'Hợp đồng dịch vụ pháp lý 2026-TK-001',
        url: 'https://docs.google.com/document/d/demo-hd/edit',
        category: 'contract',
      },
      {
        label: 'Đơn khởi kiện chia di sản',
        url: 'https://docs.google.com/document/d/demo-don/edit',
        category: 'pleading',
      },
    ],
    notes: 'Đang thụ lý sơ thẩm tại TAND Quận 3. Đã hoàn tất xác minh hàng thừa kế thứ nhất.',
  },
];

const INITIAL_MOCK_ACTIVITIES = [
  {
    id: 'act-01',
    matterId: 'matter-01',
    type: 'hearing',
    summary: 'Tham dự phiên họp kiểm tra việc giao nộp, tiếp cận chứng cứ tại TAND Quận 3.',
    occurredAt: daysOffset(-2, 9).toISOString(),
    actor: 'gautamahoa@gmail.com',
  },
  {
    id: 'act-02',
    matterId: 'matter-01',
    type: 'system',
    summary: 'Khởi tạo vụ việc 2026-TK-001 từ hồ sơ tiếp nhận (05/2026/TCT-HCS).',
    occurredAt: daysOffset(-5, 10).toISOString(),
    actor: 'gautamahoa@gmail.com',
  },
];

const INITIAL_MOCK_TASKS = [
  {
    id: 'task-01',
    matterId: 'matter-01',
    matterCode: '2026-TK-001',
    title: 'Phiên họp kiểm tra chứng cứ & hòa giải lần 2',
    kind: 'hearing',
    dueAt: daysOffset(0, 14).toISOString(),
    location: 'Phòng 04, TAND Quận 3, TP. HCM',
    assignee: 'LS. Võ Văn Hoà',
    status: 'todo',
    priority: 'urgent',
    notes: 'Mang theo bản chính trích lục khai sinh và vi bằng.',
  },
  {
    id: 'task-02',
    matterId: 'matter-01',
    matterCode: '2026-TK-001',
    title: 'Hạn nộp bản tự khai bổ sung của các đồng thừa kế',
    kind: 'deadline',
    dueAt: daysOffset(-1, 16).toISOString(),
    location: 'TAND Quận 3',
    assignee: 'LS. Võ Văn Hoà',
    status: 'todo',
    priority: 'high',
    notes: 'Cần xác nhận lại chữ ký của người thừa kế thứ 3.',
  },
  {
    id: 'task-03',
    matterId: 'matter-01',
    matterCode: '2026-TK-001',
    title: 'Họp khách hàng rà soát phương án phân chia di sản',
    kind: 'meeting',
    dueAt: daysOffset(3, 10).toISOString(),
    location: 'Văn phòng HQVN TP.HCM',
    assignee: 'LS. Võ Văn Hoà',
    status: 'todo',
    priority: 'normal',
    notes: '',
  },
  {
    id: 'task-04',
    matterId: 'matter-01',
    matterCode: '2026-TK-001',
    title: 'Thu thập sao kê định giá thửa đất Q.3',
    kind: 'task',
    dueAt: daysOffset(-3, 9).toISOString(),
    location: '',
    assignee: 'LS. Võ Văn Hoà',
    status: 'done',
    priority: 'normal',
    notes: '',
  },
];

const INITIAL_MOCK_PAYMENTS = [
  {
    id: 'pay-01',
    matterId: 'matter-01',
    matterCode: '2026-TK-001',
    kind: 'fee',
    label: 'Đợt 1 - Ký Hợp đồng dịch vụ pháp lý',
    amount: 25000000,
    dueDate: daysOffset(-10).toISOString().slice(0, 10),
    paidAt: daysOffset(-9).toISOString(),
    status: 'paid',
    method: 'bank_transfer',
    notes: 'Đã nhận chuyển khoản VCB',
  },
  {
    id: 'pay-02',
    matterId: 'matter-01',
    matterCode: '2026-TK-001',
    kind: 'fee',
    label: 'Đợt 2 - Nộp đơn & Tham dự hòa giải sơ thẩm',
    amount: 25000000,
    dueDate: daysOffset(-1).toISOString().slice(0, 10), // overdue demo
    paidAt: '',
    status: 'unpaid',
    method: 'bank_transfer',
    notes: 'Gửi ĐNTT nhắc thanh toán trước phiên tòa',
  },
  {
    id: 'pay-03',
    matterId: 'matter-01',
    matterCode: '2026-TK-001',
    kind: 'expense',
    label: 'Tạm ứng lệ phí trích lục & định giá tài sản',
    amount: 3500000,
    dueDate: daysOffset(5).toISOString().slice(0, 10),
    paidAt: '',
    status: 'unpaid',
    method: 'cash',
    notes: 'Nộp tại TAND Quận 3',
  },
];

function PrototypeApp() {
  const [inquiries, setInquiries] = useState(INITIAL_MOCK_INQUIRIES);
  const [contacts, setContacts] = useState(INITIAL_MOCK_CONTACTS);
  const [matters, setMatters] = useState(INITIAL_MOCK_MATTERS);
  const [activities, setActivities] = useState(INITIAL_MOCK_ACTIVITIES);
  const [tasks, setTasks] = useState(INITIAL_MOCK_TASKS);
  const [payments, setPayments] = useState(INITIAL_MOCK_PAYMENTS);
  const [notice, setNotice] = useState('');

  const handleUpdateFields = async (id, patch) => {
    setInquiries((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, ...patch, updatedAt: new Date(), updatedBy: MOCK_USER.email }
          : item
      )
    );
    return true;
  };

  const handleUpdateStatus = (id, status) => {
    handleUpdateFields(id, { status });
  };

  const handleSaveNotes = async (id, text) => handleUpdateFields(id, { lawyerNotes: text });

  const handleDelete = (id) => {
    if (!window.confirm('Xóa hồ sơ mẫu này khỏi bản xem trước?')) return;
    setInquiries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCreateManualLead = async ({ fullName, phone, notes, source }) => {
    const cleanName = sanitizeInput(fullName, 120).trim();
    const cleanPhone = sanitizeInput(phone, 25).trim();
    const cleanNotes = sanitizeInput(notes, 2000).trim();
    if (!cleanName || !isValidPhone(cleanPhone) || !cleanNotes) {
      return {
        ok: false,
        error: 'Vui lòng nhập đầy đủ Họ tên, SĐT hợp lệ (9–15 số) và Nội dung vụ việc.',
      };
    }

    const newItem = {
      id: `mock-${Date.now()}`,
      fullName: cleanName,
      phone: normalizePhone(cleanPhone),
      notes: cleanNotes,
      status: 'new',
      priority: 'normal',
      conflictCheck: 'pending',
      source: source || 'zalo',
      lang: 'vi',
      createdAt: new Date(),
    };
    setInquiries((prev) => [newItem, ...prev]);
    return { ok: true };
  };

  const handleExportPdf = (item, consentNumber) => {
    window.alert(`Bản mẫu: Tải PDF Thư chấp thuận ${consentNumber || ''} cho ${item.fullName}`);
  };

  const handleExportCsv = (rows) => {
    window.alert(`Bản mẫu: Xuất CSV gồm ${rows.length} hồ sơ đang hiển thị`);
  };

  const handleConvertLead = async (lead) => {
    try {
      const derived = deriveMatterFromLead(lead, { existingContacts: contacts, existingMatters: matters });
      let contactId = derived.existingContact?.id || '';
      if (!contactId) {
        contactId = `contact-${Date.now()}`;
        setContacts((prev) => [{ id: contactId, ...derived.newContact }, ...prev]);
      }
      const matterId = `matter-${Date.now()}`;
      setMatters((prev) => [{ id: matterId, ...derived.matter, contactId }, ...prev]);
      setActivities((prev) => [
        { id: `act-${Date.now()}`, matterId, ...derived.activity, actor: MOCK_USER.email },
        ...prev,
      ]);
      await handleUpdateFields(lead.id, {
        convertedMatterId: matterId,
        convertedContactId: contactId,
        status: 'in_progress',
        matterCode: derived.matter.matterCode,
      });
      return { ok: true, matterId };
    } catch (err) {
      return { ok: false, error: err?.message || 'Lỗi chuyển Lead.' };
    }
  };

  const handleCreateContact = async (payload) => {
    try {
      const clean = validateContactPayload(payload);
      setContacts((prev) => [{ id: `contact-${Date.now()}`, ...clean }, ...prev]);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message };
    }
  };

  const handleUpdateContact = async (id, payload) => {
    try {
      const clean = validateContactPayload(payload);
      setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, ...clean } : c)));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message };
    }
  };

  const handleDeleteContact = (id) => setContacts((prev) => prev.filter((c) => c.id !== id));

  const handleCreateMatter = async (payload) => {
    try {
      const clean = validateMatterPayload(payload);
      const id = `matter-${Date.now()}`;
      setMatters((prev) => [{ id, ...clean }, ...prev]);
      return { ok: true, id };
    } catch (err) {
      return { ok: false, error: err?.message };
    }
  };

  const handleUpdateMatter = async (id, patch) => {
    try {
      const clean = validateMatterPatch(patch);
      setMatters((prev) => prev.map((m) => (m.id === id ? { ...m, ...clean } : m)));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message };
    }
  };

  const handleDeleteMatter = (id) => setMatters((prev) => prev.filter((m) => m.id !== id));

  const handleCreateActivity = async (payload) => {
    try {
      const clean = validateActivityPayload(payload);
      setActivities((prev) => [{ id: `act-${Date.now()}`, ...clean, actor: MOCK_USER.email }, ...prev]);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message };
    }
  };

  const handleDeleteActivity = (id) => setActivities((prev) => prev.filter((a) => a.id !== id));

  const handleCreateTask = async (payload) => {
    try {
      const clean = validateTaskPayload(payload);
      setTasks((prev) => [{ id: `task-${Date.now()}`, ...clean }, ...prev]);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message };
    }
  };

  const handleUpdateTask = async (id, patch) => {
    try {
      const clean = validateTaskPatch(patch);
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...clean } : t)));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message };
    }
  };

  const handleDeleteTask = (id) => setTasks((prev) => prev.filter((t) => t.id !== id));

  const handleCreatePayment = async (payload) => {
    try {
      const clean = validatePaymentPayload(payload);
      setPayments((prev) => [{ id: `pay-${Date.now()}`, ...clean }, ...prev]);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message };
    }
  };

  const handleUpdatePayment = async (id, patch) => {
    try {
      const clean = validatePaymentPatch(patch);
      setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, ...clean } : p)));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message };
    }
  };

  const handleDeletePayment = (id) => setPayments((prev) => prev.filter((p) => p.id !== id));

  return (
    <CrmWorkspace
      currentUser={MOCK_USER}
      inquiries={inquiries}
      contacts={contacts}
      matters={matters}
      activities={activities}
      tasks={tasks}
      payments={payments}
      isDataLoading={false}
      dataError={notice}
      onDismissError={() => setNotice('')}
      onBack={() => window.alert('Bản mẫu: Điều hướng về trang chủ hoabestrong.com')}
      onLogout={() => window.alert('Bản mẫu: Đăng xuất khỏi Cổng luật sư')}
      onUpdateStatus={handleUpdateStatus}
      onSaveNotes={handleSaveNotes}
      onUpdateFields={handleUpdateFields}
      onDelete={handleDelete}
      onExportPdf={handleExportPdf}
      exportingPdfId={null}
      onCreateManualLead={handleCreateManualLead}
      onExportCsv={handleExportCsv}
      onConvertLead={handleConvertLead}
      onCreateContact={handleCreateContact}
      onUpdateContact={handleUpdateContact}
      onDeleteContact={handleDeleteContact}
      onCreateMatter={handleCreateMatter}
      onUpdateMatter={handleUpdateMatter}
      onDeleteMatter={handleDeleteMatter}
      onCreateActivity={handleCreateActivity}
      onDeleteActivity={handleDeleteActivity}
      onCreateTask={handleCreateTask}
      onUpdateTask={handleUpdateTask}
      onDeleteTask={handleDeleteTask}
      onCreatePayment={handleCreatePayment}
      onUpdatePayment={handleUpdatePayment}
      onDeletePayment={handleDeletePayment}
    />
  );
}

createRoot(document.getElementById('root')).render(<PrototypeApp />);
