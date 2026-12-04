import React from 'react';
import {
  getStatus,
  getPriority,
  getConflictCheck,
  isActionOverdue,
  toDate,
  isRetentionExpired,
  hasUnpaidBalance,
  formatRelativeTimeVi,
} from '../../utils/crm';
import {
  formatConsultationSource,
  deriveFallbackConsentNumber,
} from '../../utils/formatters';
import { normalizePhone } from '../../utils/security';
import {
  STATUS_META,
  PRIORITY_META,
  CONFLICT_META,
  PRACTICE_AREA_LABELS,
} from './crmTheme';

export default function CrmTable({
  items,
  allInquiries,
  phoneCounts,
  selectedId,
  sortDesc,
  onToggleSort,
  onSelect,
}) {
  const sorted = [...items].sort((a, b) => {
    const tA = toDate(a.createdAt)?.getTime() || 0;
    const tB = toDate(b.createdAt)?.getTime() || 0;
    return sortDesc ? tB - tA : tA - tB;
  });

  return (
    <div className="h-full overflow-auto p-4 sm:p-5 text-left">
      <div className="rounded-[12px] bg-white border border-black/[0.08] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead className="sticky top-0 z-10 bg-[#F5F5F7]/90 backdrop-blur-md border-b border-black/[0.08] text-[#6E6E73]">
              <tr>
                <th className="py-2.5 px-4 font-semibold text-left">Khách hàng</th>
                <th className="py-2.5 px-4 font-semibold text-left">Điện thoại</th>
                <th className="py-2.5 px-4 font-semibold text-left">Lĩnh vực</th>
                <th className="py-2.5 px-4 font-semibold text-left">Nguồn</th>
                <th className="py-2.5 px-4 font-semibold text-left">Trạng thái</th>
                <th className="py-2.5 px-4 font-semibold text-left">Lịch hẹn</th>
                <th className="py-2.5 px-4 font-semibold text-left">
                  <button
                    type="button"
                    onClick={onToggleSort}
                    className="inline-flex items-center gap-1 font-semibold text-[#1D1D1F] hover:text-[#0F2144] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-[6px] px-1 -ml-1"
                  >
                    <span>Ngày nhận</span>
                    <span className="text-[11px] text-[#6E6E73]">{sortDesc ? '↓' : '↑'}</span>
                  </button>
                </th>
                <th className="py-2.5 px-4 font-semibold text-left">Số chấp thuận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {sorted.map((item) => {
                const status = getStatus(item);
                const meta = STATUS_META[status];
                const priority = getPriority(item);
                const priorityMeta = PRIORITY_META[priority];
                const conflictState = getConflictCheck(item);
                const dueDate = toDate(item.nextActionAt);
                const overdue = isActionOverdue(item);
                const isSelected = selectedId === item.id;
                const normPhone = normalizePhone(item.phone);
                const isDuplicate = normPhone && (phoneCounts.get(normPhone) || 0) > 1;
                const consentNumber = deriveFallbackConsentNumber(item, allInquiries);
                const summary =
                  PRACTICE_AREA_LABELS[item.practiceArea] || item.service || item.notes || '';

                return (
                  <tr
                    key={item.id}
                    tabIndex={0}
                    onClick={() => onSelect(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect(item.id);
                      }
                    }}
                    className={`cursor-pointer transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0071E3] ${
                      isSelected ? 'bg-[#0F2144]/[0.06]' : 'hover:bg-[#F5F5F7]/80'
                    }`}
                  >
                    <td className="py-3 px-4 font-medium text-[#1D1D1F] whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span>{item.fullName}</span>
                        {(priority === 'urgent' || priority === 'high') && (
                          <span
                            className="px-1.5 py-0.5 rounded-[6px] text-[11px] font-medium"
                            style={{
                              backgroundColor: priorityMeta.tintBg,
                              color: priorityMeta.textColor,
                            }}
                          >
                            {priorityMeta.label}
                          </span>
                        )}
                        {conflictState === 'conflict' && (
                          <span
                            className="px-1.5 py-0.5 rounded-[6px] text-[11px] font-medium"
                            style={{
                              backgroundColor: CONFLICT_META.conflict.tintBg,
                              color: CONFLICT_META.conflict.textColor,
                            }}
                          >
                            Xung đột
                          </span>
                        )}
                        {isDuplicate && (
                          <span className="px-1.5 py-0.5 rounded-[6px] bg-[#FF9F0A]/15 text-[#C93400] text-[11px] font-medium">
                            Trùng SĐT
                          </span>
                        )}
                        {isRetentionExpired(item) && (
                          <span className="px-1.5 py-0.5 rounded-[6px] bg-[#FF3B30]/12 text-[#B42318] text-[11px] font-medium">
                            Quá hạn 24T
                          </span>
                        )}
                        {hasUnpaidBalance(item) && (
                          <span className="px-1.5 py-0.5 rounded-[6px] bg-[#FF9F0A]/15 text-[#C93400] text-[11px] font-medium">
                            Còn nợ
                          </span>
                        )}
                      </div>
                      {(item.matterCode || item.assignedLawyer) && (
                        <p className="mt-0.5 text-[11px] font-normal text-[#6E6E73] truncate">
                          {[item.matterCode, item.assignedLawyer].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#1D1D1F] tabular-nums whitespace-nowrap">
                      {item.phone}
                    </td>
                    <td className="py-3 px-4 text-[#6E6E73] max-w-[220px]">
                      <span className="block truncate">{summary}</span>
                    </td>
                    <td className="py-3 px-4 text-[#6E6E73] whitespace-nowrap">
                      {formatConsultationSource(item.source)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[8px] text-[12px] font-medium"
                        style={{ backgroundColor: meta.tintBg, color: meta.textColor }}
                      >
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: meta.dotColor }}
                        />
                        {meta.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap tabular-nums text-[12px]">
                      {dueDate ? (
                        <span className={overdue ? 'font-medium text-[#B42318]' : 'text-[#1D1D1F]'}>
                          {dueDate.toLocaleDateString('vi-VN')}
                        </span>
                      ) : (
                        <span className="text-[#6E6E73]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#6E6E73] tabular-nums whitespace-nowrap">
                      {formatRelativeTimeVi(item.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-[#1D1D1F] tabular-nums whitespace-nowrap">
                      {consentNumber || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
