import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import CrmWorkspace from '../../src/components/crm/CrmWorkspace';
import { isValidPhone, normalizePhone, sanitizeInput } from '../../src/utils/security';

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

function PrototypeApp() {
  const [inquiries, setInquiries] = useState(INITIAL_MOCK_INQUIRIES);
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

  return (
    <CrmWorkspace
      currentUser={MOCK_USER}
      inquiries={inquiries}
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
    />
  );
}

createRoot(document.getElementById('root')).render(<PrototypeApp />);
