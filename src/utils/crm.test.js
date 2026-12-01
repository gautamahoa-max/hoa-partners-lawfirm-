import test from 'node:test';
import assert from 'node:assert/strict';
import { CONSULTATION_STATUSES } from '../services/consultations.js';
import {
  CRM_STATUSES,
  CRM_PRIORITIES,
  CRM_CONFLICT_STATES,
  CRM_PRACTICE_AREAS,
  toDate,
  getStatus,
  getPriority,
  getConflictCheck,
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
    total: 3,
  });
});
