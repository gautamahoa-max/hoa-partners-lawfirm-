import React, { useState, useEffect } from 'react';
import {
  CRM_STATUSES,
  CRM_PRIORITIES,
  CRM_CONFLICT_STATES,
  CRM_PRACTICE_AREAS,
  CRM_BILLING_STATUSES,
  getStatus,
  getPriority,
  getConflictCheck,
  getBillingStatus,
  getOutstandingBalance,
  suggestMatterCode,
  getRetentionStatus,
  isValidDriveUrl,
  collectAssignedLawyers,
  isActionOverdue,
  toDate,
  buildActivityTimeline,
  findRelatedInquiries,
  hasMissingConsent,
} from '../../utils/crm';
import {
  formatCurrency,
  formatConsultationSource,
  deriveFallbackConsentNumber,
  buildZaloContextMessage,
  isOfflineManualSource,
} from '../../utils/formatters';
import { normalizePhone } from '../../utils/security';
import { PhoneIcon } from '../Icons';
import {
  STATUS_META,
  PRIORITY_META,
  CONFLICT_META,
  BILLING_META,
  PRACTICE_AREA_LABELS,
} from './crmTheme';

function toLocalDateTimeInputValue(ts) {
  const d = toDate(ts);
  if (!d) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function CrmInspector({
  item,
  allInquiries,
  exportingPdfId,
  onClose,
  onSelect,
  onUpdateStatus,
  onSaveNotes,
  onUpdateFields,
  onExportPdf,
  onDelete,
  onConvertLead,
  onOpenMatter,
}) {
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [copiedZalo, setCopiedZalo] = useState(false);

  const [actionAtDraft, setActionAtDraft] = useState('');
  const [actionNoteDraft, setActionNoteDraft] = useState('');
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [scheduleSaved, setScheduleSaved] = useState(false);

  const [conflictNotesDraft, setConflictNotesDraft] = useState('');
  const [isSavingConflict, setIsSavingConflict] = useState(false);
  const [conflictSaved, setConflictSaved] = useState(false);

  const [matterCodeDraft, setMatterCodeDraft] = useState('');
  const [lawyerDraft, setLawyerDraft] = useState('');
  const [driveUrlDraft, setDriveUrlDraft] = useState('');
  const [contractSignedDraft, setContractSignedDraft] = useState(false);
  const [isSavingMatter, setIsSavingMatter] = useState(false);
  const [matterSaved, setMatterSaved] = useState(false);
  const [matterError, setMatterError] = useState('');

  const [feeQuotedDraft, setFeeQuotedDraft] = useState('');
  const [feePaidDraft, setFeePaidDraft] = useState('');
  const [billingStatusDraft, setBillingStatusDraft] = useState('unquoted');
  const [isSavingBilling, setIsSavingBilling] = useState(false);
  const [billingSaved, setBillingSaved] = useState(false);
  const [billingError, setBillingError] = useState('');

  useEffect(() => {
    setIsEditingNote(false);
    setNoteDraft(item?.lawyerNotes || '');
    setCopiedZalo(false);
    setActionAtDraft(toLocalDateTimeInputValue(item?.nextActionAt));
    setActionNoteDraft(item?.nextActionNote || '');
    setScheduleSaved(false);
    setConflictNotesDraft(item?.conflictNotes || '');
    setConflictSaved(false);
    setMatterCodeDraft(item?.matterCode || '');
    setLawyerDraft(item?.assignedLawyer || '');
    setDriveUrlDraft(item?.driveUrl || '');
    setContractSignedDraft(item?.contractSigned === true);
    setMatterSaved(false);
    setMatterError('');
    setFeeQuotedDraft(
      Number.isFinite(Number(item?.feeQuoted)) && Number(item?.feeQuoted) > 0
        ? String(Math.round(Number(item.feeQuoted)))
        : ''
    );
    setFeePaidDraft(
      Number.isFinite(Number(item?.feePaid)) && Number(item?.feePaid) > 0
        ? String(Math.round(Number(item.feePaid)))
        : ''
    );
    setBillingStatusDraft(getBillingStatus(item));
    setBillingSaved(false);
    setBillingError('');
  }, [
    item?.id,
    item?.lawyerNotes,
    item?.nextActionAt,
    item?.nextActionNote,
    item?.conflictNotes,
    item?.matterCode,
    item?.assignedLawyer,
    item?.driveUrl,
    item?.contractSigned,
    item?.feeQuoted,
    item?.feePaid,
    item?.billingStatus,
  ]);

  if (!item) return null;

  const status = getStatus(item);
  const priority = getPriority(item);
  const conflictState = getConflictCheck(item);
  const retention = getRetentionStatus(item);
  const lawyerSuggestions = collectAssignedLawyers(allInquiries);
  const draftQuotedInt = Math.max(0, Math.round(Number(feeQuotedDraft) || 0));
  const draftPaidInt = Math.max(0, Math.round(Number(feePaidDraft) || 0));
  const draftBalance = Math.max(0, draftQuotedInt - draftPaidInt);
  const overdue = isActionOverdue(item);
  const consentNumber = deriveFallbackConsentNumber(item, allInquiries);
  const consentTime = toDate(item.consentAcceptedAt);
  const timeline = buildActivityTimeline(item);
  const related = findRelatedInquiries(item, allInquiries);
  const zaloTarget = normalizePhone(item.phone).replace(/^\+/, '');
  const isOffline = isOfflineManualSource(item.source);
  const missingConsent = hasMissingConsent(item);

  const handleSaveNotes = async () => {
    if (isSavingNote) return;
    setIsSavingNote(true);
    try {
      const ok = await onSaveNotes(item.id, noteDraft.trim());
      if (ok) {
        setIsEditingNote(false);
      }
    } finally {
      setIsSavingNote(false);
    }
  };

  const handleSaveSchedule = async () => {
    if (isSavingSchedule || !onUpdateFields) return;
    setIsSavingSchedule(true);
    setScheduleSaved(false);
    try {
      let nextActionAt = '';
      if (actionAtDraft) {
        const parsed = new Date(actionAtDraft);
        nextActionAt = Number.isNaN(parsed.getTime()) ? actionAtDraft : parsed.toISOString();
      }
      const ok = await onUpdateFields(item.id, {
        nextActionAt,
        nextActionNote: actionNoteDraft.trim(),
      });
      if (ok) {
        setScheduleSaved(true);
        setTimeout(() => setScheduleSaved(false), 2000);
      }
    } finally {
      setIsSavingSchedule(false);
    }
  };

  const handleClearSchedule = async () => {
    if (isSavingSchedule || !onUpdateFields) return;
    setIsSavingSchedule(true);
    try {
      const ok = await onUpdateFields(item.id, {
        nextActionAt: '',
        nextActionNote: '',
      });
      if (ok) {
        setActionAtDraft('');
        setActionNoteDraft('');
      }
    } finally {
      setIsSavingSchedule(false);
    }
  };

  const handleSaveConflictNotes = async () => {
    if (isSavingConflict || !onUpdateFields) return;
    setIsSavingConflict(true);
    setConflictSaved(false);
    try {
      const ok = await onUpdateFields(item.id, {
        conflictNotes: conflictNotesDraft.trim(),
      });
      if (ok) {
        setConflictSaved(true);
        setTimeout(() => setConflictSaved(false), 2000);
      }
    } finally {
      setIsSavingConflict(false);
    }
  };

  const handleSaveMatter = async () => {
    if (isSavingMatter || !onUpdateFields) return;
    const trimmedUrl = driveUrlDraft.trim();
    if (!isValidDriveUrl(trimmedUrl)) {
      setMatterError('Liên kết phải bắt đầu bằng https://drive.google.com/ hoặc https://docs.google.com/');
      return;
    }
    setMatterError('');
    setIsSavingMatter(true);
    setMatterSaved(false);
    try {
      const ok = await onUpdateFields(item.id, {
        matterCode: matterCodeDraft.trim(),
        assignedLawyer: lawyerDraft.trim(),
        contractSigned: Boolean(contractSignedDraft),
        driveUrl: trimmedUrl,
      });
      if (ok) {
        setMatterSaved(true);
        setTimeout(() => setMatterSaved(false), 2000);
      }
    } finally {
      setIsSavingMatter(false);
    }
  };

  const handleSaveBilling = async (nextStatusOverride) => {
    if (isSavingBilling || !onUpdateFields) return;
    const feeQuoted = Math.max(0, Math.round(Number(feeQuotedDraft) || 0));
    const feePaid = Math.max(0, Math.round(Number(feePaidDraft) || 0));
    if (feeQuoted > 100000000000 || feePaid > 100000000000) {
      setBillingError('Giá trị thù lao vượt mức cho phép.');
      return;
    }
    const resolvedStatus =
      nextStatusOverride ||
      getBillingStatus({ feeQuoted, feePaid, billingStatus: billingStatusDraft });
    setBillingError('');
    setIsSavingBilling(true);
    setBillingSaved(false);
    try {
      const ok = await onUpdateFields(item.id, {
        feeQuoted,
        feePaid,
        billingStatus: resolvedStatus,
      });
      if (ok) {
        setBillingStatusDraft(resolvedStatus);
        setBillingSaved(true);
        setTimeout(() => setBillingSaved(false), 2000);
      }
    } finally {
      setIsSavingBilling(false);
    }
  };

  const handleCopyZalo = async () => {
    const text = buildZaloContextMessage({
      fullName: item.fullName,
      consentNumber,
      notes: item.notes,
      lang: item.lang || 'vi',
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedZalo(true);
      setTimeout(() => setCopiedZalo(false), 2000);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <aside
      aria-label="Chi tiết hồ sơ"
      className="fixed inset-0 z-40 lg:static lg:z-auto w-full max-w-full lg:w-[400px] lg:shrink-0 flex flex-col bg-white lg:border-l border-black/[0.08] text-left overflow-hidden overscroll-none"
    >
      {/* Inspector Header (iOS Back bar on mobile, docked header on desktop) */}
      <div className="shrink-0 touch-none lg:touch-auto px-4 lg:px-5 pb-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] lg:py-4 border-b border-black/[0.08] bg-white/95 backdrop-blur-2xl">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden min-h-[44px] inline-flex items-center text-[15px] font-medium text-[#0071E3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-[8px] px-1 -ml-1"
          >
            Quay lại
          </button>
          <span className="lg:hidden text-[15px] font-semibold text-[#1D1D1F]">Chi tiết hồ sơ</span>
          <div className="lg:hidden w-12" aria-hidden="true" />
        </div>

        <div className="mt-1 lg:mt-0 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[22px] font-semibold text-[#1D1D1F] tracking-tight leading-tight">
              {item.fullName}
            </h2>
            <p className="mt-1 text-[13px] text-[#6E6E73]">
              {item.matterCode ? `${item.matterCode} · ` : ''}
              {formatConsultationSource(item.source)}
              {item.service ? ` — ${item.service}` : ''}
            </p>
            {(retention.state === 'expired' || retention.state === 'expiring_soon') && (
              <p
                className={`mt-1.5 inline-flex items-center px-2 py-0.5 rounded-[6px] text-[11px] font-medium ${
                  retention.state === 'expired'
                    ? 'bg-[#FF3B30]/12 text-[#B42318]'
                    : 'bg-[#FF9F0A]/15 text-[#C93400]'
                }`}
              >
                {retention.state === 'expired'
                  ? 'Quá hạn lưu trữ 24 tháng (PDPL) — Cần rà soát xóa'
                  : `Sắp đến hạn lưu 24 tháng (còn ${retention.daysRemaining} ngày)`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="hidden lg:inline-flex shrink-0 px-2.5 py-1 rounded-[8px] text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.05] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
          >
            Đóng
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 min-h-0 min-w-0 w-full max-w-full overflow-y-auto overflow-x-hidden touch-pan-y overscroll-none px-4 lg:px-5 pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:py-4 space-y-5 text-[14px] lg:text-[13px]">
        {/* Lead -> Matter Clio Conversion */}
        {(item.convertedMatterId || onConvertLead) && (
          <div className="rounded-[12px] border border-black/[0.08] bg-[#F5F5F7] p-3 flex items-center justify-between gap-2.5">
            {item.convertedMatterId ? (
              <>
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-[#248A3D]">Đã chuyển thành Vụ việc</p>
                  <p className="text-[11px] text-[#6E6E73] truncate">
                    {item.matterCode ? `Mã ${item.matterCode}` : 'Hồ sơ đã mở trong mục Vụ việc'}
                  </p>
                </div>
                {onOpenMatter && (
                  <button
                    type="button"
                    onClick={() => onOpenMatter(item.convertedMatterId)}
                    className="shrink-0 px-3 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[12px] font-medium"
                  >
                    Mở Vụ việc →
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-[#1D1D1F]">Thụ lý chính thức</p>
                  <p className="text-[11px] text-[#6E6E73]">Tạo Contact &amp; Vụ việc trên Clio Manage</p>
                </div>
                <button
                  type="button"
                  disabled={isConverting}
                  onClick={async () => {
                    if (isConverting) return;
                    setIsConverting(true);
                    try {
                      await onConvertLead(item);
                    } finally {
                      setIsConverting(false);
                    }
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[12px] font-medium disabled:opacity-50"
                >
                  {isConverting ? 'Đang chuyển…' : 'Chuyển thành Vụ việc'}
                </button>
              </>
            )}
          </div>
        )}

        {/* Status Segmented Control */}
        <div>
          <p className="text-[12px] font-semibold text-[#6E6E73] mb-2">Trạng thái xử lý</p>
          <div className="grid grid-cols-2 gap-1.5">
            {CRM_STATUSES.map((st) => {
              const meta = STATUS_META[st];
              const active = status === st;
              return (
                <button
                  key={st}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    if (!active) onUpdateStatus(item.id, st);
                  }}
                  style={active ? { backgroundColor: meta.tintBg, color: meta.textColor } : undefined}
                  className={`min-w-0 min-h-[44px] lg:min-h-0 flex items-center gap-2 px-3 py-2 rounded-[8px] border text-[13px] lg:text-[12px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                    active
                      ? 'border-black/[0.12]'
                      : 'border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: meta.dotColor }}
                  />
                  <span className="truncate">{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Contact Actions */}
        <div className="pt-4 border-t border-black/[0.08] space-y-2">
          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${item.phone}`}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              <PhoneIcon className="w-3.5 h-3.5" />
              <span>Gọi {item.phone}</span>
            </a>

            {zaloTarget && (
              <a
                href={`https://zalo.me/${zaloTarget}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden lg:inline-flex items-center px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
              >
                Mở Zalo
              </a>
            )}

            {item.email && (
              <a
                href={`mailto:${item.email}`}
                className="min-h-[44px] lg:min-h-0 inline-flex items-center px-3.5 lg:px-3 py-2 lg:py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] text-[14px] lg:text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
              >
                Gửi email
              </a>
            )}

            <button
              type="button"
              onClick={handleCopyZalo}
              className="min-h-[44px] lg:min-h-0 inline-flex items-center px-3.5 lg:px-3 py-2 lg:py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] text-[14px] lg:text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              {copiedZalo ? 'Đã sao chép' : 'Sao chép tin Zalo'}
            </button>
          </div>
          {item.email && (
            <p className="text-[12px] text-[#6E6E73] break-all">{item.email}</p>
          )}
        </div>

        {/* Classification & Priority */}
        {onUpdateFields && (
          <div className="pt-4 border-t border-black/[0.08] space-y-3">
            <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Phân loại &amp; Ưu tiên</h3>

            <div>
              <label htmlFor="inspector-practice-area" className="block text-[12px] font-medium text-[#6E6E73] mb-1">
                Mảng hành nghề
              </label>
              <select
                id="inspector-practice-area"
                value={item.practiceArea || ''}
                onChange={(e) => onUpdateFields(item.id, { practiceArea: e.target.value })}
                className="block w-full min-w-0 max-w-full box-border min-h-[44px] lg:min-h-0 px-3 py-2 rounded-[8px] border border-black/[0.12] bg-white text-[16px] lg:text-[13px] text-[#1D1D1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              >
                <option value="">Chưa phân loại</option>
                {CRM_PRACTICE_AREAS.map((areaId) => (
                  <option key={areaId} value={areaId}>
                    {PRACTICE_AREA_LABELS[areaId]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-[12px] font-medium text-[#6E6E73] mb-1.5">Mức độ ưu tiên</span>
              <div className="grid grid-cols-2 gap-1.5">
                {CRM_PRIORITIES.map((p) => {
                  const pMeta = PRIORITY_META[p];
                  const active = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        if (!active) onUpdateFields(item.id, { priority: p });
                      }}
                      style={active ? { backgroundColor: pMeta.tintBg, color: pMeta.textColor } : undefined}
                      className={`min-w-0 min-h-[44px] lg:min-h-0 flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] border text-[13px] lg:text-[12px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                        active
                          ? 'border-black/[0.12]'
                          : 'border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: pMeta.dotColor }}
                      />
                      <span className="truncate">{pMeta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Next Action / Schedule */}
        {onUpdateFields && (
          <div className="pt-4 border-t border-black/[0.08] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Lịch hẹn &amp; hạn xử lý</h3>
              {overdue && (
                <span className="px-2 py-0.5 rounded-[6px] bg-[#FF3B30]/12 text-[#B42318] text-[11px] font-medium">
                  Quá hạn
                </span>
              )}
            </div>

            <div className="space-y-2">
              <input
                type="datetime-local"
                aria-label="Thời gian hẹn hoặc hạn xử lý"
                value={actionAtDraft}
                onChange={(e) => setActionAtDraft(e.target.value)}
                className="block w-full min-w-0 max-w-full box-border appearance-none min-h-[44px] lg:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[16px] lg:text-[13px] text-[#1D1D1F] tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              />
              <input
                type="text"
                maxLength={300}
                aria-label="Nội dung công việc tiếp theo"
                value={actionNoteDraft}
                onChange={(e) => setActionNoteDraft(e.target.value)}
                placeholder="Gọi xác nhận hồ sơ, hẹn gặp tại VP..."
                className="block w-full min-w-0 max-w-full box-border min-h-[44px] lg:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[16px] lg:text-[13px] text-[#1D1D1F] placeholder:text-[#6E6E73]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSavingSchedule}
                  onClick={handleSaveSchedule}
                  className="min-h-[44px] lg:min-h-0 px-3.5 lg:px-3 py-2 lg:py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] disabled:opacity-50 text-white text-[14px] lg:text-[12px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
                >
                  {isSavingSchedule ? 'Đang lưu...' : scheduleSaved ? 'Đã lưu lịch' : 'Lưu lịch hẹn'}
                </button>
                {(item.nextActionAt || item.nextActionNote) && (
                  <button
                    type="button"
                    disabled={isSavingSchedule}
                    onClick={handleClearSchedule}
                    className="min-h-[44px] lg:min-h-0 px-3.5 lg:px-3 py-2 lg:py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#6E6E73] text-[14px] lg:text-[12px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
                  >
                    Xóa lịch
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Conflict of Interest Check */}
        {onUpdateFields && (
          <div className="pt-4 border-t border-black/[0.08] space-y-2.5">
            <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Kiểm tra xung đột lợi ích</h3>
            <div className="grid grid-cols-3 gap-1.5">
              {CRM_CONFLICT_STATES.map((cState) => {
                const cMeta = CONFLICT_META[cState];
                const active = conflictState === cState;
                return (
                  <button
                    key={cState}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (!active) onUpdateFields(item.id, { conflictCheck: cState });
                    }}
                    style={active ? { backgroundColor: cMeta.tintBg, color: cMeta.textColor } : undefined}
                    className={`min-w-0 truncate min-h-[44px] lg:min-h-0 px-2 py-1.5 rounded-[8px] border text-[12px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                      active
                        ? 'border-black/[0.12]'
                        : 'border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]'
                    }`}
                  >
                    {cMeta.label}
                  </button>
                );
              })}
            </div>
            <textarea
              rows={2}
              maxLength={1000}
              aria-label="Ghi chú kiểm tra xung đột lợi ích"
              value={conflictNotesDraft}
              onChange={(e) => setConflictNotesDraft(e.target.value)}
              placeholder="Tên đối phương, bên liên quan đã đối chiếu..."
              className="block w-full min-w-0 max-w-full box-border p-2.5 rounded-[8px] border border-black/[0.12] bg-white text-[16px] lg:text-[12px] text-[#1D1D1F] placeholder:text-[#6E6E73]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            />
            <button
              type="button"
              disabled={isSavingConflict}
              onClick={handleSaveConflictNotes}
              className="min-h-[44px] lg:min-h-0 px-3.5 lg:px-3 py-2 lg:py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] disabled:opacity-50 text-[#1D1D1F] text-[14px] lg:text-[12px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              {isSavingConflict ? 'Đang lưu...' : conflictSaved ? 'Đã lưu kiểm tra' : 'Lưu kiểm tra'}
            </button>
          </div>
        )}

        {/* Matter Code, Assigned Lawyer, Contract & Google Drive */}
        {onUpdateFields && (
          <div className="pt-4 border-t border-black/[0.08] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Hồ sơ vụ việc &amp; Phân công</h3>
              {contractSignedDraft && (
                <span className="px-2 py-0.5 rounded-[6px] bg-[#30D158]/10 text-[#248A3D] text-[11px] font-medium">
                  Đã ký HĐ
                </span>
              )}
            </div>

            <div>
              <label htmlFor="inspector-matter-code" className="block text-[12px] font-medium text-[#6E6E73] mb-1">
                Mã vụ việc nội bộ
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="inspector-matter-code"
                  type="text"
                  maxLength={40}
                  value={matterCodeDraft}
                  onChange={(e) => setMatterCodeDraft(e.target.value)}
                  placeholder="VD: 2026-DD-001"
                  className="flex-1 min-w-0 block box-border min-h-[44px] lg:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[16px] lg:text-[13px] text-[#1D1D1F] tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                />
                <button
                  type="button"
                  onClick={() => setMatterCodeDraft(suggestMatterCode(item, allInquiries))}
                  className="shrink-0 min-h-[44px] lg:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#0F2144] text-[13px] lg:text-[12px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                >
                  Tạo mã
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="inspector-assigned-lawyer" className="block text-[12px] font-medium text-[#6E6E73] mb-1">
                Luật sư phụ trách
              </label>
              <input
                id="inspector-assigned-lawyer"
                type="text"
                list="inspector-lawyer-options"
                maxLength={120}
                value={lawyerDraft}
                onChange={(e) => setLawyerDraft(e.target.value)}
                placeholder="VD: LS. Võ Văn Hoà"
                className="block w-full min-w-0 max-w-full box-border min-h-[44px] lg:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[16px] lg:text-[13px] text-[#1D1D1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              />
              <datalist id="inspector-lawyer-options">
                {lawyerSuggestions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label htmlFor="inspector-drive-url" className="block text-[12px] font-medium text-[#6E6E73]">
                  Thư mục hồ sơ Google Drive
                </label>
                {driveUrlDraft.trim() && isValidDriveUrl(driveUrlDraft.trim()) && (
                  <a
                    href={driveUrlDraft.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[12px] font-medium text-[#0071E3] hover:underline"
                  >
                    Mở Drive
                  </a>
                )}
              </div>
              <input
                id="inspector-drive-url"
                type="url"
                maxLength={300}
                value={driveUrlDraft}
                onChange={(e) => {
                  setDriveUrlDraft(e.target.value);
                  if (matterError) setMatterError('');
                }}
                placeholder="https://drive.google.com/drive/folders/..."
                className="block w-full min-w-0 max-w-full box-border min-h-[44px] lg:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[16px] lg:text-[13px] text-[#1D1D1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              />
            </div>

            <label className="flex items-center gap-2.5 text-[13px] text-[#1D1D1F] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={contractSignedDraft}
                onChange={(e) => setContractSignedDraft(e.target.checked)}
                className="w-4 h-4 rounded border-black/[0.2] text-[#0F2144]"
              />
              <span>Đã ký Hợp đồng dịch vụ pháp lý</span>
            </label>

            {matterError && (
              <p role="alert" className="text-[12px] text-[#B42318]">
                {matterError}
              </p>
            )}

            <button
              type="button"
              disabled={isSavingMatter}
              onClick={handleSaveMatter}
              className="min-h-[44px] lg:min-h-0 px-3.5 lg:px-3 py-2 lg:py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] disabled:opacity-50 text-white text-[14px] lg:text-[12px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              {isSavingMatter ? 'Đang lưu...' : matterSaved ? 'Đã lưu hồ sơ' : 'Lưu phân công'}
            </button>
          </div>
        )}

        {/* Fee & Receivables */}
        {onUpdateFields && (
          <div className="pt-4 border-t border-black/[0.08] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Thù lao &amp; Công nợ</h3>
              {draftBalance > 0 && (
                <span className="text-[12px] font-semibold text-[#C93400] tabular-nums">
                  Còn thu: {formatCurrency(draftBalance)}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="inspector-fee-quoted" className="block text-[12px] font-medium text-[#6E6E73] mb-1">
                  Báo giá / Hợp đồng (đ)
                </label>
                <input
                  id="inspector-fee-quoted"
                  type="number"
                  min={0}
                  max={100000000000}
                  step={100000}
                  value={feeQuotedDraft}
                  onChange={(e) => setFeeQuotedDraft(e.target.value)}
                  placeholder="0"
                  className="block w-full min-w-0 max-w-full box-border min-h-[44px] lg:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[16px] lg:text-[13px] text-[#1D1D1F] tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                />
              </div>
              <div>
                <label htmlFor="inspector-fee-paid" className="block text-[12px] font-medium text-[#6E6E73] mb-1">
                  Đã thanh toán (đ)
                </label>
                <input
                  id="inspector-fee-paid"
                  type="number"
                  min={0}
                  max={100000000000}
                  step={100000}
                  value={feePaidDraft}
                  onChange={(e) => setFeePaidDraft(e.target.value)}
                  placeholder="0"
                  className="block w-full min-w-0 max-w-full box-border min-h-[44px] lg:min-h-0 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[16px] lg:text-[13px] text-[#1D1D1F] tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {CRM_BILLING_STATUSES.map((bState) => {
                const bMeta = BILLING_META[bState];
                const active = billingStatusDraft === bState;
                return (
                  <button
                    key={bState}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setBillingStatusDraft(bState);
                      if (onUpdateFields) handleSaveBilling(bState);
                    }}
                    style={active ? { backgroundColor: bMeta.tintBg, color: bMeta.textColor } : undefined}
                    className={`min-w-0 min-h-[44px] lg:min-h-0 flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] border text-[13px] lg:text-[12px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                      active
                        ? 'border-black/[0.12]'
                        : 'border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: bMeta.dotColor }}
                    />
                    <span className="truncate">{bMeta.label}</span>
                  </button>
                );
              })}
            </div>

            {billingError && (
              <p role="alert" className="text-[12px] text-[#B42318]">
                {billingError}
              </p>
            )}

            <button
              type="button"
              disabled={isSavingBilling}
              onClick={() => handleSaveBilling()}
              className="min-h-[44px] lg:min-h-0 px-3.5 lg:px-3 py-2 lg:py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] disabled:opacity-50 text-[#1D1D1F] text-[14px] lg:text-[12px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              {isSavingBilling ? 'Đang lưu...' : billingSaved ? 'Đã lưu thu phí' : 'Lưu thu phí'}
            </button>
          </div>
        )}

        {/* Case Summary */}
        <div className="pt-4 border-t border-black/[0.08]">
          <h3 className="text-[15px] font-semibold text-[#1D1D1F] mb-2">Tóm tắt vụ việc</h3>
          <div className="rounded-[10px] bg-[#F5F5F7] border border-black/[0.06] p-3.5 text-[14px] lg:text-[13px] text-[#1D1D1F] leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
            {item.notes}
          </div>
        </div>

        {/* Internal Lawyer Notes */}
        <div className="pt-4 border-t border-black/[0.08]">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Ghi chú luật sư</h3>
            {!isEditingNote && (
              <button
                type="button"
                onClick={() => {
                  setNoteDraft(item.lawyerNotes || '');
                  setIsEditingNote(true);
                }}
                className="min-h-[36px] lg:min-h-0 text-[14px] lg:text-[13px] font-medium text-[#0F2144] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-[6px] px-1.5"
              >
                {item.lawyerNotes ? 'Sửa ghi chú' : 'Thêm ghi chú'}
              </button>
            )}
          </div>

          {isEditingNote ? (
            <div className="space-y-2.5">
              <textarea
                rows={4}
                maxLength={5000}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Đánh giá sơ bộ, tài liệu cần yêu cầu bổ sung hoặc lịch hẹn..."
                className="block w-full min-w-0 max-w-full box-border p-3 rounded-[10px] border border-black/[0.14] bg-white text-[16px] lg:text-[13px] text-[#1D1D1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSavingNote}
                  onClick={handleSaveNotes}
                  className="min-h-[44px] lg:min-h-0 px-4 lg:px-3.5 py-2 lg:py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] disabled:opacity-50 text-white text-[14px] lg:text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
                >
                  {isSavingNote ? 'Đang lưu...' : 'Lưu ghi chú'}
                </button>
                <button
                  type="button"
                  disabled={isSavingNote}
                  onClick={() => {
                    setIsEditingNote(false);
                    setNoteDraft(item.lawyerNotes || '');
                  }}
                  className="min-h-[44px] lg:min-h-0 px-4 lg:px-3.5 py-2 lg:py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] text-[14px] lg:text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
                >
                  Hủy
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-[10px] bg-[#F5F5F7] border border-black/[0.06] p-3.5 text-[14px] lg:text-[13px] leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
              {item.lawyerNotes ? (
                <span className="text-[#1D1D1F]">{item.lawyerNotes}</span>
              ) : (
                <span className="text-[#6E6E73]">Chưa có ghi chú nội bộ</span>
              )}
            </div>
          )}
        </div>

        {/* Consent Archive (Case File Touch: Lora serif on consent number) */}
        <div className="pt-4 border-t border-black/[0.08]">
          <h3 className="text-[15px] font-semibold text-[#1D1D1F] mb-2">Thư chấp thuận</h3>
          {consentNumber || item.consentVersion || consentTime ? (
            <div className="rounded-[10px] bg-[#F5F5F7] border border-black/[0.06] p-3.5 space-y-2.5">
              {consentNumber && (
                <div>
                  <span className="block text-[11px] text-[#6E6E73]">Số hồ sơ lưu trữ</span>
                  <span className="font-serif text-[20px] font-semibold text-[#0F2144] tracking-tight tabular-nums">
                    {consentNumber}
                  </span>
                </div>
              )}
              <div className="text-[12px] text-[#6E6E73] space-y-0.5">
                {item.consentVersion && <p>Phiên bản: {item.consentVersion}</p>}
                {consentTime && <p>Xác nhận lúc: {consentTime.toLocaleString('vi-VN')}</p>}
              </div>
              <button
                type="button"
                disabled={exportingPdfId === item.id}
                onClick={() => onExportPdf(item, consentNumber)}
                className="w-full min-h-[44px] lg:min-h-0 py-2 px-3 rounded-[8px] border border-black/[0.12] bg-white hover:bg-black/[0.03] disabled:opacity-50 text-[#0F2144] text-[14px] lg:text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
              >
                {exportingPdfId === item.id ? 'Đang xuất PDF...' : 'Tải PDF chấp thuận'}
              </button>
            </div>
          ) : isOffline ? (
            <p className="text-[13px] text-[#6E6E73]">Tiếp nhận ngoài website</p>
          ) : missingConsent ? (
            <p className="text-[13px] font-medium text-[#C93400]">Thiếu dấu vết chấp thuận</p>
          ) : null}
        </div>

        {/* Activity Timeline */}
        {timeline.length > 0 && (
          <div className="pt-4 border-t border-black/[0.08]">
            <h3 className="text-[15px] font-semibold text-[#1D1D1F] mb-2.5">Lịch sử</h3>
            <ol className="space-y-3 border-l border-black/[0.1] ml-1.5 pl-4">
              {timeline.map((ev) => (
                <li key={ev.type} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-[#0F2144]"
                  />
                  <p className="text-[13px] font-medium text-[#1D1D1F]">{ev.label}</p>
                  {ev.detail && <p className="text-[12px] text-[#6E6E73]">{ev.detail}</p>}
                  <p className="text-[11px] text-[#6E6E73] tabular-nums">
                    {ev.date.toLocaleString('vi-VN')}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Related Records with Same Phone */}
        {related.length > 0 && (
          <div className="pt-4 border-t border-black/[0.08]">
            <h3 className="text-[15px] font-semibold text-[#1D1D1F] mb-2">
              Hồ sơ cùng số điện thoại ({related.length})
            </h3>
            <div className="space-y-1.5">
              {related.map((other) => {
                const otherDate = toDate(other.createdAt);
                const otherMeta = STATUS_META[getStatus(other)];
                return (
                  <button
                    key={other.id}
                    type="button"
                    onClick={() => onSelect(other.id)}
                    className="w-full min-h-[48px] text-left p-2.5 rounded-[8px] border border-black/[0.08] bg-white hover:bg-[#F5F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#1D1D1F] truncate">{other.fullName}</span>
                      <span
                        className="shrink-0 text-[11px] font-medium"
                        style={{ color: otherMeta.textColor }}
                      >
                        {otherMeta.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#6E6E73] truncate">{other.notes}</p>
                    {otherDate && (
                      <p className="mt-0.5 text-[11px] text-[#6E6E73] tabular-nums">
                        {otherDate.toLocaleDateString('vi-VN')}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Delete Record */}
        <div className="pt-4 pb-4 lg:pb-0 border-t border-black/[0.08]">
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="min-h-[44px] lg:min-h-0 px-3 py-1.5 rounded-[8px] text-[14px] lg:text-[13px] font-medium text-[#C93400] hover:bg-[#FF3B30]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
          >
            Xóa hồ sơ
          </button>
        </div>
      </div>

      {/* Sticky Bottom Thumb-Zone Bar on Mobile (< lg) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-50 touch-none px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-2xl border-t border-black/[0.08] flex items-center gap-2.5">
        <a
          href={`tel:${item.phone}`}
          className="flex-1 min-h-[46px] px-4 rounded-[12px] bg-[#0F2144] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform motion-reduce:transition-none"
        >
          <PhoneIcon className="w-4 h-4" />
          <span>Gọi ngay</span>
        </a>
        {zaloTarget && (
          <a
            href={`https://zalo.me/${zaloTarget}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[46px] px-4 rounded-[12px] border border-black/[0.14] bg-white text-[#1D1D1F] text-[15px] font-semibold inline-flex items-center justify-center active:scale-[0.98] transition-transform motion-reduce:transition-none"
          >
            Mở Zalo
          </a>
        )}
      </div>
    </aside>
  );
}
