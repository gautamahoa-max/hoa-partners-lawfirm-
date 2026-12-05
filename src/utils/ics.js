import { toDate } from './crm.js';

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const KIND_DURATION_MINUTES = {
  hearing: 120,
  meeting: 60,
  deadline: 30,
  task: 30,
};
const KIND_LABELS_VI = {
  hearing: 'Phiên tòa / Làm việc',
  deadline: 'Hạn chót / Thời hiệu',
  meeting: 'Họp khách hàng',
  task: 'Công việc',
};

function icsValidationError(message) {
  const err = new Error(message);
  err.code = 'validation/invalid-input';
  return err;
}

/**
 * Parse task dueAt into a Date, interpreting bare VN local dates/datetimes as GMT+7.
 */
export function parseVnDateTime(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return new Date(`${trimmed}T09:00:00+07:00`);
    }
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(trimmed)) {
      return new Date(`${trimmed}+07:00`);
    }
  }
  return toDate(value);
}

/**
 * Escape special characters per RFC 5545 TEXT values (\, ;, ,, newlines).
 */
export function escapeIcsText(value) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

/**
 * Format a timestamp into Vietnam GMT+7 wall-clock local time (`YYYYMMDDTHHMMSS`).
 */
export function formatVnIcsLocalDateTime(value) {
  const d = parseVnDateTime(value);
  if (!d) {
    throw icsValidationError('Ngày giờ sự kiện lịch không hợp lệ.');
  }
  const vn = new Date(d.getTime() + VN_OFFSET_MS);
  return (
    `${vn.getUTCFullYear()}${pad2(vn.getUTCMonth() + 1)}${pad2(vn.getUTCDate())}` +
    `T${pad2(vn.getUTCHours())}${pad2(vn.getUTCMinutes())}${pad2(vn.getUTCSeconds())}`
  );
}

function formatUtcStamp(value) {
  const d = value instanceof Date && !Number.isNaN(value.getTime()) ? value : new Date();
  return (
    `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}` +
    `T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`
  );
}

const VTIMEZONE_VN = [
  'BEGIN:VTIMEZONE',
  'TZID:Asia/Ho_Chi_Minh',
  'X-LIC-LOCATION:Asia/Ho_Chi_Minh',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0700',
  'TZOFFSETTO:+0700',
  'TZNAME:ICT',
  'DTSTART:19700101T000000',
  'END:STANDARD',
  'END:VTIMEZONE',
];

function buildVEventLines(task, dtStamp) {
  const startDate = parseVnDateTime(task?.dueAt);
  if (!startDate) return null;

  const durationMin = KIND_DURATION_MINUTES[task?.kind] || 30;
  const endDate = new Date(startDate.getTime() + durationMin * 60 * 1000);
  const dtStart = formatVnIcsLocalDateTime(startDate);
  const dtEnd = formatVnIcsLocalDateTime(endDate);

  const summaryRaw = task.matterCode
    ? `[${task.matterCode}] ${task.title || 'Công việc pháp lý'}`
    : task.title || 'Công việc pháp lý';

  const descParts = [
    KIND_LABELS_VI[task.kind] ? `Phân loại: ${KIND_LABELS_VI[task.kind]}` : '',
    task.assignee ? `Phụ trách: ${task.assignee}` : '',
    task.notes ? String(task.notes).trim() : '',
  ].filter(Boolean);

  const uidBase = String(task.id || `${dtStart}-${task.matterCode || 'hqvn'}`).replace(/[^a-zA-Z0-9_-]/g, '');
  const trigger = task.kind === 'hearing' || task.kind === 'deadline' ? '-P1D' : '-PT30M';

  const lines = [
    'BEGIN:VEVENT',
    `UID:hqvn-task-${uidBase}@hoabestrong.com`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=Asia/Ho_Chi_Minh:${dtStart}`,
    `DTEND;TZID=Asia/Ho_Chi_Minh:${dtEnd}`,
    `SUMMARY:${escapeIcsText(summaryRaw)}`,
  ];

  if (task.location) {
    lines.push(`LOCATION:${escapeIcsText(task.location)}`);
  }
  if (descParts.length > 0) {
    lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
  }
  if (task.status === 'done') {
    lines.push('STATUS:COMPLETED');
  } else {
    lines.push('STATUS:CONFIRMED');
  }

  lines.push(
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(summaryRaw)}`,
    `TRIGGER:${trigger}`,
    'END:VALARM',
    'END:VEVENT'
  );
  return lines;
}

/**
 * Build an RFC 5545 VCALENDAR string for a list of scheduled tasks.
 */
export function buildCalendarIcs(tasks = [], { now = new Date(), calendarName = 'HQVN Legal CRM' } = {}) {
  const dtStamp = formatUtcStamp(now);
  const eventBlocks = [];
  for (const task of tasks || []) {
    const block = buildVEventLines(task, dtStamp);
    if (block) eventBlocks.push(...block);
  }
  if (eventBlocks.length === 0) {
    throw icsValidationError('Không có sự kiện nào có ngày giờ để xuất file .ics.');
  }

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hoa Quyen Law Firm//HQVN Legal CRM//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
    'X-WR-TIMEZONE:Asia/Ho_Chi_Minh',
    ...VTIMEZONE_VN,
    ...eventBlocks,
    'END:VCALENDAR',
    '',
  ];
  return lines.join('\r\n');
}

/**
 * Build an RFC 5545 VCALENDAR string for a single task/hearing.
 */
export function buildTaskIcs(task, options = {}) {
  if (!task || !parseVnDateTime(task.dueAt)) {
    throw icsValidationError('Công việc chưa có ngày giờ hợp lệ để xuất .ics.');
  }
  return buildCalendarIcs([task], options);
}

/**
 * Trigger a browser download for a `.ics` calendar string.
 */
export function downloadIcsFile(icsContent, filename = 'lich-toa-hqvn.ics') {
  if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return;
  }
  const safeName = String(filename || 'lich-toa-hqvn.ics').endsWith('.ics')
    ? String(filename || 'lich-toa-hqvn.ics')
    : `${filename}.ics`;
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
