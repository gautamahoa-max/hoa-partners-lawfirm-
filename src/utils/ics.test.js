import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeIcsText,
  formatVnIcsLocalDateTime,
  buildTaskIcs,
  buildCalendarIcs,
} from './ics.js';

describe('RFC 5545 .ics calendar export (Asia/Ho_Chi_Minh)', () => {
  it('escapes backslashes, semicolons, commas, and newlines according to RFC 5545', () => {
    assert.equal(
      escapeIcsText('Hòa giải lần 1; Phòng 204, TAND TP. Thủ Đức\nMang theo hồ sơ\\bản gốc'),
      'Hòa giải lần 1\\; Phòng 204\\, TAND TP. Thủ Đức\\nMang theo hồ sơ\\\\bản gốc'
    );
    assert.equal(escapeIcsText('Dòng 1\r\nDòng 2'), 'Dòng 1\\nDòng 2');
  });

  it('formats UTC and +07:00 timestamps deterministically into GMT+7 wall-clock YYYYMMDDTHHMMSS', () => {
    assert.equal(formatVnIcsLocalDateTime('2026-12-10T01:30:00Z'), '20261210T083000');
    assert.equal(formatVnIcsLocalDateTime('2026-12-10T14:45:00+07:00'), '20261210T144500');
    assert.equal(formatVnIcsLocalDateTime('2026-12-10'), '20261210T090000');
    assert.throws(() => formatVnIcsLocalDateTime('not-a-date'), { code: 'validation/invalid-input' });
  });

  it('builds a valid single-event VCALENDAR with Asia/Ho_Chi_Minh timezone and CRLF endings', () => {
    const ics = buildTaskIcs(
      {
        id: 'task-hearing-1',
        matterCode: '2026-DD-001',
        title: 'Phiên tòa sơ thẩm; tranh chấp đất',
        kind: 'hearing',
        dueAt: '2026-12-15T01:30:00.000Z', // 08:30 GMT+7 -> end 10:30 GMT+7 (120m for hearing)
        location: 'Phòng 03, TAND TP. Thủ Đức',
        assignee: 'LS. Võ Văn Hoà',
        notes: 'Mang theo trích lục bản đồ\nBản chính vi bằng',
      },
      { now: new Date('2026-12-05T02:00:00.000Z') }
    );

    assert.equal(ics.includes('\r\n'), true);
    assert.equal(ics.startsWith('BEGIN:VCALENDAR\r\n'), true);
    assert.equal(ics.trimEnd().endsWith('END:VCALENDAR'), true);
    assert.equal(ics.includes('TZID:Asia/Ho_Chi_Minh'), true);
    assert.equal(ics.includes('TZOFFSETFROM:+0700'), true);
    assert.equal(ics.includes('TZOFFSETTO:+0700'), true);
    assert.equal(ics.includes('UID:hqvn-task-task-hearing-1@hoabestrong.com'), true);
    assert.equal(ics.includes('DTSTART;TZID=Asia/Ho_Chi_Minh:20261215T083000'), true);
    assert.equal(ics.includes('DTEND;TZID=Asia/Ho_Chi_Minh:20261215T103000'), true);
    assert.equal(ics.includes('SUMMARY:[2026-DD-001] Phiên tòa sơ thẩm\\; tranh chấp đất'), true);
    assert.equal(ics.includes('LOCATION:Phòng 03\\, TAND TP. Thủ Đức'), true);
    assert.equal(ics.includes('TRIGGER:-P1D'), true);
  });

  it('builds a multi-event calendar skipping undated tasks and throws when no dated tasks exist', () => {
    const ics = buildCalendarIcs([
      {
        id: 't1',
        matterCode: '2026-HD-002',
        title: 'Hạn nộp kháng cáo',
        kind: 'deadline',
        dueAt: '2026-12-20T16:30:00+07:00', // 30m default -> 17:00
      },
      {
        id: 't2',
        title: 'Việc chưa ấn định ngày',
        kind: 'task',
        dueAt: '',
      },
    ]);

    const eventMatches = ics.match(/BEGIN:VEVENT/g) || [];
    assert.equal(eventMatches.length, 1);
    assert.equal(ics.includes('DTSTART;TZID=Asia/Ho_Chi_Minh:20261220T163000'), true);
    assert.equal(ics.includes('DTEND;TZID=Asia/Ho_Chi_Minh:20261220T170000'), true);

    assert.throws(() => buildCalendarIcs([{ id: 't2', title: 'No date', kind: 'task', dueAt: '' }]), {
      code: 'validation/invalid-input',
    });
  });
});
