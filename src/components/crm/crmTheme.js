export const CRM_FONT_STACK =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Be Vietnam Pro', system-ui, sans-serif";

export const STATUS_META = {
  new: {
    label: 'Mới tiếp nhận',
    dotColor: '#FF9F0A',
    textColor: 'var(--crm-amber-text, #C93400)',
    tintBg: 'var(--crm-tint-amber, rgba(255, 159, 10, 0.12))',
  },
  contacted: {
    label: 'Đã liên hệ',
    dotColor: '#0A84FF',
    textColor: 'var(--crm-blue-text, #0040DD)',
    tintBg: 'var(--crm-tint-blue, rgba(10, 132, 255, 0.12))',
  },
  in_progress: {
    label: 'Đang thụ lý',
    dotColor: '#5E5CE6',
    textColor: 'var(--crm-indigo-text, #3634A3)',
    tintBg: 'var(--crm-tint-indigo, rgba(94, 92, 230, 0.12))',
  },
  completed: {
    label: 'Đã hoàn tất',
    dotColor: '#30D158',
    textColor: 'var(--crm-green-text, #248A3D)',
    tintBg: 'var(--crm-tint-green, rgba(48, 209, 88, 0.14))',
  },
};

export const PRIORITY_META = {
  urgent: {
    label: 'Khẩn cấp',
    dotColor: '#FF3B30',
    textColor: 'var(--crm-red-text, #B42318)',
    tintBg: 'var(--crm-tint-red, rgba(255, 59, 48, 0.12))',
  },
  high: {
    label: 'Ưu tiên cao',
    dotColor: '#FF9F0A',
    textColor: 'var(--crm-amber-text, #C93400)',
    tintBg: 'var(--crm-tint-amber, rgba(255, 159, 10, 0.12))',
  },
  normal: {
    label: 'Tiêu chuẩn',
    dotColor: '#6E6E73',
    textColor: 'var(--crm-ink-primary, #1D1D1F)',
    tintBg: 'var(--crm-tint-neutral, rgba(0, 0, 0, 0.05))',
  },
  low: {
    label: 'Thấp',
    dotColor: '#AEAEB2',
    textColor: 'var(--crm-ink-secondary, #6E6E73)',
    tintBg: 'var(--crm-tint-subtle, rgba(0, 0, 0, 0.04))',
  },
};

export const CONFLICT_META = {
  pending: {
    label: 'Chưa kiểm tra',
    dotColor: '#FF9F0A',
    textColor: 'var(--crm-amber-text, #C93400)',
    tintBg: 'var(--crm-tint-amber, rgba(255, 159, 10, 0.12))',
  },
  clear: {
    label: 'Không xung đột',
    dotColor: '#30D158',
    textColor: 'var(--crm-green-text, #248A3D)',
    tintBg: 'var(--crm-tint-green, rgba(48, 209, 88, 0.14))',
  },
  conflict: {
    label: 'Có xung đột',
    dotColor: '#FF3B30',
    textColor: 'var(--crm-red-text, #B42318)',
    tintBg: 'var(--crm-tint-red, rgba(255, 59, 48, 0.12))',
  },
};

export const PRACTICE_AREA_LABELS = {
  litigation: 'Tranh tụng Dân sự',
  'real-estate': 'Đất đai & Bất động sản',
  inheritance: 'Thừa kế & Di sản',
  contract: 'Hợp đồng & Công nợ',
  family: 'Hôn nhân & Gia đình',
  tort: 'Bồi thường thiệt hại',
};

export const PRACTICE_AREA_CODES = {
  litigation: 'DS',
  'real-estate': 'DD',
  inheritance: 'TK',
  contract: 'HD',
  family: 'HN',
  tort: 'BT',
};

export const BILLING_META = {
  unquoted: {
    label: 'Chưa báo phí',
    dotColor: '#AEAEB2',
    textColor: 'var(--crm-ink-secondary, #6E6E73)',
    tintBg: 'var(--crm-tint-subtle, rgba(0, 0, 0, 0.04))',
  },
  quoted: {
    label: 'Đã báo phí',
    dotColor: '#0A84FF',
    textColor: 'var(--crm-blue-text, #0040DD)',
    tintBg: 'var(--crm-tint-blue, rgba(10, 132, 255, 0.12))',
  },
  partial: {
    label: 'Thu một phần',
    dotColor: '#FF9F0A',
    textColor: 'var(--crm-amber-text, #C93400)',
    tintBg: 'var(--crm-tint-amber, rgba(255, 159, 10, 0.12))',
  },
  paid: {
    label: 'Đã thu đủ',
    dotColor: '#30D158',
    textColor: 'var(--crm-green-text, #248A3D)',
    tintBg: 'var(--crm-tint-green, rgba(48, 209, 88, 0.14))',
  },
};

export const SOURCE_GROUP_LABELS = {
  web: 'Website',
  zalo: 'Zalo',
  hotline: 'Hotline',
  office: 'Trực tiếp VP',
};
