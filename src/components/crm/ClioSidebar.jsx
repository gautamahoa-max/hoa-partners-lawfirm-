import React from 'react';
import BrandEmblem from '../BrandEmblem';

const NAV_ITEMS = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'leads', label: 'Khách tiềm năng' },
  { id: 'matters', label: 'Vụ việc' },
  { id: 'contacts', label: 'Danh bạ & Xung đột' },
  { id: 'calendar', label: 'Lịch & Việc' },
  { id: 'billing', label: 'Tài chính' },
];

export default function ClioSidebar({
  currentUser,
  activeSection = 'overview',
  unconvertedNewCount = 0,
  openMattersCount = 0,
  contactsCount = 0,
  urgentTasksCount = 0,
  unpaidPaymentsCount = 0,
  onSelectSection,
  onBack,
  onLogout,
}) {
  const countMap = {
    leads: unconvertedNewCount,
    matters: openMattersCount,
    contacts: contactsCount,
    calendar: urgentTasksCount,
    billing: unpaidPaymentsCount,
  };

  return (
    <aside
      aria-label="Điều hướng HQVN Legal CRM"
      className="w-[236px] shrink-0 bg-[#0F2144] text-white flex flex-col select-none border-r border-white/10"
    >
      {/* Firm Brand Header */}
      <div className="px-4 py-4 border-b border-white/10 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-[10px] bg-white p-0.5 flex items-center justify-center shrink-0">
          <BrandEmblem alt="Công ty Luật TNHH Hoà Quyên (HQVN)" size={30} />
        </div>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold tracking-tight text-white truncate">
            HQVN Legal CRM
          </p>
          <p className="text-[11px] text-slate-300 truncate">Hoà Quyên &amp; Cộng sự</p>
        </div>
      </div>

      {/* 6 Core Clio Modules */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = activeSection === item.id;
          const count = countMap[item.id];
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onSelectSection(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[9px] text-[13px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                active
                  ? 'bg-white/15 text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <span className="truncate">{item.label}</span>
              {typeof count === 'number' && (
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                    active ? 'bg-white text-[#0F2144]' : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {count}
                </span>
              )}
              {item.badgeTag && (
                <span className="shrink-0 px-1.5 py-0.5 rounded-[5px] bg-white/10 text-[10px] font-medium text-slate-300">
                  {item.badgeTag}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Account Footer */}
      <div className="p-3 border-t border-white/10 space-y-2.5 bg-black/15">
        <div className="flex items-center gap-2.5 min-w-0">
          {currentUser?.photoURL ? (
            <img
              src={currentUser.photoURL}
              alt=""
              className="w-8 h-8 rounded-full border border-white/20 shrink-0 object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-white/15 text-white text-[12px] font-semibold flex items-center justify-center shrink-0">
              {(currentUser?.displayName || currentUser?.email || 'HQ').slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-white truncate">
              {currentUser?.displayName || 'Luật sư điều hành'}
            </p>
            <p className="text-[11px] text-slate-300 truncate">{currentUser?.email || ''}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onBack}
            className="px-2 py-1.5 rounded-[7px] bg-white/10 hover:bg-white/15 text-slate-100 text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Về trang chủ
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="px-2 py-1.5 rounded-[7px] bg-white/10 hover:bg-white/15 text-slate-100 text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    </aside>
  );
}
