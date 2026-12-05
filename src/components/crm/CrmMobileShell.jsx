import React, { useState, useMemo } from 'react';
import {
  CRM_STATUSES,
  getStatus,
  getPriority,
  getConflictCheck,
  isActionOverdue,
  toDate,
  hasMissingConsent,
  filterBySmartList,
  matchesInquiry,
  sortScheduledInquiries,
  countAttentionItems,
  isRetentionExpired,
  hasUnpaidBalance,
  formatRelativeTimeVi,
} from '../../utils/crm';
import { formatConsultationSource } from '../../utils/formatters';
import { normalizePhone } from '../../utils/security';
import { resolveDrillListLabel } from '../../utils/crmKpi';
import { PhoneIcon } from '../Icons';
import CrmKpiDashboard from './CrmKpiDashboard';
import {
  STATUS_META,
  PRIORITY_META,
  CONFLICT_META,
  PRACTICE_AREA_LABELS,
} from './crmTheme';

const STATUS_PILLS = [
  { id: 'all', label: 'Tất cả' },
  ...CRM_STATUSES.map((st) => ({
    id: st,
    label: STATUS_META[st].label,
    dotColor: STATUS_META[st].dotColor,
  })),
];

function MobileTabIcon({ id, active }) {
  const stroke = active ? 'var(--crm-chart-line, #0F2144)' : 'var(--crm-ink-secondary, #6E6E73)';
  if (id === 'dashboard') {
    return (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={1.75} aria-hidden="true">
        <rect x="4" y="12" width="3.5" height="8" rx="1.2" />
        <rect x="10.25" y="7" width="3.5" height="13" rx="1.2" />
        <rect x="16.5" y="4" width="3.5" height="16" rx="1.2" />
      </svg>
    );
  }
  if (id === 'inbox') {
    return (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={1.75} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 012-2h5l2 2h7a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
      </svg>
    );
  }
  if (id === 'schedule') {
    return (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={1.75} aria-hidden="true">
        <rect x="3" y="4" width="18" height="17" rx="3" />
        <path strokeLinecap="round" d="M8 2v4M16 2v4M3 10h18" />
      </svg>
    );
  }
  if (id === 'attention') {
    return (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={1.75} aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" d="M12 8v5" />
        <circle cx="12" cy="16.5" r="0.75" fill={stroke} stroke="none" />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={1.75} aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path strokeLinecap="round" d="M4.5 20a7.5 7.5 0 0115 0" />
    </svg>
  );
}

function formatScheduledLabel(date) {
  if (!date) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function CrmMobileShell({
  currentUser,
  inquiries = [],
  tasks = [],
  payments = [],
  phoneCounts,
  metrics,
  query,
  onQueryChange,
  isDataLoading,
  dataError,
  onDismissError,
  onSelect,
  onOpenManual,
  onExportCsv,
  onBack,
  onLogout,
}) {
  const [tab, setTab] = useState('dashboard'); // 'dashboard' | 'inbox' | 'schedule' | 'attention' | 'account'
  const [statusFilter, setStatusFilter] = useState('all');
  const [attentionFilter, setAttentionFilter] = useState('all');
  const [kpiDrillFilter, setKpiDrillFilter] = useState(null);

  const statusCounts = useMemo(() => {
    const counts = { all: inquiries.length, new: 0, contacted: 0, in_progress: 0, completed: 0 };
    for (const item of inquiries) {
      counts[getStatus(item)] += 1;
    }
    return counts;
  }, [inquiries]);

  const scheduledItems = useMemo(() => sortScheduledInquiries(inquiries), [inquiries]);
  const overdueCount = useMemo(
    () => scheduledItems.filter((item) => isActionOverdue(item)).length,
    [scheduledItems]
  );
  const attentionCounts = useMemo(
    () => countAttentionItems(inquiries, phoneCounts),
    [inquiries, phoneCounts]
  );

  const visibleItems = useMemo(() => {
    let base = inquiries;
    if (tab === 'inbox') {
      base = filterBySmartList(inquiries, statusFilter, phoneCounts);
    } else if (tab === 'schedule') {
      base = scheduledItems;
    } else if (tab === 'attention') {
      if (attentionFilter === 'all') {
        base = inquiries.filter((item) => {
          const p = getPriority(item);
          const norm = normalizePhone(item?.phone);
          return (
            p === 'urgent' ||
            p === 'high' ||
            (norm && (phoneCounts.get(norm) || 0) > 1) ||
            hasMissingConsent(item) ||
            isRetentionExpired(item) ||
            hasUnpaidBalance(item)
          );
        });
      } else {
        base = filterBySmartList(inquiries, attentionFilter, phoneCounts);
      }
    } else {
      return [];
    }

    if (kpiDrillFilter && (tab === 'inbox' || tab === 'schedule')) {
      base = filterBySmartList(base, kpiDrillFilter, phoneCounts);
    }

    if (!query.trim()) return base;
    return base.filter((item) => matchesInquiry(item, query, inquiries));
  }, [tab, statusFilter, attentionFilter, kpiDrillFilter, inquiries, scheduledItems, phoneCounts, query]);

  const handleMobileDrillDown = (listId) => {
    if (!listId || listId === 'all' || CRM_STATUSES.includes(listId)) {
      setStatusFilter(listId || 'all');
      setKpiDrillFilter(null);
      setTab('inbox');
      return;
    }
    if (listId === 'overdue') {
      setKpiDrillFilter('overdue');
      setTab('schedule');
      return;
    }
    if (listId === 'scheduled') {
      setKpiDrillFilter(null);
      setTab('schedule');
      return;
    }
    if (
      listId === 'high_priority' ||
      listId === 'duplicates' ||
      listId === 'missing_consent' ||
      listId === 'retention_expired' ||
      listId === 'unpaid_balance'
    ) {
      setAttentionFilter(listId);
      setKpiDrillFilter(null);
      setTab('attention');
      return;
    }
    setStatusFilter('all');
    setKpiDrillFilter(listId);
    setTab('inbox');
  };

  const tabTitle =
    tab === 'dashboard'
      ? 'Tổng quan KPI'
      : tab === 'inbox'
        ? 'Hồ sơ'
        : tab === 'schedule'
          ? 'Lịch hẹn'
          : tab === 'attention'
            ? 'Cần chú ý'
            : 'Tài khoản';

  const tabItems = [
    {
      id: 'dashboard',
      label: 'Tổng quan',
      badge: 0,
      urgentBadge: false,
    },
    {
      id: 'inbox',
      label: 'Hồ sơ',
      badge: metrics.pending > 0 ? metrics.pending : 0,
      urgentBadge: false,
    },
    {
      id: 'schedule',
      label: 'Lịch hẹn',
      badge: overdueCount > 0 ? overdueCount : scheduledItems.length,
      urgentBadge: overdueCount > 0,
    },
    {
      id: 'attention',
      label: 'Cần chú ý',
      badge: attentionCounts.total,
      urgentBadge: attentionCounts.total > 0,
    },
    {
      id: 'account',
      label: 'Tài khoản',
      badge: 0,
      urgentBadge: false,
    },
  ];

  return (
    <div className="lg:hidden fixed inset-0 w-full flex flex-col overflow-hidden overscroll-none bg-[#F5F5F7] text-[#1D1D1F] text-left antialiased">
      {/* iOS Top Navigation Bar (Dynamic Island Safe-Area Ready) */}
      <header className="shrink-0 bg-[#F5F5F7]/90 backdrop-blur-2xl border-b border-black/[0.08] px-4 pb-2.5 pt-[max(0.75rem,env(safe-area-inset-top))] space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[24px] font-bold tracking-tight text-[#1D1D1F] leading-tight">
            {tabTitle}
          </h1>
          {tab !== 'account' && (
            <button
              type="button"
              onClick={onOpenManual}
              className="min-h-[36px] px-3.5 rounded-full bg-[#0F2144] text-white text-[14px] font-medium active:scale-[0.97] transition-transform motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              + Thêm
            </button>
          )}
        </div>

        {tab !== 'account' && tab !== 'dashboard' && (
          <div className="relative">
            <label htmlFor="crm-mobile-search" className="sr-only">
              Tìm kiếm hồ sơ
            </label>
            <input
              id="crm-mobile-search"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Tìm tên, SĐT, nội dung vụ việc..."
              className="w-full min-h-[40px] px-3.5 pr-14 rounded-[10px] bg-black/[0.06] text-[16px] text-[#1D1D1F] placeholder:text-[#6E6E73] focus:outline-none focus:bg-white dark:focus:bg-[#1E2E4D] focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[32px] px-2 text-[13px] font-medium text-[#0071E3]"
              >
                Xóa
              </button>
            )}
          </div>
        )}

        {tab === 'inbox' && (
          <div className="flex items-center gap-1.5 overflow-x-auto touch-pan-x no-scrollbar pb-0.5 -mx-4 px-4">
            {STATUS_PILLS.map((pill) => {
              const active = statusFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setStatusFilter(pill.id);
                    setKpiDrillFilter(null);
                  }}
                  className={`shrink-0 min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-full text-[13px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                    active
                      ? 'bg-[#0F2144] text-white'
                      : 'bg-white text-[#1D1D1F] border border-black/[0.08]'
                  }`}
                >
                  {pill.dotColor && (
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: active ? '#FFFFFF' : pill.dotColor }}
                    />
                  )}
                  <span>{pill.label}</span>
                  <span className={`tabular-nums ${active ? 'text-white/80' : 'text-[#6E6E73]'}`}>
                    {statusCounts[pill.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {tab === 'attention' && (
          <div className="flex items-center gap-1.5 overflow-x-auto touch-pan-x no-scrollbar pb-0.5 -mx-4 px-4">
            {[
              { id: 'all', label: 'Tất cả', count: attentionCounts.total },
              { id: 'high_priority', label: 'Ưu tiên cao', count: attentionCounts.highPriority, dotColor: '#FF3B30' },
              { id: 'retention_expired', label: 'Quá hạn 24 tháng', count: attentionCounts.retentionExpired, dotColor: '#FF3B30' },
              { id: 'unpaid_balance', label: 'Còn công nợ', count: inquiries.filter((row) => hasUnpaidBalance(row)).length, dotColor: '#FF9F0A' },
              { id: 'duplicates', label: 'Trùng SĐT', count: attentionCounts.duplicates, dotColor: '#FF9F0A' },
              { id: 'missing_consent', label: 'Thiếu chấp thuận', count: attentionCounts.missingConsent, dotColor: '#C93400' },
            ].map((pill) => {
              const active = attentionFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setAttentionFilter(pill.id)}
                  className={`shrink-0 min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-full text-[13px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                    active
                      ? 'bg-[#0F2144] text-white'
                      : 'bg-white text-[#1D1D1F] border border-black/[0.08]'
                  }`}
                >
                  {pill.dotColor && (
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: active ? '#FFFFFF' : pill.dotColor }}
                    />
                  )}
                  <span>{pill.label}</span>
                  <span className={`tabular-nums ${active ? 'text-white/80' : 'text-[#6E6E73]'}`}>
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Scrollable iOS Inset Feed */}
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden touch-pan-y overscroll-none px-4 pt-3 pb-[calc(5.25rem+env(safe-area-inset-bottom))] space-y-2.5">
        {dataError && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-[12px] bg-[#FF3B30]/10 border border-[#FF3B30]/20 text-[#B42318] text-[13px] flex items-center justify-between gap-2"
          >
            <span>{dataError}</span>
            <button type="button" onClick={onDismissError} className="font-medium px-2 py-1 shrink-0">
              Đóng
            </button>
          </div>
        )}

        {kpiDrillFilter && (tab === 'inbox' || tab === 'schedule') && (
          <div className="rounded-[10px] bg-[#0F2144]/[0.08] border border-[#0F2144]/15 px-3 py-2 flex items-center justify-between gap-2 text-[13px]">
            <span className="font-medium text-[#0F2144] truncate">
              Đang lọc: {resolveDrillListLabel(kpiDrillFilter)}
            </span>
            <button
              type="button"
              onClick={() => setKpiDrillFilter(null)}
              className="shrink-0 font-semibold text-[#0071E3] px-1.5 py-0.5 rounded"
            >
              Bỏ lọc
            </button>
          </div>
        )}

        {tab === 'dashboard' ? (
          isDataLoading ? (
            <div className="py-16 text-center text-[14px] text-[#6E6E73]">Đang tải số liệu KPI…</div>
          ) : (
            <CrmKpiDashboard
              inquiries={inquiries}
              tasks={tasks}
              payments={payments}
              onOpenCalendar={() => setTab('schedule')}
              onDrillDown={handleMobileDrillDown}
              compact
            />
          )
        ) : tab === 'account' ? (
          <div className="space-y-4">
            {/* Lawyer Profile Card */}
            <div className="rounded-[14px] bg-white border border-black/[0.06] p-4 flex items-center gap-3.5">
              <img
                src={currentUser?.photoURL || '/logo-hqvn-emblem.png'}
                alt={currentUser?.displayName || 'Luật sư điều hành'}
                className="w-12 h-12 rounded-full object-cover border border-black/[0.1] shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[16px] font-semibold text-[#1D1D1F] truncate">
                  {currentUser?.displayName || 'Luật sư Điều hành'}
                </p>
                <p className="text-[13px] text-[#6E6E73] truncate">{currentUser?.email || ''}</p>
              </div>
            </div>

            {/* 2x2 Metrics Summary */}
            <div className="rounded-[14px] bg-white border border-black/[0.06] grid grid-cols-2 divide-x divide-y divide-black/[0.06]">
              <div className="p-3.5">
                <p className="text-[12px] text-[#6E6E73]">Tổng hồ sơ</p>
                <p className="mt-0.5 text-[22px] font-semibold text-[#1D1D1F] tabular-nums">
                  {metrics.total}
                </p>
              </div>
              <div className="p-3.5">
                <p className="text-[12px] text-[#6E6E73]">Chờ tiếp nhận</p>
                <p className="mt-0.5 text-[22px] font-semibold text-[#C93400] tabular-nums">
                  {metrics.pending}
                </p>
              </div>
              <div className="p-3.5">
                <p className="text-[12px] text-[#6E6E73]">7 ngày qua</p>
                <p className="mt-0.5 text-[22px] font-semibold text-[#1D1D1F] tabular-nums">
                  {metrics.last7Days}
                </p>
              </div>
              <div className="p-3.5">
                <p className="text-[12px] text-[#6E6E73]">Tỷ lệ hoàn tất</p>
                <p className="mt-0.5 text-[22px] font-semibold text-[#248A3D] tabular-nums">
                  {metrics.completionRate}%
                </p>
              </div>
            </div>

            {/* iOS Settings-Style Action Group */}
            <div className="rounded-[14px] bg-white border border-black/[0.06] divide-y divide-black/[0.06] overflow-hidden">
              <button
                type="button"
                onClick={onOpenManual}
                className="w-full min-h-[48px] px-4 flex items-center justify-between text-[15px] font-medium text-[#0F2144] active:bg-black/[0.04]"
              >
                <span>Ghi nhận liên hệ mới</span>
                <span className="text-[13px] text-[#6E6E73]">Zalo / Hotline / VP</span>
              </button>
              <button
                type="button"
                disabled={inquiries.length === 0}
                onClick={() => onExportCsv(inquiries)}
                className="w-full min-h-[48px] px-4 flex items-center justify-between text-[15px] font-medium text-[#1D1D1F] disabled:opacity-40 active:bg-black/[0.04]"
              >
                <span>Xuất CSV hồ sơ</span>
                <span className="text-[13px] text-[#6E6E73] tabular-nums">{inquiries.length}</span>
              </button>
              <button
                type="button"
                onClick={onBack}
                className="w-full min-h-[48px] px-4 flex items-center justify-between text-[15px] font-medium text-[#1D1D1F] active:bg-black/[0.04]"
              >
                <span>Về trang chủ</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full min-h-[48px] px-4 flex items-center justify-between text-[15px] font-medium text-[#C93400] active:bg-[#FF3B30]/10"
              >
                <span>Đăng xuất</span>
              </button>
            </div>

            <div className="rounded-[14px] bg-white/80 border border-black/[0.06] p-4 text-[13px] text-[#6E6E73] leading-relaxed">
              Mẹo iPhone: Nhấn nút Chia sẻ trên Safari, chọn Thêm vào Màn hình chính để mở CRM toàn màn hình như ứng dụng riêng.
            </div>
          </div>
        ) : isDataLoading ? (
          <div className="py-16 text-center text-[14px] text-[#6E6E73]">Đang tải hồ sơ…</div>
        ) : visibleItems.length === 0 ? (
          <div className="py-14 px-4 text-center space-y-3">
            <p className="text-[15px] font-medium text-[#1D1D1F]">Chưa có hồ sơ phù hợp.</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange('')}
                  className="min-h-[40px] px-4 rounded-full border border-black/[0.12] bg-white text-[14px] font-medium text-[#1D1D1F]"
                >
                  Xóa từ khóa
                </button>
              )}
              {kpiDrillFilter && (
                <button
                  type="button"
                  onClick={() => setKpiDrillFilter(null)}
                  className="min-h-[40px] px-4 rounded-full bg-[#0F2144] text-white text-[14px] font-medium"
                >
                  Bỏ lọc KPI
                </button>
              )}
              {tab === 'inbox' && statusFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className="min-h-[40px] px-4 rounded-full bg-[#0F2144] text-white text-[14px] font-medium"
                >
                  Xem tất cả
                </button>
              )}
              {tab === 'attention' && attentionFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setAttentionFilter('all')}
                  className="min-h-[40px] px-4 rounded-full bg-[#0F2144] text-white text-[14px] font-medium"
                >
                  Xem tất cả
                </button>
              )}
            </div>
          </div>
        ) : (
          visibleItems.map((item) => {
            const st = getStatus(item);
            const stMeta = STATUS_META[st];
            const priority = getPriority(item);
            const pMeta = PRIORITY_META[priority];
            const showPriority = priority === 'urgent' || priority === 'high';
            const conflict = getConflictCheck(item);
            const due = toDate(item.nextActionAt);
            const overdue = isActionOverdue(item);
            const normPhone = normalizePhone(item.phone);
            const isDup = normPhone && (phoneCounts.get(normPhone) || 0) > 1;
            const zaloTarget = normPhone.replace(/^\+/, '');
            const summary =
              PRACTICE_AREA_LABELS[item.practiceArea] || item.service || item.notes || '';

            return (
              <article
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelect(item.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(item.id);
                  }
                }}
                className="rounded-[14px] bg-white border border-black/[0.06] p-4 active:scale-[0.99] transition-transform motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: stMeta.dotColor }}
                    />
                    <h2 className="text-[16px] font-semibold text-[#1D1D1F] truncate">
                      {item.fullName}
                    </h2>
                  </div>
                  <span className="shrink-0 text-[12px] text-[#6E6E73] tabular-nums">
                    {formatRelativeTimeVi(item.createdAt)}
                  </span>
                </div>

                {(item.matterCode || item.assignedLawyer) && (
                  <p className="mt-1 text-[12px] text-[#0F2144] font-medium truncate">
                    {[item.matterCode, item.assignedLawyer].filter(Boolean).join(' · ')}
                  </p>
                )}

                {summary && (
                  <p className="mt-1.5 text-[14px] text-[#6E6E73] line-clamp-2 leading-snug">
                    {summary}
                  </p>
                )}

                {tab === 'schedule' && item.nextActionNote && (
                  <p className="mt-1.5 text-[13px] font-medium text-[#1D1D1F] line-clamp-1">
                    {item.nextActionNote}
                  </p>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                  {showPriority && (
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-[6px] font-medium"
                      style={{ backgroundColor: pMeta.tintBg, color: pMeta.textColor }}
                    >
                      {pMeta.label}
                    </span>
                  )}
                  {conflict === 'conflict' && (
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-[6px] font-medium"
                      style={{
                        backgroundColor: CONFLICT_META.conflict.tintBg,
                        color: CONFLICT_META.conflict.textColor,
                      }}
                    >
                      {CONFLICT_META.conflict.label}
                    </span>
                  )}
                  {due && (
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-[6px] font-medium tabular-nums ${
                        overdue
                          ? 'bg-[#FF3B30]/12 text-[#B42318]'
                          : 'bg-[#0A84FF]/12 text-[#0040DD]'
                      }`}
                    >
                      {overdue ? 'Quá hạn ' : 'Hẹn '}
                      {formatScheduledLabel(due)}
                    </span>
                  )}
                  {isDup && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#FF9F0A]/15 text-[#C93400] font-medium">
                      Trùng SĐT
                    </span>
                  )}
                  {isRetentionExpired(item) && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#FF3B30]/12 text-[#B42318] font-medium">
                      Quá hạn 24 tháng
                    </span>
                  )}
                  {hasUnpaidBalance(item) && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#FF9F0A]/15 text-[#C93400] font-medium">
                      Còn công nợ
                    </span>
                  )}
                  <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-black/[0.05] text-[#6E6E73]">
                    {formatConsultationSource(item.source)}
                  </span>
                </div>

                <div className="mt-3 pt-2.5 border-t border-black/[0.06] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[13px] font-medium text-[#1D1D1F] tabular-nums truncate">
                      {item.phone}
                    </span>
                    <span
                      className="shrink-0 px-2 py-0.5 rounded-[6px] text-[11px] font-medium"
                      style={{ backgroundColor: stMeta.tintBg, color: stMeta.textColor }}
                    >
                      {stMeta.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={`tel:${item.phone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="min-h-[36px] px-3 rounded-[8px] bg-[#0F2144] text-white text-[13px] font-medium inline-flex items-center gap-1"
                    >
                      <PhoneIcon className="w-3.5 h-3.5" />
                      <span>Gọi</span>
                    </a>
                    {zaloTarget && (
                      <a
                        href={`https://zalo.me/${zaloTarget}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="min-h-[36px] px-3 rounded-[8px] border border-black/[0.12] bg-white text-[#1D1D1F] text-[13px] font-medium inline-flex items-center"
                      >
                        Zalo
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </main>

      {/* Native iOS Bottom Tab Bar (Home Indicator Safe-Area Ready) */}
      <nav
        aria-label="Thanh điều hướng chính"
        className="fixed bottom-0 inset-x-0 z-30 touch-none bg-white/95 backdrop-blur-2xl border-t border-black/[0.08] px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-5"
      >
        {tabItems.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setTab(t.id);
                setKpiDrillFilter(null);
              }}
              className="relative min-h-[48px] px-0.5 flex flex-col items-center justify-center gap-0.5 rounded-[10px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              <div className="relative">
                <MobileTabIcon id={t.id} active={active} />
                {t.badge > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full text-[10px] font-semibold flex items-center justify-center tabular-nums text-white ${
                      t.urgentBadge ? 'bg-[#FF3B30]' : 'bg-[#0F2144]'
                    }`}
                  >
                    {t.badge > 99 ? '99+' : t.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] leading-tight whitespace-nowrap ${
                  active ? 'font-semibold text-[#0F2144]' : 'font-medium text-[#6E6E73]'
                }`}
              >
                {t.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
