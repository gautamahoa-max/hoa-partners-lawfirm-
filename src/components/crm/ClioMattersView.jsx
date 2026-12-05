import React, { useState, useEffect, useMemo } from 'react';
import {
  MATTER_STATUSES,
  MATTER_STATUS_LABELS,
  MATTER_STAGES,
  MATTER_STAGE_LABELS,
  DOC_CATEGORIES,
  DOC_CATEGORY_LABELS,
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LABELS,
  filterMatters,
} from '../../utils/crmClio';
import { CRM_PRACTICE_AREAS, CRM_CONFLICT_STATES, suggestMatterCode, toDate } from '../../utils/crm';
import { formatCurrency } from '../../utils/formatters';
import { PRACTICE_AREA_LABELS, CONFLICT_META } from './crmTheme';
import { MatterTasksPanel } from './ClioCalendarView';

const DETAIL_TABS = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'docs', label: 'Tài liệu Drive' },
  { id: 'activities', label: 'Nhật ký xử lý' },
  { id: 'calendar', label: 'Công việc & Lịch' },
  { id: 'billing', label: 'Thu phí' },
];

const STATUS_BADGE = {
  open: { bg: 'var(--crm-tint-green, rgba(48,209,88,0.14))', color: 'var(--crm-green-text, #248A3D)' },
  pending: { bg: 'var(--crm-tint-amber, rgba(255,159,10,0.12))', color: 'var(--crm-amber-text, #C93400)' },
  closed: { bg: 'var(--crm-tint-neutral, rgba(0,0,0,0.06))', color: 'var(--crm-ink-secondary, #6E6E73)' },
};

function ClioMatterDetail({
  matter,
  activities = [],
  tasks = [],
  onBackToList,
  onUpdateMatter,
  onDeleteMatter,
  onCreateActivity,
  onDeleteActivity,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [draft, setDraft] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [saveError, setSaveError] = useState('');

  const [driveFolderDraft, setDriveFolderDraft] = useState('');
  const [docLabel, setDocLabel] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [docCategory, setDocCategory] = useState('contract');
  const [docError, setDocError] = useState('');

  const [actType, setActType] = useState('note');
  const [actSummary, setActSummary] = useState('');
  const [actError, setActError] = useState('');

  useEffect(() => {
    setDraft({
      matterCode: matter.matterCode || '',
      title: matter.title || '',
      status: matter.status || 'open',
      stage: matter.stage || 'intake',
      practiceArea: matter.practiceArea || '',
      assignedLawyer: matter.assignedLawyer || '',
      opposingParty: matter.opposingParty || '',
      courtName: matter.courtName || '',
      docketNumber: matter.docketNumber || '',
      conflictCheck: matter.conflictCheck || 'pending',
      conflictNotes: matter.conflictNotes || '',
      contractSigned: Boolean(matter.contractSigned),
      feeQuoted: Number(matter.feeQuoted) || 0,
      notes: matter.notes || '',
    });
    setDriveFolderDraft(matter.driveFolderUrl || '');
    setSaveNotice('');
    setSaveError('');
    setDocError('');
    setActError('');
  }, [matter]);

  const matterActivities = useMemo(
    () => (activities || []).filter((a) => a.matterId === matter.id),
    [activities, matter.id]
  );
  const openMatterTasksCount = useMemo(
    () => (tasks || []).filter((t) => t.matterId === matter.id && t.status !== 'done').length,
    [tasks, matter.id]
  );

  const handleSaveOverview = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    setSaveNotice('');
    setSaveError('');
    try {
      const res = await onUpdateMatter(matter.id, {
        ...draft,
        feeQuoted: Math.max(0, Math.round(Number(draft.feeQuoted) || 0)),
      });
      if (res?.ok === false) {
        setSaveError(res.error || 'Không thể lưu hồ sơ vụ việc.');
      } else {
        setSaveNotice('Đã lưu thông tin vụ việc.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveFolder = async (e) => {
    e.preventDefault();
    setDocError('');
    const res = await onUpdateMatter(matter.id, { driveFolderUrl: driveFolderDraft.trim() });
    if (res?.ok === false) {
      setDocError(res.error || 'Link thư mục Drive không hợp lệ.');
    }
  };

  const handleAddDocLink = async (e) => {
    e.preventDefault();
    setDocError('');
    const nextLinks = [
      ...(Array.isArray(matter.docLinks) ? matter.docLinks : []),
      { label: docLabel.trim(), url: docUrl.trim(), category: docCategory },
    ];
    const res = await onUpdateMatter(matter.id, { docLinks: nextLinks });
    if (res?.ok === false) {
      setDocError(res.error || 'Không thể thêm tài liệu.');
    } else {
      setDocLabel('');
      setDocUrl('');
    }
  };

  const handleRemoveDocLink = async (idx) => {
    const nextLinks = (matter.docLinks || []).filter((_, i) => i !== idx);
    await onUpdateMatter(matter.id, { docLinks: nextLinks });
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    setActError('');
    const res = await onCreateActivity({
      matterId: matter.id,
      type: actType,
      summary: actSummary.trim(),
      occurredAt: new Date().toISOString(),
    });
    if (res?.ok === false) {
      setActError(res.error || 'Không thể lưu nhật ký.');
    } else {
      setActSummary('');
    }
  };

  const statusBadge = STATUS_BADGE[matter.status] || STATUS_BADGE.open;
  const docLinks = Array.isArray(matter.docLinks) ? matter.docLinks : [];

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Matter Full-Screen Header */}
      <div className="bg-white border-b border-black/[0.08] px-5 py-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToList}
              className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[12px] font-medium text-[#1D1D1F] shrink-0"
            >
              ← Danh sách Vụ việc
            </button>
            <span className="px-2 py-0.5 rounded-[6px] bg-[#0F2144]/10 text-[#0F2144] text-[12px] font-semibold tabular-nums shrink-0">
              {matter.matterCode}
            </span>
            <h2 className="text-[17px] font-semibold text-[#1D1D1F] truncate">{matter.title}</h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              style={{ backgroundColor: statusBadge.bg, color: statusBadge.color }}
            >
              {MATTER_STATUS_LABELS[matter.status] || matter.status}
            </span>
            <button
              type="button"
              onClick={async () => {
                await onDeleteMatter(matter.id);
              }}
              className="px-2.5 py-1 rounded-[7px] border border-[#FF3B30]/30 text-[#B42318] hover:bg-[#FF3B30]/10 text-[12px] font-medium"
            >
              Xóa vụ việc
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#6E6E73]">
          <span>
            Khách hàng: <strong className="text-[#1D1D1F]">{matter.contactName}</strong>
            {matter.contactPhone ? ` (${matter.contactPhone})` : ''}
          </span>
          {matter.opposingParty && (
            <span>
              Đối phương: <strong className="text-[#B42318]">{matter.opposingParty}</strong>
            </span>
          )}
          {matter.courtName && (
            <span>
              Tòa án: <strong className="text-[#1D1D1F]">{matter.courtName}</strong>
            </span>
          )}
        </div>

        {/* 5 Tabs Navigation */}
        <div role="tablist" aria-label="Chi tiết vụ việc" className="flex flex-wrap gap-1 border-t border-black/[0.06] pt-2.5">
          {DETAIL_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-[8px] text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-[#0F2144] text-white'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7]'
                }`}
              >
                {tab.id === 'calendar' && openMatterTasksCount > 0
                  ? `${tab.label} (${openMatterTasksCount})`
                  : tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === 'overview' && (
          <form onSubmit={handleSaveOverview} className="max-w-4xl rounded-[14px] bg-white border border-black/[0.08] p-5 space-y-4">
            {saveNotice && (
              <div className="p-2.5 rounded-[8px] bg-[#30D158]/10 text-[#248A3D] text-[12px] font-medium">
                {saveNotice}
              </div>
            )}
            {saveError && (
              <div role="alert" className="p-2.5 rounded-[8px] bg-[#FF3B30]/10 text-[#B42318] text-[12px]">
                {saveError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Mã vụ việc *</label>
                <input
                  required
                  type="text"
                  value={draft.matterCode || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, matterCode: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Tên vụ việc *</label>
                <input
                  required
                  type="text"
                  value={draft.title || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Trạng thái</label>
                <select
                  value={draft.status || 'open'}
                  onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                >
                  {MATTER_STATUSES.map((s) => (
                    <option key={s} value={s}>{MATTER_STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Giai đoạn tố tụng</label>
                <select
                  value={draft.stage || 'intake'}
                  onChange={(e) => setDraft((p) => ({ ...p, stage: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                >
                  {MATTER_STAGES.map((st) => (
                    <option key={st} value={st}>{MATTER_STAGE_LABELS[st]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Mảng hành nghề</label>
                <select
                  value={draft.practiceArea || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, practiceArea: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                >
                  <option value="">Chưa phân loại</option>
                  {CRM_PRACTICE_AREAS.map((area) => (
                    <option key={area} value={area}>{PRACTICE_AREA_LABELS[area] || area}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Bên đối phương</label>
                <input
                  type="text"
                  value={draft.opposingParty || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, opposingParty: e.target.value }))}
                  placeholder="Tên cá nhân / tổ chức đối lập"
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Tòa án / Cơ quan thụ lý</label>
                <input
                  type="text"
                  value={draft.courtName || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, courtName: e.target.value }))}
                  placeholder="VD: TAND TP. Thủ Đức"
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Số thụ lý / Hồ sơ tòa</label>
                <input
                  type="text"
                  value={draft.docketNumber || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, docketNumber: e.target.value }))}
                  placeholder="VD: 124/2026/TLST-DS"
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Luật sư phụ trách</label>
                <input
                  type="text"
                  value={draft.assignedLawyer || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, assignedLawyer: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Kiểm tra xung đột</label>
                <select
                  value={draft.conflictCheck || 'pending'}
                  onChange={(e) => setDraft((p) => ({ ...p, conflictCheck: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                >
                  {CRM_CONFLICT_STATES.map((c) => (
                    <option key={c} value={c}>{CONFLICT_META[c]?.label || c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Giá trị HĐ / Báo giá (VNĐ)</label>
                <input
                  type="number"
                  min={0}
                  value={draft.feeQuoted ?? 0}
                  onChange={(e) => setDraft((p) => ({ ...p, feeQuoted: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] tabular-nums"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-[13px] text-[#1D1D1F]">
              <input
                type="checkbox"
                checked={Boolean(draft.contractSigned)}
                onChange={(e) => setDraft((p) => ({ ...p, contractSigned: e.target.checked }))}
                className="w-4 h-4 rounded"
              />
              <span>Đã ký Hợp đồng dịch vụ pháp lý</span>
            </label>

            <div>
              <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Nội dung &amp; chiến lược vụ việc</label>
              <textarea
                rows={4}
                value={draft.notes || ''}
                onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                className="w-full px-3 py-2 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] text-[13px]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium disabled:opacity-50"
              >
                {isSaving ? 'Đang lưu…' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        )}

        {activeTab === 'docs' && (
          <div className="max-w-3xl space-y-4">
            {docError && (
              <div role="alert" className="p-3 rounded-[10px] bg-[#FF3B30]/10 text-[#B42318] text-[12px]">
                {docError}
              </div>
            )}

            <form onSubmit={handleSaveFolder} className="rounded-[14px] bg-white border border-black/[0.08] p-4 space-y-2.5">
              <label className="block text-[13px] font-semibold text-[#1D1D1F]">
                Thư mục Google Drive chính của Vụ việc
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="url"
                  value={driveFolderDraft}
                  onChange={(e) => setDriveFolderDraft(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="flex-1 min-w-[220px] px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[13px] text-[#1D1D1F]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] text-white text-[12px] font-medium"
                >
                  Lưu link
                </button>
                {matter.driveFolderUrl && (
                  <a
                    href={matter.driveFolderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-1.5 rounded-[8px] border border-black/[0.14] bg-[#F5F5F7] text-[#0071E3] text-[12px] font-medium"
                  >
                    Mở Drive ↗
                  </a>
                )}
              </div>
            </form>

            <div className="rounded-[14px] bg-white border border-black/[0.08] p-4 space-y-3">
              <h3 className="text-[14px] font-semibold text-[#1D1D1F]">
                Tài liệu quan trọng gắn nhãn ({docLinks.length}/30)
              </h3>
              <form onSubmit={handleAddDocLink} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  required
                  type="text"
                  value={docLabel}
                  onChange={(e) => setDocLabel(e.target.value)}
                  placeholder="Tên tài liệu *"
                  className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[13px] text-[#1D1D1F]"
                />
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                  className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[13px] text-[#1D1D1F]"
                >
                  {DOC_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{DOC_CATEGORY_LABELS[c]}</option>
                  ))}
                </select>
                <input
                  required
                  type="url"
                  value={docUrl}
                  onChange={(e) => setDocUrl(e.target.value)}
                  placeholder="https://docs.google.com/..."
                  className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[13px] text-[#1D1D1F]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-[8px] bg-[#0F2144] text-white text-[12px] font-medium"
                >
                  + Thêm link
                </button>
              </form>

              {docLinks.length === 0 ? (
                <p className="text-[12px] text-[#6E6E73]">Chưa gắn liên kết tài liệu riêng nào.</p>
              ) : (
                <ul className="divide-y divide-black/[0.06]">
                  {docLinks.map((docItem, idx) => (
                    <li key={`${docItem.url}-${idx}`} className="py-2 flex items-center justify-between gap-3 text-[13px]">
                      <div className="min-w-0">
                        <span className="inline-block mr-2 px-2 py-0.5 rounded bg-[#F5F5F7] text-[11px] font-medium text-[#6E6E73]">
                          {DOC_CATEGORY_LABELS[docItem.category] || docItem.category}
                        </span>
                        <a
                          href={docItem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#0071E3] hover:underline"
                        >
                          {docItem.label} ↗
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveDocLink(idx)}
                        className="text-[12px] text-[#B42318] hover:underline shrink-0"
                      >
                        Gỡ
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {activeTab === 'activities' && (
          <div className="max-w-3xl space-y-4">
            <form onSubmit={handleAddActivity} className="rounded-[14px] bg-white border border-black/[0.08] p-4 space-y-2.5">
              {actError && (
                <div role="alert" className="p-2.5 rounded-[8px] bg-[#FF3B30]/10 text-[#B42318] text-[12px]">
                  {actError}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <select
                  value={actType}
                  onChange={(e) => setActType(e.target.value)}
                  className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[13px] text-[#1D1D1F]"
                >
                  {ACTIVITY_TYPES.filter((t) => t !== 'system').map((t) => (
                    <option key={t} value={t}>{ACTIVITY_TYPE_LABELS[t]}</option>
                  ))}
                </select>
                <input
                  required
                  type="text"
                  value={actSummary}
                  onChange={(e) => setActSummary(e.target.value)}
                  placeholder="Ghi lại cuộc gọi, buổi làm việc tòa án, tóm tắt trao đổi..."
                  className="flex-1 min-w-[240px] px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[13px] text-[#1D1D1F]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] text-white text-[12px] font-medium"
                >
                  Ghi nhật ký
                </button>
              </div>
            </form>

            <div className="rounded-[14px] bg-white border border-black/[0.08] p-4 space-y-2">
              {matterActivities.length === 0 ? (
                <p className="text-[12px] text-[#6E6E73]">Chưa có nhật ký hoạt động nào cho vụ việc này.</p>
              ) : (
                <ul className="divide-y divide-black/[0.06]">
                  {matterActivities.map((act) => {
                    const dt = toDate(act.occurredAt || act.createdAt);
                    return (
                      <li key={act.id} className="py-2.5 flex items-start justify-between gap-3 text-[13px]">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2 text-[11px] text-[#6E6E73]">
                            <span className="px-1.5 py-0.5 rounded bg-[#F5F5F7] font-semibold text-[#1D1D1F]">
                              {ACTIVITY_TYPE_LABELS[act.type] || act.type}
                            </span>
                            <span className="tabular-nums">
                              {dt ? dt.toLocaleString('vi-VN') : ''}
                            </span>
                            {act.actor && <span>· {act.actor}</span>}
                          </div>
                          <p className="text-[#1D1D1F]">{act.summary}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteActivity(act.id)}
                          className="text-[11px] text-[#6E6E73] hover:text-[#B42318] shrink-0"
                        >
                          Xóa
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <MatterTasksPanel
            matter={matter}
            tasks={tasks}
            onCreateTask={onCreateTask}
            onUpdateTask={onUpdateTask}
            onDeleteTask={onDeleteTask}
          />
        )}

        {activeTab === 'billing' && (
          <div className="max-w-2xl rounded-[14px] bg-white border border-black/[0.08] p-5 space-y-3">
            <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Thù lao &amp; Đợt thanh toán (Đợt 3)</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[10px] bg-[#F5F5F7] p-3">
                <p className="text-[12px] text-[#6E6E73]">Giá trị báo giá / HĐ</p>
                <p className="text-[18px] font-semibold text-[#1D1D1F] tabular-nums">
                  {formatCurrency(matter.feeQuoted || 0)}
                </p>
              </div>
              <div className="rounded-[10px] bg-[#F5F5F7] p-3">
                <p className="text-[12px] text-[#6E6E73]">Hợp đồng dịch vụ</p>
                <p className="text-[15px] font-semibold text-[#1D1D1F]">
                  {matter.contractSigned ? 'Đã ký HĐ' : 'Chưa ký HĐ'}
                </p>
              </div>
            </div>
            <p className="text-[12px] text-[#6E6E73]">
              Bảng chia nhiều đợt thu phí, chi phí tạm ứng tố tụng và mẫu in <strong>Giấy đề nghị thanh toán HQVN</strong> sẽ kích hoạt ở <strong>Đợt 3</strong>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ClioMattersView({
  matters = [],
  contacts = [],
  activities = [],
  tasks = [],
  selectedMatterId = null,
  onSelectMatter,
  onCreateMatter,
  onUpdateMatter,
  onDeleteMatter,
  onCreateActivity,
  onDeleteActivity,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createError, setCreateError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newForm, setNewForm] = useState({
    contactId: '',
    title: '',
    practiceArea: 'real-estate',
    stage: 'intake',
    assignedLawyer: 'LS. Võ Văn Hoà',
    opposingParty: '',
    courtName: '',
    docketNumber: '',
    feeQuoted: 0,
    driveFolderUrl: '',
  });

  const selectedMatter = useMemo(
    () => (matters || []).find((m) => m.id === selectedMatterId) || null,
    [matters, selectedMatterId]
  );

  const filtered = useMemo(
    () => filterMatters(matters, { status: statusFilter, stage: stageFilter, query }),
    [matters, statusFilter, stageFilter, query]
  );

  if (selectedMatter) {
    return (
      <ClioMatterDetail
        matter={selectedMatter}
        activities={activities}
        tasks={tasks}
        onBackToList={() => onSelectMatter(null)}
        onUpdateMatter={onUpdateMatter}
        onDeleteMatter={async (id) => {
          await onDeleteMatter(id);
          onSelectMatter(null);
        }}
        onCreateActivity={onCreateActivity}
        onDeleteActivity={onDeleteActivity}
        onCreateTask={onCreateTask}
        onUpdateTask={onUpdateTask}
        onDeleteTask={onDeleteTask}
      />
    );
  }

  const openCreateModal = () => {
    const firstContact = contacts[0] || null;
    setNewForm({
      contactId: firstContact?.id || '',
      title: firstContact ? `${firstContact.fullName} — ` : '',
      practiceArea: 'real-estate',
      stage: 'intake',
      assignedLawyer: 'LS. Võ Văn Hoà',
      opposingParty: '',
      courtName: '',
      docketNumber: '',
      feeQuoted: 0,
      driveFolderUrl: '',
    });
    setCreateError('');
    setShowCreateModal(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (isCreating) return;
    const contact = contacts.find((c) => c.id === newForm.contactId);
    if (!contact) {
      setCreateError('Vui lòng chọn Khách hàng (tạo trước ở Danh bạ nếu chưa có).');
      return;
    }
    setIsCreating(true);
    setCreateError('');
    try {
      const code = suggestMatterCode({ practiceArea: newForm.practiceArea }, matters);
      const res = await onCreateMatter({
        ...newForm,
        matterCode: code,
        contactId: contact.id,
        contactName: contact.fullName,
        contactPhone: contact.normalizedPhone || contact.phone,
        status: 'open',
        feeQuoted: Math.max(0, Math.round(Number(newForm.feeQuoted) || 0)),
      });
      if (res?.ok === false) {
        setCreateError(res.error || 'Không thể tạo vụ việc.');
      } else {
        setShowCreateModal(false);
        if (res?.id) onSelectMatter(res.id);
      }
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['all', ...MATTER_STATUSES].map((st) => {
            const active = statusFilter === st;
            const label = st === 'all' ? 'Tất cả' : MATTER_STATUS_LABELS[st];
            return (
              <button
                key={st}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-full text-[12px] font-medium border transition-colors ${
                  active
                    ? 'bg-[#0F2144] text-white border-[#0F2144]'
                    : 'bg-white text-[#6E6E73] border-black/[0.1] hover:text-[#1D1D1F]'
                }`}
              >
                {label}
              </button>
            );
          })}
          <select
            aria-label="Lọc theo giai đoạn tố tụng"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="ml-1 px-2.5 py-1 rounded-full border border-black/[0.1] bg-white text-[12px] text-[#1D1D1F]"
          >
            <option value="all">Mọi giai đoạn</option>
            {MATTER_STAGES.map((s) => (
              <option key={s} value={s}>{MATTER_STAGE_LABELS[s]}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm mã vụ việc, tên, đối phương, tòa án..."
            className="w-64 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[13px] text-[#1D1D1F]"
          />
          <button
            type="button"
            onClick={openCreateModal}
            className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium"
          >
            + Tạo vụ việc
          </button>
        </div>
      </div>

      <div className="rounded-[14px] bg-white border border-black/[0.08] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-[#6E6E73] space-y-2">
            <p>Chưa có hồ sơ vụ việc nào khớp bộ lọc.</p>
            <p className="text-[12px]">
              Bạn có thể mở một Lead ở mục <strong>Khách tiềm năng</strong> rồi bấm <strong>Chuyển thành Vụ việc</strong>, hoặc bấm <strong>+ Tạo vụ việc</strong>.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-black/[0.08] bg-[#F5F5F7] text-[11px] uppercase tracking-wide text-[#6E6E73]">
                  <th className="py-2.5 px-4 font-semibold">Mã vụ việc</th>
                  <th className="py-2.5 px-3 font-semibold">Tên vụ việc &amp; Khách hàng</th>
                  <th className="py-2.5 px-3 font-semibold">Đối phương / Tòa án</th>
                  <th className="py-2.5 px-3 font-semibold">Giai đoạn</th>
                  <th className="py-2.5 px-3 font-semibold">Luật sư</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Báo giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06]">
                {filtered.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => onSelectMatter(m.id)}
                    className="hover:bg-[#F5F5F7]/80 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 font-semibold text-[#0F2144] tabular-nums whitespace-nowrap">
                      {m.matterCode}
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="font-medium text-[#1D1D1F]">{m.title}</p>
                      <p className="text-[11px] text-[#6E6E73]">{m.contactName}</p>
                    </td>
                    <td className="py-2.5 px-3 text-[12px]">
                      <p className="text-[#1D1D1F]">{m.opposingParty || '—'}</p>
                      {m.courtName && (
                        <p className="text-[11px] text-[#6E6E73]">
                          {m.courtName} {m.docketNumber ? `· ${m.docketNumber}` : ''}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[12px] text-[#1D1D1F]">
                      {MATTER_STAGE_LABELS[m.stage] || m.stage}
                    </td>
                    <td className="py-2.5 px-3 text-[12px] text-[#6E6E73]">{m.assignedLawyer || '—'}</td>
                    <td className="py-2.5 px-4 text-right font-medium text-[#1D1D1F] tabular-nums whitespace-nowrap">
                      {m.feeQuoted > 0 ? formatCurrency(m.feeQuoted) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clio-matter-create-title"
        >
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-lg rounded-[16px] bg-white border border-black/[0.08] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-black/[0.08] flex items-center justify-between">
              <h3 id="clio-matter-create-title" className="text-[15px] font-semibold text-[#1D1D1F]">
                Tạo Vụ việc mới
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-[13px] font-medium text-[#6E6E73]"
              >
                Đóng
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[70dvh] overflow-y-auto text-[13px]">
              {createError && (
                <div role="alert" className="p-2.5 rounded-[8px] bg-[#FF3B30]/10 text-[#B42318] text-[12px]">
                  {createError}
                </div>
              )}

              <div>
                <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Khách hàng *</label>
                <select
                  required
                  value={newForm.contactId}
                  onChange={(e) => {
                    const c = contacts.find((item) => item.id === e.target.value);
                    setNewForm((p) => ({
                      ...p,
                      contactId: e.target.value,
                      title: p.title || (c ? `${c.fullName} — ` : ''),
                    }));
                  }}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                >
                  <option value="">Chọn khách hàng…</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>{c.fullName} ({c.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Tên vụ việc *</label>
                <input
                  required
                  type="text"
                  value={newForm.title}
                  onChange={(e) => setNewForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="VD: Nguyễn Văn A — Tranh chấp đất Thủ Đức"
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Lĩnh vực</label>
                  <select
                    value={newForm.practiceArea}
                    onChange={(e) => setNewForm((p) => ({ ...p, practiceArea: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                  >
                    {CRM_PRACTICE_AREAS.map((area) => (
                      <option key={area} value={area}>{PRACTICE_AREA_LABELS[area] || area}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Giai đoạn</label>
                  <select
                    value={newForm.stage}
                    onChange={(e) => setNewForm((p) => ({ ...p, stage: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                  >
                    {MATTER_STAGES.map((st) => (
                      <option key={st} value={st}>{MATTER_STAGE_LABELS[st]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Bên đối phương</label>
                  <input
                    type="text"
                    value={newForm.opposingParty}
                    onChange={(e) => setNewForm((p) => ({ ...p, opposingParty: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Tòa án / Số thụ lý</label>
                  <input
                    type="text"
                    value={newForm.courtName}
                    onChange={(e) => setNewForm((p) => ({ ...p, courtName: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                  />
                </div>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-black/[0.08] bg-[#F5F5F7] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-3.5 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[#1D1D1F] text-[12px] font-medium"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="px-4 py-1.5 rounded-[8px] bg-[#0F2144] text-white text-[12px] font-medium disabled:opacity-50"
              >
                {isCreating ? 'Đang tạo…' : 'Tạo vụ việc'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
