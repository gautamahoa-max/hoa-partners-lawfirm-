import { sanitizeInput } from './security.js';
import { normalizeSearchText } from './feeFilter.js';
import { formatCurrency } from './formatters.js';
import { toDate } from './crm.js';
import { toVnDateKey } from './crmClio.js';
import { parseVnDateTime } from './ics.js';

export const PAYMENT_KINDS = ['fee', 'expense'];
export const PAYMENT_KIND_LABELS = {
  fee: 'Thù lao luật sư',
  expense: 'Chi phí tạm ứng / Tố tụng',
};

export const PAYMENT_STATUSES = ['unpaid', 'paid'];
export const PAYMENT_STATUS_LABELS = {
  unpaid: 'Chưa thu',
  paid: 'Đã thu',
};

export const PAYMENT_METHODS = ['bank_transfer', 'cash', 'other'];
export const PAYMENT_METHOD_LABELS = {
  bank_transfer: 'Chuyển khoản',
  cash: 'Tiền mặt',
  other: 'Khác',
};

export const BANK_INFO_STORAGE_KEY = 'hqvn_crm_bank_info_v1';
export const DEFAULT_BANK_INFO = {
  accountHolder: 'CÔNG TY LUẬT TNHH HOÀ QUYÊN',
  accountNumber: '',
  bankName: '',
  branch: '',
};

const MAX_FEE_VND = 100000000000;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const KIND_SET = new Set(PAYMENT_KINDS);
const STATUS_SET = new Set(PAYMENT_STATUSES);
const METHOD_SET = new Set(PAYMENT_METHODS);
const PAYMENT_PATCH_ALLOWED_KEYS = new Set([
  'matterId',
  'matterCode',
  'kind',
  'label',
  'amount',
  'dueDate',
  'paidAt',
  'status',
  'method',
  'notes',
]);
const ISO_RULE_YEAR_REGEX =
  /^20[2-9][0-9]-[0-1][0-9]-[0-3][0-9](T[0-2][0-9]:[0-5][0-9](:[0-5][0-9](\.[0-9]+)?)?(Z|[+-][0-2][0-9]:[0-5][0-9])?)?$/;

function validationError(message) {
  const err = new Error(message);
  err.code = 'validation/invalid-input';
  return err;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function normalizePaymentDate(rawValue, label = 'Ngày thanh toán') {
  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === '') {
    return '';
  }
  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    if (trimmed.length > 50) {
      throw validationError(`${label} không hợp lệ.`);
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      if (!ISO_RULE_YEAR_REGEX.test(trimmed)) {
        throw validationError(`${label} phải nằm trong khoảng năm 2020–2099.`);
      }
      return trimmed;
    }
    const parsed = parseVnDateTime(trimmed);
    if (!parsed) {
      throw validationError(`${label} không hợp lệ.`);
    }
    const vn = new Date(parsed.getTime() + VN_OFFSET_MS);
    const year = vn.getUTCFullYear();
    const formatted =
      `${year}-${pad2(vn.getUTCMonth() + 1)}-${pad2(vn.getUTCDate())}` +
      `T${pad2(vn.getUTCHours())}:${pad2(vn.getUTCMinutes())}:${pad2(vn.getUTCSeconds())}+07:00`;
    if (!ISO_RULE_YEAR_REGEX.test(formatted)) {
      throw validationError(`${label} phải nằm trong khoảng năm 2020–2099.`);
    }
    return formatted;
  }

  const parsed = toDate(rawValue);
  if (!parsed) {
    throw validationError(`${label} không hợp lệ.`);
  }
  const vn = new Date(parsed.getTime() + VN_OFFSET_MS);
  return (
    `${vn.getUTCFullYear()}-${pad2(vn.getUTCMonth() + 1)}-${pad2(vn.getUTCDate())}` +
    `T${pad2(vn.getUTCHours())}:${pad2(vn.getUTCMinutes())}:${pad2(vn.getUTCSeconds())}+07:00`
  );
}

function validatePaymentFieldSubset(raw = {}, { requireAll = true } = {}) {
  const out = {};

  if (requireAll || raw.matterId !== undefined) {
    const matterId = sanitizeInput(raw.matterId || '', 128).trim();
    if (!matterId) {
      throw validationError('Thiếu liên kết Vụ việc (matterId).');
    }
    out.matterId = matterId;
  }

  if (raw.matterCode !== undefined) {
    out.matterCode = sanitizeInput(raw.matterCode || '', 40).trim();
  } else if (requireAll) {
    out.matterCode = '';
  }

  if (requireAll || raw.kind !== undefined) {
    const kind = String(raw.kind || (requireAll ? 'fee' : '')).trim();
    if (!KIND_SET.has(kind)) {
      throw validationError(`Phân loại khoản thu không hợp lệ: ${kind}`);
    }
    out.kind = kind;
  }

  if (requireAll || raw.label !== undefined) {
    const label = sanitizeInput(raw.label || '', 150).trim();
    if (label.length < 1 || label.length > 150) {
      throw validationError('Tên đợt thanh toán / chi phí phải từ 1 đến 150 ký tự.');
    }
    out.label = label;
  }

  if (requireAll || raw.amount !== undefined) {
    const num = Number(raw.amount);
    if (!Number.isInteger(num) || num < 0 || num > MAX_FEE_VND) {
      throw validationError(`Số tiền phải là số nguyên từ 0 đến ${MAX_FEE_VND}.`);
    }
    out.amount = num;
  }

  if (requireAll || raw.dueDate !== undefined) {
    out.dueDate = normalizePaymentDate(raw.dueDate, 'Ngày hẹn thanh toán');
  }

  if (requireAll || raw.paidAt !== undefined) {
    out.paidAt = normalizePaymentDate(raw.paidAt, 'Ngày thực thu');
  }

  if (requireAll || raw.status !== undefined) {
    const status = String(raw.status || (requireAll ? 'unpaid' : '')).trim();
    if (!STATUS_SET.has(status)) {
      throw validationError(`Trạng thái thanh toán không hợp lệ: ${status}`);
    }
    out.status = status;
  }

  if (raw.method !== undefined) {
    const method = String(raw.method || '').trim();
    if (!METHOD_SET.has(method)) {
      throw validationError(`Phương thức thanh toán không hợp lệ: ${method}`);
    }
    out.method = method;
  } else if (requireAll) {
    out.method = 'bank_transfer';
  }

  if (raw.notes !== undefined) {
    out.notes = sanitizeInput(raw.notes || '', 500).trim();
  } else if (requireAll) {
    out.notes = '';
  }

  return out;
}

/**
 * Validate and sanitize a full Payment / Disbursement creation payload.
 */
export function validatePaymentPayload(raw = {}) {
  return validatePaymentFieldSubset(raw, { requireAll: true });
}

/**
 * Validate a partial Payment update patch, discarding non-editable keys.
 */
export function validatePaymentPatch(patch = {}) {
  const filtered = {};
  for (const [key, val] of Object.entries(patch || {})) {
    if (PAYMENT_PATCH_ALLOWED_KEYS.has(key) && val !== undefined) {
      filtered[key] = val;
    }
  }
  const validated = validatePaymentFieldSubset(filtered, { requireAll: false });
  if (Object.keys(validated).length === 0) {
    throw validationError('Không có trường hợp lệ để cập nhật thanh toán.');
  }
  return validated;
}

/**
 * Return true iff an unpaid payment's GMT+7 calendar dueDate is strictly before today.
 */
export function isPaymentOverdue(payment, now = new Date()) {
  if (!payment || payment.status === 'paid') return false;
  const dueKey = toVnDateKey(payment.dueDate);
  if (!dueKey) return false;
  const todayKey = toVnDateKey(now);
  return Boolean(todayKey && dueKey < todayKey);
}

/**
 * Compute installment & disbursement rollup for a single Matter.
 */
export function computeMatterBillingSummary(matter = {}, payments = [], now = new Date()) {
  const scoped = (payments || []).filter((p) => p && (!matter.id || p.matterId === matter.id));
  const feeQuoted = Number.isFinite(Number(matter?.feeQuoted))
    ? Math.max(0, Math.round(Number(matter.feeQuoted)))
    : 0;

  let feeBilled = 0;
  let expenseBilled = 0;
  let totalPaid = 0;
  let feePaid = 0;
  let expensePaid = 0;
  let totalUnpaid = 0;
  let overdueAmount = 0;
  let overdueCount = 0;
  let unpaidCount = 0;
  let paidCount = 0;

  for (const p of scoped) {
    const amt = Number.isFinite(Number(p.amount)) ? Math.max(0, Math.round(Number(p.amount))) : 0;
    if (p.kind === 'expense') expenseBilled += amt;
    else feeBilled += amt;

    if (p.status === 'paid') {
      paidCount += 1;
      totalPaid += amt;
      if (p.kind === 'expense') expensePaid += amt;
      else feePaid += amt;
    } else {
      unpaidCount += 1;
      totalUnpaid += amt;
      if (isPaymentOverdue(p, now)) {
        overdueCount += 1;
        overdueAmount += amt;
      }
    }
  }

  return {
    feeQuoted,
    feeBilled,
    expenseBilled,
    totalBilled: feeBilled + expenseBilled,
    totalPaid,
    feePaid,
    expensePaid,
    totalUnpaid,
    overdueAmount,
    overdueCount,
    unpaidCount,
    paidCount,
    unscheduledQuote: Math.max(0, feeQuoted - feeBilled),
  };
}

/**
 * Compute firm-wide billing rollup across all Matters and Payments.
 */
export function computeFirmBillingSummary(matters = [], payments = [], now = new Date()) {
  let totalPaid = 0;
  let totalUnpaid = 0;
  let overdueAmount = 0;
  let overdueCount = 0;
  let unpaidCount = 0;
  let paidCount = 0;
  let feePaid = 0;
  let feeUnpaid = 0;
  let expensePaid = 0;
  let expenseUnpaid = 0;
  let upcomingCount = 0;

  const totalQuoted = (matters || []).reduce(
    (sum, m) => sum + (Number.isFinite(Number(m?.feeQuoted)) ? Math.max(0, Math.round(Number(m.feeQuoted))) : 0),
    0
  );

  for (const p of payments || []) {
    if (!p) continue;
    const amt = Number.isFinite(Number(p.amount)) ? Math.max(0, Math.round(Number(p.amount))) : 0;
    if (p.status === 'paid') {
      paidCount += 1;
      totalPaid += amt;
      if (p.kind === 'expense') expensePaid += amt;
      else feePaid += amt;
    } else {
      unpaidCount += 1;
      totalUnpaid += amt;
      if (p.kind === 'expense') expenseUnpaid += amt;
      else feeUnpaid += amt;
      if (isPaymentOverdue(p, now)) {
        overdueCount += 1;
        overdueAmount += amt;
      } else if (toVnDateKey(p.dueDate)) {
        upcomingCount += 1;
      }
    }
  }

  return {
    totalQuoted,
    totalPaid,
    totalUnpaid,
    overdueAmount,
    overdueCount,
    unpaidCount,
    paidCount,
    feePaid,
    feeUnpaid,
    expensePaid,
    expenseUnpaid,
    upcomingCount,
  };
}

/**
 * Filter payments by status/kind pill and diacritic-insensitive search query.
 */
export function filterPayments(payments = [], { filter = 'all', query = '' } = {}, now = new Date()) {
  const q = normalizeSearchText(query);
  return (payments || [])
    .filter((p) => {
      if (!p) return false;
      if (filter === 'overdue' && !isPaymentOverdue(p, now)) return false;
      if (filter === 'unpaid' && p.status !== 'unpaid') return false;
      if (filter === 'paid' && p.status !== 'paid') return false;
      if (filter === 'expense' && p.kind !== 'expense') return false;
      if (filter === 'fee' && p.kind !== 'fee') return false;
      if (!q) return true;
      const hay = normalizeSearchText([p.matterCode, p.label, p.notes].join(' '));
      return hay.includes(q);
    })
    .sort((a, b) => {
      const aOver = isPaymentOverdue(a, now) ? 0 : a.status === 'unpaid' ? 1 : 2;
      const bOver = isPaymentOverdue(b, now) ? 0 : b.status === 'unpaid' ? 1 : 2;
      if (aOver !== bOver) return aOver - bOver;
      return String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999'));
    });
}

function normalizeBankInfo(raw = {}) {
  return {
    accountHolder: sanitizeInput(raw.accountHolder || DEFAULT_BANK_INFO.accountHolder, 150).trim() || DEFAULT_BANK_INFO.accountHolder,
    accountNumber: sanitizeInput(raw.accountNumber || '', 50).trim(),
    bankName: sanitizeInput(raw.bankName || '', 150).trim(),
    branch: sanitizeInput(raw.branch || '', 150).trim(),
  };
}

export function loadBankInfo() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_BANK_INFO };
    }
    const raw = window.localStorage.getItem(BANK_INFO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BANK_INFO };
    return normalizeBankInfo(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_BANK_INFO };
  }
}

export function saveBankInfo(info) {
  const clean = normalizeBankInfo(info);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(BANK_INFO_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage quota errors
  }
  return clean;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatVnShortDate(value) {
  const key = toVnDateKey(value);
  if (!key) return '—';
  const [y, m, d] = key.split('-');
  return `${d}/${m}/${y}`;
}

/**
 * Generate a self-contained, XSS-safe printable A4 HQVN Payment Request HTML document.
 */
export function buildPaymentRequestHtml({
  matter = {},
  payments = [],
  bankInfo = DEFAULT_BANK_INFO,
  now = new Date(),
} = {}) {
  const bank = normalizeBankInfo(bankInfo);
  const scoped = (payments || []).filter((p) => p && (!matter.id || p.matterId === matter.id));
  const summary = computeMatterBillingSummary(matter, scoped, now);
  const issueKey = toVnDateKey(now);
  const [y, m, d] = (issueKey || '2026-01-01').split('-');
  const dateLine = `TP. Hồ Chí Minh, ngày ${d} tháng ${m} năm ${y}`;
  const matterCode = matter.matterCode || 'HQVN';

  const rowsHtml =
    scoped.length > 0
      ? scoped
          .map((item, idx) => {
            const kindText = item.kind === 'expense' ? 'Chi phí tố tụng / Tạm ứng' : 'Thù lao dịch vụ pháp lý';
            const statusText = item.status === 'paid' ? 'Đã thanh toán' : 'Cần thanh toán';
            const dateText =
              item.status === 'paid'
                ? formatVnShortDate(item.paidAt || item.dueDate)
                : formatVnShortDate(item.dueDate);
            return `<tr>
              <td style="text-align:center;">${idx + 1}</td>
              <td><strong>${escapeHtml(item.label)}</strong>${item.notes ? `<div style="font-size:11px;color:#4b5563;margin-top:2px;">${escapeHtml(item.notes)}</div>` : ''}</td>
              <td>${escapeHtml(kindText)}</td>
              <td style="text-align:center;white-space:nowrap;">${escapeHtml(dateText)}</td>
              <td style="text-align:right;white-space:nowrap;font-weight:600;">${escapeHtml(formatCurrency(item.amount))}</td>
              <td style="text-align:center;white-space:nowrap;color:${item.status === 'paid' ? '#15803d' : '#b45309'};font-weight:600;">${escapeHtml(statusText)}</td>
            </tr>`;
          })
          .join('\n')
      : `<tr>
          <td colspan="6" style="text-align:center;color:#4b5563;">Chưa lập chi tiết từng đợt — Áp dụng theo giá trị Hợp đồng dịch vụ pháp lý</td>
        </tr>`;

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Giấy Đề Nghị Thanh Toán - ${escapeHtml(matterCode)}</title>
  <style>
    @page { size: A4; margin: 16mm 18mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #111827;
      font-size: 13px;
      line-height: 1.5;
      margin: 0;
      padding: 20px;
      background: #ffffff;
    }
    .sheet { max-width: 760px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0F2144; padding-bottom: 12px; gap: 16px; }
    .firm-name { font-size: 15px; font-weight: 700; color: #0F2144; letter-spacing: 0.02em; margin: 0; }
    .firm-meta { font-size: 11px; color: #4b5563; margin-top: 4px; line-height: 1.4; }
    .doc-meta { text-align: right; font-size: 11.5px; color: #374151; white-space: nowrap; }
    .title-block { text-align: center; margin: 18px 0 14px; }
    .title-block h1 { margin: 0; font-size: 20px; font-weight: 700; color: #0F2144; letter-spacing: 0.04em; }
    .title-block p { margin: 4px 0 0; font-size: 12px; color: #4b5563; font-style: italic; }
    .info-box { border: 1px solid #d1d5db; border-radius: 6px; padding: 10px 14px; margin-bottom: 14px; background: #f9fafb; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; font-size: 12.5px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 12.5px; }
    th, td { border: 1px solid #d1d5db; padding: 7px 8px; vertical-align: top; }
    th { background: #0F2144; color: #ffffff; font-weight: 600; font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.03em; }
    .totals { width: 320px; margin-left: auto; margin-top: 8px; border: 1px solid #d1d5db; border-radius: 6px; padding: 10px 12px; font-size: 12.5px; }
    .total-row { display: flex; justify-content: space-between; margin-bottom: 4px; }
    .total-row.grand { border-top: 1px solid #0F2144; padding-top: 6px; margin-top: 6px; margin-bottom: 0; font-size: 14px; font-weight: 700; color: #0F2144; }
    .bank-box { margin-top: 14px; border: 1px solid #cbd5e1; border-left: 4px solid #0F2144; background: #f8fafc; padding: 10px 14px; border-radius: 4px; font-size: 12.5px; }
    .sign-row { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 26px; text-align: center; }
    .sign-title { font-weight: 700; font-size: 12.5px; color: #0F2144; text-transform: uppercase; }
    .sign-note { font-size: 11px; color: #6b7280; font-style: italic; margin-top: 2px; }
    .sign-space { height: 64px; }
    @media print {
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <header class="header">
      <div>
        <p class="firm-name">CÔNG TY LUẬT TNHH HOÀ QUYÊN (HQVN)</p>
        <div class="firm-meta">
          <div>Trụ sở: 9/12 Chu Huy Mân, phường Tân An, tỉnh Đắk Lắk</div>
          <div>VPĐD: 2A đường 33, phường Bình Trưng, TP. Hồ Chí Minh</div>
          <div>Hotline: 098.888.6447 · Website: hoabestrong.com</div>
        </div>
      </div>
      <div class="doc-meta">
        <div><strong>Mã vụ việc:</strong> ${escapeHtml(matterCode)}</div>
        <div><strong>Số chứng từ:</strong> ĐNTT/${escapeHtml(matterCode)}</div>
      </div>
    </header>

    <div class="title-block">
      <h1>GIẤY ĐỀ NGHỊ THANH TOÁN</h1>
      <p>${escapeHtml(dateLine)}</p>
    </div>

    <div class="info-box">
      <div class="info-grid">
        <div><strong>Kính gửi Khách hàng:</strong> ${escapeHtml(matter.contactName || 'Quý Khách hàng')}</div>
        <div><strong>Điện thoại:</strong> ${escapeHtml(matter.contactPhone || '—')}</div>
        <div style="grid-column: span 2;"><strong>Vụ việc:</strong> ${escapeHtml(matter.title || 'Dịch vụ pháp lý')}</div>
        ${matter.docketNumber ? `<div><strong>Số thụ lý:</strong> ${escapeHtml(matter.docketNumber)}</div>` : ''}
        ${matter.assignedLawyer ? `<div><strong>Luật sư phụ trách:</strong> ${escapeHtml(matter.assignedLawyer)}</div>` : ''}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:36px;">STT</th>
          <th>Nội dung khoản mục</th>
          <th style="width:140px;">Loại</th>
          <th style="width:92px;">Hạn / Ngày</th>
          <th style="width:112px;">Số tiền</th>
          <th style="width:102px;">Trạng thái</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="totals">
      <div class="total-row">
        <span>Tổng giá trị thỏa thuận / HĐ:</span>
        <strong>${escapeHtml(formatCurrency(summary.feeQuoted))}</strong>
      </div>
      <div class="total-row">
        <span>Chi phí tạm ứng / Tố tụng:</span>
        <span>${escapeHtml(formatCurrency(summary.expenseBilled))}</span>
      </div>
      <div class="total-row">
        <span>Đã thanh toán:</span>
        <span style="color:#15803d;font-weight:600;">${escapeHtml(formatCurrency(summary.totalPaid))}</span>
      </div>
      <div class="total-row grand">
        <span>Còn phải thanh toán:</span>
        <span>${escapeHtml(formatCurrency(summary.totalUnpaid))}</span>
      </div>
    </div>

    <div class="bank-box">
      <div style="font-weight:700;color:#0F2144;margin-bottom:4px;">THÔNG TIN CHUYỂN KHOẢN THANH TOÁN</div>
      <div>• Chủ tài khoản: <strong>${escapeHtml(bank.accountHolder)}</strong></div>
      <div>• Số tài khoản: <strong>${escapeHtml(bank.accountNumber || '(Điền số tài khoản trong Cài đặt TK ngân hàng)')}</strong></div>
      <div>• Ngân hàng: ${escapeHtml(bank.bankName || '—')}${bank.branch ? ` — ${escapeHtml(bank.branch)}` : ''}</div>
      <div>• Nội dung chuyển khoản: <strong>TT ${escapeHtml(matterCode)}</strong></div>
    </div>

    <div class="sign-row">
      <div>
        <div class="sign-title">Xác nhận của Khách hàng</div>
        <div class="sign-note">(Ký và ghi rõ họ tên nếu thanh toán trực tiếp)</div>
        <div class="sign-space"></div>
      </div>
      <div>
        <div class="sign-title">Đại diện Công ty Luật TNHH Hoà Quyên</div>
        <div class="sign-note">(Ký, đóng dấu)</div>
        <div class="sign-space"></div>
      </div>
    </div>
  </div>
</body>
</html>`;
}
