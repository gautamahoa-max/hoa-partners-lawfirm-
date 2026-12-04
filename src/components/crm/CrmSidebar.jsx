import React from 'react';
import {
  CRM_STATUSES,
  getStatus,
  getPriority,
  toDate,
  getSourceGroup,
  hasMissingConsent,
  isRetentionExpired,
  hasUnpaidBalance,
} from '../../utils/crm';
import { normalizePhone } from '../../utils/security';
import { STATUS_META, SOURCE_GROUP_LABELS } from './crmTheme';
import BrandEmblem from '../BrandEmblem';

const SOURCE_IDS = ['web', 'zalo', 'hotline', 'office'];

function buildSmartCounts(inquiries = [], phoneCounts = new Map()) {
  const counts = {
    all: inquiries.length,
    new: 0,
    contacted: 0,
    in_progress: 0,
    completed: 0,
    'source:web': 0,
    'source:zalo': 0,
    'source:hotline': 0,
    'source:office': 0,
    duplicates: 0,
    missing_consent: 0,
    retention_expired: 0,
    unpaid_balance: 0,
    high_priority: 0,
    scheduled: 0,
  };

  for (const item of inquiries) {
    const st = getStatus(item);
    counts[st] += 1;
    counts[`source:${getSourceGroup(item?.source)}`] += 1;
    const norm = normalizePhone(item?.phone);
    if (norm && (phoneCounts.get(norm) || 0) > 1) counts.duplicates += 1;
    if (hasMissingConsent(item)) counts.missing_consent += 1;
    if (isRetentionExpired(item)) counts.retention_expired += 1;
    if (hasUnpaidBalance(item)) counts.unpaid_balance += 1;
    const priority = getPriority(item);
    if (priority === 'urgent' || priority === 'high') counts.high_priority += 1;
    if (st !== 'completed' && toDate(item?.nextActionAt) !== null) counts.scheduled += 1;
  }
  return counts;
}

function SidebarRow({ label, count, selected, dotColor, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[8px] text-[13px] transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
        selected
          ? 'bg-[#0F2144] text-white font-medium'
          : 'text-[#1D1D1F] hover:bg-black/[0.04]'
      }`}
    >
      <span className="flex items-center gap-2 min-w-0">
        {dotColor && (
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: selected ? '#FFFFFF' : dotColor }}
          />
        )}
        <span className="truncate">{label}</span>
      </span>
      <span
        className={`text-[12px] tabular-nums shrink-0 ${
          selected ? 'text-white/80' : 'text-[#6E6E73]'
        }`}
      >
        {count}
      </span>
    </button>
  );
}

export function CrmSmartListStrip({ inquiries, phoneCounts, activeList, onSelectList }) {
  const counts = buildSmartCounts(inquiries, phoneCounts);
  const pills = [
    { id: 'all', label: 'Tất cả' },
    ...CRM_STATUSES.map((st) => ({
      id: st,
      label: STATUS_META[st].label,
      dotColor: STATUS_META[st].dotColor,
    })),
    { id: 'high_priority', label: 'Ưu tiên cao', dotColor: '#FF3B30' },
    { id: 'scheduled', label: 'Có lịch hẹn', dotColor: '#0A84FF' },
    { id: 'unpaid_balance', label: 'Còn công nợ', dotColor: '#FF9F0A' },
    { id: 'retention_expired', label: 'Quá hạn 24 tháng', dotColor: '#FF3B30' },
    { id: 'duplicates', label: 'Trùng SĐT' },
    { id: 'missing_consent', label: 'Thiếu chấp thuận' },
  ];

  return (
    <div
      className="lg:hidden flex items-center gap-1.5 px-4 py-2 overflow-x-auto border-b border-black/[0.08] bg-[#F5F5F7]/90"
      aria-label="Danh sách lọc nhanh"
    >
      {pills.map((pill) => {
        const selected = activeList === pill.id;
        return (
          <button
            key={pill.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelectList(pill.id)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] text-[12px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
              selected
                ? 'bg-[#0F2144] text-white'
                : 'bg-white text-[#1D1D1F] border border-black/[0.08]'
            }`}
          >
            {pill.dotColor && (
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: selected ? '#FFFFFF' : pill.dotColor }}
              />
            )}
            <span>{pill.label}</span>
            <span className={`tabular-nums ${selected ? 'text-white/80' : 'text-[#6E6E73]'}`}>
              {counts[pill.id] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function CrmSidebar({
  currentUser,
  inquiries,
  phoneCounts,
  activeList,
  isDashboard = false,
  onOpenDashboard,
  onSelectList,
  onBack,
  onLogout,
}) {
  const counts = buildSmartCounts(inquiries, phoneCounts);

  return (
    <aside
      aria-label="Điều hướng hồ sơ"
      className="hidden lg:flex lg:w-[232px] lg:shrink-0 flex-col border-r border-black/[0.08] bg-[#F5F5F7]/80 backdrop-blur-xl text-left select-none"
    >
      <div className="px-4 pt-4 pb-3 border-b border-black/[0.08] flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-[8px] bg-white dark:bg-[#0F172A] p-0.5 border border-black/[0.06] dark:border-white/[0.14] flex items-center justify-center shrink-0">
          <BrandEmblem alt="Công ty Luật TNHH Hoà Quyên (HQVN)" size={28} />
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#1D1D1F] truncate">Hoà Quyên</p>
          <p className="text-[11px] text-[#6E6E73] truncate">HQVN · Quản trị hồ sơ</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {onOpenDashboard && (
          <div>
            <p className="px-2.5 mb-1.5 text-[12px] font-semibold text-[#6E6E73]">Điều hành</p>
            <SidebarRow
              label="Tổng quan KPI"
              count={counts.all}
              selected={isDashboard}
              onClick={onOpenDashboard}
            />
          </div>
        )}

        <div>
          <p className="px-2.5 mb-1.5 text-[12px] font-semibold text-[#6E6E73]">Hộp hồ sơ</p>
          <div className="space-y-0.5">
            <SidebarRow
              label="Tất cả"
              count={counts.all}
              selected={!isDashboard && activeList === 'all'}
              onClick={() => onSelectList('all')}
            />
            {CRM_STATUSES.map((st) => (
              <SidebarRow
                key={st}
                label={STATUS_META[st].label}
                count={counts[st]}
                dotColor={STATUS_META[st].dotColor}
                selected={!isDashboard && activeList === st}
                onClick={() => onSelectList(st)}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="px-2.5 mb-1.5 text-[12px] font-semibold text-[#6E6E73]">Nguồn</p>
          <div className="space-y-0.5">
            {SOURCE_IDS.map((id) => {
              const listId = `source:${id}`;
              return (
                <SidebarRow
                  key={listId}
                  label={SOURCE_GROUP_LABELS[id]}
                  count={counts[listId]}
                  selected={!isDashboard && activeList === listId}
                  onClick={() => onSelectList(listId)}
                />
              );
            })}
          </div>
        </div>

        <div>
          <p className="px-2.5 mb-1.5 text-[12px] font-semibold text-[#6E6E73]">Cần chú ý</p>
          <div className="space-y-0.5">
            <SidebarRow
              label="Ưu tiên cao"
              count={counts.high_priority}
              dotColor="#FF3B30"
              selected={!isDashboard && activeList === 'high_priority'}
              onClick={() => onSelectList('high_priority')}
            />
            <SidebarRow
              label="Có lịch hẹn"
              count={counts.scheduled}
              dotColor="#0A84FF"
              selected={!isDashboard && activeList === 'scheduled'}
              onClick={() => onSelectList('scheduled')}
            />
            <SidebarRow
              label="Còn công nợ"
              count={counts.unpaid_balance}
              dotColor="#FF9F0A"
              selected={!isDashboard && activeList === 'unpaid_balance'}
              onClick={() => onSelectList('unpaid_balance')}
            />
            <SidebarRow
              label="Quá hạn 24 tháng"
              count={counts.retention_expired}
              dotColor="#FF3B30"
              selected={!isDashboard && activeList === 'retention_expired'}
              onClick={() => onSelectList('retention_expired')}
            />
            <SidebarRow
              label="Trùng SĐT"
              count={counts.duplicates}
              dotColor="#FF9F0A"
              selected={!isDashboard && activeList === 'duplicates'}
              onClick={() => onSelectList('duplicates')}
            />
            <SidebarRow
              label="Thiếu chấp thuận"
              count={counts.missing_consent}
              dotColor="#C93400"
              selected={!isDashboard && activeList === 'missing_consent'}
              onClick={() => onSelectList('missing_consent')}
            />
          </div>
        </div>
      </nav>

      <div className="p-3 border-t border-black/[0.08] space-y-2.5 bg-[#F5F5F7]/90">
        <div className="flex items-center gap-2.5 px-1">
          <img
            src={currentUser?.photoURL || '/logo-hqvn-emblem.png'}
            alt={currentUser?.displayName || 'Luật sư điều hành'}
            className="w-8 h-8 rounded-full object-cover border border-black/[0.1] shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-[#1D1D1F] truncate">
              {currentUser?.displayName || 'Luật sư Điều hành'}
            </p>
            <p className="text-[11px] text-[#6E6E73] truncate">{currentUser?.email || ''}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onBack}
            className="px-2.5 py-1.5 rounded-[8px] border border-black/[0.1] bg-white hover:bg-black/[0.03] text-[12px] font-medium text-[#1D1D1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
          >
            Về trang chủ
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="px-2.5 py-1.5 rounded-[8px] border border-black/[0.1] bg-white hover:bg-[#FF3B30]/10 text-[12px] font-medium text-[#C93400] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    </aside>
  );
}
