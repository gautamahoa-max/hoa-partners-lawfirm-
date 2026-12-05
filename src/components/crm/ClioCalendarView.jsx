import React, { useState, useMemo } from 'react';
import {
  TASK_KINDS,
  TASK_KIND_LABELS,
  TASK_PRIORITIES,
  TASK_PRIORITY_LABELS,
  classifyTaskBucket,
  partitionTasksForCalendar,
  buildMonthCalendarGrid,
} from '../../utils/crmClio';
import { normalizeSearchText } from '../../utils/feeFilter';
import { buildTaskIcs, buildCalendarIcs, downloadIcsFile, parseVnDateTime } from '../../utils/ics';

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const MONTH_WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const KIND_BADGE = {
  hearing: { bg: 'var(--crm-tint-red, rgba(255,59,48,0.12))', color: 'var(--crm-red-text, #B42318)' },
  deadline: { bg: 'var(--crm-tint-amber, rgba(255,159,10,0.14))', color: 'var(--crm-amber-text, #C93400)' },
  meeting: { bg: 'var(--crm-tint-blue, rgba(10,132,255,0.12))', color: '#0040DD' },
  task: { bg: 'var(--crm-tint-neutral, rgba(0,0,0,0.06))', color: 'var(--crm-ink-secondary, #6E6E73)' },
};

const PRIORITY_BADGE = {
  urgent: { bg: 'var(--crm-tint-red, rgba(255,59,48,0.12))', color: 'var(--crm-red-text, #B42318)' },
  high: { bg: 'var(--crm-tint-amber, rgba(255,159,10,0.14))', color: 'var(--crm-amber-text, #C93400)' },
  normal: { bg: 'var(--crm-tint-neutral, rgba(0,0,0,0.06))', color: 'var(--crm-ink-secondary, #6E6E73)' },
};

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function formatVnDueDateTime(dueAt) {
  const parsed = parseVnDateTime(dueAt);
  if (!parsed) return '';
  const vn = new Date(parsed.getTime() + VN_OFFSET_MS);
  return `${pad2(vn.getUTCDate())}/${pad2(vn.getUTCMonth() + 1)}/${vn.getUTCFullYear()} ${pad2(vn.getUTCHours())}:${pad2(vn.getUTCMinutes())}`;
}

function toDatetimeLocalInput(dueAt) {
  const parsed = parseVnDateTime(dueAt);
  if (!parsed) return '';
  const vn = new Date(parsed.getTime() + VN_OFFSET_MS);
  return `${vn.getUTCFullYear()}-${pad2(vn.getUTCMonth() + 1)}-${pad2(vn.getUTCDate())}T${pad2(vn.getUTCHours())}:${pad2(vn.getUTCMinutes())}`;
}

function defaultDueInputForDateKey(dateKey) {
  return dateKey ? `${dateKey}T08:30` : '';
}

function sanitizeFileSlug(raw) {
  return String(raw || 'lich-toa')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function handleExportTaskIcs(task, onError) {
  try {
    const ics = buildTaskIcs(task);
    const slug = sanitizeFileSlug(task.matterCode || task.title || task.id);
    downloadIcsFile(ics, `${slug}.ics`);
  } catch (err) {
    onError?.(err?.message || 'Không thể xuất file .ics.');
  }
}

function handleExportListIcs(tasks, filename, onError) {
  try {
    const ics = buildCalendarIcs(tasks);
    downloadIcsFile(ics, filename);
  } catch (err) {
    onError?.(err?.message || 'Không có sự kiện hợp lệ có ngày giờ để xuất .ics.');
  }
}

function TaskRow({ task, onToggleDone, onEdit, onDelete, onOpenMatter, onError }) {
  const isDone = task.status === 'done';
  const bucket = classifyTaskBucket(task);
  const isOverdue = !isDone && bucket === 'overdue';
  const kindStyle = KIND_BADGE[task.kind] || KIND_BADGE.task;
  const priStyle = PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.normal;
  const dueText = formatVnDueDateTime(task.dueAt);

  return (
    <div
      className={`px-4 py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors ${
        isOverdue ? 'bg-[#FF3B30]/[0.03]' : isDone ? 'bg-[#F5F5F7]/60 opacity-80' : 'bg-white'
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <input
          type="checkbox"
          checked={isDone}
          aria-label={`Đánh dấu ${task.title}`}
          onChange={() => onToggleDone?.(task)}
          className="mt-1 w-4 h-4 rounded shrink-0 cursor-pointer accent-[#0F2144]"
        />
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="px-2 py-0.5 rounded-[5px] text-[11px] font-semibold"
              style={{ backgroundColor: kindStyle.bg, color: kindStyle.color }}
            >
              {TASK_KIND_LABELS[task.kind] || task.kind}
            </span>
            {task.priority && task.priority !== 'normal' && (
              <span
                className="px-2 py-0.5 rounded-[5px] text-[11px] font-semibold"
                style={{ backgroundColor: priStyle.bg, color: priStyle.color }}
              >
                {TASK_PRIORITY_LABELS[task.priority] || task.priority}
              </span>
            )}
            {task.matterCode && (
              onOpenMatter && task.matterId ? (
                <button
                  type="button"
                  onClick={() => onOpenMatter(task.matterId)}
                  className="px-2 py-0.5 rounded-[5px] bg-[#0F2144]/10 hover:bg-[#0F2144]/15 text-[#0F2144] text-[11px] font-semibold tabular-nums"
                >
                  {task.matterCode}
                </button>
              ) : (
                <span className="px-2 py-0.5 rounded-[5px] bg-[#0F2144]/10 text-[#0F2144] text-[11px] font-semibold tabular-nums">
                  {task.matterCode}
                </span>
              )
            )}
            <span
              className={`text-[14px] font-semibold text-[#1D1D1F] ${
                isDone ? 'line-through text-[#6E6E73]' : ''
              }`}
            >
              {task.title}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#6E6E73]">
            {dueText && (
              <span
                className={`font-medium tabular-nums ${
                  isOverdue ? 'text-[#B42318] font-semibold' : 'text-[#1D1D1F]'
                }`}
              >
                {isOverdue ? 'Quá hạn · ' : ''}
                {dueText}
              </span>
            )}
            {!dueText && <span>Chưa ấn định ngày</span>}
            {task.location && <span>Địa điểm: {task.location}</span>}
            {task.assignee && <span>Phụ trách: {task.assignee}</span>}
          </div>

          {task.notes && <p className="text-[12px] text-[#6E6E73] line-clamp-2">{task.notes}</p>}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 pl-7 sm:pl-0">
        {dueText && (
          <button
            type="button"
            title="Xuất file .ics cho Apple Calendar / Google Calendar"
            onClick={() => handleExportTaskIcs(task, onError)}
            className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#0F2144] text-[11px] font-semibold"
          >
            .ics
          </button>
        )}
        <button
          type="button"
          onClick={() => onEdit?.(task)}
          className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] text-[11px] font-medium"
        >
          Sửa
        </button>
        <button
          type="button"
          onClick={() => onDelete?.(task)}
          className="px-2.5 py-1 rounded-[7px] border border-[#FF3B30]/25 text-[#B42318] hover:bg-[#FF3B30]/10 text-[11px] font-medium"
        >
          Xóa
        </button>
      </div>
    </div>
  );
}

function TaskFormModal({
  initialTask = null,
  matters = [],
  lockedMatter = null,
  presetDateKey = '',
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialTask?.id);
  const firstMatter = lockedMatter || matters.find((m) => m.id === initialTask?.matterId) || null;
  const [form, setForm] = useState({
    matterId: lockedMatter?.id || initialTask?.matterId || '',
    matterCode: lockedMatter?.matterCode || initialTask?.matterCode || '',
    title: initialTask?.title || '',
    kind: initialTask?.kind || (presetDateKey ? 'hearing' : 'task'),
    dueAt:
      toDatetimeLocalInput(initialTask?.dueAt) ||
      defaultDueInputForDateKey(presetDateKey) ||
      '',
    location: initialTask?.location || firstMatter?.courtName || '',
    assignee: initialTask?.assignee || firstMatter?.assignedLawyer || 'LS. Võ Văn Hoà',
    priority: initialTask?.priority || 'high',
    status: initialTask?.status || 'todo',
    notes: initialTask?.notes || '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleMatterChange = (matterId) => {
    const picked = matters.find((m) => m.id === matterId);
    setForm((prev) => ({
      ...prev,
      matterId: picked?.id || '',
      matterCode: picked?.matterCode || '',
      location: prev.location || picked?.courtName || '',
      assignee: prev.assignee || picked?.assignedLawyer || 'LS. Võ Văn Hoà',
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await onSubmit({ ...form });
      if (res?.ok === false) {
        setError(res.error || 'Không thể lưu công việc.');
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSave}
        className="w-full max-w-xl rounded-[16px] bg-white border border-black/[0.1] shadow-2xl p-5 space-y-4 text-[13px]"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#1D1D1F]">
            {isEditing ? 'Cập nhật công việc / Lịch tòa' : 'Thêm công việc / Lịch phiên tòa'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 rounded text-[#6E6E73] hover:text-[#1D1D1F]"
          >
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
              <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Gắn với Vụ việc</label>
              <select
                value={form.matterId}
                onChange={(e) => handleMatterChange(e.target.value)}
                className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
              >
                <option value="">-- Việc chung của văn phòng --</option>
                {matters.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.matterCode} · {m.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Tiêu đề *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="VD: Phiên tòa sơ thẩm / Hạn nộp bản tự khai..."
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Phân loại *</label>
            <select
              value={form.kind}
              onChange={(e) => setForm((p) => ({ ...p, kind: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            >
              {TASK_KINDS.map((k) => (
                <option key={k} value={k}>
                  {TASK_KIND_LABELS[k]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">
              Ngày giờ {form.kind !== 'task' ? '*' : '(tùy chọn)'}
            </label>
            <input
              type="datetime-local"
              required={form.kind !== 'task'}
              value={form.dueAt}
              onChange={(e) => setForm((p) => ({ ...p, dueAt: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Tòa án / Địa điểm</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              placeholder="VD: Phòng 03, TAND TP. Thủ Đức"
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Người phụ trách</label>
            <input
              type="text"
              value={form.assignee}
              onChange={(e) => setForm((p) => ({ ...p, assignee: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Mức độ ưu tiên</label>
            <select
              value={form.priority}
              onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            >
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {TASK_PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Trạng thái</label>
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
            >
              <option value="todo">Chưa xong</option>
              <option value="done">Đã hoàn tất</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[#6E6E73] mb-1">Ghi chú chuẩn bị</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Hồ sơ bản gốc cần mang theo, giấy giới thiệu, người tham dự..."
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
            disabled={submitting}
            className="px-4 py-1.5 rounded-[8px] bg-[#0F2144] text-white font-medium disabled:opacity-50"
          >
            {submitting ? 'Đang lưu…' : isEditing ? 'Lưu thay đổi' : 'Lưu lịch / Việc'}
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * Embedded Tasks & Court Schedule panel inside ClioMatterDetail's "Công việc & Lịch" tab.
 */
export function MatterTasksPanel({
  matter,
  tasks = [],
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}) {
  const [form, setForm] = useState({
    title: '',
    kind: 'hearing',
    dueAt: '',
    location: matter?.courtName || '',
    assignee: matter?.assignedLawyer || 'LS. Võ Văn Hoà',
    priority: 'high',
    notes: '',
  });
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const matterTasks = useMemo(() => {
    const scoped = (tasks || []).filter((t) => t.matterId === matter.id);
    const p = partitionTasksForCalendar(scoped);
    return [...p.overdue, ...p.today, ...p.next7days, ...p.later, ...p.done];
  }, [tasks, matter.id]);

  const datedMatterTasks = useMemo(
    () => matterTasks.filter((t) => Boolean(parseVnDateTime(t.dueAt))),
    [matterTasks]
  );

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (saving || !onCreateTask) return;
    setSaving(true);
    setError('');
    try {
      const res = await onCreateTask({
        matterId: matter.id,
        matterCode: matter.matterCode || '',
        ...form,
        status: 'todo',
      });
      if (res?.ok === false) {
        setError(res.error || 'Không thể tạo công việc.');
      } else {
        setForm((prev) => ({
          ...prev,
          title: '',
          dueAt: '',
          notes: '',
        }));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-4">
      <form onSubmit={handleQuickAdd} className="rounded-[14px] bg-white border border-black/[0.08] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[14px] font-semibold text-[#1D1D1F]">
            Thêm công việc / Lịch tòa cho {matter.matterCode}
          </h3>
          {datedMatterTasks.length > 0 && (
            <button
              type="button"
              onClick={() =>
                handleExportListIcs(
                  datedMatterTasks,
                  `lich-${sanitizeFileSlug(matter.matterCode)}.ics`,
                  setError
                )
              }
              className="px-3 py-1 rounded-[7px] border border-black/[0.12] bg-[#F5F5F7] hover:bg-black/[0.08] text-[#0F2144] text-[12px] font-semibold"
            >
              Xuất lịch vụ việc (.ics)
            </button>
          )}
        </div>

        {error && (
          <div role="alert" className="p-2.5 rounded-[8px] bg-[#FF3B30]/10 text-[#B42318] text-[12px]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[13px]">
          <input
            required
            type="text"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Tiêu đề lịch tòa / Việc cần làm *"
            className="sm:col-span-2 px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
          />
          <select
            value={form.kind}
            onChange={(e) => setForm((p) => ({ ...p, kind: e.target.value }))}
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
          >
            {TASK_KINDS.map((k) => (
              <option key={k} value={k}>
                {TASK_KIND_LABELS[k]}
              </option>
            ))}
          </select>
          <input
            type="datetime-local"
            required={form.kind !== 'task'}
            value={form.dueAt}
            onChange={(e) => setForm((p) => ({ ...p, dueAt: e.target.value }))}
            aria-label="Ngày giờ đến hạn"
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F] tabular-nums"
          />
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
            placeholder="Tòa án / Địa điểm"
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
          />
          <input
            type="text"
            value={form.assignee}
            onChange={(e) => setForm((p) => ({ ...p, assignee: e.target.value }))}
            placeholder="Người phụ trách"
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
          />
          <select
            value={form.priority}
            onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
          >
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                Ưu tiên: {TASK_PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={saving}
            className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[12px] font-medium disabled:opacity-50"
          >
            {saving ? 'Đang lưu…' : '+ Thêm việc / Lịch'}
          </button>
        </div>
      </form>

      <div className="rounded-[14px] bg-white border border-black/[0.08] overflow-hidden divide-y divide-black/[0.06]">
        {matterTasks.length === 0 ? (
          <p className="p-5 text-[12px] text-[#6E6E73]">
            Chưa có công việc hay lịch phiên tòa nào gắn với vụ việc này.
          </p>
        ) : (
          matterTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggleDone={(item) =>
                onUpdateTask?.(item.id, { status: item.status === 'done' ? 'todo' : 'done' })
              }
              onEdit={(item) => setEditingTask(item)}
              onDelete={async (item) => {
                if (!window.confirm(`Xóa "${item.title}"?`)) return;
                await onDeleteTask?.(item.id);
              }}
              onError={setError}
            />
          ))
        )}
      </div>

      {editingTask && (
        <TaskFormModal
          initialTask={editingTask}
          lockedMatter={matter}
          onClose={() => setEditingTask(null)}
          onSubmit={(payload) => onUpdateTask(editingTask.id, payload)}
        />
      )}
    </div>
  );
}

/**
 * Firm-wide Clio Calendar & Tasks View ("Lịch & Việc").
 */
export default function ClioCalendarView({
  tasks = [],
  matters = [],
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onOpenMatter,
}) {
  const nowVn = new Date(Date.now() + VN_OFFSET_MS);
  const [bucketTab, setBucketTab] = useState('next7days'); // 'overdue' | 'today' | 'next7days' | 'month' | 'all'
  const [kindFilter, setKindFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [monthCursor, setMonthCursor] = useState({
    year: nowVn.getUTCFullYear(),
    month: nowVn.getUTCMonth() + 1,
  });
  const [modalState, setModalState] = useState(null); // { mode: 'create' | 'edit', task?, dateKey? }
  const [errorMsg, setErrorMsg] = useState('');

  const filteredTasks = useMemo(() => {
    const q = normalizeSearchText(query);
    return (tasks || []).filter((t) => {
      if (kindFilter !== 'all' && t.kind !== kindFilter) return false;
      if (!q) return true;
      const hay = normalizeSearchText(
        [t.matterCode, t.title, t.location, t.assignee, t.notes].join(' ')
      );
      return hay.includes(q);
    });
  }, [tasks, kindFilter, query]);

  const partitioned = useMemo(() => partitionTasksForCalendar(filteredTasks), [filteredTasks]);

  const visibleList = useMemo(() => {
    if (bucketTab === 'overdue') return partitioned.overdue;
    if (bucketTab === 'today') return partitioned.today;
    if (bucketTab === 'next7days') return [...partitioned.today, ...partitioned.next7days];
    return [
      ...partitioned.overdue,
      ...partitioned.today,
      ...partitioned.next7days,
      ...partitioned.later,
      ...partitioned.done,
    ];
  }, [bucketTab, partitioned]);

  const monthCells = useMemo(
    () => buildMonthCalendarGrid(filteredTasks, monthCursor.year, monthCursor.month),
    [filteredTasks, monthCursor.year, monthCursor.month]
  );

  const todayKey = `${nowVn.getUTCFullYear()}-${pad2(nowVn.getUTCMonth() + 1)}-${pad2(nowVn.getUTCDate())}`;

  const datedForExport = useMemo(() => {
    const source = bucketTab === 'month' ? filteredTasks : visibleList;
    return source.filter((t) => Boolean(parseVnDateTime(t.dueAt)));
  }, [bucketTab, filteredTasks, visibleList]);

  const shiftMonth = (delta) => {
    setMonthCursor((prev) => {
      const next = new Date(Date.UTC(prev.year, prev.month - 1 + delta, 1));
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() + 1 };
    });
  };

  const tabDefs = [
    { id: 'overdue', label: 'Quá hạn', count: partitioned.overdue.length, danger: true },
    { id: 'today', label: 'Hôm nay', count: partitioned.today.length },
    {
      id: 'next7days',
      label: '7 ngày tới',
      count: partitioned.today.length + partitioned.next7days.length,
    },
    { id: 'month', label: 'Lịch tháng', count: null },
    { id: 'all', label: 'Tất cả / Đã xong', count: filteredTasks.length },
  ];

  return (
    <div className="h-full overflow-y-auto p-5 space-y-4">
      {errorMsg && (
        <div
          role="alert"
          className="px-4 py-2.5 rounded-[10px] bg-[#FF3B30]/10 border border-[#FF3B30]/20 text-[#B42318] text-[12px] flex items-center justify-between gap-2"
        >
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} className="font-medium px-2">
            Đóng
          </button>
        </div>
      )}

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabDefs.map((tb) => {
            const active = bucketTab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                aria-pressed={active}
                onClick={() => setBucketTab(tb.id)}
                className={`px-3 py-1 rounded-full text-[12px] font-medium border transition-colors inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#0F2144] text-white border-[#0F2144]'
                    : tb.danger && tb.count > 0
                      ? 'bg-[#FF3B30]/10 text-[#B42318] border-[#FF3B30]/25'
                      : 'bg-white text-[#6E6E73] border-black/[0.1] hover:text-[#1D1D1F]'
                }`}
              >
                <span>{tb.label}</span>
                {typeof tb.count === 'number' && (
                  <span className="tabular-nums font-semibold">{tb.count}</span>
                )}
              </button>
            );
          })}

          <select
            aria-label="Lọc theo phân loại"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="ml-1 px-2.5 py-1 rounded-full border border-black/[0.1] bg-white text-[12px] text-[#1D1D1F]"
          >
            <option value="all">Mọi phân loại</option>
            {TASK_KINDS.map((k) => (
              <option key={k} value={k}>
                {TASK_KIND_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm lịch tòa, mã vụ việc, người làm..."
            className="w-56 px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[13px] text-[#1D1D1F]"
          />
          <button
            type="button"
            disabled={datedForExport.length === 0}
            onClick={() =>
              handleExportListIcs(
                datedForExport,
                `lich-hqvn-${bucketTab}.ics`,
                setErrorMsg
              )
            }
            className="px-3 py-1.5 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] disabled:opacity-40 text-[#0F2144] text-[12px] font-semibold"
          >
            Xuất lịch (.ics)
          </button>
          <button
            type="button"
            onClick={() => setModalState({ mode: 'create' })}
            className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium"
          >
            + Thêm việc / Lịch tòa
          </button>
        </div>
      </div>

      {/* Month Grid View */}
      {bucketTab === 'month' ? (
        <div className="rounded-[14px] bg-white border border-black/[0.08] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="px-4 py-3 border-b border-black/[0.08] flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#1D1D1F] tabular-nums">
              Tháng {pad2(monthCursor.month)}/{monthCursor.year}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[12px] font-medium"
              >
                ‹ Tháng trước
              </button>
              <button
                type="button"
                onClick={() =>
                  setMonthCursor({ year: nowVn.getUTCFullYear(), month: nowVn.getUTCMonth() + 1 })
                }
                className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[12px] font-medium"
              >
                Hôm nay
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="px-2.5 py-1 rounded-[7px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[12px] font-medium"
              >
                Tháng sau ›
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-black/[0.08] bg-[#F5F5F7] text-[11px] font-semibold text-[#6E6E73]">
            {MONTH_WEEKDAYS.map((wd) => (
              <div key={wd} className="py-2 px-2 text-center">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-black/[0.06]">
            {monthCells.map((cell) => {
              const isToday = cell.dateKey === todayKey;
              return (
                <div
                  key={cell.dateKey}
                  className={`min-h-[104px] p-1.5 flex flex-col gap-1 ${
                    cell.inMonth ? 'bg-white' : 'bg-[#F5F5F7]/70 text-[#6E6E73]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-6 h-6 rounded-full text-[11px] font-semibold flex items-center justify-center tabular-nums ${
                        isToday ? 'bg-[#0F2144] text-white' : ''
                      }`}
                    >
                      {cell.dayOfMonth}
                    </span>
                    <button
                      type="button"
                      title={`Thêm lịch ngày ${cell.dateKey}`}
                      onClick={() => setModalState({ mode: 'create', dateKey: cell.dateKey })}
                      className="w-5 h-5 rounded hover:bg-black/[0.06] text-[12px] text-[#6E6E73]"
                    >
                      +
                    </button>
                  </div>

                  <div className="space-y-1">
                    {cell.tasks.slice(0, 3).map((t) => {
                      const style = KIND_BADGE[t.kind] || KIND_BADGE.task;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setModalState({ mode: 'edit', task: t })}
                          className={`w-full text-left px-1.5 py-0.5 rounded-[5px] text-[11px] font-medium truncate ${
                            t.status === 'done' ? 'line-through opacity-60' : ''
                          }`}
                          style={{ backgroundColor: style.bg, color: style.color }}
                        >
                          {t.matterCode ? `${t.matterCode} · ` : ''}
                          {t.title}
                        </button>
                      );
                    })}
                    {cell.tasks.length > 3 && (
                      <p className="text-[10px] text-[#6E6E73] px-1">
                        +{cell.tasks.length - 3} lịch khác
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-[14px] bg-white border border-black/[0.08] overflow-hidden divide-y divide-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          {visibleList.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[#6E6E73] space-y-2">
              <p>Không có công việc hoặc lịch phiên tòa nào trong mục này.</p>
              <button
                type="button"
                onClick={() => setModalState({ mode: 'create' })}
                className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] text-white text-[12px] font-medium"
              >
                + Thêm việc / Lịch tòa
              </button>
            </div>
          ) : (
            visibleList.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggleDone={(item) =>
                  onUpdateTask?.(item.id, { status: item.status === 'done' ? 'todo' : 'done' })
                }
                onEdit={(item) => setModalState({ mode: 'edit', task: item })}
                onDelete={async (item) => {
                  if (!window.confirm(`Xóa "${item.title}"?`)) return;
                  await onDeleteTask?.(item.id);
                }}
                onOpenMatter={onOpenMatter}
                onError={setErrorMsg}
              />
            ))
          )}
        </div>
      )}

      {modalState && (
        <TaskFormModal
          initialTask={modalState.mode === 'edit' ? modalState.task : null}
          presetDateKey={modalState.dateKey || ''}
          matters={matters}
          onClose={() => setModalState(null)}
          onSubmit={(payload) =>
            modalState.mode === 'edit'
              ? onUpdateTask(modalState.task.id, payload)
              : onCreateTask(payload)
          }
        />
      )}
    </div>
  );
}
