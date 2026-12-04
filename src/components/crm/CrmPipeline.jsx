import React, { useState } from 'react';
import {
  CRM_STATUSES,
  getStatus,
  getPriority,
  getConflictCheck,
  isActionOverdue,
  toDate,
  isRetentionExpired,
  hasUnpaidBalance,
  formatRelativeTimeVi,
} from '../../utils/crm';
import { formatConsultationSource } from '../../utils/formatters';
import { normalizePhone } from '../../utils/security';
import {
  STATUS_META,
  PRIORITY_META,
  CONFLICT_META,
  PRACTICE_AREA_LABELS,
} from './crmTheme';

export default function CrmPipeline({
  grouped,
  phoneCounts,
  selectedId,
  onSelect,
  onUpdateStatus,
}) {
  const [dragOverStatus, setDragOverStatus] = useState(null);
  const [draggingId, setDraggingId] = useState(null);

  const findItemStatus = (id) => {
    for (const st of CRM_STATUSES) {
      if ((grouped[st] || []).some((item) => item.id === id)) return getStatus({ status: st });
    }
    return null;
  };

  return (
    <div className="h-full flex lg:grid lg:grid-cols-4 gap-3.5 overflow-x-auto lg:overflow-x-hidden snap-x snap-mandatory p-4 sm:p-5 text-left">
      {CRM_STATUSES.map((status) => {
        const meta = STATUS_META[status];
        const items = grouped[status] || [];
        const isOver = dragOverStatus === status;

        return (
          <section
            key={status}
            aria-label={meta.label}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              if (dragOverStatus !== status) setDragOverStatus(status);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                setDragOverStatus((prev) => (prev === status ? null : prev));
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverStatus(null);
              const droppedId = e.dataTransfer.getData('text/plain') || draggingId;
              setDraggingId(null);
              if (!droppedId) return;
              const prevStatus = findItemStatus(droppedId);
              if (prevStatus && prevStatus !== status) {
                onUpdateStatus(droppedId, status);
              }
            }}
            style={isOver ? { backgroundColor: meta.tintBg } : undefined}
            className={`w-[280px] sm:w-[300px] lg:w-auto shrink-0 snap-start flex flex-col rounded-[12px] border transition-colors motion-reduce:transition-none ${
              isOver ? 'border-[#0071E3]/40' : 'border-black/[0.06] bg-[#EBEBF0]/55'
            }`}
          >
            <header className="px-3.5 py-2.5 border-b border-black/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: meta.dotColor }}
                />
                <h2 className="text-[13px] font-semibold text-[#1D1D1F] truncate">{meta.label}</h2>
              </div>
              <span className="text-[12px] font-medium text-[#6E6E73] tabular-nums">
                {items.length}
              </span>
            </header>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {items.length === 0 ? (
                <p className="py-8 px-3 text-center text-[12px] text-[#6E6E73]">
                  Không có hồ sơ
                </p>
              ) : (
                items.map((item) => {
                  const isSelected = selectedId === item.id;
                  const normPhone = normalizePhone(item.phone);
                  const isDuplicate = normPhone && (phoneCounts.get(normPhone) || 0) > 1;
                  const priority = getPriority(item);
                  const showPriority = priority === 'urgent' || priority === 'high';
                  const priorityMeta = PRIORITY_META[priority];
                  const conflictState = getConflictCheck(item);
                  const dueDate = toDate(item.nextActionAt);
                  const overdue = isActionOverdue(item);
                  const summary =
                    PRACTICE_AREA_LABELS[item.practiceArea] || item.service || item.notes || '';

                  return (
                    <article
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', item.id);
                        e.dataTransfer.effectAllowed = 'move';
                        setDraggingId(item.id);
                      }}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverStatus(null);
                      }}
                      onClick={() => onSelect(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelect(item.id);
                        }
                      }}
                      className={`rounded-[10px] bg-white p-3.5 border cursor-pointer transition-all motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                        isSelected
                          ? 'border-[#0F2144] ring-2 ring-[#0F2144]/85'
                          : 'border-black/[0.08] hover:border-black/[0.18]'
                      } ${draggingId === item.id ? 'opacity-60' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[15px] font-semibold text-[#1D1D1F] leading-snug line-clamp-1">
                          {item.fullName}
                        </h3>
                        {isDuplicate && (
                          <span className="shrink-0 px-1.5 py-0.5 rounded-[6px] bg-[#FF9F0A]/15 text-[#C93400] text-[11px] font-medium">
                            Trùng SĐT
                          </span>
                        )}
                      </div>

                      {summary && (
                        <p className="mt-1 text-[13px] text-[#6E6E73] line-clamp-2 leading-snug">
                          {summary}
                        </p>
                      )}

                      {(item.matterCode || item.assignedLawyer) && (
                        <p className="mt-1 text-[11px] font-medium text-[#0F2144] truncate">
                          {[item.matterCode, item.assignedLawyer].filter(Boolean).join(' · ')}
                        </p>
                      )}

                      {(showPriority ||
                        conflictState === 'conflict' ||
                        dueDate ||
                        isRetentionExpired(item) ||
                        hasUnpaidBalance(item)) && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                          {showPriority && (
                            <span
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[6px] font-medium"
                              style={{
                                backgroundColor: priorityMeta.tintBg,
                                color: priorityMeta.textColor,
                              }}
                            >
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: priorityMeta.dotColor }}
                              />
                              {priorityMeta.label}
                            </span>
                          )}
                          {conflictState === 'conflict' && (
                            <span
                              className="inline-flex items-center px-1.5 py-0.5 rounded-[6px] font-medium"
                              style={{
                                backgroundColor: CONFLICT_META.conflict.tintBg,
                                color: CONFLICT_META.conflict.textColor,
                              }}
                            >
                              {CONFLICT_META.conflict.label}
                            </span>
                          )}
                          {dueDate && (
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded-[6px] font-medium tabular-nums ${
                                overdue
                                  ? 'bg-[#FF3B30]/12 text-[#B42318]'
                                  : 'bg-black/[0.05] text-[#1D1D1F]'
                              }`}
                            >
                              {overdue ? 'Quá hạn ' : 'Hẹn '}
                              {dueDate.toLocaleDateString('vi-VN')}
                            </span>
                          )}
                          {isRetentionExpired(item) && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-[6px] bg-[#FF3B30]/12 text-[#B42318] font-medium">
                              Quá hạn 24T
                            </span>
                          )}
                          {hasUnpaidBalance(item) && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-[6px] bg-[#FF9F0A]/15 text-[#C93400] font-medium">
                              Còn nợ
                            </span>
                          )}
                        </div>
                      )}

                      <div className="mt-2.5 pt-2 border-t border-black/[0.06] flex items-center justify-between gap-2 text-[11px] text-[#6E6E73]">
                        <span className="truncate">{formatConsultationSource(item.source)}</span>
                        <span className="shrink-0 tabular-nums">
                          {formatRelativeTimeVi(item.createdAt)}
                        </span>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
