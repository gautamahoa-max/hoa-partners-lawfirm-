import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTACT_TYPES,
  MATTER_STATUSES,
  MATTER_STAGES,
  DOC_CATEGORIES,
  ACTIVITY_TYPES,
  validateContactPayload,
  validateDocLink,
  validateMatterPayload,
  validateMatterPatch,
  validateActivityPayload,
  deriveMatterFromLead,
  searchConflictMatches,
  filterMatters,
  filterContacts,
  TASK_KINDS,
  TASK_STATUSES,
  TASK_PRIORITIES,
  validateTaskPayload,
  validateTaskPatch,
  toVnDateKey,
  classifyTaskBucket,
  partitionTasksForCalendar,
  buildMonthCalendarGrid,
  getUpcomingHearingsAndDeadlines,
} from './crmClio.js';

describe('crmClio validators (Contact, Matter, DocLink, Activity)', () => {
  it('validates and normalizes contact payloads while rejecting invalid phone, type, or empty name', () => {
    assert.deepEqual(CONTACT_TYPES, ['client', 'opposing', 'witness', 'other']);

    const valid = validateContactPayload({
      fullName: '<b>Nguyễn Văn An</b>',
      phone: '+84 988.886.447',
      email: 'an@example.com',
      type: 'client',
      idNumber: '079090001234',
      address: '2A Đường 33, TP.HCM',
      notes: 'Khách hàng tranh chấp đất đai',
    });
    assert.equal(valid.fullName, 'Nguyễn Văn An');
    assert.equal(valid.normalizedPhone, '0988886447');
    assert.equal(valid.type, 'client');

    assert.throws(
      () => validateContactPayload({ fullName: '  ', phone: '0988886447', type: 'client' }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () => validateContactPayload({ fullName: 'An', phone: '123', type: 'client' }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () => validateContactPayload({ fullName: 'An', phone: '0988886447', type: 'judge' }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () => validateContactPayload({ fullName: 'An', phone: '0988886447', email: 'bad', type: 'client' }),
      { code: 'validation/invalid-input' }
    );
  });

  it('validates Google Drive/Docs doc links and rejects untrusted URLs or protocols', () => {
    assert.equal(DOC_CATEGORIES.includes('pleading'), true);
    const link = validateDocLink({
      label: 'Đơn khởi kiện sửa đổi',
      url: 'https://docs.google.com/document/d/abc123/edit',
      category: 'pleading',
    });
    assert.deepEqual(link, {
      label: 'Đơn khởi kiện sửa đổi',
      url: 'https://docs.google.com/document/d/abc123/edit',
      category: 'pleading',
    });

    assert.throws(
      () => validateDocLink({ label: 'File', url: 'https://evil.example/a.pdf', category: 'other' }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () => validateDocLink({ label: 'File', url: 'javascript:alert(1)', category: 'other' }),
      { code: 'validation/invalid-input' }
    );
  });

  it('validates matter payloads including VN litigation fields and bounds', () => {
    assert.deepEqual(MATTER_STATUSES, ['open', 'pending', 'closed']);
    assert.equal(MATTER_STAGES.includes('first_instance'), true);

    const matter = validateMatterPayload({
      matterCode: '2026-DD-001',
      title: 'Trần Văn An — Tranh chấp ranh giới đất',
      contactId: 'c1',
      contactName: 'Trần Văn An',
      contactPhone: '0988886447',
      practiceArea: 'real-estate',
      status: 'open',
      stage: 'first_instance',
      assignedLawyer: 'LS. Võ Văn Hoà',
      opposingParty: 'Ông Nguyễn Văn B',
      courtName: 'TAND TP. Thủ Đức',
      docketNumber: '124/2026/TLST-DS',
      conflictCheck: 'clear',
      contractSigned: true,
      feeQuoted: 35000000,
      driveFolderUrl: 'https://drive.google.com/drive/folders/folder123',
      docLinks: [
        { label: 'Hợp đồng dịch vụ', url: 'https://drive.google.com/file/d/f1/view', category: 'contract' },
      ],
    });
    assert.equal(matter.courtName, 'TAND TP. Thủ Đức');
    assert.equal(matter.docLinks.length, 1);

    assert.throws(
      () =>
        validateMatterPayload({
          matterCode: '2026-DD-001',
          title: 'Vụ việc',
          contactId: 'c1',
          contactName: 'An',
          status: 'archived_bad',
          stage: 'first_instance',
        }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () =>
        validateMatterPayload({
          matterCode: '2026-DD-001',
          title: 'Vụ việc',
          contactId: 'c1',
          contactName: 'An',
          status: 'open',
          stage: 'cassation_bad',
        }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () =>
        validateMatterPayload({
          matterCode: '2026-DD-001',
          title: 'Vụ việc',
          contactId: 'c1',
          contactName: 'An',
          driveFolderUrl: 'https://dropbox.com/s/123',
        }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () =>
        validateMatterPatch({
          docLinks: Array.from({ length: 31 }, (_, i) => ({
            label: `Doc ${i}`,
            url: 'https://drive.google.com/file/d/x/view',
            category: 'other',
          })),
        }),
      { code: 'validation/invalid-input' }
    );
  });

  it('validates activity payloads and rejects empty summary or unknown type', () => {
    assert.equal(ACTIVITY_TYPES.includes('hearing'), true);
    const act = validateActivityPayload({
      matterId: 'm1',
      type: 'hearing',
      summary: 'Tham gia phiên hòa giải lần 1 tại TAND Q.7',
      occurredAt: '2026-12-05T08:30:00.000Z',
    });
    assert.equal(act.matterId, 'm1');
    assert.equal(act.type, 'hearing');

    assert.throws(
      () => validateActivityPayload({ matterId: 'm1', type: 'unknown', summary: 'Test' }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () => validateActivityPayload({ matterId: 'm1', type: 'note', summary: '   ' }),
      { code: 'validation/invalid-input' }
    );
  });
});

describe('deriveMatterFromLead', () => {
  it('converts a fresh lead into new Contact, Matter, and initial Activity', () => {
    const now = new Date('2026-12-05T09:00:00.000Z');
    const lead = {
      id: 'lead-10',
      fullName: 'Phạm Minh Tuấn',
      phone: '+84 912 345 678',
      email: 'tuan@example.com',
      service: 'Tranh chấp Đất đai',
      practiceArea: 'real-estate',
      assignedLawyer: 'LS. Võ Văn Hoà',
      conflictCheck: 'clear',
      contractSigned: true,
      feeQuoted: 40000000,
      driveUrl: 'https://drive.google.com/drive/folders/abc',
      notes: 'Tranh chấp lối đi chung tại Thủ Đức',
    };

    const derived = deriveMatterFromLead(lead, {
      existingContacts: [],
      existingMatters: [{ matterCode: '2026-DD-002' }],
      now,
    });

    assert.equal(derived.existingContact, null);
    assert.equal(derived.newContact.fullName, 'Phạm Minh Tuấn');
    assert.equal(derived.newContact.normalizedPhone, '0912345678');
    assert.equal(derived.newContact.type, 'client');

    assert.equal(derived.matter.matterCode, '2026-DD-003');
    assert.equal(derived.matter.leadId, 'lead-10');
    assert.equal(derived.matter.driveFolderUrl, 'https://drive.google.com/drive/folders/abc');
    assert.equal(derived.matter.feeQuoted, 40000000);
    assert.equal(derived.matter.status, 'open');
    assert.equal(derived.matter.stage, 'intake');
    assert.equal(derived.activity.type, 'system');
  });

  it('reuses existing Contact when normalized phone matches and blocks duplicate conversion', () => {
    const lead = {
      id: 'lead-11',
      fullName: 'Phạm Minh Tuấn',
      phone: '0912345678',
      practiceArea: 'contract',
    };
    const existingContact = {
      id: 'contact-existing-1',
      fullName: 'Phạm Minh Tuấn',
      phone: '0912345678',
      normalizedPhone: '0912345678',
      type: 'client',
    };

    const derived = deriveMatterFromLead(lead, {
      existingContacts: [existingContact],
      existingMatters: [],
      now: new Date('2026-12-05T09:00:00.000Z'),
    });

    assert.equal(derived.existingContact?.id, 'contact-existing-1');
    assert.equal(derived.newContact, null);
    assert.equal(derived.matter.contactId, 'contact-existing-1');
    assert.equal(derived.matter.matterCode, '2026-HD-001');

    assert.throws(
      () =>
        deriveMatterFromLead(
          { ...lead, convertedMatterId: 'matter-99' },
          { existingContacts: [], existingMatters: [] }
        ),
      { code: 'validation/already-converted' }
    );
  });
});

describe('searchConflictMatches & directory filters', () => {
  it('detects conflict risks across opposing contacts, matter opposingParty, and leads without diacritics', () => {
    const result = searchConflictMatches('nguyen van hung', {
      contacts: [
        { id: 'c1', fullName: 'Trần Văn A', phone: '0988886447', type: 'client' },
        { id: 'c2', fullName: 'Nguyễn Văn Hùng', phone: '0903111222', type: 'opposing', idNumber: '079088123456' },
      ],
      matters: [
        {
          id: 'm1',
          matterCode: '2026-DD-001',
          title: 'Trần Văn A — Tranh chấp ranh giới',
          contactName: 'Trần Văn A',
          opposingParty: 'Ông Nguyễn Văn Hùng & Bà Lê Thị C',
          docketNumber: '124/2026/TLST-DS',
        },
      ],
      leads: [
        { id: 'l1', fullName: 'Lê Minh', phone: '0911222333', notes: 'Hỏi kiện ông Nguyễn Văn Hùng' },
      ],
    });

    assert.equal(result.hasConflictRisk, true);
    assert.equal(result.matches.contacts.length, 1);
    assert.equal(result.matches.matters.length, 1);
    assert.equal(result.matches.leads.length, 1);

    const safeResult = searchConflictMatches('tran van a', {
      contacts: [{ id: 'c1', fullName: 'Trần Văn A', phone: '0988886447', type: 'client' }],
      matters: [],
      leads: [],
    });
    assert.equal(safeResult.hasConflictRisk, false);
    assert.equal(safeResult.matches.contacts.length, 1);
  });

  it('filters matters and contacts by status, stage, type, and search query', () => {
    const matters = [
      { id: 'm1', matterCode: '2026-DD-001', title: 'Đất Thủ Đức', contactName: 'Trần An', status: 'open', stage: 'first_instance', practiceArea: 'real-estate' },
      { id: 'm2', matterCode: '2026-HD-001', title: 'Hợp đồng cọc', contactName: 'Lê Bảo', status: 'closed', stage: 'closed', practiceArea: 'contract' },
    ];
    assert.deepEqual(filterMatters(matters, { status: 'open', query: 'thu duc' }).map((m) => m.id), ['m1']);
    assert.deepEqual(filterMatters(matters, { stage: 'closed' }).map((m) => m.id), ['m2']);

    const contacts = [
      { id: 'c1', fullName: 'Trần An', phone: '0988886447', type: 'client' },
      { id: 'c2', fullName: 'Nguyễn Hùng', phone: '0903111222', type: 'opposing' },
    ];
    assert.deepEqual(filterContacts(contacts, { type: 'opposing', query: 'hung' }).map((c) => c.id), ['c2']);
  });
});

describe('tasks & calendar helpers (Đợt 2)', () => {
  it('validates and sanitizes task creation and partial patches', () => {
    assert.deepEqual(TASK_KINDS, ['task', 'hearing', 'deadline', 'meeting']);
    assert.deepEqual(TASK_STATUSES, ['todo', 'done']);
    assert.deepEqual(TASK_PRIORITIES, ['normal', 'high', 'urgent']);

    const hearing = validateTaskPayload({
      matterId: 'm1',
      matterCode: '2026-DD-001',
      title: '<b>Phiên hòa giải lần 1</b>',
      kind: 'hearing',
      dueAt: '2026-12-10T09:00',
      location: 'TAND TP. Thủ Đức',
      assignee: 'LS. Võ Văn Hoà',
      status: 'todo',
      priority: 'urgent',
      notes: 'Chuẩn bị bản đồ hiện trạng',
    });
    assert.equal(hearing.title, 'Phiên hòa giải lần 1');
    assert.equal(hearing.kind, 'hearing');
    assert.equal(hearing.dueAt, '2026-12-10T09:00:00+07:00');

    // Plain task allows empty dueAt, while hearing/deadline/meeting require dueAt
    const plainTask = validateTaskPayload({
      title: 'Soạn thảo thư yêu cầu bồi thường',
      kind: 'task',
      status: 'todo',
      priority: 'normal',
      dueAt: '',
    });
    assert.equal(plainTask.dueAt, '');

    assert.throws(
      () =>
        validateTaskPayload({
          title: 'Phiên tòa',
          kind: 'hearing',
          status: 'todo',
          priority: 'high',
          dueAt: '',
        }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () => validateTaskPayload({ title: '  ', kind: 'task', status: 'todo', priority: 'normal' }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () => validateTaskPayload({ title: 'Test', kind: 'bad_kind', status: 'todo', priority: 'normal' }),
      { code: 'validation/invalid-input' }
    );

    const patch = validateTaskPatch({ status: 'done', ignoredField: 'nope' });
    assert.deepEqual(patch, { status: 'done' });
    assert.throws(() => validateTaskPatch({ ignoredField: 'nope' }), { code: 'validation/invalid-input' });
  });

  it('partitions tasks into overdue, today, next7days, later, and done using GMT+7 calendar days', () => {
    // now = 2026-12-05T10:00:00+07:00
    const now = new Date('2026-12-05T03:00:00.000Z');
    assert.equal(toVnDateKey(now), '2026-12-05');
    // Boundary: 2026-12-05T18:00:00Z is 2026-12-06T01:00+07:00
    assert.equal(toVnDateKey('2026-12-05T18:00:00Z'), '2026-12-06');

    const tasks = [
      { id: 't-over', title: 'Quá hạn hôm qua', kind: 'deadline', status: 'todo', priority: 'urgent', dueAt: '2026-12-04T17:00:00+07:00' },
      { id: 't-over-time', title: 'Quá hạn lúc 8h sáng nay', kind: 'hearing', status: 'todo', priority: 'urgent', dueAt: '2026-12-05T08:00:00+07:00' },
      { id: 't-today', title: 'Chiều nay họp', kind: 'meeting', status: 'todo', priority: 'high', dueAt: '2026-12-05T14:30:00+07:00' },
      { id: 't-7d', title: 'Xử ngày 10/12', kind: 'hearing', status: 'todo', priority: 'high', dueAt: '2026-12-10T08:30:00+07:00' },
      { id: 't-later', title: 'Cuối tháng', kind: 'task', status: 'todo', priority: 'normal', dueAt: '2026-12-28T09:00:00+07:00' },
      { id: 't-nodate', title: 'Không có ngày', kind: 'task', status: 'todo', priority: 'normal', dueAt: '' },
      { id: 't-done', title: 'Đã xong', kind: 'hearing', status: 'done', priority: 'normal', dueAt: '2026-12-04T09:00:00+07:00' },
    ];

    assert.equal(classifyTaskBucket(tasks[0], now), 'overdue');
    assert.equal(classifyTaskBucket(tasks[1], now), 'overdue');
    assert.equal(classifyTaskBucket(tasks[2], now), 'today');
    assert.equal(classifyTaskBucket(tasks[3], now), 'next7days');
    assert.equal(classifyTaskBucket(tasks[4], now), 'later');
    assert.equal(classifyTaskBucket(tasks[6], now), 'done');

    const grouped = partitionTasksForCalendar(tasks, now);
    assert.deepEqual(grouped.overdue.map((t) => t.id), ['t-over', 't-over-time']);
    assert.deepEqual(grouped.today.map((t) => t.id), ['t-today']);
    assert.deepEqual(grouped.next7days.map((t) => t.id), ['t-7d']);
    assert.deepEqual(grouped.later.map((t) => t.id), ['t-later', 't-nodate']);
    assert.deepEqual(grouped.done.map((t) => t.id), ['t-done']);

    const upcoming = getUpcomingHearingsAndDeadlines(tasks, now, 7);
    assert.equal(upcoming.overdueCount, 2);
    assert.deepEqual(upcoming.items.map((t) => t.id), ['t-over', 't-over-time', 't-today', 't-7d']);

    const grid = buildMonthCalendarGrid(tasks, 2026, 12); // Dec 2026 starts Tuesday -> leading Monday Nov 30
    assert.equal(grid.length % 7, 0);
    assert.equal(grid[0].dateKey, '2026-11-30');
    assert.equal(grid[0].inMonth, false);
    const dec10 = grid.find((cell) => cell.dateKey === '2026-12-10');
    assert.equal(dec10.inMonth, true);
    assert.deepEqual(dec10.tasks.map((t) => t.id), ['t-7d']);
  });
});
