import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  buildPhoneCounts,
  filterBySmartList,
  matchesInquiry,
  groupByStatus,
  computeCrmMetrics,
} from '../../utils/crm';
import { CRM_FONT_STACK, STATUS_META, SOURCE_GROUP_LABELS } from './crmTheme';
import CrmSidebar, { CrmSmartListStrip } from './CrmSidebar';
import CrmPipeline from './CrmPipeline';
import CrmTable from './CrmTable';
import CrmInspector from './CrmInspector';
import ManualLeadSheet from './ManualLeadSheet';

function resolveListTitle(listId) {
  if (!listId || listId === 'all') return 'Tất cả hồ sơ';
  if (STATUS_META[listId]) return STATUS_META[listId].label;
  if (listId.startsWith('source:')) {
    const key = listId.slice('source:'.length);
    return `Nguồn ${SOURCE_GROUP_LABELS[key] || key}`;
  }
  if (listId === 'duplicates') return 'Hồ sơ trùng SĐT';
  if (listId === 'missing_consent') return 'Thiếu thư chấp thuận';
  if (listId === 'high_priority') return 'Ưu tiên cao';
  if (listId === 'scheduled') return 'Lịch hẹn & hạn xử lý';
  return 'Tất cả hồ sơ';
}

export default function CrmWorkspace({
  currentUser,
  inquiries = [],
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
}) {
  const [activeList, setActiveList] = useState('all');
  const [query, setQuery] = useState('');
  const [view, setView] = useState('pipeline');
  const [selectedId, setSelectedId] = useState(null);
  const [showManualSheet, setShowManualSheet] = useState(false);
  const [sortDesc, setSortDesc] = useState(true);

  const searchInputRef = useRef(null);

  const phoneCounts = useMemo(() => buildPhoneCounts(inquiries), [inquiries]);
  const metrics = useMemo(() => computeCrmMetrics(inquiries), [inquiries]);
  const listTitle = resolveListTitle(activeList);

  const filtered = useMemo(() => {
    const scoped = filterBySmartList(inquiries, activeList, phoneCounts);
    if (!query.trim()) return scoped;
    return scoped.filter((item) => matchesInquiry(item, query, inquiries));
  }, [inquiries, activeList, phoneCounts, query]);

  const grouped = useMemo(() => groupByStatus(filtered), [filtered]);
  const selectedItem = useMemo(
    () => inquiries.find((row) => row.id === selectedId) || null,
    [inquiries, selectedId]
  );

  // Global keyboard shortcuts (⌘K / / search, n new lead, Esc dismiss)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showManualSheet) {
          setShowManualSheet(false);
        } else if (selectedId) {
          setSelectedId(null);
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
  }, [showManualSheet, selectedId]);

  return (
    <div
      style={{ fontFamily: CRM_FONT_STACK }}
      className="h-[100dvh] w-full flex overflow-hidden bg-[#F5F5F7] text-[#1D1D1F] text-[13px] text-left antialiased"
    >
      <CrmSidebar
        currentUser={currentUser}
        inquiries={inquiries}
        phoneCounts={phoneCounts}
        activeList={activeList}
        onSelectList={setActiveList}
        onBack={onBack}
        onLogout={onLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Vibrancy Top Toolbar */}
        <header className="bg-white/70 backdrop-blur-xl border-b border-black/[0.08] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="text-[22px] font-semibold tracking-tight text-[#1D1D1F] truncate">
              {listTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            {/* Search Input */}
            <div className="relative flex-1 sm:flex-initial sm:w-64 min-w-[180px]">
              <label htmlFor="crm-search" className="sr-only">
                Tìm kiếm hồ sơ
              </label>
              <input
                ref={searchInputRef}
                id="crm-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm hồ sơ, SĐT... (⌘K)"
                className="w-full px-3 py-1.5 pr-12 rounded-[8px] border border-black/[0.12] bg-white/90 text-[13px] text-[#1D1D1F] placeholder:text-[#6E6E73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-[6px] text-[11px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                >
                  Xóa
                </button>
              )}
            </div>

            {/* Segmented View Switcher */}
            <div
              role="group"
              aria-label="Chế độ hiển thị"
              className="inline-flex p-0.5 rounded-[8px] bg-[#EBEBF0] border border-black/[0.06]"
            >
              <button
                type="button"
                aria-pressed={view === 'pipeline'}
                onClick={() => setView('pipeline')}
                className={`px-3 py-1 rounded-[6px] text-[12px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                  view === 'pipeline'
                    ? 'bg-white text-[#1D1D1F] shadow-sm'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                Pipeline
              </button>
              <button
                type="button"
                aria-pressed={view === 'list'}
                onClick={() => setView('list')}
                className={`px-3 py-1 rounded-[6px] text-[12px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                  view === 'list'
                    ? 'bg-white text-[#1D1D1F] shadow-sm'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                Danh sách
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowManualSheet(true)}
              className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              Ghi nhận liên hệ
            </button>

            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => onExportCsv(filtered)}
              className="px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] disabled:opacity-40 disabled:cursor-not-allowed text-[#1D1D1F] text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              Xuất CSV
            </button>

            {/* Mobile-only navigation/logout buttons */}
            <div className="flex lg:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={onBack}
                className="px-2.5 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[12px] font-medium text-[#1D1D1F]"
              >
                Trang chủ
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="px-2.5 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[12px] font-medium text-[#C93400]"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </header>

        {/* Inline Metrics Strip (hairline dividers, no cards) */}
        <div className="px-4 sm:px-5 py-2 bg-white/60 border-b border-black/[0.08] flex flex-wrap items-center gap-y-1 text-[12px] divide-x divide-black/[0.08]">
          <div className="pr-4 flex items-baseline gap-1.5">
            <span className="text-[#6E6E73]">Tổng hồ sơ</span>
            <span className="font-semibold text-[#1D1D1F] tabular-nums">{metrics.total}</span>
          </div>
          <div className="px-4 flex items-baseline gap-1.5">
            <span className="text-[#6E6E73]">Chờ tiếp nhận</span>
            <span className="font-semibold text-[#C93400] tabular-nums">{metrics.pending}</span>
          </div>
          <div className="px-4 flex items-baseline gap-1.5">
            <span className="text-[#6E6E73]">7 ngày qua</span>
            <span className="font-semibold text-[#1D1D1F] tabular-nums">{metrics.last7Days}</span>
          </div>
          <div className="pl-4 flex items-baseline gap-1.5">
            <span className="text-[#6E6E73]">Tỷ lệ hoàn tất</span>
            <span className="font-semibold text-[#248A3D] tabular-nums">
              {metrics.completionRate}%
            </span>
          </div>
        </div>

        {/* Mobile Smart Filter Strip */}
        <CrmSmartListStrip
          inquiries={inquiries}
          phoneCounts={phoneCounts}
          activeList={activeList}
          onSelectList={setActiveList}
        />

        {/* Error Alert Banner */}
        {dataError && (
          <div
            role="alert"
            className="mx-4 sm:mx-5 mt-3 px-4 py-2.5 rounded-[10px] bg-[#FF3B30]/10 border border-[#FF3B30]/20 text-[#B42318] text-[13px] flex items-center justify-between gap-3"
          >
            <span>{dataError}</span>
            <button
              type="button"
              onClick={onDismissError}
              className="px-2 py-1 rounded-[6px] font-medium hover:bg-black/[0.05] shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              Đóng
            </button>
          </div>
        )}

        {/* Split Workspace: Center View + Inspector */}
        <main id="main-content" className="flex-1 min-h-0 flex overflow-hidden">
          <div className="flex-1 min-w-0 overflow-hidden">
            {isDataLoading ? (
              <div className="h-full flex items-center justify-center text-[13px] text-[#6E6E73]">
                Đang tải hồ sơ…
              </div>
            ) : filtered.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center px-6 text-center space-y-3">
                <p className="text-[15px] font-medium text-[#1D1D1F]">
                  Chưa có hồ sơ khớp bộ lọc.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="px-3.5 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#EBEBF0] text-[13px] font-medium text-[#1D1D1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                    >
                      Xóa từ khóa
                    </button>
                  )}
                  {activeList !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setActiveList('all')}
                      className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                    >
                      Chọn Tất cả
                    </button>
                  )}
                  {!query && activeList === 'all' && (
                    <button
                      type="button"
                      onClick={() => setShowManualSheet(true)}
                      className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                    >
                      Ghi nhận liên hệ đầu tiên
                    </button>
                  )}
                </div>
              </div>
            ) : view === 'pipeline' ? (
              <CrmPipeline
                grouped={grouped}
                phoneCounts={phoneCounts}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onUpdateStatus={onUpdateStatus}
              />
            ) : (
              <CrmTable
                items={filtered}
                allInquiries={inquiries}
                phoneCounts={phoneCounts}
                selectedId={selectedId}
                sortDesc={sortDesc}
                onToggleSort={() => setSortDesc((prev) => !prev)}
                onSelect={setSelectedId}
              />
            )}
          </div>

          {selectedItem && (
            <CrmInspector
              item={selectedItem}
              allInquiries={inquiries}
              exportingPdfId={exportingPdfId}
              onClose={() => setSelectedId(null)}
              onSelect={setSelectedId}
              onUpdateStatus={onUpdateStatus}
              onSaveNotes={onSaveNotes}
              onUpdateFields={onUpdateFields}
              onExportPdf={onExportPdf}
              onDelete={onDelete}
            />
          )}
        </main>
      </div>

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
