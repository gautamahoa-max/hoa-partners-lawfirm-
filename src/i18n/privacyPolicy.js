/**
 * Structured bilingual content for the Privacy & Data Protection Center (/chinh-sach-bao-mat).
 * Personal portal operated by Vo Van Hoa (Trainee Lawyer) under Law No. 91/2025/QH15,
 * Decree No. 356/2025/ND-CP, and Article 14 / Article 25 principles of the Law on Lawyers.
 */
export const PRIVACY_POLICY_CONTENT = {
  vi: {
    eyebrow: 'BẢO VỆ DỮ LIỆU CÁ NHÂN • LUẬT 91/2025/QH15',
    title: 'Chính sách Bảo mật Dữ liệu Cá nhân',
    viewConsentBtn: 'Xem toàn văn Thư chấp thuận',
    tocTitle: 'Mục lục Chính sách (08 Điều)',
    crossTermsLabel: 'Xem Điều khoản sử dụng & Miễn trừ trách nhiệm →',
    contactPageCta: 'Gửi thông tin trao đổi sơ bộ',
    articles: [
      {
        id: 'cam-ket-va-ben-kiem-soat',
        number: '01',
        shortTitle: 'Cam kết & Cá nhân quản lý',
        heading: 'Điều 1. Cam kết Bảo mật & Cá nhân Kiểm soát Dữ liệu',
        paragraphs: [
          'Võ Văn Hoà (Người tập sự hành nghề luật sư, chủ quản trang thông tin cá nhân hoabestrong.com) xác định việc bảo vệ dữ liệu cá nhân và giữ gìn bí mật thông tin người gửi là nguyên tắc nghề nghiệp cốt lõi, tuân thủ chặt chẽ quy trình thu thập, lưu giữ và bảo vệ dữ liệu theo pháp luật Việt Nam.',
          'Chính sách này công bố công khai cách thức dữ liệu cá nhân được tiếp nhận và bảo vệ khi Quý khách truy cập website, gửi thông tin trao đổi sơ bộ tại /lien-he hoặc được kết nối tới Luật sư hướng dẫn có thẩm quyền.',
        ],
        controllerFacts: [
          { label: 'Cá nhân Kiểm soát & Quản trị', value: 'Võ Văn Hoà — Người tập sự hành nghề luật sư' },
          { label: 'Khu vực công tác (Đắk Lắk)', value: '9/12 Chu Huy Mân, phường Tân An, tỉnh Đắk Lắk' },
          { label: 'Khu vực công tác (TP.HCM)', value: '2A đường 33, phường Bình Trưng, TP. Hồ Chí Minh' },
          { label: 'Liên hệ chính thức', value: 'Hotline: 098.888.6447 • Email: gautamahoa@gmail.com' },
          {
            label: 'Phạm vi tiếp nhận sơ bộ',
            value:
              'Nghiên cứu hồ sơ tham khảo, tiếp nhận tóm tắt vụ việc Dân sự sơ bộ (Đất đai – Bất động sản, Thừa kế, Hợp đồng, Hôn nhân gia đình, Bồi thường thiệt hại) trong phạm vi Điều 14 Luật Luật sư và kết nối Luật sư hướng dẫn khi khách hàng cần dịch vụ pháp lý chính thức.',
          },
        ],
      },
      {
        id: 'du-lieu-thu-thap',
        number: '02',
        shortTitle: 'Phân loại dữ liệu thu thập',
        heading: 'Điều 2. Phân loại Dữ liệu Thu thập & Nguyên tắc Tối thiểu hóa',
        callout: {
          title: 'Nguyên tắc tối thiểu hóa dữ liệu & Không theo dõi quảng cáo',
          text: 'Khi Quý khách gửi thông tin trao đổi sơ bộ tại /lien-he, hệ thống chỉ yêu cầu Họ và tên, Số điện thoại, Tóm tắt nội dung sự việc cùng bằng chứng đồng thuận điện tử (số Thư chấp thuận XX/2026/TCT-HCS, phiên bản HP-PDPL-03/2026, dấu thời gian GMT+7). Website không cài đặt cookie theo dõi quảng cáo của bên thứ ba và không lưu dữ liệu vụ việc nhạy cảm vào bộ nhớ trình duyệt dài hạn.',
        },
        twoColCards: [
          {
            badge: 'NHÓM I • DỮ LIỆU CƠ BẢN',
            title: 'Dữ liệu cá nhân cơ bản',
            bullets: [
              'Họ, chữ đệm và tên khai sinh, tên gọi khác (nếu có); ngày sinh, giới tính, quốc tịch.',
              'Thông tin cư trú gồm nơi thường trú, tạm trú, nơi ở hiện tại, quê quán, địa chỉ liên hệ và nơi làm việc.',
              'Số định danh cá nhân (CCCD), hộ chiếu, mã số thuế cá nhân khi khách hàng tự nguyện cung cấp phục vụ đối chiếu hồ sơ.',
              'Số điện thoại, email, tài khoản liên lạc (Zalo, Viber) do Quý khách chủ động cung cấp.',
              'Tình trạng hôn nhân, quan hệ gia đình, hàng thừa kế; thông tin cơ bản của người có quyền lợi, nghĩa vụ liên quan.',
              'Thông tin người đại diện theo pháp luật / giám hộ hợp pháp đối với người dưới 18 tuổi.',
            ],
          },
          {
            badge: 'NHÓM II • DỮ LIỆU NHẠY CẢM',
            title: 'Dữ liệu cá nhân nhạy cảm (chỉ tiếp nhận khi cần thiết)',
            bullets: [
              'Thông tin đời sống riêng tư, bí mật cá nhân, bí mật gia đình phát sinh trong vụ việc Dân sự, Hôn nhân gia đình hoặc Thừa kế.',
              'Dữ liệu tài sản, quyền sử dụng đất, nhà ở (Giấy chứng nhận, hợp đồng đặt cọc, chuyển nhượng, tặng cho, thế chấp), thông tin tài chính và sao kê ngân hàng liên quan đến sự việc.',
              'Tình trạng sức khỏe, hồ sơ y tế, kết luận giám định thương tật trong yêu cầu bồi thường thiệt hại sức khỏe/tính mạng.',
              'Hồ sơ tố tụng, bản án, quyết định của Tòa án hoặc cơ quan nhà nước có thẩm quyền do người gửi cung cấp để tham khảo sơ bộ.',
              'Các tài liệu đặc thù khác thuộc phạm vi bảo mật khi trao đổi hồ sơ dân sự.',
            ],
          },
        ],
        footnote:
          'Lưu ý về dữ liệu của bên thứ ba: Khi cung cấp thông tin của cá nhân liên quan (đồng thừa kế, bên tranh chấp, người làm chứng), người gửi xác nhận có cơ sở hợp pháp, đã thông báo hoặc thu thập chấp thuận cần thiết (hoặc việc cung cấp nhằm thực hiện quyền khởi kiện, bảo vệ quyền và lợi ích hợp pháp theo luật định).',
      },
      {
        id: 'muc-dich-xu-ly',
        number: '03',
        shortTitle: 'Mục đích xử lý (Điều 9)',
        heading: 'Điều 3. Mục đích Xử lý & Nguyên tắc Không gộp Mục đích (Điều 9 Luật 91/2025/QH15)',
        intro:
          'Tuân thủ Khoản 4 Điều 9 Luật 91/2025/QH15 về tách bạch mục đích và không kèm điều kiện ép buộc trái quy định, website hoabestrong.com phân tách rạch ròi hai nhóm mục đích sau:',
        purposeGroups: [
          {
            badge: 'NHÓM A',
            title: 'Mục đích thiết yếu phục vụ rà soát hồ sơ sơ bộ & Kết nối Luật sư',
            bullets: [
              'Xác minh thông tin liên hệ và thực hiện kiểm tra xung đột lợi ích nghề nghiệp theo Luật Luật sư cùng Bộ Quy tắc Đạo đức nghề nghiệp.',
              'Đọc hiểu tình tiết, hệ thống hóa tài liệu sơ bộ và kết nối Quý khách với Luật sư hướng dẫn hoặc tổ chức hành nghề luật sư có thẩm quyền khi có nhu cầu ký Hợp đồng dịch vụ pháp lý.',
              'Lưu trữ nhật ký đồng thuận điện tử và đáp ứng yêu cầu hợp pháp của cơ quan nhà nước có thẩm quyền.',
              'Bảo vệ quyền và lợi ích hợp pháp của người gửi thông tin cũng như chủ quản website theo quy định pháp luật.',
            ],
          },
          {
            badge: 'NHÓM B',
            title: 'Vận hành nền tảng trực tuyến & Hỗ trợ liên lạc',
            bullets: [
              'Lưu trữ và bảo mật yêu cầu trao đổi qua hạ tầng trực tuyến (Google Firebase), phòng chống giả mạo, truy cập trái phép hoặc gửi yêu cầu tự động (spam/bot).',
              'Chủ động liên hệ qua điện thoại, Zalo hoặc email để phản hồi nội dung trao đổi ban đầu.',
              'Không sử dụng thông tin vụ việc để gửi quảng cáo đại trà; mọi mục đích truyền thông khác chỉ được thực hiện khi có sự đồng ý riêng biệt.',
            ],
          },
        ],
        callout: {
          title: 'Quyền lựa chọn không dùng biểu mẫu đám mây',
          text: 'Nếu Quý khách chỉ muốn trao đổi trực tiếp mà không xử lý dữ liệu qua Biểu mẫu trực tuyến và hạ tầng đám mây, Quý khách có thể gọi trực tiếp số 098.888.6447 hoặc hẹn gặp trao đổi trực tiếp tại khu vực Đắk Lắk / TP. Hồ Chí Minh.',
        },
      },
      {
        id: 'chia-se-va-xuyen-bien-gioi',
        number: '04',
        shortTitle: 'Chia sẻ & Xuyên biên giới',
        heading: 'Điều 4. Nguyên tắc Không Tiết lộ, Chủ thể Tiếp cận & Chuyển Dữ liệu Xuyên biên giới',
        intro:
          'Giữ vững chuẩn mực bảo mật thông tin theo tinh thần Điều 25 Luật Luật sư, Võ Văn Hoà cam kết KHÔNG bán, KHÔNG trao đổi thương mại và KHÔNG tiết lộ dữ liệu cá nhân của Quý khách cho bất kỳ bên thứ ba nào, ngoại trừ 03 nhóm chủ thể giới hạn sau:',
        recipientCards: [
          {
            number: '01',
            title: 'Cá nhân tiếp nhận & Luật sư hướng dẫn',
            text: 'Chủ quản website (Võ Văn Hoà — Người tập sự hành nghề luật sư) và Luật sư hướng dẫn có chứng chỉ (chỉ chia sẻ khi có sự đồng ý của Quý khách để kiểm tra xung đột lợi ích hoặc tiếp nhận vụ việc chính thức).',
          },
          {
            number: '02',
            title: 'Cơ quan tiến hành tố tụng & Tổ chức liên quan',
            text: 'Tòa án nhân dân các cấp, Viện kiểm sát, Cơ quan Thi hành án dân sự, Công chứng, Thừa phát lại hoặc cơ quan nhà nước có thẩm quyền — chỉ phát sinh khi Quý khách trực tiếp giao kết hợp đồng với Luật sư / tổ chức hành nghề hoặc theo yêu cầu bắt buộc bằng văn bản của cơ quan thẩm quyền.',
          },
          {
            number: '03',
            title: 'Hạ tầng công nghệ & Chuyển dữ liệu xuyên biên giới',
            text: 'Dữ liệu biểu mẫu trực tuyến được lưu trữ mã hóa trên Google Firebase / Google Cloud (máy chủ đặt ngoài Việt Nam theo Điều 17 Nghị định 356/2025/NĐ-CP). Quyền quản trị chỉ giới hạn cho quản trị viên cá nhân duy nhất qua xác thực đa lớp.',
          },
        ],
        callout: {
          title: 'Cam kết không huấn luyện AI công cộng',
          text: 'Tôi cam kết tuyệt đối không đưa hồ sơ, chứng từ hay tình tiết sự việc do người gửi cung cấp vào huấn luyện các mô hình trí tuệ nhân tạo (AI) công cộng.',
        },
      },
      {
        id: 'bao-mat-va-khuyen-cao',
        number: '05',
        shortTitle: 'Bảo mật & Khuyến cáo an toàn',
        heading: 'Điều 5. Biện pháp Bảo vệ Công nghệ & Khuyến cáo An toàn',
        intro:
          'Bên cạnh cam kết bảo mật cá nhân, website áp dụng đồng bộ các lớp bảo vệ kỹ thuật và đưa ra khuyến cáo giúp Quý khách chủ động phòng tránh rủi ro giả mạo trên không gian mạng:',
        securityControls: [
          {
            title: 'Mã hóa truyền tải & Lưu trữ phân quyền',
            detail: 'Kết nối website được bảo vệ qua giao thức HTTPS/TLS; dữ liệu biểu mẫu trực tuyến lưu trữ mã hóa trên hạ tầng đám mây.',
          },
          {
            title: 'Kiểm soát truy cập nghiêm ngặt (Zero Public Read)',
            detail: 'Cơ sở dữ liệu chặn hoàn toàn quyền đọc công khai; chỉ tài khoản quản trị cá nhân đã xác thực danh tính mới được giải mã và tiếp nhận.',
          },
          {
            title: 'Không cookie theo dõi quảng cáo',
            detail: 'Website không gắn pixel tiếp thị lại của bên thứ ba và không lưu nội dung sự việc nhạy cảm dài hạn trên trình duyệt.',
          },
          {
            title: 'Chứng từ đồng thuận định danh',
            detail: 'Mỗi lượt gửi biểu mẫu đều tạo dấu vết kiểm chứng minh bạch (mã số XX/2026/TCT-HCS, phiên bản HP-PDPL-03/2026, dấu thời gian GMT+7).',
          },
        ],
        safetyAdvisory: {
          title: 'Khuyến cáo an toàn khi trao đổi thông tin trực tuyến',
          subtitle: 'Để bảo vệ bí mật hồ sơ và an toàn tài sản cá nhân, Quý khách lưu ý:',
          items: [
            'Chỉ gửi thông tin qua địa chỉ hoabestrong.com, số điện thoại 098.888.6447 hoặc Email gautamahoa@gmail.com đã công bố công khai.',
            'Trước khi trao đổi trực tiếp với Luật sư hướng dẫn hoặc ký Hợp đồng dịch vụ pháp lý cùng tổ chức hành nghề, Quý khách chỉ mô tả khái quát sự việc trên biểu mẫu; không đính kèm mật khẩu hay tài liệu mật của bên thứ ba.',
            'Tôi KHÔNG BAO GIỜ yêu cầu Quý khách cung cấp mật khẩu tài khoản ngân hàng, mã OTP hay chuyển tiền phí dịch vụ luật sư khi chưa có Hợp đồng dịch vụ pháp lý hợp lệ với Luật sư / tổ chức hành nghề luật sư.',
            'Lập tức thông báo tới số 098.888.6447 nếu phát hiện dấu hiệu giả mạo hoặc nghi ngờ dữ liệu bị truy cập trái phép.',
          ],
        },
      },
      {
        id: 'luu-tru-va-thoi-han',
        number: '06',
        shortTitle: 'Lưu trữ & Thời hạn SLA',
        heading: 'Điều 6. Thời hạn Lưu trữ, Giải quyết Yêu cầu & Thông báo Sự cố',
        intro:
          'Website tuân thủ đầy đủ các mốc thời hạn luật định theo Nghị định 356/2025/NĐ-CP và Luật 91/2025/QH15:',
        slaTableHeaders: {
          metric: 'Hạng mục',
          timeline: 'Thời hạn áp dụng',
          detail: 'Căn cứ & Ghi chú thực hiện',
        },
        slaRows: [
          {
            metric: 'Thông tin trao đổi sơ bộ chưa kết nối hợp đồng',
            timeline: 'Tối đa 24 tháng',
            detail: 'Tính từ lần liên hệ cuối cùng để đối chiếu tránh xung đột lợi ích, hoặc xóa sớm hơn ngay khi nhận yêu cầu hợp lệ.',
          },
          {
            metric: 'Hồ sơ đã chuyển Luật sư hướng dẫn ký hợp đồng',
            timeline: 'Theo hợp đồng & luật định',
            detail: 'Được lưu trữ theo Hợp đồng dịch vụ pháp lý và quy định hành nghề của tổ chức hành nghề luật sư nhận vụ việc.',
          },
          {
            metric: 'Phản hồi ban đầu yêu cầu chủ thể dữ liệu',
            timeline: '≤ 02 ngày làm việc',
            detail: 'Áp dụng cho yêu cầu biết, xem, chỉnh sửa, rút đồng ý hoặc xóa dữ liệu qua kênh kiểm chứng được (Điều 5 NĐ 356/2025/NĐ-CP).',
          },
          {
            metric: 'Hoàn tất ngừng xử lý, sửa hoặc xóa dữ liệu',
            timeline: '≤ 15 ngày (≤ 20 ngày nếu qua bên thứ ba)',
            detail: 'Trường hợp phức tạp được gia hạn 01 lần không quá 15 ngày và có thông báo lý do rõ ràng bằng văn bản.',
          },
          {
            metric: 'Thông báo sự cố vi phạm dữ liệu cá nhân',
            timeline: 'Chậm nhất 72 giờ',
            detail: 'Thông báo cho cơ quan chuyên trách bảo vệ dữ liệu cá nhân và Chủ thể dữ liệu bị ảnh hưởng kể từ khi phát hiện (Điều 23 Luật 91/2025/QH15).',
          },
        ],
      },
      {
        id: 'quyen-va-nghia-vu',
        number: '07',
        shortTitle: 'Quyền & Nghĩa vụ (10 nhóm)',
        heading: 'Điều 7. 10 Nhóm Quyền & Nghĩa vụ của Chủ thể Dữ liệu',
        intro:
          'Theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15, Quý khách có đầy đủ 10 nhóm quyền đối với dữ liệu cá nhân của mình khi trao đổi thông tin qua hoabestrong.com:',
        rightsList: [
          { num: '01', text: 'Quyền được biết về hoạt động xử lý dữ liệu cá nhân của mình.' },
          { num: '02', text: 'Quyền đồng ý hoặc không đồng ý cho phép xử lý dữ liệu cá nhân.' },
          { num: '03', text: 'Quyền rút lại sự đồng ý và yêu cầu hạn chế xử lý dữ liệu.' },
          { num: '04', text: 'Quyền xem, chỉnh sửa hoặc yêu cầu chỉnh sửa dữ liệu cá nhân.' },
          { num: '05', text: 'Quyền yêu cầu cung cấp bản sao dữ liệu cá nhân của bản thân.' },
          { num: '06', text: 'Quyền xóa hoặc yêu cầu xóa, hủy dữ liệu cá nhân theo luật định.' },
          { num: '07', text: 'Quyền phản đối hoạt động xử lý dữ liệu cá nhân.' },
          { num: '08', text: 'Quyền khiếu nại, tố cáo hoặc khởi kiện theo quy định pháp luật.' },
          { num: '09', text: 'Quyền yêu cầu bồi thường thiệt hại khi xảy ra vi phạm bảo vệ dữ liệu.' },
          { num: '10', text: 'Quyền tự bảo vệ và các quyền hợp pháp khác theo quy định pháp luật.' },
        ],
        obligationsTitle: 'Nghĩa vụ tương ứng của Người gửi thông tin',
        obligations: [
          'Tự bảo vệ dữ liệu cá nhân của mình; tôn trọng và bảo vệ dữ liệu cá nhân của người khác.',
          'Cung cấp trung thực, chính xác thông tin sự việc; cập nhật kịp thời khi có thay đổi liên quan.',
          'Thông báo ngay qua số 098.888.6447 nếu phát hiện hoặc nghi ngờ dữ liệu cá nhân của mình bị truy cập, sử dụng trái phép.',
        ],
      },
      {
        id: 'hieu-luc-va-tre-em',
        number: '08',
        shortTitle: 'Trẻ em, Hiệu lực & Ngôn ngữ',
        heading: 'Điều 8. Bảo vệ Trẻ em, Hiệu lực Chấp thuận & Ngôn ngữ Ưu tiên',
        bullets: [
          'Hiệu lực và hệ quả rút đồng ý: Sự đồng ý có hiệu lực kể từ thời điểm xác nhận đến khi được rút lại hợp lệ. Việc rút đồng ý không ảnh hưởng đến tính hợp pháp của các hoạt động đã thực hiện trước đó; tuy nhiên việc xóa dữ liệu thiết yếu có thể chấm dứt quá trình trao đổi hoặc chuyển tiếp hồ sơ sơ bộ.',
          'Trẻ em (dưới 16 tuổi), người chưa thành niên (dưới 18 tuổi) và người mất/hạn chế năng lực hành vi dân sự: Việc xác nhận phải do Cha, mẹ, Người giám hộ hoặc Người đại diện theo pháp luật có đủ thẩm quyền theo Bộ luật Dân sự 2015 và Luật 91/2025/QH15 thực hiện. Trường hợp cần công bố hoặc tiết lộ thông tin về đời sống riêng tư, bí mật cá nhân của trẻ em từ đủ 07 tuổi trở lên, bắt buộc phải có sự đồng ý đồng thời của cả trẻ em và Người đại diện theo pháp luật.',
          'Ngôn ngữ ưu tiên áp dụng: Chính sách và Thư chấp thuận (HP-PDPL-03/2026) được công bố song ngữ Việt – Anh thống nhất. Trong trường hợp có sự khác biệt về cách hiểu giữa bản tiếng Việt và bản tiếng Anh, nội dung tiếng Việt sẽ được ưu tiên áp dụng.',
        ],
      },
    ],
  },
  en: {
    eyebrow: 'PERSONAL DATA PROTECTION • LAW 91/2025/QH15',
    title: 'Personal Data Privacy Policy',
    viewConsentBtn: 'View Official Letter of Consent',
    tocTitle: 'Policy Contents (8 Articles)',
    crossTermsLabel: 'View Terms of Use & Legal Disclaimer →',
    contactPageCta: 'Submit Preliminary Inquiry',
    articles: [
      {
        id: 'cam-ket-va-ben-kiem-soat',
        number: '01',
        shortTitle: 'Pledge & Data Controller',
        heading: 'Article 1. Confidentiality Commitment & Personal Data Controller',
        paragraphs: [
          'Vo Van Hoa (Trainee Lawyer, personal operator of hoabestrong.com) treats the protection of personal data and user privacy as a core professional duty, ensuring transparent and lawful collection, storage, and protection under Vietnamese law.',
          'This Policy explains how personal data is processed when you browse hoabestrong.com, submit a preliminary case summary at /lien-he, or request coordination with licensed supervising counsel.',
        ],
        controllerFacts: [
          { label: 'Individual Data Controller', value: 'Vo Van Hoa — Trainee Lawyer (hoabestrong.com)' },
          { label: 'Dak Lak Working Area', value: '9/12 Chu Huy Man, Tan An Ward, Dak Lak Province' },
          { label: 'Ho Chi Minh City Working Area', value: '2A 33rd Street, Binh Trung Ward, Ho Chi Minh City' },
          { label: 'Verified Contact', value: 'Hotline: +84 98.888.6447 • Email: gautamahoa@gmail.com' },
          {
            label: 'Preliminary Scope',
            value:
              'Reference civil legal research and preliminary dossier intake (Land & Real Estate, Inheritance, Contracts, Marriage & Family, Civil Damages) strictly within Article 14 of the Law on Lawyers, connecting users with licensed supervising counsel for formal representation.',
          },
        ],
      },
      {
        id: 'du-lieu-thu-thap',
        number: '02',
        shortTitle: 'Categories of Data',
        heading: 'Article 2. Categories of Data Processed & Minimization Principle',
        callout: {
          title: 'Data Minimization & Zero Advertising Tracking',
          text: 'When you submit an inquiry at /lien-he, our intake form requests strictly your Full Name, Phone Number, Brief Matter Description, and verifiable electronic consent metadata (Ref. XX/2026/TCT-HCS, version HP-PDPL-03/2026, GMT+7 timestamp). This website uses zero third-party advertising cookies and never stores sensitive case records in persistent browser storage.',
        },
        twoColCards: [
          {
            badge: 'CATEGORY I • BASIC DATA',
            title: 'Basic Personal Data',
            bullets: [
              'Full birth name and aliases (if any), date of birth, gender, and nationality.',
              'Residency information including permanent, temporary, and current addresses, hometown, contact, and workplace addresses.',
              'Citizen ID (CCCD), passport number, or personal tax ID only when voluntarily provided for preliminary dossier review.',
              'Telephone number, email address, and messaging handles (Zalo, Viber) voluntarily provided by the sender.',
              'Marital status, family and heirship relationships, and basic details of related or interested parties.',
              'Identity and representative capacity of parents or legal guardians for individuals under 18.',
            ],
          },
          {
            badge: 'CATEGORY II • SENSITIVE DATA',
            title: 'Sensitive Personal Data (Collected Only When Necessary)',
            bullets: [
              'Private life, personal secrets, or family secrets arising in civil, marriage & family, or inheritance matters.',
              'Asset records, land use rights, homeownership certificates (Red/Pink Books), property transfer/deposit/mortgage contracts, and relevant financial or banking statements.',
              'Health condition, medical records, and injury assessment reports in personal injury or wrongful death damages claims.',
              'Court judgments, rulings, litigation dossiers, and administrative decisions submitted for preliminary reference.',
              'Other confidential case records protected under applicable data privacy standards.',
            ],
          },
        ],
        footnote:
          'Third-Party Personal Data Notice: When disclosing personal data of related individuals (co-heirs, opposing parties, witnesses), the sender confirms a lawful basis, prior notice, or required consent (or that disclosure is strictly required to initiate claims or defend lawful rights under applicable law).',
      },
      {
        id: 'muc-dich-xu-ly',
        number: '03',
        shortTitle: 'Purposes & No Bundling',
        heading: 'Article 3. Processing Purposes & Prohibition on Bundled Consent (Art. 9, Law 91/2025/QH15)',
        intro:
          'Pursuant to Clause 4, Article 9 of Law No. 91/2025/QH15 prohibiting bundled or coercive consent, hoabestrong.com separates preliminary dossier review from website platform operation:',
        purposeGroups: [
          {
            badge: 'GROUP A',
            title: 'Essential Purposes for Preliminary Review & Counsel Referral',
            bullets: [
              'Identity verification and conflict-of-interest screening under the Law on Lawyers and Vietnam Code of Ethics for Lawyers.',
              'Reviewing facts, structuring preliminary records, and referring the inquiry to licensed supervising counsel where formal representation under a Legal Service Contract is requested.',
              'Maintaining electronic consent logs and complying with mandatory lawful orders from competent state bodies.',
              'Protecting the legitimate rights and legal interests of the sender and site operator.',
            ],
          },
          {
            badge: 'GROUP B',
            title: 'Online Platform Operation & Direct Communication',
            bullets: [
              'Operating and securing online inquiry intake (Google Firebase) against impersonation, unauthorized access, and automated spam or bot abuse.',
              'Responding via telephone, Zalo, or email to clarify preliminary matter details.',
              'Zero unsolicited mass marketing: any promotional use would require separate explicit opt-in consent.',
            ],
          },
        ],
        callout: {
          title: 'Right to Bypass Online Cloud Intake',
          text: 'Users who prefer not to transmit data through the website form or cloud infrastructure may call +84 98.888.6447 directly or arrange an in-person meeting in Dak Lak or Ho Chi Minh City.',
        },
      },
      {
        id: 'chia-se-va-xuyen-bien-gioi',
        number: '04',
        shortTitle: 'Disclosures & Cross-Border',
        heading: 'Article 4. Non-Disclosure Principle, Authorized Recipients & Cross-Border Transfers',
        intro:
          'Respecting statutory confidentiality principles under Article 25 of the Law on Lawyers, Vo Van Hoa NEVER sells, trades, or discloses Personal Data to unauthorized third parties, subject strictly to the three limited channels below:',
        recipientCards: [
          {
            number: '01',
            title: 'Site Operator & Supervising Counsel',
            text: 'Vo Van Hoa (Trainee Lawyer, site operator) and licensed supervising counsel (shared strictly with user consent for conflict screening or formal case engagement).',
          },
          {
            number: '02',
            title: 'Courts & Competent Authorities',
            text: 'People’s Courts, Procuracies, Civil Enforcement Agencies, Notary or Bailiff Offices, and state regulators — only when formalized through an executed contract with licensed counsel or a mandatory written legal order.',
          },
          {
            number: '03',
            title: 'Cloud Infrastructure & Cross-Border Transfers',
            text: 'Online intake submissions are encrypted on Google Firebase / Google Cloud servers hosted outside Vietnam (Article 17, Decree 356/2025/ND-CP). Administrative decryption is restricted exclusively to the authenticated site administrator using multi-factor authentication.',
          },
        ],
        callout: {
          title: 'Zero Public AI Model Training Commitment',
          text: 'Submitted dossiers, evidence, and personal narratives are NEVER submitted or used as training datasets for public artificial intelligence (AI) models.',
        },
      },
      {
        id: 'bao-mat-va-khuyen-cao',
        number: '05',
        shortTitle: 'Security & Safety Advisory',
        heading: 'Article 5. Technical Safeguards & Online Safety Advisory',
        intro:
          'Alongside strict confidentiality practices, hoabestrong.com implements layered technical safeguards and outlines precautions to prevent impersonation risks:',
        securityControls: [
          {
            title: 'Encrypted Transit & Cloud Storage',
            detail: 'All website interactions are served over HTTPS/TLS encryption with encrypted server-side storage.',
          },
          {
            title: 'Zero Public Database Read Access',
            detail: 'Firestore security rules block all public reads; only the MFA-authenticated administrator account can access intake records.',
          },
          {
            title: 'No Ad-Tech Cookies or Trackers',
            detail: 'Zero third-party behavioral ad pixels, and zero retention of confidential case notes in long-term browser storage.',
          },
          {
            title: 'Auditable Electronic Consent Proof',
            detail: 'Each online submission generates an immutable Ref. No. (XX/2026/TCT-HCS), template version (HP-PDPL-03/2026), and GMT+7 timestamp.',
          },
        ],
        safetyAdvisory: {
          title: 'Online Safety Advisory for Legal Inquiries',
          subtitle: 'To protect privacy and prevent impersonation risks, please observe the following:',
          items: [
            'Verify that you are communicating strictly through hoabestrong.com, +84 98.888.6447, or Email gautamahoa@gmail.com.',
            'Prior to formal conflict clearance and execution of a written Legal Service Contract with licensed counsel, share only a high-level summary online; refrain from sending passwords or confidential third-party secrets.',
            'I will NEVER ask for online banking passwords, OTP codes, or legal fee transfers outside a duly executed Legal Service Contract with a licensed law-practicing entity or attorney.',
            'Call +84 98.888.6447 immediately if you suspect impersonation or unauthorized access to your submitted records.',
          ],
        },
      },
      {
        id: 'luu-tru-va-thoi-han',
        number: '06',
        shortTitle: 'Retention & Statutory SLAs',
        heading: 'Article 6. Retention Periods, Request Timelines & Breach Notification',
        intro:
          'All statutory retention and response timelines under Decree No. 356/2025/ND-CP and Law No. 91/2025/QH15 are strictly observed:',
        slaTableHeaders: {
          metric: 'Category',
          timeline: 'Statutory / Target SLA',
          detail: 'Legal Basis & Implementation Notes',
        },
        slaRows: [
          {
            metric: 'Uncontracted preliminary inquiries',
            timeline: 'Up to 24 months',
            detail: 'Retained from last contact solely for follow-up & conflict checks, or erased sooner upon valid request.',
          },
          {
            metric: 'Matters contracted via supervising counsel',
            timeline: 'Contract term & statutory rules',
            detail: 'Governed by the formal Legal Service Contract and statutory archival rules of the handling law-practicing entity.',
          },
          {
            metric: 'Initial acknowledgement of data request',
            timeline: '≤ 02 business days',
            detail: 'Applies to verifiable electronic or written requests to inspect, rectify, restrict, or erase data (Art. 5, Decree 356/2025/ND-CP).',
          },
          {
            metric: 'Completion of restriction, rectification or erasure',
            timeline: '≤ 15 days (≤ 20 days w/ 3rd parties)',
            detail: 'Complex matters may receive one written extension of at most 15 additional days stating clear reasons.',
          },
          {
            metric: 'Personal data breach notification',
            timeline: 'Within 72 hours',
            detail: 'Reported to competent authorities and affected Data Subjects from discovery of harmful incidents (Art. 23, Law 91/2025/QH15).',
          },
        ],
      },
      {
        id: 'quyen-va-nghia-vu',
        number: '07',
        shortTitle: '10 Statutory Rights',
        heading: 'Article 7. Ten Statutory Data Subject Rights & User Obligations',
        intro:
          'Under Law No. 91/2025/QH15 on Personal Data Protection, you hold all ten statutory rights below regarding personal data processed via hoabestrong.com:',
        rightsList: [
          { num: '01', text: 'Right to be informed of personal data processing activities.' },
          { num: '02', text: 'Right to give or withhold consent to personal data processing.' },
          { num: '03', text: 'Right to withdraw consent and request processing restrictions.' },
          { num: '04', text: 'Right to access and rectify, or request rectification of, personal data.' },
          { num: '05', text: 'Right to request provision of copies of your personal data.' },
          { num: '06', text: 'Right to erase or request erasure and destruction of personal data.' },
          { num: '07', text: 'Right to object to personal data processing.' },
          { num: '08', text: 'Right to lodge complaints, denunciations, or initiate lawsuits.' },
          { num: '09', text: 'Right to claim damages for unlawful data protection violations.' },
          { num: '10', text: 'Right to self-protection and other rights under applicable law.' },
        ],
        obligationsTitle: 'Corresponding User Obligations',
        obligations: [
          'Safeguarding your own personal data while respecting the personal data of others.',
          'Providing truthful, complete, and accurate matter summaries and promptly updating material changes.',
          'Notifying +84 98.888.6447 immediately upon discovering or suspecting unauthorized data access.',
        ],
      },
      {
        id: 'hieu-luc-va-tre-em',
        number: '08',
        shortTitle: 'Minors & Governing Text',
        heading: 'Article 8. Children & Minors, Effectiveness & Governing Language',
        bullets: [
          'Effectiveness & Withdrawal: Consent remains effective from confirmation until validly withdrawn without affecting prior lawful processing; however, erasing essential records may end preliminary review or referral.',
          'Children (under 16), Minors (under 18), and Persons Lacking Full Civil Capacity: Consent must be executed by an authorized parent, guardian, or Legal Representative under the 2015 Civil Code and Law No. 91/2025/QH15. Disclosing private-life or confidential data of children aged 7 or older requires joint consent from both the child and their Legal Representative.',
          'Governing Language: This Policy and the official Letter of Consent (HP-PDPL-03/2026) are published as unified Vietnamese–English instruments. In the event of any discrepancy between the Vietnamese and English texts, the Vietnamese text shall prevail.',
        ],
      },
    ],
  },
};
