import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  buildPhoneCounts,
  filterBySmartList,
  matchesInquiry,
  groupByStatus,
  computeCrmMetrics,
  getStatus,
} from '../../utils/crm';
import { CRM_FONT_STACK } from './crmTheme';
import { resolveDrillListLabel } from '../../utils/crmKpi';
import ClioSidebar from './ClioSidebar';
import ClioMattersView from './ClioMattersView';
import ClioContactsView from './ClioContactsView';
import ClioCalendarView from './ClioCalendarView';
import ClioBillingView from './ClioBillingView';
import { getUpcomingHearingsAndDeadlines } from '../../utils/crmClio';
import CrmMobileShell from './CrmMobileShell';
import CrmKpiDashboard from './CrmKpiDashboard';
import CrmPipeline from './CrmPipeline';
import CrmTable from './CrmTable';
import CrmInspector from './CrmInspector';
import ManualLeadSheet from './ManualLeadSheet';

const LEAD_FILTER_PILLS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'new', label: 'Mới' },
  { id: 'contacted', label: 'Đã liên hệ' },
  { id: 'in_progress', label: 'Đang thụ lý' },
  { id: 'completed', label: 'Hoàn tất' },
  { id: 'unpaid_balance', label: 'Còn công nợ' },
  { id: 'retention_expired', label: 'Quá hạn 24 tháng' },
];

const SECTION_TITLES = {
  overview: 'Tổng quan văn phòng',
  leads: 'Khách tiềm năng (Leads)',
  matters: 'Quản lý Vụ việc (Matters)',
  contacts: 'Danh bạ & Xung đột lợi ích',
  calendar: 'Công việc & Lịch phiên tòa',
  billing: 'Tài chính & Thu phí',
};

export default function CrmWorkspace({
  currentUser,
  inquiries = [],
  contacts = [],
  matters = [],
  activities = [],
  tasks = [],
  payments = [],
  isDataLoading = false,
  dataError = '',
  onDismissError,
  onBack,
  onLogout,
  onUpdateStatus,
  onSaveNotes,
  onUpdateFields,
  onDelete,
  onExportPdf,
  exportingPdfId = null,
  onCreateManualLead,
  onExportCsv,
  onConvertLead,
  onCreateContact,
  onUpdateContact,
  onDeleteContact,
  onCreateMatter,
  onUpdateMatter,
  onDeleteMatter,
  onCreateActivity,
  onDeleteActivity,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onCreatePayment,
  onUpdatePayment,
  onDeletePayment,
}) {
  const [section, setSection] = useState('overview'); // 'overview' | 'leads' | 'matters' | 'contacts' | 'calendar' | 'billing'
  const [activeList, setActiveList] = useState('all');
  const [query, setQuery] = useState('');
  const [leadsView, setLeadsView] = useState('pipeline'); // 'pipeline' | 'list'
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [activeMatterId, setActiveMatterId] = useState(null);
  const [showManualSheet, setShowManualSheet] = useState(false);
  const [sortDesc, setSortDesc] = useState(true);

  const searchInputRef = useRef(null);

  const phoneCounts = useMemo(() => buildPhoneCounts(inquiries), [inquiries]);
  const metrics = useMemo(() => computeCrmMetrics(inquiries), [inquiries]);

  const unconvertedNewCount = useMemo(
    () => inquiries.filter((i) => getStatus(i) === 'new' && !i.convertedMatterId).length,
    [inquiries]
  );
  const openMattersCount = useMemo(
    () => matters.filter((m) => m.status === 'open').length,
    [matters]
  );
  const urgentTasksCount = useMemo(
    () => getUpcomingHearingsAndDeadlines(tasks, new Date(), 7).items.length,
    [tasks]
  );
  const unpaidPaymentsCount = useMemo(
    () => (payments || []).filter((p) => p.status !== 'paid').length,
    [payments]
  );

  const filteredLeads = useMemo(() => {
    const scoped = filterBySmartList(inquiries, activeList, phoneCounts);
    if (!query.trim()) return scoped;
    return scoped.filter((item) => matchesInquiry(item, query, inquiries));
  }, [inquiries, activeList, phoneCounts, query]);

  const groupedLeads = useMemo(() => groupByStatus(filteredLeads), [filteredLeads]);
  const selectedLead = useMemo(
    () => inquiries.find((row) => row.id === selectedLeadId) || null,
    [inquiries, selectedLeadId]
  );

  const handleOpenMatter = (matterId) => {
    setSelectedLeadId(null);
    setActiveMatterId(matterId);
    setSection('matters');
  };

  const handleConvertAndOpen = async (lead) => {
    if (!onConvertLead) return;
    const res = await onConvertLead(lead);
    if (res?.ok && res.matterId) {
      handleOpenMatter(res.matterId);
    }
  };

  // Global keyboard shortcuts (⌘K / / search, n new lead, Esc dismiss)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showManualSheet) {
          setShowManualSheet(false);
        } else if (selectedLeadId) {
          setSelectedLeadId(null);
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      const targetTag = document.activeElement?.tagName;
      const isTyping =
        targetTag === 'INPUT' ||
        targetTag === 'TEXTAREA' ||
        targetTag === 'SELECT' ||
        document.activeElement?.isContentEditable;
      if (isTyping) return;

      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setShowManualSheet(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showManualSheet, selectedLeadId]);

  // Lock outer document scroll & bounce so iOS mobile shell and inspector stay rock-solid
  useEffect(() => {
    window.scrollTo(0, 0);
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevHtmlHeight = html.style.height;
    const prevBodyPosition = body.style.position;
    const prevBodyInset = body.style.inset;
    const prevBodyWidth = body.style.width;
    const prevBodyHeight = body.style.height;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    html.style.height = '100%';
    body.style.position = 'fixed';
    body.style.inset = '0';
    body.style.width = '100%';
    body.style.height = '100%';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      html.style.height = prevHtmlHeight;
      body.style.position = prevBodyPosition;
      body.style.inset = prevBodyInset;
      body.style.width = prevBodyWidth;
      body.style.height = prevBodyHeight;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, []);

  const showLeadToolbar = section === 'leads';

  return (
    <div
      id="main-content"
      style={{ fontFamily: CRM_FONT_STACK }}
      className="fixed inset-0 lg:static lg:h-[100dvh] w-full flex overflow-hidden overscroll-none bg-[#F5F5F7] text-[#1D1D1F] text-[13px] text-left antialiased"
    >
      {/* Dedicated iPhone Mobile CRM (< lg) */}
      <CrmMobileShell
        currentUser={currentUser}
        inquiries={inquiries}
        tasks={tasks}
        payments={payments}
        phoneCounts={phoneCounts}
        metrics={metrics}
        query={query}
        onQueryChange={setQuery}
        isDataLoading={isDataLoading}
        dataError={dataError}
        onDismissError={onDismissError}
        onSelect={setSelectedLeadId}
        onOpenManual={() => setShowManualSheet(true)}
        onExportCsv={onExportCsv}
        onBack={onBack}
        onLogout={onLogout}
      />

      {/* Desktop Clio Shell (>= lg) */}
      <div className="hidden lg:flex flex-1 min-w-0 h-full overflow-hidden">
        <ClioSidebar
          currentUser={currentUser}
          activeSection={section}
          unconvertedNewCount={unconvertedNewCount}
          openMattersCount={openMattersCount}
          contactsCount={contacts.length}
          urgentTasksCount={urgentTasksCount}
          unpaidPaymentsCount={unpaidPaymentsCount}
          onSelectSection={(nextSection) => {
            setSection(nextSection);
            setSelectedLeadId(null);
            if (nextSection !== 'matters') {
              setActiveMatterId(null);
            }
          }}
          onBack={onBack}
          onLogout={onLogout}
        />

        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <header className="bg-white/75 backdrop-blur-xl border-b border-black/[0.08] px-5 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <h1 className="text-[20px] font-semibold tracking-tight text-[#1D1D1F] truncate">
                {SECTION_TITLES[section] || 'HQVN Legal CRM'}
              </h1>
            </div>

            <div className="flex items-center gap-2 justify-end">
              {/* Quick Lead Search */}
              <div className="relative w-60">
                <label htmlFor="crm-search" className="sr-only">
                  Tìm kiếm khách tiềm năng
                </label>
                <input
                  ref={searchInputRef}
                  id="crm-search"
                  type="text"
                  value={query}
                  onChange={(e) => {
                    const nextQuery = e.target.value;
                    setQuery(nextQuery);
                    if (nextQuery.trim() && section === 'overview') {
                      setSection('leads');
                      setLeadsView('list');
                    }
                  }}
                  placeholder="Tìm Lead, SĐT... (⌘K)"
                  className="w-full px-3 py-1.5 pr-12 rounded-[8px] border border-black/[0.12] bg-white/90 text-[13px] text-[#1D1D1F] placeholder:text-[#6E6E73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-[6px] text-[11px] font-medium text-[#6E6E73] hover:text-[#1D1D1F]"
                  >
                    Xóa
                  </button>
                )}
              </div>

              {showLeadToolbar && (
                <div
                  role="group"
                  aria-label="Chế độ hiển thị Leads"
                  className="inline-flex p-0.5 rounded-[8px] bg-[#EBEBF0] border border-black/[0.06]"
                >
                  <button
                    type="button"
                    aria-pressed={leadsView === 'pipeline'}
                    onClick={() => setLeadsView('pipeline')}
                    className={`px-3 py-1 rounded-[6px] text-[12px] font-medium transition-colors ${
                      leadsView === 'pipeline' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                    }`}
                  >
                    Pipeline
                  </button>
                  <button
                    type="button"
                    aria-pressed={leadsView === 'list'}
                    onClick={() => setLeadsView('list')}
                    className={`px-3 py-1 rounded-[6px] text-[12px] font-medium transition-colors ${
                      leadsView === 'list' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                    }`}
                  >
                    Danh sách
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowManualSheet(true)}
                className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors"
              >
                + Ghi nhận Lead
              </button>

              {showLeadToolbar && (
                <button
                  type="button"
                  disabled={filteredLeads.length === 0}
                  onClick={() => onExportCsv(filteredLeads)}
                  className="px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] disabled:opacity-40 text-[#1D1D1F] text-[13px] font-medium"
                >
                  Xuất CSV
                </button>
              )}
            </div>
          </header>

          {/* Compact Filter Pills on Leads Section */}
          {showLeadToolbar && (
            <div className="px-5 py-2 bg-white/60 border-b border-black/[0.08] flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <div className="flex flex-wrap items-center gap-1.5">
                {LEAD_FILTER_PILLS.map((pill) => {
                  const active = activeList === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveList(pill.id)}
                      className={`px-2.5 py-1 rounded-full font-medium border transition-colors ${
                        active
                          ? 'bg-[#0F2144] text-white border-[#0F2144]'
                          : 'bg-white text-[#6E6E73] border-black/[0.1] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
                {!LEAD_FILTER_PILLS.some((p) => p.id === activeList) && (
                  <button
                    type="button"
                    onClick={() => setActiveList('all')}
                    className="px-2.5 py-1 rounded-full bg-[#0F2144]/10 text-[#0F2144] font-medium"
                  >
                    {resolveDrillListLabel(activeList)} ×
                  </button>
                )}
              </div>
              <span className="text-[#6E6E73] tabular-nums">
                Hiển thị {filteredLeads.length} / {inquiries.length} Leads
              </span>
            </div>
          )}

          {dataError && (
            <div
              role="alert"
              className="mx-5 mt-3 px-4 py-2.5 rounded-[10px] bg-[#FF3B30]/10 border border-[#FF3B30]/20 text-[#B42318] text-[13px] flex items-center justify-between gap-3"
            >
              <span>{dataError}</span>
              <button
                type="button"
                onClick={onDismissError}
                className="px-2 py-1 rounded-[6px] font-medium hover:bg-black/[0.05] shrink-0"
              >
                Đóng
              </button>
            </div>
          )}

          <main className="flex-1 min-h-0 flex overflow-hidden">
            <div className="flex-1 min-w-0 overflow-hidden">
              {isDataLoading ? (
                <div className="h-full flex items-center justify-center text-[13px] text-[#6E6E73]">
                  Đang tải dữ liệu văn phòng…
                </div>
              ) : section === 'overview' ? (
                <div className="h-full overflow-y-auto overflow-x-hidden p-5">
                  <CrmKpiDashboard
                    inquiries={inquiries}
                    tasks={tasks}
                    payments={payments}
                    onOpenCalendar={() => setSection('calendar')}
                    onOpenBilling={() => setSection('billing')}
                    onOpenMatter={handleOpenMatter}
                    onDrillDown={(drillListId) => {
                      setActiveList(drillListId || 'all');
                      setQuery('');
                      setSection('leads');
                      setLeadsView('list');
                    }}
                  />
                </div>
              ) : section === 'matters' ? (
                <ClioMattersView
                  matters={matters}
                  contacts={contacts}
                  activities={activities}
                  tasks={tasks}
                  payments={payments}
                  selectedMatterId={activeMatterId}
                  onSelectMatter={setActiveMatterId}
                  onCreateMatter={onCreateMatter}
                  onUpdateMatter={onUpdateMatter}
                  onDeleteMatter={onDeleteMatter}
                  onCreateActivity={onCreateActivity}
                  onDeleteActivity={onDeleteActivity}
                  onCreateTask={onCreateTask}
                  onUpdateTask={onUpdateTask}
                  onDeleteTask={onDeleteTask}
                  onCreatePayment={onCreatePayment}
                  onUpdatePayment={onUpdatePayment}
                  onDeletePayment={onDeletePayment}
                />
              ) : section === 'contacts' ? (
                <ClioContactsView
                  contacts={contacts}
                  matters={matters}
                  leads={inquiries}
                  onCreateContact={onCreateContact}
                  onUpdateContact={onUpdateContact}
                  onDeleteContact={onDeleteContact}
                  onOpenMatter={handleOpenMatter}
                />
              ) : section === 'calendar' ? (
                <ClioCalendarView
                  tasks={tasks}
                  matters={matters}
                  onCreateTask={onCreateTask}
                  onUpdateTask={onUpdateTask}
                  onDeleteTask={onDeleteTask}
                  onOpenMatter={handleOpenMatter}
                />
              ) : section === 'billing' ? (
                <ClioBillingView
                  payments={payments}
                  matters={matters}
                  onCreatePayment={onCreatePayment}
                  onUpdatePayment={onUpdatePayment}
                  onDeletePayment={onDeletePayment}
                  onOpenMatter={handleOpenMatter}
                />
              ) : filteredLeads.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center px-6 text-center space-y-3">
                  <p className="text-[15px] font-medium text-[#1D1D1F]">Chưa có Lead khớp bộ lọc.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveList('all');
                    }}
                    className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] text-white text-[13px] font-medium"
                  >
                    Xem tất cả Leads
                  </button>
                </div>
              ) : leadsView === 'pipeline' ? (
                <CrmPipeline
                  grouped={groupedLeads}
                  phoneCounts={phoneCounts}
                  selectedId={selectedLeadId}
                  onSelect={setSelectedLeadId}
                  onUpdateStatus={onUpdateStatus}
                />
              ) : (
                <CrmTable
                  items={filteredLeads}
                  allInquiries={inquiries}
                  phoneCounts={phoneCounts}
                  selectedId={selectedLeadId}
                  sortDesc={sortDesc}
                  onToggleSort={() => setSortDesc((prev) => !prev)}
                  onSelect={setSelectedLeadId}
                />
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Shared Inspector: Lead detail + 1-click Convert to Matter */}
      {selectedLead && (
        <CrmInspector
          item={selectedLead}
          allInquiries={inquiries}
          exportingPdfId={exportingPdfId}
          onClose={() => setSelectedLeadId(null)}
          onSelect={setSelectedLeadId}
          onUpdateStatus={onUpdateStatus}
          onSaveNotes={onSaveNotes}
          onUpdateFields={onUpdateFields}
          onExportPdf={onExportPdf}
          onDelete={onDelete}
          onConvertLead={handleConvertAndOpen}
          onOpenMatter={handleOpenMatter}
        />
      )}

      {showManualSheet && (
        <ManualLeadSheet
          phoneCounts={phoneCounts}
          onClose={() => setShowManualSheet(false)}
          onCreate={onCreateManualLead}
        />
      )}
    </div>
  );
}
