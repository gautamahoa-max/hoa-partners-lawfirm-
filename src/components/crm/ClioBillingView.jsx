import React, { useState, useMemo } from 'react';
import {
  PAYMENT_KINDS,
  PAYMENT_KIND_LABELS,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  isPaymentOverdue,
  computeMatterBillingSummary,
  computeFirmBillingSummary,
  filterPayments,
  loadBankInfo,
  saveBankInfo,
  buildPaymentRequestHtml,
} from '../../utils/crmBilling';
import { toVnDateKey } from '../../utils/crmClio';
import { formatCurrency } from '../../utils/formatters';

function formatVnDateCell(value) {
  const key = toVnDateKey(value);
  if (!key) return '—';
  const [y, m, d] = key.split('-');
  return `${d}/${m}/${y}`;
}

function toDateInputValue(value) {
  return toVnDateKey(value) || '';
}

function printHtmlViaHiddenIframe(html) {
  if (typeof document === 'undefined') return;
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1500);
  };

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  };

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    cleanup();
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
}

function BankSettingsModal({ initialBankInfo, onSave, onClose }) {
  const [form, setForm] = useState(initialBankInfo || loadBankInfo());

  const handleSubmit = (e) => {
    e.preventDefault();
    const saved = saveBankInfo(form);
    onSave?.(saved);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-[16px] bg-white border border-black/[0.1] shadow-2xl p-5 space-y-3.5 text-[13px]"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#1D1D1F]">Thông tin tài khoản nhận thanh toán</h3>
          <button type="button" onClick={onClose} className="text-[#6E6E73] hover:text-[#1D1D1F]">
            Đóng
          </button>
        </div>
        <p className="text-[12px] text-[#6E6E73]">
          Thông tin này được lưu trên trình duyệt của bạn để tự động điền vào mẫu Giấy đề nghị thanh toán A4.
        </p>

        <div className="space-y-2.5">
          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Chủ tài khoản</label>
            <input
              required
              type="text"
              value={form.accountHolder}
              onChange={(e) => setForm((p) => ({ ...p, accountHolder: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Số tài khoản</label>
            <input
              type="text"
              value={form.accountNumber}
              onChange={(e) => setForm((p) => ({ ...p, accountNumber: e.target.value }))}
              placeholder="VD: 0071000..."
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Tên ngân hàng</label>
            <input
              type="text"
              value={form.bankName}
              onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))}
              placeholder="VD: Vietcombank / Techcombank / MB..."
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Chi nhánh</label>
            <input
              type="text"
              value={form.branch}
              onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))}
              placeholder="VD: Chi nhánh TP. Hồ Chí Minh"
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[#1D1D1F] font-medium"
          >
            Hủy
          </button>
          <button type="submit" className="px-4 py-1.5 rounded-[8px] bg-[#0F2144] text-white font-medium">
            Lưu thông tin TK
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * Live A4 Print Preview Modal for HQVN Payment Request.
 */
export function PaymentRequestModal({ matter, payments = [], bankInfo, onBankChange, onClose }) {
  const [localBank, setLocalBank] = useState(bankInfo || loadBankInfo());

  const invoiceHtml = useMemo(
    () => buildPaymentRequestHtml({ matter, payments, bankInfo: localBank }),
    [matter, payments, localBank]
  );

  const handleBankField = (key, value) => {
    const next = saveBankInfo({ ...localBank, [key]: value });
    setLocalBank(next);
    onBankChange?.(next);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl h-[90vh] rounded-[16px] bg-white border border-black/[0.1] shadow-2xl flex flex-col overflow-hidden text-[13px]">
        <div className="px-5 py-3.5 border-b border-black/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-semibold text-[#1D1D1F]">
              Giấy Đề Nghị Thanh Toán — {matter.matterCode}
            </h3>
            <p className="text-[12px] text-[#6E6E73]">
              Xem trước khổ A4 và in hoặc chọn &ldquo;Lưu dưới dạng PDF&rdquo;.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => printHtmlViaHiddenIframe(invoiceHtml)}
              className="px-4 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white font-medium"
            >
              In / Lưu PDF (A4)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] font-medium"
            >
              Đóng
            </button>
          </div>
        </div>

        {/* Inline quick bank config so lawyer can fill account details right before printing */}
        <div className="px-5 py-2.5 bg-[#F5F5F7] border-b border-black/[0.08] grid grid-cols-1 sm:grid-cols-4 gap-2 text-[12px]">
          <input
            type="text"
            value={localBank.accountHolder}
            onChange={(e) => handleBankField('accountHolder', e.target.value)}
            placeholder="Chủ tài khoản"
            className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white text-[#1D1D1F]"
          />
          <input
            type="text"
            value={localBank.accountNumber}
            onChange={(e) => handleBankField('accountNumber', e.target.value)}
            placeholder="Số tài khoản nhận tiền"
            className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white text-[#1D1D1F] tabular-nums"
          />
          <input
            type="text"
            value={localBank.bankName}
            onChange={(e) => handleBankField('bankName', e.target.value)}
            placeholder="Tên ngân hàng"
            className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white text-[#1D1D1F]"
          />
          <input
            type="text"
            value={localBank.branch}
            onChange={(e) => handleBankField('branch', e.target.value)}
            placeholder="Chi nhánh"
            className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white text-[#1D1D1F]"
          />
        </div>

        <div className="flex-1 bg-[#EBEBF0] p-4 overflow-hidden">
          <iframe
            title="Xem trước Giấy đề nghị thanh toán"
            srcDoc={invoiceHtml}
            className="w-full h-full rounded-[10px] bg-white border border-black/[0.1] shadow-sm"
          />
        </div>
      </div>
    </div>
  );
}

function PaymentFormModal({
  initialPayment = null,
  lockedMatter = null,
  matters = [],
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialPayment?.id);
  const [form, setForm] = useState({
    matterId: lockedMatter?.id || initialPayment?.matterId || matters[0]?.id || '',
    matterCode: lockedMatter?.matterCode || initialPayment?.matterCode || matters[0]?.matterCode || '',
    kind: initialPayment?.kind || 'fee',
    label: initialPayment?.label || '',
    amount: initialPayment?.amount ?? 0,
    dueDate: toDateInputValue(initialPayment?.dueDate),
    paidAt: toDateInputValue(initialPayment?.paidAt),
    status: initialPayment?.status || 'unpaid',
    method: initialPayment?.method || 'bank_transfer',
    notes: initialPayment?.notes || '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleMatterChange = (matterId) => {
    const picked = matters.find((m) => m.id === matterId);
    setForm((p) => ({
      ...p,
      matterId: picked?.id || '',
      matterCode: picked?.matterCode || '',
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      const status = form.status;
      const paidAt =
        status === 'paid'
          ? form.paidAt || new Date().toISOString()
          : '';
      const res = await onSubmit({
        ...form,
        amount: Math.max(0, Math.round(Number(form.amount) || 0)),
        paidAt,
      });
      if (res?.ok === false) {
        setError(res.error || 'Không thể lưu khoản thanh toán.');
      } else {
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSave}
        className="w-full max-w-lg rounded-[16px] bg-white border border-black/[0.1] shadow-2xl p-5 space-y-4 text-[13px]"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#1D1D1F]">
            {isEditing ? 'Cập nhật đợt thanh toán / Chi phí' : 'Thêm đợt thanh toán / Tạm ứng'}
          </h3>
          <button type="button" onClick={onClose} className="text-[#6E6E73] hover:text-[#1D1D1F]">
            Đóng
          </button>
        </div>

        {error && (
          <div role="alert" className="p-2.5 rounded-[8px] bg-[#FF3B30]/10 text-[#B42318] text-[12px]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {!lockedMatter && (
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Vụ việc *</label>
              <select
                required
                value={form.matterId}
                onChange={(e) => handleMatterChange(e.target.value)}
                className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
              >
                {matters.length === 0 && <option value="">Chưa có Vụ việc nào</option>}
                {matters.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.matterCode} · {m.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Phân loại</label>
            <select
              value={form.kind}
              onChange={(e) => setForm((p) => ({ ...p, kind: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            >
              {PAYMENT_KINDS.map((k) => (
                <option key={k} value={k}>
                  {PAYMENT_KIND_LABELS[k]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Số tiền (VNĐ) *</label>
            <input
              required
              type="number"
              min={0}
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] tabular-nums"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Tên khoản mục / Đợt *</label>
            <input
              required
              type="text"
              value={form.label}
              onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
              placeholder="VD: Đợt 1 - Ký hợp đồng / Tạm ứng án phí sơ thẩm"
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Ngày hẹn thanh toán</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Trạng thái</label>
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            >
              <option value="unpaid">Chưa thu</option>
              <option value="paid">Đã thu</option>
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Hình thức</label>
            <select
              value={form.method}
              onChange={(e) => setForm((p) => ({ ...p, method: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {PAYMENT_METHOD_LABELS[m]}
                </option>
              ))}
            </select>
          </div>

          {form.status === 'paid' && (
            <div>
              <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Ngày thực thu</label>
              <input
                type="date"
                value={form.paidAt}
                onChange={(e) => setForm((p) => ({ ...p, paidAt: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] tabular-nums"
              />
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Ghi chú</label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Số UNC, người nộp, biên lai tòa án..."
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[#1D1D1F] font-medium"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={saving || (!lockedMatter && matters.length === 0)}
            className="px-4 py-1.5 rounded-[8px] bg-[#0F2144] text-white font-medium disabled:opacity-50"
          >
            {saving ? 'Đang lưu…' : isEditing ? 'Lưu thay đổi' : 'Lưu khoản mục'}
          </button>
        </div>
      </form>
    </div>
  );
}

function PaymentRow({
  payment,
  matter = null,
  onTogglePaid,
  onEdit,
  onDelete,
  onOpenMatter,
  onPrintMatter,
}) {
  const overdue = isPaymentOverdue(payment);
  const isPaid = payment.status === 'paid';

  const statusBadge = isPaid
    ? { bg: 'var(--crm-tint-green, rgba(48,209,88,0.14))', color: 'var(--crm-green-text, #248A3D)', label: 'Đã thu' }
    : overdue
      ? { bg: 'var(--crm-tint-red, rgba(255,59,48,0.12))', color: 'var(--crm-red-text, #B42318)', label: 'Quá hạn' }
      : { bg: 'var(--crm-tint-amber, rgba(255,159,10,0.14))', color: 'var(--crm-amber-text, #C93400)', label: 'Chưa thu' };

  return (
    <div
      className={`px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        overdue ? 'bg-[#FF3B30]/[0.03]' : 'bg-white'
      }`}
    >
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
            style={{ backgroundColor: statusBadge.bg, color: statusBadge.color }}
          >
            {statusBadge.label}
          </span>
          <span className="px-2 py-0.5 rounded-[5px] bg-[#F5F5F7] text-[11px] font-medium text-[#6E6E73]">
            {payment.kind === 'expense' ? 'Chi phí tạm ứng' : 'Thù lao'}
          </span>
          {payment.matterCode &&
            (onOpenMatter && payment.matterId ? (
              <button
                type="button"
                onClick={() => onOpenMatter(payment.matterId)}
                className="px-2 py-0.5 rounded-[5px] bg-[#0F2144]/10 hover:bg-[#0F2144]/15 text-[#0F2144] text-[11px] font-semibold tabular-nums"
              >
                {payment.matterCode}
              </button>
            ) : (
              <span className="px-2 py-0.5 rounded-[5px] bg-[#0F2144]/10 text-[#0F2144] text-[11px] font-semibold tabular-nums">
                {payment.matterCode}
              </span>
            ))}
          <span className="text-[14px] font-semibold text-[#1D1D1F]">{payment.label}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#6E6E73]">
          <span className="font-semibold text-[#1D1D1F] tabular-nums">
            {formatCurrency(payment.amount)}
          </span>
          {isPaid ? (
            <span className="text-[#248A3D] tabular-nums">
              Đã thu ngày {formatVnDateCell(payment.paidAt || payment.dueDate)}
            </span>
          ) : (
            <span className={overdue ? 'text-[#B42318] font-medium tabular-nums' : 'tabular-nums'}>
              Hạn thu: {formatVnDateCell(payment.dueDate)}
            </span>
          )}
          <span>{PAYMENT_METHOD_LABELS[payment.method] || payment.method || 'Chuyển khoản'}</span>
          {matter?.contactName && <span>KH: {matter.contactName}</span>}
        </div>

        {payment.notes && <p className="text-[12px] text-[#6E6E73]">{payment.notes}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onTogglePaid?.(payment)}
          className={`px-2.5 py-1 rounded-[7px] text-[11px] font-semibold transition-colors ${
            isPaid
              ? 'border border-black/[0.12] bg-white text-[#6E6E73] hover:text-[#1D1D1F]'
              : 'bg-[#248A3D] hover:bg-[#1E7533] text-white'
          }`}
        >
          {isPaid ? 'Chuyển chưa thu' : 'Đánh dấu đã thu ✓'}
        </button>
        {onPrintMatter && matter && (
          <button
            type="button"
            onClick={() => onPrintMatter(matter)}
            className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#0F2144] text-[11px] font-semibold"
          >
            In ĐNTT
          </button>
        )}
        <button
          type="button"
          onClick={() => onEdit?.(payment)}
          className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] text-[11px] font-medium"
        >
          Sửa
        </button>
        <button
          type="button"
          onClick={() => onDelete?.(payment)}
          className="px-2.5 py-1 rounded-[7px] border border-[#FF3B30]/25 text-[#B42318] hover:bg-[#FF3B30]/10 text-[11px] font-medium"
        >
          Xóa
        </button>
      </div>
    </div>
  );
}

/**
 * Embedded Fee & Installments panel inside ClioMatterDetail's "Thu phí" tab.
 */
export function MatterBillingPanel({
  matter,
  payments = [],
  onCreatePayment,
  onUpdatePayment,
  onDeletePayment,
}) {
  const [form, setForm] = useState({
    kind: 'fee',
    label: '',
    amount: '',
    dueDate: '',
    method: 'bank_transfer',
    status: 'unpaid',
    notes: '',
  });
  const [editingPayment, setEditingPayment] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [bankInfo, setBankInfo] = useState(() => loadBankInfo());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const matterPayments = useMemo(
    () =>
      filterPayments(
        (payments || []).filter((p) => p.matterId === matter.id),
        { filter: 'all' }
      ),
    [payments, matter.id]
  );

  const summary = useMemo(
    () => computeMatterBillingSummary(matter, matterPayments),
    [matter, matterPayments]
  );

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (saving || !onCreatePayment) return;
    setSaving(true);
    setError('');
    try {
      const amountNum = Math.max(0, Math.round(Number(form.amount) || 0));
      const res = await onCreatePayment({
        matterId: matter.id,
        matterCode: matter.matterCode || '',
        kind: form.kind,
        label: form.label,
        amount: amountNum,
        dueDate: form.dueDate,
        paidAt: form.status === 'paid' ? new Date().toISOString() : '',
        status: form.status,
        method: form.method,
        notes: form.notes,
      });
      if (res?.ok === false) {
        setError(res.error || 'Không thể lưu đợt thanh toán.');
      } else {
        setForm({
          kind: 'fee',
          label: '',
          amount: '',
          dueDate: '',
          method: 'bank_transfer',
          status: 'unpaid',
          notes: '',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePaid = (item) => {
    const nextPaid = item.status !== 'paid';
    onUpdatePayment?.(item.id, {
      status: nextPaid ? 'paid' : 'unpaid',
      paidAt: nextPaid ? new Date().toISOString() : '',
    });
  };

  return (
    <div className="max-w-4xl space-y-4">
      {/* Financial Rollup Tiles + Print Payment Request CTA */}
      <div className="rounded-[14px] bg-white border border-black/[0.08] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#1D1D1F]">
              Thù lao, Chi phí &amp; Đợt thanh toán — {matter.matterCode}
            </h3>
            <p className="text-[12px] text-[#6E6E73]">
              {matter.contractSigned ? 'Đã ký Hợp đồng dịch vụ pháp lý' : 'Chưa ký Hợp đồng dịch vụ'}
              {summary.unscheduledQuote > 0
                ? ` · Chưa chia đợt: ${formatCurrency(summary.unscheduledQuote)}`
                : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowInvoiceModal(true)}
            className="px-4 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[12px] font-semibold"
          >
            In Đề nghị thanh toán
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-[10px] bg-[#F5F5F7] p-3">
            <p className="text-[11px] text-[#6E6E73]">Báo giá / Hợp đồng</p>
            <p className="mt-0.5 text-[16px] font-semibold text-[#1D1D1F] tabular-nums">
              {formatCurrency(summary.feeQuoted)}
            </p>
          </div>
          <div className="rounded-[10px] bg-[#30D158]/10 p-3">
            <p className="text-[11px] text-[#248A3D]">Đã thu</p>
            <p className="mt-0.5 text-[16px] font-semibold text-[#248A3D] tabular-nums">
              {formatCurrency(summary.totalPaid)}
            </p>
          </div>
          <div className="rounded-[10px] bg-[#FF9F0A]/12 p-3">
            <p className="text-[11px] text-[#C93400]">Còn phải thu</p>
            <p className="mt-0.5 text-[16px] font-semibold text-[#C93400] tabular-nums">
              {formatCurrency(summary.totalUnpaid)}
            </p>
          </div>
          <div className="rounded-[10px] bg-[#F5F5F7] p-3">
            <p className="text-[11px] text-[#6E6E73]">Chi phí tạm ứng</p>
            <p className="mt-0.5 text-[16px] font-semibold text-[#1D1D1F] tabular-nums">
              {formatCurrency(summary.expenseBilled)}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Add Installment / Expense Form */}
      <form onSubmit={handleQuickAdd} className="rounded-[14px] bg-white border border-black/[0.08] p-4 space-y-3">
        <h4 className="text-[13px] font-semibold text-[#1D1D1F]">+ Ghi nhận đợt thanh toán hoặc chi phí tạm ứng</h4>
        {error && (
          <div role="alert" className="p-2.5 rounded-[8px] bg-[#FF3B30]/10 text-[#B42318] text-[12px]">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[13px]">
          <select
            value={form.kind}
            onChange={(e) => setForm((p) => ({ ...p, kind: e.target.value }))}
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
          >
            {PAYMENT_KINDS.map((k) => (
              <option key={k} value={k}>
                {PAYMENT_KIND_LABELS[k]}
              </option>
            ))}
          </select>
          <input
            required
            type="text"
            value={form.label}
            onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
            placeholder="Tên đợt / Chi phí *"
            className="sm:col-span-2 px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
          />
          <input
            required
            type="number"
            min={0}
            value={form.amount}
            onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
            placeholder="Số tiền (VNĐ) *"
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] tabular-nums"
          />
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
            aria-label="Ngày hẹn thanh toán"
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] tabular-nums"
          />
          <select
            value={form.method}
            onChange={(e) => setForm((p) => ({ ...p, method: e.target.value }))}
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {PAYMENT_METHOD_LABELS[m]}
              </option>
            ))}
          </select>
          <select
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
          >
            <option value="unpaid">Chưa thu</option>
            <option value="paid">Đã thu ngay</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[12px] font-medium disabled:opacity-50"
          >
            {saving ? 'Đang lưu…' : '+ Thêm khoản mục'}
          </button>
        </div>
      </form>

      {/* Installments & Disbursements List */}
      <div className="rounded-[14px] bg-white border border-black/[0.08] overflow-hidden divide-y divide-black/[0.06]">
        {matterPayments.length === 0 ? (
          <p className="p-5 text-[12px] text-[#6E6E73]">
            Chưa có đợt thanh toán hay chi phí tạm ứng nào cho vụ việc này.
          </p>
        ) : (
          matterPayments.map((payment) => (
            <PaymentRow
              key={payment.id}
              payment={payment}
              onTogglePaid={handleTogglePaid}
              onEdit={setEditingPayment}
              onDelete={async (item) => {
                if (!window.confirm(`Xóa "${item.label}"?`)) return;
                await onDeletePayment?.(item.id);
              }}
            />
          ))
        )}
      </div>

      {editingPayment && (
        <PaymentFormModal
          initialPayment={editingPayment}
          lockedMatter={matter}
          onClose={() => setEditingPayment(null)}
          onSubmit={(payload) => onUpdatePayment(editingPayment.id, payload)}
        />
      )}

      {showInvoiceModal && (
        <PaymentRequestModal
          matter={matter}
          payments={matterPayments}
          bankInfo={bankInfo}
          onBankChange={setBankInfo}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
}

/**
 * Firm-wide Clio Billing & Accounts Receivable View ("Tài chính").
 */
export default function ClioBillingView({
  payments = [],
  matters = [],
  onCreatePayment,
  onUpdatePayment,
  onDeletePayment,
  onOpenMatter,
}) {
  const [filter, setFilter] = useState('unpaid'); // 'overdue' | 'unpaid' | 'paid' | 'expense' | 'all'
  const [query, setQuery] = useState('');
  const [modalState, setModalState] = useState(null); // { mode: 'create' | 'edit', payment? }
  const [invoiceMatter, setInvoiceMatter] = useState(null);
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankInfo, setBankInfo] = useState(() => loadBankInfo());

  const mattersById = useMemo(
    () => Object.fromEntries((matters || []).map((m) => [m.id, m])),
    [matters]
  );

  const firmSummary = useMemo(
    () => computeFirmBillingSummary(matters, payments),
    [matters, payments]
  );

  const visiblePayments = useMemo(
    () => filterPayments(payments, { filter, query }),
    [payments, filter, query]
  );

  const handleTogglePaid = (item) => {
    const nextPaid = item.status !== 'paid';
    onUpdatePayment?.(item.id, {
      status: nextPaid ? 'paid' : 'unpaid',
      paidAt: nextPaid ? new Date().toISOString() : '',
    });
  };

  const filterPills = [
    { id: 'overdue', label: 'Quá hạn', count: firmSummary.overdueCount, danger: true },
    { id: 'unpaid', label: 'Chưa thu', count: firmSummary.unpaidCount },
    { id: 'paid', label: 'Đã thu', count: firmSummary.paidCount },
    {
      id: 'expense',
      label: 'Chi phí tạm ứng',
      count: (payments || []).filter((p) => p.kind === 'expense').length,
    },
    { id: 'all', label: 'Tất cả', count: (payments || []).length },
  ];

  return (
    <div className="h-full overflow-y-auto p-5 space-y-4">
      {/* 4 Firm Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setFilter('paid')}
          className="text-left rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-black/[0.16]"
        >
          <p className="text-[12px] font-medium text-[#6E6E73]">Tổng đã thu</p>
          <p className="mt-1 text-[24px] font-bold text-[#248A3D] tabular-nums">
            {formatCurrency(firmSummary.totalPaid)}
          </p>
          <p className="mt-1 text-[12px] text-[#6E6E73] tabular-nums">
            {firmSummary.paidCount} đợt đã thanh toán
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFilter('unpaid')}
          className="text-left rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-black/[0.16]"
        >
          <p className="text-[12px] font-medium text-[#6E6E73]">Còn phải thu</p>
          <p className="mt-1 text-[24px] font-bold text-[#C93400] tabular-nums">
            {formatCurrency(firmSummary.totalUnpaid)}
          </p>
          <p className="mt-1 text-[12px] text-[#6E6E73] tabular-nums">
            {firmSummary.unpaidCount} khoản đang chờ thu
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFilter('overdue')}
          className="text-left rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-black/[0.16]"
        >
          <p className="text-[12px] font-medium text-[#6E6E73]">Quá hạn thanh toán</p>
          <p
            className="mt-1 text-[24px] font-bold tabular-nums"
            style={{ color: firmSummary.overdueAmount > 0 ? '#B42318' : '#1D1D1F' }}
          >
            {formatCurrency(firmSummary.overdueAmount)}
          </p>
          <p className="mt-1 text-[12px] text-[#6E6E73] tabular-nums">
            {firmSummary.overdueCount} khoản quá hạn
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFilter('expense')}
          className="text-left rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-black/[0.16]"
        >
          <p className="text-[12px] font-medium text-[#6E6E73]">Chi phí tạm ứng / Tố tụng</p>
          <p className="mt-1 text-[24px] font-bold text-[#1D1D1F] tabular-nums">
            {formatCurrency(firmSummary.expensePaid + firmSummary.expenseUnpaid)}
          </p>
          <p className="mt-1 text-[12px] text-[#6E6E73] tabular-nums">
            Chưa hoàn: {formatCurrency(firmSummary.expenseUnpaid)}
          </p>
        </button>
      </div>

      {/* Filters & Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterPills.map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(pill.id)}
                className={`px-3 py-1 rounded-full text-[12px] font-medium border transition-colors inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#0F2144] text-white border-[#0F2144]'
                    : pill.danger && pill.count > 0
                      ? 'bg-[#FF3B30]/10 text-[#B42318] border-[#FF3B30]/25'
                      : 'bg-white text-[#6E6E73] border-black/[0.1] hover:text-[#1D1D1F]'
                }`}
              >
                <span>{pill.label}</span>
                <span className="tabular-nums font-semibold">{pill.count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm mã vụ việc, tên đợt thu..."
            className="w-56 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[13px] text-[#1D1D1F]"
          />
          <button
            type="button"
            onClick={() => setShowBankModal(true)}
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] text-[12px] font-medium"
          >
            Cài đặt TK ngân hàng
          </button>
          <button
            type="button"
            onClick={() => setModalState({ mode: 'create' })}
            className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium"
          >
            + Ghi nhận khoản thu / chi
          </button>
        </div>
      </div>

      {/* Payments Table/List */}
      <div className="rounded-[14px] bg-white border border-black/[0.08] overflow-hidden divide-y divide-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        {visiblePayments.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-[#6E6E73] space-y-2">
            <p>Không có khoản thu hay công nợ nào khớp bộ lọc.</p>
            <button
              type="button"
              onClick={() => setModalState({ mode: 'create' })}
              className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] text-white text-[12px] font-medium"
            >
              + Ghi nhận khoản thu / chi
            </button>
          </div>
        ) : (
          visiblePayments.map((payment) => (
            <PaymentRow
              key={payment.id}
              payment={payment}
              matter={mattersById[payment.matterId] || null}
              onTogglePaid={handleTogglePaid}
              onEdit={(item) => setModalState({ mode: 'edit', payment: item })}
              onDelete={async (item) => {
                if (!window.confirm(`Xóa "${item.label}"?`)) return;
                await onDeletePayment?.(item.id);
              }}
              onOpenMatter={onOpenMatter}
              onPrintMatter={(m) => setInvoiceMatter(m)}
            />
          ))
        )}
      </div>

      {modalState && (
        <PaymentFormModal
          initialPayment={modalState.mode === 'edit' ? modalState.payment : null}
          matters={matters}
          onClose={() => setModalState(null)}
          onSubmit={(payload) =>
            modalState.mode === 'edit'
              ? onUpdatePayment(modalState.payment.id, payload)
              : onCreatePayment(payload)
          }
        />
      )}

      {showBankModal && (
        <BankSettingsModal
          initialBankInfo={bankInfo}
          onSave={setBankInfo}
          onClose={() => setShowBankModal(false)}
        />
      )}

      {invoiceMatter && (
        <PaymentRequestModal
          matter={invoiceMatter}
          payments={payments.filter((p) => p.matterId === invoiceMatter.id)}
          bankInfo={bankInfo}
          onBankChange={setBankInfo}
          onClose={() => setInvoiceMatter(null)}
        />
      )}
    </div>
  );
}
