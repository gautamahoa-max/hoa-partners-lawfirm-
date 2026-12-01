import { normalizePhone } from './security.js';
import { normalizeSearchText } from './feeFilter.js';
import {
  OFFLINE_MANUAL_SOURCES,
  isOfflineManualSource,
  formatConsultationSource,
  deriveFallbackConsentNumber,
} from './formatters.js';

export const CRM_STATUSES = ['new', 'contacted', 'in_progress', 'completed'];
export const CRM_PRIORITIES = ['urgent', 'high', 'normal', 'low'];
export const CRM_CONFLICT_STATES = ['pending', 'clear', 'conflict'];
export const CRM_PRACTICE_AREAS = [
  'litigation',
  'real-estate',
  'inheritance',
  'contract',
  'family',
  'tort',
];

const STATUS_SET = new Set(CRM_STATUSES);
const PRIORITY_SET = new Set(CRM_PRIORITIES);
const CONFLICT_SET = new Set(CRM_CONFLICT_STATES);
const PRACTICE_AREA_SET = new Set(CRM_PRACTICE_AREAS);
const SEVEN_DAYS_MS = 7 * 86400000;

/**
 * Convert a Firestore Timestamp, seconds object, ISO string, or Date into a valid Date or null.
 */
export function toDate(ts) {
  if (!ts) return null;
  if (typeof ts?.toDate === 'function') {
    const converted = ts.toDate();
    return converted instanceof Date && !Number.isNaN(converted.getTime()) ? converted : null;
  }
  if (typeof ts === 'object' && typeof ts.seconds === 'number') {
    const d = new Date(ts.seconds * 1000);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = ts instanceof Date ? new Date(ts.getTime()) : new Date(ts);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Resolve normalized consultation pipeline status, defaulting unknown/empty values to 'new'.
 */
export function getStatus(item) {
  const status = item?.status;
  return STATUS_SET.has(status) ? status : 'new';
}

/**
 * Resolve normalized consultation priority, defaulting unknown/empty values to 'normal'.
 */
export function getPriority(item) {
  const priority = item?.priority;
  return PRIORITY_SET.has(priority) ? priority : 'normal';
}

/**
 * Resolve conflict-of-interest check state, defaulting unknown/empty values to 'pending'.
 */
export function getConflictCheck(item) {
  const state = item?.conflictCheck;
  return CONFLICT_SET.has(state) ? state : 'pending';
}

/**
 * Return true when nextActionAt is scheduled in the past and the case is not yet completed.
 */
export function isActionOverdue(item, now = new Date()) {
  if (getStatus(item) === 'completed') return false;
  const due = toDate(item?.nextActionAt);
  if (!due) return false;
  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  return due.getTime() < nowMs;
}

/**
 * Map a raw intake source identifier to its CRM channel group ('web', 'zalo', 'hotline', 'office').
 */
export function getSourceGroup(source) {
  return OFFLINE_MANUAL_SOURCES.includes(source) ? source : 'web';
}

/**
 * Count normalized phone occurrences across all inquiries for duplicate detection.
 */
export function buildPhoneCounts(inquiries = []) {
  const counts = new Map();
  for (const row of inquiries || []) {
    const norm = normalizePhone(row?.phone);
    if (norm) {
      counts.set(norm, (counts.get(norm) || 0) + 1);
    }
  }
  return counts;
}

/**
 * Return true when an online web inquiry lacks recorded PDPL consent proof.
 */
export function hasMissingConsent(item) {
  return !item?.consentVersion && !isOfflineManualSource(item?.source);
}

/**
 * Filter inquiries by smart sidebar list or KPI drill-down ID.
 */
export function filterBySmartList(items = [], listId = 'all', phoneCounts = new Map(), now = new Date()) {
  const list = items || [];
  if (!listId || listId === 'all') return list;
  if (STATUS_SET.has(listId)) {
    return list.filter((item) => getStatus(item) === listId);
  }
  if (listId.startsWith('source:')) {
    const group = listId.slice('source:'.length);
    if (group === 'web' || OFFLINE_MANUAL_SOURCES.includes(group)) {
      return list.filter((item) => getSourceGroup(item?.source) === group);
    }
    return list;
  }
  if (listId.startsWith('practice:')) {
    const area = listId.slice('practice:'.length);
    if (area === 'unclassified') {
      return list.filter((item) => !PRACTICE_AREA_SET.has(item?.practiceArea));
    }
    if (PRACTICE_AREA_SET.has(area)) {
      return list.filter((item) => item?.practiceArea === area);
    }
    return list;
  }
  if (listId === 'duplicates') {
    return list.filter((item) => {
      const norm = normalizePhone(item?.phone);
      return norm && (phoneCounts.get(norm) || 0) > 1;
    });
  }
  if (listId === 'missing_consent') {
    return list.filter((item) => hasMissingConsent(item));
  }
  if (listId === 'high_priority') {
    return list.filter((item) => {
      const p = getPriority(item);
      return p === 'urgent' || p === 'high';
    });
  }
  if (listId === 'scheduled') {
    return list.filter((item) => getStatus(item) !== 'completed' && toDate(item?.nextActionAt) !== null);
  }
  if (listId === 'overdue') {
    return list.filter((item) => isActionOverdue(item, now));
  }
  if (listId === 'conflict_issue') {
    return list.filter((item) => getConflictCheck(item) === 'conflict');
  }
  if (listId === 'conflict_pending') {
    return list.filter((item) => getStatus(item) !== 'new' && getConflictCheck(item) === 'pending');
  }
  if (listId === 'urgent_uncontacted') {
    return list.filter((item) => {
      const p = getPriority(item);
      return getStatus(item) === 'new' && (p === 'urgent' || p === 'high');
    });
  }
  if (listId === 'responded') {
    return list.filter((item) => getStatus(item) !== 'new');
  }
  return list;
}

/**
 * Check whether an inquiry matches a Vietnamese diacritic-insensitive text or phone query.
 */
export function matchesInquiry(item, query, allInquiries = []) {
  const rawQuery = String(query || '').trim();
  const normQuery = normalizeSearchText(rawQuery);
  if (!normQuery) return true;

  const phoneDigitsQuery = normalizePhone(rawQuery);
  if (phoneDigitsQuery.length >= 3 && normalizePhone(item?.phone).includes(phoneDigitsQuery)) {
    return true;
  }
  if ((item?.phone || '').includes(rawQuery)) {
    return true;
  }

  const haystacks = [
    item?.fullName,
    item?.email,
    item?.service,
    item?.practiceArea,
    item?.notes,
    item?.lawyerNotes,
    item?.nextActionNote,
    item?.conflictNotes,
    item?.consentVersion,
    formatConsultationSource(item?.source),
    deriveFallbackConsentNumber(item, allInquiries),
  ];

  return haystacks.some((val) => normalizeSearchText(val).includes(normQuery));
}

/**
 * Group inquiries into the 4 ordered CRM pipeline columns while preserving input order.
 */
export function groupByStatus(items = []) {
  const buckets = {
    new: [],
    contacted: [],
    in_progress: [],
    completed: [],
  };
  for (const item of items || []) {
    buckets[getStatus(item)].push(item);
  }
  return buckets;
}

/**
 * Compute summary CRM metrics across total, pending, 7-day intake, and completion rate.
 */
export function computeCrmMetrics(inquiries = [], now = new Date()) {
  const list = inquiries || [];
  const total = list.length;
  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();

  let pending = 0;
  let completed = 0;
  let last7Days = 0;

  for (const item of list) {
    const status = getStatus(item);
    if (status === 'new') pending += 1;
    if (status === 'completed') completed += 1;

    const created = toDate(item?.createdAt);
    if (created) {
      const ageMs = nowMs - created.getTime();
      if (ageMs >= 0 && ageMs <= SEVEN_DAYS_MS) {
        last7Days += 1;
      }
    }
  }

  return {
    total,
    pending,
    last7Days,
    completionRate: total ? Math.round((completed / total) * 100) : 0,
  };
}

/**
 * Build reverse-chronological activity events from an inquiry's audit timestamps.
 */
export function buildActivityTimeline(item) {
  if (!item) return [];
  const events = [
    {
      type: 'received',
      date: toDate(item.createdAt),
      label: 'Tiếp nhận hồ sơ',
      detail: formatConsultationSource(item.source),
    },
    {
      type: 'consent',
      date: toDate(item.consentAcceptedAt),
      label: 'Xác nhận thư chấp thuận',
      detail: item.consentVersion || '',
    },
    {
      type: 'updated',
      date: toDate(item.updatedAt),
      label: 'Cập nhật gần nhất',
      detail: item.updatedBy || '',
    },
  ];

  return events
    .filter((ev) => ev.date !== null)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

/**
 * Format a timestamp into concise Vietnamese relative time or dd/mm/yyyy after 7 days.
 */
export function formatRelativeTimeVi(input, now = new Date()) {
  const date = toDate(input);
  if (!date) return '';
  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  const diffSec = Math.floor((nowMs - date.getTime()) / 1000);

  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} ngày trước`;
  return date.toLocaleDateString('vi-VN');
}

/**
 * Find other consultation records sharing the same normalized phone number.
 */
export function findRelatedInquiries(item, inquiries = []) {
  const targetPhone = normalizePhone(item?.phone);
  if (!targetPhone) return [];
  return (inquiries || []).filter(
    (other) => other?.id !== item?.id && normalizePhone(other?.phone) === targetPhone
  );
}

/**
 * Filter active scheduled cases and sort ascending from earliest/overdue to latest due date.
 */
export function sortScheduledInquiries(items = []) {
  return (items || [])
    .filter((item) => getStatus(item) !== 'completed' && toDate(item?.nextActionAt) !== null)
    .sort((a, b) => toDate(a.nextActionAt).getTime() - toDate(b.nextActionAt).getTime());
}

/**
 * Count attention-needed flags and unique cases matching at least one attention rule.
 */
export function countAttentionItems(inquiries = [], phoneCounts = new Map()) {
  let highPriority = 0;
  let duplicates = 0;
  let missingConsent = 0;
  let total = 0;

  for (const item of inquiries || []) {
    const p = getPriority(item);
    const isHigh = p === 'urgent' || p === 'high';
    const norm = normalizePhone(item?.phone);
    const isDup = Boolean(norm && (phoneCounts.get(norm) || 0) > 1);
    const isMissing = hasMissingConsent(item);

    if (isHigh) highPriority += 1;
    if (isDup) duplicates += 1;
    if (isMissing) missingConsent += 1;
    if (isHigh || isDup || isMissing) total += 1;
  }

  return { highPriority, duplicates, missingConsent, total };
}
