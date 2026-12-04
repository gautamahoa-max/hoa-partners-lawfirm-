import {
  CRM_STATUSES,
  CRM_PRACTICE_AREAS,
  getStatus,
  getPriority,
  getConflictCheck,
  isActionOverdue,
  toDate,
  getSourceGroup,
  buildPhoneCounts,
  hasMissingConsent,
  sortScheduledInquiries,
  isRetentionExpired,
  getOutstandingBalance,
  hasUnpaidBalance,
} from './crm.js';
import { isOfflineManualSource } from './formatters.js';
import { normalizePhone } from './security.js';
import {
  STATUS_META,
  PRACTICE_AREA_LABELS,
  SOURCE_GROUP_LABELS,
} from '../components/crm/crmTheme.js';

export const KPI_PERIODS = ['7d', '30d', '90d', 'all'];

export const KPI_PERIOD_LABELS = {
  '7d': '7 ngày',
  '30d': '30 ngày',
  '90d': 'Quý',
  all: 'Tất cả',
};

export const KPI_TARGETS_STORAGE_KEY = 'hpl_crm_kpi_targets_v1';

export const DEFAULT_KPI_TARGETS = {
  monthlyIntake: 20,
  responseRate: 85,
  completionRate: 40,
  slaOnTimeRate: 90,
  pdplComplianceRate: 100,
  conflictClearRate: 100,
};

const SOURCE_ORDER = ['web', 'zalo', 'hotline', 'office'];
const SOURCE_COLORS = {
  web: 'var(--crm-source-web, #0F2144)',
  zalo: '#0A84FF',
  hotline: '#30D158',
  office: '#FF9F0A',
};

const DAY_MS = 86400000;
const PERIOD_DAYS = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

function clampInt(val, min, max, fallback) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/**
 * Clamp and validate editable KPI targets so invalid/out-of-range inputs cannot corrupt charts.
 */
export function sanitizeKpiTargets(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    monthlyIntake: clampInt(src.monthlyIntake, 1, 10000, DEFAULT_KPI_TARGETS.monthlyIntake),
    responseRate: clampInt(src.responseRate, 1, 100, DEFAULT_KPI_TARGETS.responseRate),
    completionRate: clampInt(src.completionRate, 1, 100, DEFAULT_KPI_TARGETS.completionRate),
    slaOnTimeRate: clampInt(src.slaOnTimeRate, 1, 100, DEFAULT_KPI_TARGETS.slaOnTimeRate),
    pdplComplianceRate: clampInt(src.pdplComplianceRate, 1, 100, DEFAULT_KPI_TARGETS.pdplComplianceRate),
    conflictClearRate: clampInt(src.conflictClearRate, 1, 100, DEFAULT_KPI_TARGETS.conflictClearRate),
  };
}

/**
 * Load KPI targets from localStorage safely, falling back to firm defaults.
 */
export function loadKpiTargets(storage) {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) return { ...DEFAULT_KPI_TARGETS };
  try {
    const raw = store.getItem(KPI_TARGETS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_KPI_TARGETS };
    return sanitizeKpiTargets(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_KPI_TARGETS };
  }
}

/**
 * Persist validated KPI targets to localStorage safely.
 */
export function saveKpiTargets(targets, storage) {
  const clean = sanitizeKpiTargets(targets);
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) return clean;
  try {
    store.setItem(KPI_TARGETS_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
  return clean;
}

/**
 * Scale monthly intake target proportionally for 7d/30d/90d windows (null for cumulative 'all').
 */
export function scaleIntakeTarget(monthlyIntake, period) {
  const cleanMonthly = clampInt(monthlyIntake, 1, 10000, DEFAULT_KPI_TARGETS.monthlyIntake);
  if (period === '7d') return Math.max(1, Math.round((cleanMonthly * 7) / 30));
  if (period === '30d') return cleanMonthly;
  if (period === '90d') return cleanMonthly * 3;
  return null;
}

/**
 * Map target achievement percentage into semantic health bands per KPI Dashboard Design rules.
 */
export function classifyKpiHealth(achievementPct) {
  if (achievementPct === null || achievementPct === undefined || Number.isNaN(achievementPct)) {
    return 'neutral';
  }
  if (achievementPct >= 100) return 'green';
  if (achievementPct >= 60) return 'amber';
  return 'red';
}

function getHealthBadgeLabel(health) {
  if (health === 'green') return 'Đạt chỉ tiêu';
  if (health === 'amber') return 'Theo dõi';
  if (health === 'red') return 'Cần xử lý';
  return 'Chưa phát sinh';
}

/**
 * Resolve consistent Vietnamese titles for sidebar lists and KPI drill-down filter targets.
 */
export function resolveDrillListLabel(listId) {
  if (!listId || listId === 'all') return 'Tất cả hồ sơ';
  if (STATUS_META[listId]) return STATUS_META[listId].label;
  if (listId.startsWith('source:')) {
    const key = listId.slice('source:'.length);
    return `Nguồn ${SOURCE_GROUP_LABELS[key] || key}`;
  }
  if (listId.startsWith('practice:')) {
    const key = listId.slice('practice:'.length);
    if (key === 'unclassified') return 'Chưa phân loại mảng hành nghề';
    return `Mảng ${PRACTICE_AREA_LABELS[key] || key}`;
  }
  if (listId === 'duplicates') return 'Hồ sơ trùng SĐT';
  if (listId === 'missing_consent') return 'Thiếu thư chấp thuận PDPL';
  if (listId === 'high_priority') return 'Ưu tiên cao & khẩn cấp';
  if (listId === 'scheduled') return 'Lịch hẹn & hạn xử lý';
  if (listId === 'overdue') return 'Lịch hẹn quá hạn SLA';
  if (listId === 'conflict_issue') return 'Hồ sơ có xung đột lợi ích';
  if (listId === 'conflict_pending') return 'Chưa kiểm tra xung đột';
  if (listId === 'urgent_uncontacted') return 'Khẩn cấp / ưu tiên chưa liên hệ';
  if (listId === 'responded') return 'Hồ sơ đã phản hồi';
  if (listId === 'retention_expired') return 'Quá hạn lưu 24 tháng (PDPL)';
  if (listId === 'unpaid_balance') return 'Còn công nợ chưa thu đủ';
  return 'Tất cả hồ sơ';
}

function startOfDay(date) {
  const d = new Date(date.getTime());
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date) {
  const d = new Date(date.getTime());
  d.setHours(23, 59, 59, 999);
  return d;
}

function formatDayMonth(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
}

function splitPeriods(inquiries, period, nowDate) {
  if (period === 'all') {
    return {
      currentItems: inquiries.slice(),
      prevItems: [],
      hasComparison: false,
      periodStart: null,
      periodEnd: nowDate,
    };
  }

  const days = PERIOD_DAYS[period] || 30;
  const endMs = endOfDay(nowDate).getTime();
  const startDay = startOfDay(nowDate);
  startDay.setDate(startDay.getDate() - (days - 1));
  const currentStartMs = startDay.getTime();
  const prevStartDay = new Date(startDay.getTime());
  prevStartDay.setDate(prevStartDay.getDate() - days);
  const prevStartMs = prevStartDay.getTime();

  const currentItems = [];
  const prevItems = [];

  for (const item of inquiries) {
    const created = toDate(item?.createdAt);
    if (!created) continue;
    const ms = created.getTime();
    if (ms >= currentStartMs && ms <= endMs) {
      currentItems.push(item);
    } else if (ms >= prevStartMs && ms < currentStartMs) {
      prevItems.push(item);
    }
  }

  return {
    currentItems,
    prevItems,
    hasComparison: true,
    periodStart: startDay,
    periodEnd: nowDate,
  };
}

function buildTrendSeries(currentItems, period, nowDate) {
  const buckets = [];

  if (period === '7d' || period === '30d' || period === '90d') {
    const totalDays = PERIOD_DAYS[period];
    const bucketSpan = period === '7d' ? 1 : period === '30d' ? 3 : 15;
    const numBuckets = Math.round(totalDays / bucketSpan);
    const rangeStart = startOfDay(nowDate);
    rangeStart.setDate(rangeStart.getDate() - (totalDays - 1));

    for (let idx = 0; idx < numBuckets; idx += 1) {
      const bStart = new Date(rangeStart.getTime() + idx * bucketSpan * DAY_MS);
      const bEnd = new Date(rangeStart.getTime() + (idx + 1) * bucketSpan * DAY_MS - 1);
      const rangeLabel =
        bucketSpan === 1
          ? formatDayMonth(bStart)
          : `${formatDayMonth(bStart)} - ${formatDayMonth(bEnd)}`;
      const shortLabel = bucketSpan === 1 ? formatDayMonth(bStart) : formatDayMonth(bStart);
      buckets.push({
        key: `${idx}`,
        startMs: bStart.getTime(),
        endMs: bEnd.getTime(),
        shortLabel,
        rangeLabel,
        count: 0,
      });
    }

    for (const item of currentItems) {
      const created = toDate(item?.createdAt);
      if (!created) continue;
      const ms = created.getTime();
      const bucket = buckets.find((b) => ms >= b.startMs && ms <= b.endMs);
      if (bucket) bucket.count += 1;
    }
  } else {
    // Group 'all' into up to the 12 most recent calendar months represented in data
    const countsByMonth = new Map();
    for (const item of currentItems) {
      const created = toDate(item?.createdAt);
      if (!created) continue;
      const year = created.getFullYear();
      const month = created.getMonth() + 1;
      const key = `${year}-${String(month).padStart(2, '0')}`;
      countsByMonth.set(key, (countsByMonth.get(key) || 0) + 1);
    }

    let sortedKeys = Array.from(countsByMonth.keys()).sort().slice(-12);
    if (sortedKeys.length === 0) {
      const curKey = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}`;
      sortedKeys = [curKey];
    }

    for (const key of sortedKeys) {
      const [year, month] = key.split('-');
      buckets.push({
        key,
        shortLabel: `${month}/${year.slice(-2)}`,
        rangeLabel: `Tháng ${month}/${year}`,
        count: countsByMonth.get(key) || 0,
      });
    }
  }

  const totalInPeriod = buckets.reduce((sum, b) => sum + b.count, 0);
  const averagePerBucket = buckets.length ? Number((totalInPeriod / buckets.length).toFixed(1)) : 0;
  const peakCount = buckets.reduce((max, b) => Math.max(max, b.count), 0);

  return {
    buckets,
    totalInPeriod,
    averagePerBucket,
    peakCount,
  };
}

function buildFunnelStages(currentItems) {
  const counts = { new: 0, contacted: 0, in_progress: 0, completed: 0 };
  for (const item of currentItems) {
    counts[getStatus(item)] += 1;
  }

  const total = currentItems.length;
  const reached = {
    new: total,
    contacted: counts.contacted + counts.in_progress + counts.completed,
    in_progress: counts.in_progress + counts.completed,
    completed: counts.completed,
  };

  return CRM_STATUSES.map((st, index) => {
    const prevReached = index === 0 ? total : reached[CRM_STATUSES[index - 1]];
    const stageReached = reached[st];
    const stepConversionPct =
      index === 0
        ? total > 0
          ? 100
          : 0
        : prevReached > 0
          ? Math.round((stageReached / prevReached) * 100)
          : 0;

    return {
      id: st,
      label: STATUS_META[st].label,
      dotColor: STATUS_META[st].dotColor,
      count: counts[st],
      reachedCount: stageReached,
      sharePct: total > 0 ? Math.round((counts[st] / total) * 100) : 0,
      reachPct: total > 0 ? Math.round((stageReached / total) * 100) : 0,
      stepConversionPct,
      drillListId: st,
    };
  });
}

function buildPracticeBreakdown(currentItems) {
  const counts = new Map();
  for (const area of CRM_PRACTICE_AREAS) {
    counts.set(area, 0);
  }
  let unclassified = 0;

  for (const item of currentItems) {
    if (CRM_PRACTICE_AREAS.includes(item?.practiceArea)) {
      counts.set(item.practiceArea, (counts.get(item.practiceArea) || 0) + 1);
    } else {
      unclassified += 1;
    }
  }

  const total = currentItems.length;
  const rows = CRM_PRACTICE_AREAS.map((area) => {
    const count = counts.get(area) || 0;
    return {
      id: area,
      label: PRACTICE_AREA_LABELS[area],
      count,
      sharePct: total > 0 ? Math.round((count / total) * 100) : 0,
      drillListId: `practice:${area}`,
    };
  });

  if (unclassified > 0) {
    rows.push({
      id: 'unclassified',
      label: 'Chưa phân loại',
      count: unclassified,
      sharePct: total > 0 ? Math.round((unclassified / total) * 100) : 0,
      drillListId: 'practice:unclassified',
    });
  }

  return rows.sort((a, b) => b.count - a.count);
}

function buildSourceBreakdown(currentItems) {
  const counts = { web: 0, zalo: 0, hotline: 0, office: 0 };
  for (const item of currentItems) {
    counts[getSourceGroup(item?.source)] += 1;
  }
  const total = currentItems.length;

  return SOURCE_ORDER.map((id) => ({
    id,
    label: SOURCE_GROUP_LABELS[id],
    color: SOURCE_COLORS[id],
    count: counts[id],
    sharePct: total > 0 ? Math.round((counts[id] / total) * 100) : 0,
    drillListId: `source:${id}`,
  }));
}

function buildLiveAlerts(inquiries, phoneCounts, nowDate) {
  let overdueCount = 0;
  let conflictIssueCount = 0;
  let urgentUncontactedCount = 0;
  let retentionExpiredCount = 0;
  let missingConsentCount = 0;
  let unpaidBalanceCount = 0;
  let conflictPendingCount = 0;
  let duplicateCount = 0;
  let unclassifiedCount = 0;

  for (const item of inquiries) {
    const st = getStatus(item);
    const priority = getPriority(item);
    const conflict = getConflictCheck(item);
    const norm = normalizePhone(item?.phone);

    if (isActionOverdue(item, nowDate)) overdueCount += 1;
    if (conflict === 'conflict') conflictIssueCount += 1;
    if (st === 'new' && (priority === 'urgent' || priority === 'high')) urgentUncontactedCount += 1;
    if (isRetentionExpired(item, nowDate)) retentionExpiredCount += 1;
    if (hasMissingConsent(item)) missingConsentCount += 1;
    if (hasUnpaidBalance(item)) unpaidBalanceCount += 1;
    if (st !== 'new' && conflict === 'pending') conflictPendingCount += 1;
    if (norm && (phoneCounts.get(norm) || 0) > 1) duplicateCount += 1;
    if (!CRM_PRACTICE_AREAS.includes(item?.practiceArea)) unclassifiedCount += 1;
  }

  const rawAlerts = [
    {
      id: 'retention_expired',
      severity: 'red',
      title: 'Quá hạn lưu trữ 24 tháng (PDPL)',
      description: 'Yêu cầu sơ bộ chưa ký hợp đồng đã quá 24 tháng từ lần liên hệ cuối — cần rà soát xóa hoặc gia hạn.',
      count: retentionExpiredCount,
      drillListId: 'retention_expired',
    },
    {
      id: 'overdue',
      severity: 'red',
      title: 'Lịch hẹn quá hạn SLA',
      description: 'Hồ sơ chưa hoàn tất đã quá thời gian hẹn xử lý.',
      count: overdueCount,
      drillListId: 'overdue',
    },
    {
      id: 'conflict_issue',
      severity: 'red',
      title: 'Phát hiện xung đột lợi ích',
      description: 'Cần rà soát tư cách đại diện trước khi tiếp tục thụ lý.',
      count: conflictIssueCount,
      drillListId: 'conflict_issue',
    },
    {
      id: 'urgent_uncontacted',
      severity: 'red',
      title: 'Hồ sơ khẩn cấp chưa liên hệ',
      description: 'Hồ sơ Khẩn cấp hoặc Ưu tiên cao vẫn đang ở trạng thái Mới tiếp nhận.',
      count: urgentUncontactedCount,
      drillListId: 'urgent_uncontacted',
    },
    {
      id: 'unpaid_balance',
      severity: 'amber',
      title: 'Hồ sơ còn công nợ chưa thu đủ',
      description: 'Đã báo phí hoặc thu một phần nhưng vẫn còn số dư cần theo dõi.',
      count: unpaidBalanceCount,
      drillListId: 'unpaid_balance',
    },
    {
      id: 'missing_consent',
      severity: 'amber',
      title: 'Thiếu dấu vết chấp thuận PDPL',
      description: 'Hồ sơ tiếp nhận qua website nhưng chưa ghi nhận phiên bản thư chấp thuận.',
      count: missingConsentCount,
      drillListId: 'missing_consent',
    },
    {
      id: 'conflict_pending',
      severity: 'amber',
      title: 'Đã liên hệ nhưng chưa kiểm tra xung đột',
      description: 'Cần cập nhật kết quả đối chiếu đương sự theo chuẩn hành nghề luật.',
      count: conflictPendingCount,
      drillListId: 'conflict_pending',
    },
    {
      id: 'duplicates',
      severity: 'amber',
      title: 'Hồ sơ trùng số điện thoại',
      description: 'Nhiều yêu cầu cùng SĐT cần đối chiếu để tránh chăm sóc trùng lặp.',
      count: duplicateCount,
      drillListId: 'duplicates',
    },
    {
      id: 'unclassified',
      severity: 'amber',
      title: 'Chưa phân loại mảng hành nghề',
      description: 'Gắn mảng hành nghề để báo cáo cơ cấu vụ việc chính xác.',
      count: unclassifiedCount,
      drillListId: 'practice:unclassified',
    },
  ];

  return rawAlerts.filter((a) => a.count > 0);
}

function buildRateCard({
  id,
  label,
  numerator,
  denominator,
  targetPct,
  hasComparison,
  prevRate,
  hasPrevSample,
  zeroDenominatorNote,
  denominatorLabel,
  formula,
  dataSource,
  drillListId,
  forceRedReason,
}) {
  const hasSample = denominator > 0;
  const value = hasSample ? Math.round((numerator / denominator) * 100) : null;
  const achievementPct =
    hasSample && targetPct > 0 ? Math.round((value / targetPct) * 100) : null;

  let health = classifyKpiHealth(achievementPct);
  let statusLabel = getHealthBadgeLabel(health);
  if (forceRedReason) {
    health = 'red';
    statusLabel = forceRedReason;
  }

  let gapText = zeroDenominatorNote;
  if (hasSample) {
    const gap = value - targetPct;
    const gapSigned = gap >= 0 ? `+${gap}` : `${gap}`;
    gapText = `Mục tiêu: ${targetPct}% (${gapSigned} đpt · ${numerator}/${denominator} ${denominatorLabel})`;
  }

  let delta = null;
  let deltaLabel = hasComparison ? 'Chưa có dữ liệu kỳ trước' : 'Tổng hợp toàn thời gian';
  if (hasComparison && hasSample && hasPrevSample) {
    delta = value - prevRate;
    const arrow = delta >= 0 ? '▲' : '▼';
    const prefix = delta >= 0 ? '+' : '-';
    deltaLabel = `${arrow} ${prefix}${Math.abs(delta)} đpt so với kỳ trước`;
  }

  return {
    id,
    label,
    value,
    displayValue: hasSample ? `${value}%` : '—',
    target: targetPct,
    targetLabel: `${targetPct}%`,
    gapText,
    progressPct: hasSample ? Math.min(100, Math.max(0, value)) : 0,
    achievementPct,
    health,
    statusLabel,
    delta,
    deltaLabel,
    highlightNote: '',
    formula,
    dataSource,
    drillListId,
  };
}

/**
 * Compute all 3 tiers of the Law Firm KPI Dashboard deterministically from consultations data.
 */
export function computeKpiDashboard(
  inquiries = [],
  { period = '30d', targets = DEFAULT_KPI_TARGETS, now = new Date() } = {}
) {
  const safeList = Array.isArray(inquiries) ? inquiries : [];
  const safePeriod = KPI_PERIODS.includes(period) ? period : '30d';
  const cleanTargets = sanitizeKpiTargets(targets);
  const nowDate = toDate(now) || new Date();

  const { currentItems, prevItems, hasComparison } = splitPeriods(safeList, safePeriod, nowDate);
  const phoneCounts = buildPhoneCounts(safeList);

  // 1. Intake card
  const intakeCount = currentItems.length;
  const intakeTarget = scaleIntakeTarget(cleanTargets.monthlyIntake, safePeriod);
  const intakeAchievement =
    intakeTarget !== null ? Math.round((intakeCount / intakeTarget) * 100) : null;
  const intakeHealth =
    intakeTarget !== null ? classifyKpiHealth(intakeAchievement) : 'neutral';

  let intakeDelta = null;
  let intakeDeltaLabel = hasComparison ? 'Chưa có kỳ trước' : 'Toàn bộ dữ liệu';
  if (hasComparison) {
    if (prevItems.length > 0) {
      intakeDelta = Math.round(((intakeCount - prevItems.length) / prevItems.length) * 100);
      const arrow = intakeDelta >= 0 ? '▲' : '▼';
      const sign = intakeDelta >= 0 ? '+' : '-';
      intakeDeltaLabel = `${arrow} ${sign}${Math.abs(intakeDelta)}% so với kỳ trước (${prevItems.length})`;
    } else if (intakeCount > 0) {
      intakeDelta = 100;
      intakeDeltaLabel = '▲ Kỳ trước 0 hồ sơ';
    }
  }

  const intakeCard = {
    id: 'intake',
    label: 'Hồ sơ tiếp nhận',
    value: intakeCount,
    displayValue: `${intakeCount}`,
    target: intakeTarget,
    targetLabel: intakeTarget !== null ? `${intakeTarget} hồ sơ` : 'Không giới hạn',
    gapText:
      intakeTarget !== null
        ? `Mục tiêu: ${intakeTarget} hồ sơ (${intakeCount - intakeTarget >= 0 ? '+' : ''}${intakeCount - intakeTarget})`
        : 'Tổng số hồ sơ lũy kế trên hệ thống',
    progressPct:
      intakeTarget !== null
        ? Math.min(100, Math.round((intakeCount / intakeTarget) * 100))
        : intakeCount > 0
          ? 100
          : 0,
    achievementPct: intakeAchievement,
    health: intakeHealth,
    statusLabel: intakeTarget !== null ? getHealthBadgeLabel(intakeHealth) : 'Lũy kế',
    delta: intakeDelta,
    deltaLabel: intakeDeltaLabel,
    highlightNote: '',
    formula: 'Đếm tổng số hồ sơ tư vấn có ngày tạo (createdAt) nằm trong kỳ lọc.',
    dataSource: 'Firestore collection consultations (trường createdAt)',
    drillListId: 'all',
  };

  // 2. Response rate card
  const respondedCount = currentItems.filter((item) => getStatus(item) !== 'new').length;
  const unrespondedCount = intakeCount - respondedCount;
  const prevRespondedCount = prevItems.filter((item) => getStatus(item) !== 'new').length;
  const prevResponseRate = prevItems.length
    ? Math.round((prevRespondedCount / prevItems.length) * 100)
    : 0;

  const responseCard = buildRateCard({
    id: 'response_rate',
    label: 'Tỷ lệ phản hồi',
    numerator: respondedCount,
    denominator: intakeCount,
    targetPct: cleanTargets.responseRate,
    hasComparison,
    prevRate: prevResponseRate,
    hasPrevSample: prevItems.length > 0,
    zeroDenominatorNote: 'Chưa phát sinh hồ sơ trong kỳ',
    denominatorLabel: 'hồ sơ',
    formula: '(Số hồ sơ khác trạng thái Mới tiếp nhận / Tổng hồ sơ trong kỳ) × 100%',
    dataSource: 'Trường status (contacted, in_progress, completed)',
    drillListId: unrespondedCount > 0 ? 'new' : 'responded',
  });

  // 3. Completion rate card
  const completedCount = currentItems.filter((item) => getStatus(item) === 'completed').length;
  const prevCompletedCount = prevItems.filter((item) => getStatus(item) === 'completed').length;
  const prevCompletionRate = prevItems.length
    ? Math.round((prevCompletedCount / prevItems.length) * 100)
    : 0;

  const completionCard = buildRateCard({
    id: 'completion_rate',
    label: 'Tỷ lệ hoàn tất',
    numerator: completedCount,
    denominator: intakeCount,
    targetPct: cleanTargets.completionRate,
    hasComparison,
    prevRate: prevCompletionRate,
    hasPrevSample: prevItems.length > 0,
    zeroDenominatorNote: 'Chưa phát sinh hồ sơ trong kỳ',
    denominatorLabel: 'hồ sơ',
    formula: '(Số hồ sơ trạng thái Đã hoàn tất / Tổng hồ sơ tiếp nhận trong kỳ) × 100%',
    dataSource: 'Trường status == completed',
    drillListId: 'completed',
  });

  // 4. Appointment SLA on-time rate (live active scheduled portfolio)
  const activeScheduled = sortScheduledInquiries(safeList);
  const overdueScheduled = activeScheduled.filter((item) => isActionOverdue(item, nowDate));
  const onTimeScheduledCount = activeScheduled.length - overdueScheduled.length;

  const slaCard = buildRateCard({
    id: 'sla_ontime',
    label: 'Đúng hạn lịch hẹn SLA',
    numerator: onTimeScheduledCount,
    denominator: activeScheduled.length,
    targetPct: cleanTargets.slaOnTimeRate,
    hasComparison: false,
    prevRate: 0,
    hasPrevSample: false,
    zeroDenominatorNote: 'Không có lịch hẹn đang mở',
    denominatorLabel: 'lịch mở',
    formula:
      '(Số lịch hẹn đang mở có hạn >= hiện tại / Tổng hồ sơ chưa hoàn tất có ngày hẹn) × 100%',
    dataSource: 'Vận hành trực tiếp: nextActionAt & status != completed',
    drillListId: overdueScheduled.length > 0 ? 'overdue' : 'scheduled',
    forceRedReason: overdueScheduled.length > 0 ? `${overdueScheduled.length} quá hạn` : '',
  });
  if (activeScheduled.length > 0) {
    slaCard.deltaLabel =
      overdueScheduled.length > 0
        ? `Cần xử lý ${overdueScheduled.length} hồ sơ quá hạn`
        : `${activeScheduled.length} lịch hẹn đang đúng tiến độ`;
  } else {
    slaCard.deltaLabel = 'Tất cả lịch hẹn đã khép lại';
  }

  // 5. PDPL compliance card (online web forms)
  const currentWebItems = currentItems.filter((item) => !isOfflineManualSource(item?.source));
  const compliantWebCount = currentWebItems.filter((item) => !hasMissingConsent(item)).length;
  const missingConsentInPeriod = currentWebItems.length - compliantWebCount;
  const prevWebItems = prevItems.filter((item) => !isOfflineManualSource(item?.source));
  const prevCompliantWeb = prevWebItems.filter((item) => !hasMissingConsent(item)).length;
  const prevPdplRate = prevWebItems.length
    ? Math.round((prevCompliantWeb / prevWebItems.length) * 100)
    : 0;

  const pdplCard = buildRateCard({
    id: 'pdpl_compliance',
    label: 'Tuân thủ PDPL',
    numerator: compliantWebCount,
    denominator: currentWebItems.length,
    targetPct: cleanTargets.pdplComplianceRate,
    hasComparison,
    prevRate: prevPdplRate,
    hasPrevSample: prevWebItems.length > 0,
    zeroDenominatorNote: 'Chưa có hồ sơ tiếp nhận từ website',
    denominatorLabel: 'hồ sơ web',
    formula:
      '(Số hồ sơ từ website có đủ consentVersion / Tổng hồ sơ website trong kỳ) × 100%',
    dataSource: 'Nghị định 356/2025 & Luật 91/2025/QH15 (source web & consentVersion)',
    drillListId: missingConsentInPeriod > 0 ? 'missing_consent' : 'source:web',
  });

  // 6. Conflict of interest check card
  const engagedItems = currentItems.filter((item) => getStatus(item) !== 'new');
  const clearConflictCount = engagedItems.filter(
    (item) => getConflictCheck(item) === 'clear'
  ).length;
  const conflictIssuesCount = currentItems.filter(
    (item) => getConflictCheck(item) === 'conflict'
  ).length;
  const pendingConflictCount = engagedItems.filter(
    (item) => getConflictCheck(item) === 'pending'
  ).length;
  const prevEngagedItems = prevItems.filter((item) => getStatus(item) !== 'new');
  const prevClearCount = prevEngagedItems.filter(
    (item) => getConflictCheck(item) === 'clear'
  ).length;
  const prevConflictRate = prevEngagedItems.length
    ? Math.round((prevClearCount / prevEngagedItems.length) * 100)
    : 0;

  const conflictCard = buildRateCard({
    id: 'conflict_clearance',
    label: 'Kiểm tra xung đột',
    numerator: clearConflictCount,
    denominator: engagedItems.length,
    targetPct: cleanTargets.conflictClearRate,
    hasComparison,
    prevRate: prevConflictRate,
    hasPrevSample: prevEngagedItems.length > 0,
    zeroDenominatorNote: 'Chưa có hồ sơ đã liên hệ / thụ lý',
    denominatorLabel: 'hồ sơ xử lý',
    formula:
      '(Số hồ sơ đã liên hệ/thụ lý đạt Không xung đột / Tổng hồ sơ đã liên hệ/thụ lý) × 100%',
    dataSource: 'Trường conflictCheck (clear, pending, conflict)',
    drillListId:
      conflictIssuesCount > 0
        ? 'conflict_issue'
        : pendingConflictCount > 0
          ? 'conflict_pending'
          : 'in_progress',
    forceRedReason: conflictIssuesCount > 0 ? `${conflictIssuesCount} có xung đột` : '',
  });
  if (conflictIssuesCount > 0) {
    conflictCard.highlightNote = `Cảnh báo đạo đức nghề nghiệp: ${conflictIssuesCount} hồ sơ có xung đột lợi ích`;
  }

  let quotedTotal = 0;
  let paidTotal = 0;
  let balanceTotal = 0;
  let unpaidCount = 0;
  let contractedCount = 0;
  for (const item of safeList) {
    const q = Math.max(0, Math.round(Number(item?.feeQuoted) || 0));
    const p = Math.max(0, Math.round(Number(item?.feePaid) || 0));
    const bal = getOutstandingBalance(item);
    quotedTotal += q;
    paidTotal += p;
    balanceTotal += bal;
    if (hasUnpaidBalance(item)) unpaidCount += 1;
    if (item?.contractSigned === true) contractedCount += 1;
  }

  return {
    period: safePeriod,
    periodLabel: KPI_PERIOD_LABELS[safePeriod],
    targets: cleanTargets,
    totalAll: safeList.length,
    totalInPeriod: intakeCount,
    prevTotalInPeriod: prevItems.length,
    hasComparison,
    cards: [
      intakeCard,
      responseCard,
      completionCard,
      slaCard,
      pdplCard,
      conflictCard,
    ],
    trend: buildTrendSeries(currentItems, safePeriod, nowDate),
    funnel: buildFunnelStages(currentItems),
    practiceAreas: buildPracticeBreakdown(currentItems),
    sources: buildSourceBreakdown(currentItems),
    alerts: buildLiveAlerts(safeList, phoneCounts, nowDate),
    billing: {
      quotedTotal,
      paidTotal,
      balanceTotal,
      unpaidCount,
      contractedCount,
    },
  };
}

/**
 * Format an executive KPI summary for pasting directly into Zalo or Email.
 */
export function formatKpiSummaryText(dashboard, { now = new Date() } = {}) {
  const dateObj = toDate(now) || new Date();
  const dateStr = dateObj.toLocaleDateString('vi-VN');
  const lines = [
    `BÁO CÁO KPI HỒ SƠ PHÁP LÝ (${dashboard.periodLabel} - ngày ${dateStr})`,
    `Tổng hồ sơ hệ thống: ${dashboard.totalAll} | Trong kỳ: ${dashboard.totalInPeriod}`,
    '',
    '1. CHỈ SỐ CỐT LÕI',
  ];

  for (const card of dashboard.cards || []) {
    lines.push(`- ${card.label}: ${card.displayValue} (Mục tiêu ${card.targetLabel} | ${card.statusLabel})`);
  }

  lines.push('', '2. CẢNH BÁO CẦN XỬ LÝ');
  if (!dashboard.alerts || dashboard.alerts.length === 0) {
    lines.push('- Không có cảnh báo ngoại lệ.');
  } else {
    for (const alert of dashboard.alerts) {
      lines.push(`- ${alert.title}: ${alert.count} hồ sơ`);
    }
  }

  return lines.join('\n');
}
