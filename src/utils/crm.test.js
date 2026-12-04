import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONSULTATION_STATUSES,
} from '../services/consultations.js';
import {
  CRM_STATUSES,
  CRM_PRIORITIES,
  CRM_CONFLICT_STATES,
  CRM_BILLING_STATUSES,
  CRM_PRACTICE_AREAS,
  toDate,
  getStatus,
  getPriority,
  getConflictCheck,
  getBillingStatus,
  getOutstandingBalance,
  hasUnpaidBalance,
  suggestMatterCode,
  getRetentionStatus,
  isRetentionExpired,
  isValidDriveUrl,
  collectAssignedLawyers,
  isActionOverdue,
  getSourceGroup,
  buildPhoneCounts,
  hasMissingConsent,
  filterBySmartList,
  matchesInquiry,
  groupByStatus,
  computeCrmMetrics,
  buildActivityTimeline,
  formatRelativeTimeVi,
  findRelatedInquiries,
  sortScheduledInquiries,
  countAttentionItems,
} from './crm.js';
import {
  DEFAULT_KPI_TARGETS,
  sanitizeKpiTargets,
  loadKpiTargets,
  saveKpiTargets,
  scaleIntakeTarget,
  classifyKpiHealth,
  resolveDrillListLabel,
  computeKpiDashboard,
  formatKpiSummaryText,
} from './crmKpi.js';

const SAMPLE_INQUIRIES = [
  {
    id: '1',
    fullName: 'Trần Văn An',
    phone: '0988886447',
    email: 'an.tran@example.com',
    service: 'Tranh chấp Đất đai',
    notes: 'Ranh giới thửa đất số 45 tại Thủ Đức',
    lawyerNotes: 'Cần đối chiếu trích lục địa chính',
    status: 'new',
    source: 'linh_vuc:real-estate',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: '2026-11-28T08:00:00.000Z',
    consentNumber: '01/2026/TCT-HCS',
    consentSeq: 1,
    createdAt: { toDate: () => new Date('2026-11-28T08:01:00.000Z') },
  },
  {
    id: '2',
    fullName: 'Nguyễn Thị Bình',
    phone: '+84988886447',
    notes: 'Bổ sung hồ sơ công chứng chuyển nhượng',
    status: 'contacted',
    source: 'zalo',
    createdAt: { seconds: 1795593600 }, // 2026-11-25T08:00:00Z
    updatedAt: '2026-11-26T09:30:00.000Z',
    updatedBy: 'gautamahoa@gmail.com',
  },
  {
    id: '3',
    fullName: 'Lê Hoàng Minh',
    phone: '0903123456',
    notes: 'Khởi kiện chia di sản thừa kế',
    status: 'in_progress',
    source: 'web_contact_form',
    createdAt: new Date('2026-11-10T04:00:00.000Z'),
  },
  {
    id: '4',
    fullName: 'Phạm Thu Hà',
    phone: '0912345678',
    notes: 'Soạn thảo hợp đồng đặt cọc',
    status: 'completed',
    source: 'hotline',
    createdAt: new Date('2026-11-29T10:00:00.000Z'),
  },
];

test('CRM_STATUSES stays aligned with CONSULTATION_STATUSES', () => {
  assert.deepEqual(CRM_STATUSES, CONSULTATION_STATUSES);
});

test('toDate converts Firestore Timestamp, seconds object, ISO string, Date, and rejects invalid inputs', () => {
  assert.equal(toDate(null), null);
  assert.equal(toDate(undefined), null);
  assert.equal(toDate('not-a-date'), null);

  const d1 = toDate({ toDate: () => new Date('2026-11-28T08:00:00.000Z') });
  assert.equal(d1?.toISOString(), '2026-11-28T08:00:00.000Z');

  const d2 = toDate({ seconds: 1700000000 });
  assert.equal(d2?.getTime(), 1700000000 * 1000);

  const d3 = toDate('2026-11-29T10:00:00.000Z');
  assert.equal(d3?.toISOString(), '2026-11-29T10:00:00.000Z');

  const sourceDate = new Date('2026-11-30T00:00:00.000Z');
  assert.equal(toDate(sourceDate)?.getTime(), sourceDate.getTime());
});

test('getStatus falls back to new when status is missing or unrecognized', () => {
  assert.equal(getStatus({ status: 'in_progress' }), 'in_progress');
  assert.equal(getStatus({}), 'new');
  assert.equal(getStatus({ status: 'unknown' }), 'new');
});

test('getSourceGroup classifies offline manual sources and maps web sources to web', () => {
  assert.equal(getSourceGroup('zalo'), 'zalo');
  assert.equal(getSourceGroup('hotline'), 'hotline');
  assert.equal(getSourceGroup('office'), 'office');
  assert.equal(getSourceGroup('web_contact_form'), 'web');
  assert.equal(getSourceGroup('linh_vuc:real-estate'), 'web');
  assert.equal(getSourceGroup(undefined), 'web');
});

test('buildPhoneCounts counts normalized phones and ignores empty values', () => {
  const counts = buildPhoneCounts(SAMPLE_INQUIRIES);
  assert.equal(counts.get('0988886447'), 2);
  assert.equal(counts.get('0903123456'), 1);
  assert.equal(counts.has(''), false);
});

test('hasMissingConsent flags web leads without consentVersion but exempts offline leads', () => {
  assert.equal(hasMissingConsent(SAMPLE_INQUIRIES[0]), false);
  assert.equal(hasMissingConsent(SAMPLE_INQUIRIES[1]), false); // zalo offline lead
  assert.equal(hasMissingConsent(SAMPLE_INQUIRIES[2]), true); // web_contact_form missing consentVersion
});

test('filterBySmartList filters all, status, source groups, duplicates, missing_consent, and defaults unknown to all', () => {
  const counts = buildPhoneCounts(SAMPLE_INQUIRIES);
  assert.equal(filterBySmartList(SAMPLE_INQUIRIES, 'all', counts).length, 4);
  assert.deepEqual(
    filterBySmartList(SAMPLE_INQUIRIES, 'in_progress', counts).map((x) => x.id),
    ['3']
  );
  assert.deepEqual(
    filterBySmartList(SAMPLE_INQUIRIES, 'source:web', counts).map((x) => x.id),
    ['1', '3']
  );
  assert.deepEqual(
    filterBySmartList(SAMPLE_INQUIRIES, 'source:zalo', counts).map((x) => x.id),
    ['2']
  );
  assert.deepEqual(
    filterBySmartList(SAMPLE_INQUIRIES, 'duplicates', counts).map((x) => x.id),
    ['1', '2']
  );
  assert.deepEqual(
    filterBySmartList(SAMPLE_INQUIRIES, 'missing_consent', counts).map((x) => x.id),
    ['3']
  );
  assert.equal(filterBySmartList(SAMPLE_INQUIRIES, 'nonexistent_list', counts).length, 4);
});

test('matchesInquiry supports diacritic-free text, phone normalization across formats, and consent numbers', () => {
  assert.equal(matchesInquiry(SAMPLE_INQUIRIES[0], '   ', SAMPLE_INQUIRIES), true);
  assert.equal(matchesInquiry(SAMPLE_INQUIRIES[0], 'tran van', SAMPLE_INQUIRIES), true);
  assert.equal(matchesInquiry(SAMPLE_INQUIRIES[0], 'dia chinh', SAMPLE_INQUIRIES), true);
  assert.equal(matchesInquiry(SAMPLE_INQUIRIES[0], '01/2026/TCT-HCS', SAMPLE_INQUIRIES), true);
  assert.equal(matchesInquiry(SAMPLE_INQUIRIES[1], '0988 886 447', SAMPLE_INQUIRIES), true);
  assert.equal(matchesInquiry(SAMPLE_INQUIRIES[1], '886447', SAMPLE_INQUIRIES), true);
  assert.equal(matchesInquiry(SAMPLE_INQUIRIES[2], 'zalo', SAMPLE_INQUIRIES), false);
});

test('groupByStatus partitions items into all four status buckets preserving order', () => {
  const grouped = groupByStatus(SAMPLE_INQUIRIES);
  assert.deepEqual(Object.keys(grouped), ['new', 'contacted', 'in_progress', 'completed']);
  assert.deepEqual(grouped.new.map((x) => x.id), ['1']);
  assert.deepEqual(grouped.contacted.map((x) => x.id), ['2']);
  assert.deepEqual(grouped.in_progress.map((x) => x.id), ['3']);
  assert.deepEqual(grouped.completed.map((x) => x.id), ['4']);
});

test('computeCrmMetrics computes total, pending, last7Days, and completionRate deterministically', () => {
  const now = new Date('2026-12-01T08:00:00.000Z');
  const metrics = computeCrmMetrics(SAMPLE_INQUIRIES, now);
  assert.deepEqual(metrics, {
    total: 4,
    pending: 1,
    last7Days: 3, // id 1 (Nov 28), id 2 (Nov 25), id 4 (Nov 29)
    completionRate: 25,
  });
  assert.deepEqual(computeCrmMetrics([], now), {
    total: 0,
    pending: 0,
    last7Days: 0,
    completionRate: 0,
  });
});

test('buildActivityTimeline orders received, consent, and updated events newest-first and drops missing dates', () => {
  const timeline = buildActivityTimeline({
    source: 'web_contact_form',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: '2026-11-28T08:00:00.000Z',
    createdAt: new Date('2026-11-28T08:01:00.000Z'),
    updatedAt: new Date('2026-11-29T09:00:00.000Z'),
    updatedBy: 'gautamahoa@gmail.com',
  });
  assert.deepEqual(
    timeline.map((e) => e.type),
    ['updated', 'received', 'consent']
  );
  assert.equal(timeline[0].detail, 'gautamahoa@gmail.com');
  assert.equal(timeline[2].detail, 'HP-PDPL-03/2026');
});

test('formatRelativeTimeVi handles null, seconds, minutes, hours, days, and older dates', () => {
  const now = new Date('2026-12-01T12:00:00.000Z');
  assert.equal(formatRelativeTimeVi(null, now), '');
  assert.equal(formatRelativeTimeVi(new Date('2026-12-01T11:59:30.000Z'), now), 'Vừa xong');
  assert.equal(formatRelativeTimeVi(new Date('2026-12-01T11:45:00.000Z'), now), '15 phút trước');
  assert.equal(formatRelativeTimeVi(new Date('2026-12-01T08:00:00.000Z'), now), '4 giờ trước');
  assert.equal(formatRelativeTimeVi(new Date('2026-11-28T12:00:00.000Z'), now), '3 ngày trước');
  const older = new Date('2026-11-10T12:00:00.000Z');
  assert.equal(formatRelativeTimeVi(older, now), older.toLocaleDateString('vi-VN'));
});

test('findRelatedInquiries returns other records with matching normalized phone excluding self', () => {
  const related = findRelatedInquiries(SAMPLE_INQUIRIES[0], SAMPLE_INQUIRIES);
  assert.deepEqual(related.map((r) => r.id), ['2']);
  assert.deepEqual(findRelatedInquiries(SAMPLE_INQUIRIES[2], SAMPLE_INQUIRIES), []);
});

test('CRM_PRIORITIES, CRM_CONFLICT_STATES, and CRM_PRACTICE_AREAS expose expected enums and defaults', () => {
  assert.deepEqual(CRM_PRIORITIES, ['urgent', 'high', 'normal', 'low']);
  assert.deepEqual(CRM_CONFLICT_STATES, ['pending', 'clear', 'conflict']);
  assert.equal(CRM_PRACTICE_AREAS.length, 6);
  assert.ok(CRM_PRACTICE_AREAS.includes('real-estate'));

  assert.equal(getPriority({}), 'normal');
  assert.equal(getPriority({ priority: 'bogus' }), 'normal');
  assert.equal(getPriority({ priority: 'urgent' }), 'urgent');

  assert.equal(getConflictCheck({}), 'pending');
  assert.equal(getConflictCheck({ conflictCheck: 'invalid' }), 'pending');
  assert.equal(getConflictCheck({ conflictCheck: 'conflict' }), 'conflict');
});

test('isActionOverdue returns true only when nextActionAt is before now and case is not completed', () => {
  const now = new Date('2026-12-01T10:00:00.000Z');
  assert.equal(isActionOverdue({}, now), false);
  assert.equal(isActionOverdue({ nextActionAt: '2026-12-01T12:00:00.000Z' }, now), false);
  assert.equal(isActionOverdue({ nextActionAt: '2026-12-01T08:00:00.000Z', status: 'in_progress' }, now), true);
  assert.equal(isActionOverdue({ nextActionAt: '2026-12-01T08:00:00.000Z', status: 'completed' }, now), false);
});

test('filterBySmartList supports high_priority and scheduled smart lists', () => {
  const items = [
    { id: 'a', status: 'new', priority: 'urgent', nextActionAt: '2026-12-02T09:00:00.000Z' },
    { id: 'b', status: 'contacted', priority: 'high', nextActionAt: '' },
    { id: 'c', status: 'in_progress', priority: 'normal', nextActionAt: '2026-12-03T14:00:00.000Z' },
    { id: 'd', status: 'completed', priority: 'urgent', nextActionAt: '2026-12-01T08:00:00.000Z' },
  ];
  const counts = buildPhoneCounts(items);

  assert.deepEqual(
    filterBySmartList(items, 'high_priority', counts).map((x) => x.id),
    ['a', 'b', 'd']
  );
  assert.deepEqual(
    filterBySmartList(items, 'scheduled', counts).map((x) => x.id),
    ['a', 'c']
  );
});

test('sortScheduledInquiries keeps active scheduled items sorted ascending from earliest/overdue to latest', () => {
  const items = [
    { id: 'later', status: 'in_progress', nextActionAt: '2026-12-05T10:00:00.000Z' },
    { id: 'done', status: 'completed', nextActionAt: '2026-12-01T08:00:00.000Z' },
    { id: 'none', status: 'new', nextActionAt: '' },
    { id: 'overdue', status: 'new', nextActionAt: '2026-12-01T08:00:00.000Z' },
    { id: 'soon', status: 'contacted', nextActionAt: '2026-12-02T09:00:00.000Z' },
  ];

  assert.deepEqual(
    sortScheduledInquiries(items).map((x) => x.id),
    ['overdue', 'soon', 'later']
  );
});

test('countAttentionItems counts highPriority, duplicates, missingConsent, and unique attention total', () => {
  const items = [
    { id: '1', phone: '0988886447', priority: 'urgent', source: 'web_contact_form', consentVersion: 'HP-PDPL-03/2026' }, // highPriority + duplicate -> 1 in total
    { id: '2', phone: '+84988886447', priority: 'normal', source: 'zalo' }, // duplicate only -> 1 in total
    { id: '3', phone: '0903123456', priority: 'low', source: 'web_contact_form' }, // missingConsent only -> 1 in total
    { id: '4', phone: '0912345678', priority: 'normal', source: 'hotline' }, // clean
  ];
  const counts = buildPhoneCounts(items);

  assert.deepEqual(countAttentionItems(items, counts), {
    highPriority: 1,
    duplicates: 2,
    missingConsent: 1,
    retentionExpired: 0,
    total: 3,
  });
});

test('filterBySmartList handles KPI drill-down filters (overdue, conflicts, urgent_uncontacted, responded, practice areas)', () => {
  const now = new Date('2026-12-01T12:00:00.000Z');
  const items = [
    {
      id: 'k1',
      status: 'new',
      priority: 'urgent',
      practiceArea: 'real-estate',
      conflictCheck: 'pending',
      nextActionAt: '2026-12-01T08:00:00.000Z',
    },
    {
      id: 'k2',
      status: 'contacted',
      priority: 'normal',
      practiceArea: 'inheritance',
      conflictCheck: 'pending',
      nextActionAt: '2026-12-03T09:00:00.000Z',
    },
    {
      id: 'k3',
      status: 'in_progress',
      priority: 'high',
      practiceArea: '',
      conflictCheck: 'conflict',
      nextActionAt: '',
    },
    {
      id: 'k4',
      status: 'completed',
      priority: 'low',
      practiceArea: 'real-estate',
      conflictCheck: 'clear',
      nextActionAt: '2026-11-30T08:00:00.000Z',
    },
  ];
  const counts = buildPhoneCounts(items);

  assert.deepEqual(filterBySmartList(items, 'overdue', counts, now).map((x) => x.id), ['k1']);
  assert.deepEqual(filterBySmartList(items, 'conflict_issue', counts, now).map((x) => x.id), ['k3']);
  assert.deepEqual(filterBySmartList(items, 'conflict_pending', counts, now).map((x) => x.id), ['k2']);
  assert.deepEqual(filterBySmartList(items, 'urgent_uncontacted', counts, now).map((x) => x.id), ['k1']);
  assert.deepEqual(filterBySmartList(items, 'responded', counts, now).map((x) => x.id), ['k2', 'k3', 'k4']);
  assert.deepEqual(filterBySmartList(items, 'practice:real-estate', counts, now).map((x) => x.id), ['k1', 'k4']);
  assert.deepEqual(filterBySmartList(items, 'practice:unclassified', counts, now).map((x) => x.id), ['k3']);
});

test('KPI target helpers clamp, scale, classify health bands, and persist safely', () => {
  assert.deepEqual(sanitizeKpiTargets({ monthlyIntake: -5, responseRate: 150, completionRate: 'abc' }), {
    ...DEFAULT_KPI_TARGETS,
    monthlyIntake: 1,
    responseRate: 100,
    completionRate: DEFAULT_KPI_TARGETS.completionRate,
  });

  assert.equal(scaleIntakeTarget(30, '7d'), 7);
  assert.equal(scaleIntakeTarget(30, '30d'), 30);
  assert.equal(scaleIntakeTarget(30, '90d'), 90);
  assert.equal(scaleIntakeTarget(30, 'all'), null);

  assert.equal(classifyKpiHealth(null), 'neutral');
  assert.equal(classifyKpiHealth(100), 'green');
  assert.equal(classifyKpiHealth(99), 'amber');
  assert.equal(classifyKpiHealth(60), 'amber');
  assert.equal(classifyKpiHealth(59), 'red');

  const store = new Map();
  const mockStorage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
  };
  saveKpiTargets({ monthlyIntake: 45, responseRate: 92 }, mockStorage);
  const loaded = loadKpiTargets(mockStorage);
  assert.equal(loaded.monthlyIntake, 45);
  assert.equal(loaded.responseRate, 92);
  assert.equal(resolveDrillListLabel('overdue'), 'Lịch hẹn quá hạn SLA');
  assert.equal(resolveDrillListLabel('practice:contract'), 'Mảng Hợp đồng & Công nợ');
});

test('computeKpiDashboard handles empty datasets without NaN or broken alerts', () => {
  const now = new Date('2026-12-01T12:00:00.000Z');
  const dash = computeKpiDashboard([], { period: '30d', now });
  assert.equal(dash.totalAll, 0);
  assert.equal(dash.totalInPeriod, 0);
  assert.equal(dash.cards.length, 6);
  assert.equal(dash.cards[0].displayValue, '0');
  assert.equal(dash.cards[1].displayValue, '—');
  assert.equal(dash.cards[1].health, 'neutral');
  assert.equal(dash.alerts.length, 0);
  assert.equal(dash.trend.buckets.length, 10);
});

test('computeKpiDashboard computes cards, period comparison, funnel, sources, alerts, and summary report', () => {
  const now = new Date('2026-12-01T12:00:00.000Z');
  const rows = [
    // Current 30d window: Nov 2 .. Dec 1
    {
      id: 'c1',
      fullName: 'Khách A',
      phone: '0988886447',
      status: 'completed',
      priority: 'normal',
      practiceArea: 'real-estate',
      conflictCheck: 'clear',
      source: 'web_contact_form',
      consentVersion: 'HP-PDPL-03/2026',
      createdAt: '2026-11-28T09:00:00.000Z',
    },
    {
      id: 'c2',
      fullName: 'Khách B',
      phone: '+84988886447',
      status: 'in_progress',
      priority: 'high',
      practiceArea: 'real-estate',
      conflictCheck: 'conflict',
      source: 'zalo',
      nextActionAt: '2026-11-30T09:00:00.000Z', // overdue
      createdAt: '2026-11-25T10:00:00.000Z',
    },
    {
      id: 'c3',
      fullName: 'Khách C',
      phone: '0903123456',
      status: 'new',
      priority: 'urgent',
      practiceArea: '',
      conflictCheck: 'pending',
      source: 'web_contact_form', // missing consent
      createdAt: '2026-11-29T11:00:00.000Z',
    },
    {
      id: 'c4',
      fullName: 'Khách D',
      phone: '0912345678',
      status: 'contacted',
      priority: 'normal',
      practiceArea: 'contract',
      conflictCheck: 'pending',
      source: 'hotline',
      nextActionAt: '2026-12-05T09:00:00.000Z',
      createdAt: '2026-11-20T08:00:00.000Z',
    },
    // Previous 30d window: Oct 3 .. Nov 1
    {
      id: 'p1',
      fullName: 'Khách P1',
      phone: '0901000111',
      status: 'new',
      source: 'office',
      createdAt: '2026-10-20T08:00:00.000Z',
    },
  ];

  const dash = computeKpiDashboard(rows, {
    period: '30d',
    targets: { ...DEFAULT_KPI_TARGETS, monthlyIntake: 4 },
    now,
  });

  assert.equal(dash.totalInPeriod, 4);
  assert.equal(dash.prevTotalInPeriod, 1);

  const byId = Object.fromEntries(dash.cards.map((c) => [c.id, c]));
  assert.equal(byId.intake.health, 'green');
  assert.equal(byId.intake.delta, 300);

  // Response rate: 3/4 = 75% vs prior 0% -> +75 đpt
  assert.equal(byId.response_rate.value, 75);
  assert.equal(byId.response_rate.delta, 75);

  // SLA: c2 overdue, c4 on time -> 1/2 = 50% and forced red
  assert.equal(byId.sla_ontime.value, 50);
  assert.equal(byId.sla_ontime.health, 'red');
  assert.equal(byId.sla_ontime.drillListId, 'overdue');

  // PDPL: c1 compliant web, c3 missing consent web -> 1/2 = 50%
  assert.equal(byId.pdpl_compliance.value, 50);
  assert.equal(byId.pdpl_compliance.drillListId, 'missing_consent');

  // Conflict: c2 has conflict -> forced red even if engaged check exists
  assert.equal(byId.conflict_clearance.health, 'red');
  assert.equal(byId.conflict_clearance.drillListId, 'conflict_issue');

  // Funnel stages
  assert.equal(dash.funnel[0].reachedCount, 4); // new+ (all)
  assert.equal(dash.funnel[1].reachedCount, 3); // contacted+
  assert.equal(dash.funnel[2].reachedCount, 2); // in_progress+
  assert.equal(dash.funnel[3].reachedCount, 1); // completed

  // Top practice area should be real-estate (2)
  assert.equal(dash.practiceAreas[0].id, 'real-estate');
  assert.equal(dash.practiceAreas[0].count, 2);

  // Red alerts must sort before amber alerts
  assert.equal(dash.alerts[0].severity, 'red');
  assert.equal(dash.alerts.some((a) => a.id === 'overdue' && a.count === 1), true);
  assert.equal(dash.alerts.some((a) => a.id === 'conflict_issue' && a.count === 1), true);
  assert.equal(dash.alerts.some((a) => a.id === 'missing_consent' && a.count === 1), true);
  assert.equal(dash.alerts.some((a) => a.id === 'duplicates' && a.count === 2), true);

  const reportText = formatKpiSummaryText(dash, { now });
  assert.match(reportText, /BÁO CÁO KPI HỒ SƠ PHÁP LÝ/);
  assert.equal(reportText.includes('→'), false);
});

test('Growth CRM helpers handle matter codes, billing balances, Drive URLs, and 24-month PDPL retention', () => {
  const now = new Date('2026-12-04T09:00:00.000Z');
  assert.deepEqual(CRM_BILLING_STATUSES, ['unquoted', 'quoted', 'partial', 'paid']);

  const code1 = suggestMatterCode(
    { practiceArea: 'real-estate', createdAt: '2026-05-01T00:00:00Z' },
    [{ matterCode: '2026-DD-001' }, { matterCode: '2026-DD-004' }],
    now
  );
  assert.equal(code1, '2026-DD-005');
  assert.equal(suggestMatterCode({ practiceArea: '' }, [], now), '2026-HS-001');

  assert.equal(getBillingStatus({ feeQuoted: 20000000, feePaid: 5000000 }), 'partial');
  assert.equal(getBillingStatus({ feeQuoted: 20000000, feePaid: 20000000 }), 'paid');
  assert.equal(getOutstandingBalance({ feeQuoted: 20000000, feePaid: 5000000 }), 15000000);
  assert.equal(hasUnpaidBalance({ feeQuoted: 20000000, feePaid: 5000000 }), true);
  assert.equal(hasUnpaidBalance({ feeQuoted: 20000000, feePaid: 20000000, billingStatus: 'paid' }), false);

  assert.equal(isValidDriveUrl(''), true);
  assert.equal(isValidDriveUrl('https://drive.google.com/drive/folders/abc123'), true);
  assert.equal(isValidDriveUrl('https://docs.google.com/document/d/xyz/edit'), true);
  assert.equal(isValidDriveUrl('https://evil.example/drive'), false);
  assert.equal(isValidDriveUrl('javascript:alert(1)'), false);

  assert.deepEqual(
    collectAssignedLawyers([{ assignedLawyer: 'LS. Trần B' }, { assignedLawyer: 'LS. Võ Văn Hoà' }]),
    ['LS. Võ Văn Hoà', 'LS. Trần B']
  );

  // Retention: uncontracted older than 24 months -> expired; contracted -> contracted
  const expiredCase = {
    id: 'old-1',
    matterCode: '2024-HD-001',
    contractSigned: false,
    createdAt: '2024-11-01T00:00:00.000Z',
    updatedAt: '2024-12-01T00:00:00.000Z',
  };
  const contractedOld = {
    id: 'old-2',
    contractSigned: true,
    createdAt: '2023-01-01T00:00:00.000Z',
  };
  assert.equal(isRetentionExpired(expiredCase, now), true);
  assert.equal(getRetentionStatus(contractedOld, now).state, 'contracted');
  assert.equal(isRetentionExpired(contractedOld, now), false);

  const list = [
    expiredCase,
    { id: 'paid-case', feeQuoted: 10000000, feePaid: 10000000, billingStatus: 'paid', contractSigned: true },
    { id: 'debt-case', feeQuoted: 15000000, feePaid: 5000000, billingStatus: 'partial', contractSigned: true },
  ];
  assert.deepEqual(filterBySmartList(list, 'retention_expired', new Map(), now).map((x) => x.id), ['old-1']);
  assert.deepEqual(filterBySmartList(list, 'unpaid_balance', new Map(), now).map((x) => x.id), ['debt-case']);
  assert.equal(matchesInquiry(expiredCase, '2024-HD-001', list), true);

  const dash = computeKpiDashboard(list, { period: 'all', now });
  assert.equal(dash.billing.quotedTotal, 25000000);
  assert.equal(dash.billing.paidTotal, 15000000);
  assert.equal(dash.billing.balanceTotal, 10000000);
  assert.equal(dash.billing.unpaidCount, 1);
  assert.equal(dash.billing.contractedCount, 2);
  assert.equal(dash.alerts.some((a) => a.id === 'retention_expired' && a.count === 1), true);
  assert.equal(dash.alerts.some((a) => a.id === 'unpaid_balance' && a.count === 1), true);
});
