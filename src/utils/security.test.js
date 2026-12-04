import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeInput,
  isValidPhone,
  normalizePhone,
  isValidEmail,
  checkRateLimit,
  recordSubmissionTimestamp,
} from './security.js';
import {
  CONSULTATION_STATUSES,
  CONSENT_DOCUMENT_VERSION,
  buildConsentAuditFields,
  escapeCsvField,
  buildConsultationsCsv,
  exportConsultationsCsv,
  submitConsultation,
  submitConsultationViaApi,
  createManualConsultation,
  updateConsultation,
} from '../services/consultations.js';
import {
  formatConsentDateLabels,
  getConsentYear,
  formatConsentDocumentNumber,
  formatConsentNumberLines,
  deriveFallbackConsentNumber,
  isOfflineManualSource,
  formatConsultationSource,
  buildZaloContextMessage,
} from './formatters.js';
import { FAQ_ITEMS } from '../i18n/faq.js';
import {
  buildPdfFromJpegPages,
  resolveConsentVersion,
  buildConsentPageOverlays,
  clampConsentZoom,
  computePinchZoomScroll,
} from './consentPdf.js';
import {
  FEE_CATEGORIES,
  FEE_HOMEPAGE_GROUPS,
  FEE_SCHEDULE_ITEMS,
} from '../i18n/feeSchedule.js';
import { LEGAL_KNOWLEDGE } from '../i18n/legalKnowledge.js';
import { PRACTICE_AREA_DETAILS, getAllPracticeAreas, getPracticeAreaPath } from '../i18n/practiceAreas.js';
import { TRANSLATIONS } from '../i18n/translations.js';
import { PRIVACY_POLICY_CONTENT } from '../i18n/privacyPolicy.js';
import { TERMS_OF_USE_CONTENT } from '../i18n/termsOfUse.js';
import { normalizePathname, resolveRoute, parseLegacyHashPath } from './router.js';
import {
  isAllowedOrigin,
  validateNotificationPayload,
  formatTelegramAlert,
  verifyAppCheckJwt,
  onRequest as notifyTelegramHandler,
} from '../../functions/api/notify-telegram.js';
import {
  validateSubmissionPayload,
  writeConsultationRestTransaction,
  onRequest as submitConsultationHandler,
} from '../../functions/api/submit-consultation.js';

test('sanitizeInput strips HTML, control characters, dangerous protocols, and enforces maxLength', () => {
  assert.equal(sanitizeInput('<script>alert(1)</script>Hello'), 'alert(1)Hello');
  assert.equal(sanitizeInput('<b>Bold</b> text'), 'Bold text');
  assert.equal(sanitizeInput('javascript:alert(1) data:text/html vbscript:msg'), 'alert(1) text/html msg');
  assert.equal(sanitizeInput('abc\u0000\u0007def\u007F'), 'abcdef');
  assert.equal(sanitizeInput('abcdef', 3), 'abc');
  assert.equal(sanitizeInput(null), '');
  assert.equal(sanitizeInput(12345), '');
});

test('isValidPhone validates Vietnamese and international phone formats', () => {
  assert.equal(isValidPhone('0988886447'), true);
  assert.equal(isValidPhone('098.888.6447'), true);
  assert.equal(isValidPhone('+84 988 886 447'), true);
  assert.equal(isValidPhone('(035) 123-4567'), true);
  assert.equal(isValidPhone('+14155552671'), true);

  assert.equal(isValidPhone('12345'), false);
  assert.equal(isValidPhone('098888644712345678'), false);
  assert.equal(isValidPhone('abc0988886447'), false);
  assert.equal(isValidPhone(''), false);
  assert.equal(isValidPhone(null), false);
});

test('isValidEmail validates optional client email addresses', () => {
  assert.equal(isValidEmail('khachhang@example.com'), true);
  assert.equal(isValidEmail(' vo.hoa+case1@lawfirm.vn '), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('user@localhost'), false);
  assert.equal(isValidEmail(`${'a'.repeat(145)}@a.co`), true);
  assert.equal(isValidEmail(`${'a'.repeat(147)}@a.co`), false);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail(null), false);
});

test('escapeCsvField handles RFC 4180 quoting and neutralizes formula injection', () => {
  assert.equal(escapeCsvField(null), '');
  assert.equal(escapeCsvField(undefined), '');
  assert.equal(escapeCsvField('Nguyễn Văn A'), 'Nguyễn Văn A');
  assert.equal(escapeCsvField('Tranh chấp, đất đai'), '"Tranh chấp, đất đai"');
  assert.equal(escapeCsvField('Anh "Hòa"'), '"Anh ""Hòa"""');
  assert.equal(escapeCsvField('Dòng 1\nDòng 2'), '"Dòng 1\nDòng 2"');
  assert.equal(escapeCsvField('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvField('+84988886447'), "'+84988886447");
  assert.equal(escapeCsvField('-1+1'), "'-1+1");
  assert.equal(escapeCsvField('@SUM(A1:A2)'), "'@SUM(A1:A2)");
});

test('buildConsultationsCsv and exportConsultationsCsv produce UTF-8 BOM CSV with escaped rows and consent audit columns', () => {
  const sample = [
    {
      id: 'c1',
      fullName: 'Nguyễn "An", Jr.',
      phone: '0988886447',
      email: 'an.nguyen@example.com',
      service: '=Tư vấn đặt cọc',
      status: 'new',
      notes: 'Cần tư vấn\nhợp đồng',
      lawyerNotes: '=HYPERLINK("http://bad")',
      lang: 'vi',
      source: 'web_contact_form',
      createdAt: '2026-11-13T05:00:00.000Z',
      consentNumber: '03/2026/TCT-HCS',
      consentVersion: 'HP-PDPL-03/2026',
      consentAcceptedAt: '2026-11-13T04:59:50.000Z',
    },
  ];

  const csv = buildConsultationsCsv(sample);
  const lines = csv.split('\r\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^ID,Họ và tên,Số điện thoại,Email,Dịch vụ quan tâm,.*Số Thư chấp thuận,Phiên bản chấp thuận,Thời điểm chấp thuận$/);
  assert.ok(lines[1].includes('"Nguyễn ""An"", Jr."'));
  assert.ok(lines[1].includes('an.nguyen@example.com'));
  assert.ok(lines[1].includes("'=Tư vấn đặt cọc"));
  assert.ok(lines[1].includes('"Cần tư vấn\nhợp đồng"'));
  assert.ok(lines[1].includes(`"'=HYPERLINK(""http://bad"")"`));
  assert.ok(lines[1].includes('03/2026/TCT-HCS,HP-PDPL-03/2026,2026-11-13T04:59:50.000Z'));

  const bomCsv = exportConsultationsCsv(sample);
  assert.equal(bomCsv.startsWith('\uFEFF'), true);
});

test('buildConsentAuditFields normalizes version and ISO consentAcceptedAt timestamp', () => {
  const defaults = buildConsentAuditFields();
  assert.equal(defaults.consentVersion, CONSENT_DOCUMENT_VERSION);
  assert.match(defaults.consentAcceptedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);

  const custom = buildConsentAuditFields({
    consentVersion: '<b>HP-PDPL-03/2026</b>',
    consentAcceptedAt: '2026-11-15T05:10:00.000Z',
  });
  assert.equal(custom.consentVersion, 'HP-PDPL-03/2026');
  assert.equal(custom.consentAcceptedAt, '2026-11-15T05:10:00.000Z');

  const invalidTs = buildConsentAuditFields({
    consentVersion: 'HP-PDPL-02/2026',
    consentAcceptedAt: 'not-a-timestamp',
  });
  assert.match(invalidTs.consentAcceptedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
});

test('CONSULTATION_STATUSES and submitConsultation validation reject invalid payloads', async () => {
  assert.deepEqual(CONSULTATION_STATUSES, ['new', 'contacted', 'in_progress', 'completed']);

  await assert.rejects(
    () => submitConsultation({ fullName: '<b></b>', phone: '0988886447', notes: 'Test' }),
    { code: 'validation/invalid-input' }
  );
  await assert.rejects(
    () => submitConsultation({ fullName: 'Nguyen A', phone: '123', notes: 'Test' }),
    { code: 'validation/invalid-input' }
  );
  await assert.rejects(
    () => submitConsultation({ fullName: 'Nguyen A', phone: '0988886447', notes: '   ' }),
    { code: 'validation/invalid-input' }
  );
  await assert.rejects(
    () => submitConsultation({ fullName: 'Nguyen A', phone: '0988886447', notes: 'Test', consent: false }),
    { code: 'validation/invalid-input' }
  );
  await assert.rejects(
    () => submitConsultation({ fullName: 'Nguyen A', phone: '0988886447', email: 'not-an-email', notes: 'Test' }),
    { code: 'validation/invalid-input' }
  );
});

test('formatConsentDateLabels formats NĐ 30 Vietnamese and English dates in GMT+7', () => {
  const jan = formatConsentDateLabels('2026-01-05T10:00:00.000Z');
  assert.equal(jan.vi, 'Đắk Lắk, ngày 05 tháng 01 năm 2026');
  assert.equal(jan.en, 'Dak Lak, January 5, 2026');

  const nov = formatConsentDateLabels('2026-11-15T05:38:00.000Z');
  assert.equal(nov.vi, 'Đắk Lắk, ngày 15 tháng 11 năm 2026');
  assert.equal(nov.en, 'Dak Lak, November 15, 2026');

  const fallback = formatConsentDateLabels('');
  assert.match(fallback.vi, /^Đắk Lắk, ngày \d{2} tháng \d{1,2} năm \d{4}$/);
  assert.match(fallback.en, /^Dak Lak, [A-Z][a-z]+ \d{1,2}, \d{4}$/);
});

test('resolveConsentVersion resolves exact versioned PDF or falls back safely', () => {
  const registry = {
    'HP-PDPL-02/2026': { version: 'HP-PDPL-02/2026', pdfUrl: '/v2.pdf' },
    'HP-PDPL-03/2026': { version: 'HP-PDPL-03/2026', pdfUrl: '/v3.pdf' },
  };
  const exact = resolveConsentVersion(registry, 'HP-PDPL-02/2026', 'HP-PDPL-03/2026');
  assert.equal(exact.pdfUrl, '/v2.pdf');
  assert.equal(exact.isExactVersionMatch, true);

  const fallback = resolveConsentVersion(registry, 'HP-PDPL-99/2099', 'HP-PDPL-03/2026');
  assert.equal(fallback.pdfUrl, '/v3.pdf');
  assert.equal(fallback.isExactVersionMatch, false);
});

test('buildPdfFromJpegPages produces valid multi-page A4 PDF readable by pdfjs-dist', async () => {
  const tinyJpegBytes = Uint8Array.from(
    Buffer.from(
      '/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAAqADAAQAAAABAAAAAgAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgAAgACAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMAAgICAgICAwICAwUDAwMFBgUFBQUGCAYGBgYGCAoICAgICAgKCgoKCgoKCgwMDAwMDA4ODg4ODw8PDw8PDw8PD//bAEMBAgICBAQEBwQEBxALCQsQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEP/dAAQAAf/aAAwDAQACEQMRAD8A/fyiiigD/9k=',
      'base64'
    )
  );

  assert.throws(() => buildPdfFromJpegPages([]), /At least one rendered JPEG page/);

  const pdfBytes = buildPdfFromJpegPages([
    { bytes: tinyJpegBytes, widthPx: 1240, heightPx: 1754 },
    { bytes: tinyJpegBytes, widthPx: 1240, heightPx: 1754 },
  ]);

  const asciiHead = Buffer.from(pdfBytes.subarray(0, 8)).toString('ascii');
  const asciiTail = Buffer.from(pdfBytes.subarray(-6)).toString('ascii');
  assert.equal(asciiHead, '%PDF-1.4');
  assert.equal(asciiTail, '%%EOF\n');

  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjsLib.getDocument({ data: pdfBytes, verbosity: 0 }).promise;
  assert.equal(doc.numPages, 2);
  const p1 = await doc.getPage(1);
  const vp = p1.getViewport({ scale: 1 });
  assert.ok(Math.abs(vp.width - 595.28) < 0.05);
  assert.ok(Math.abs(vp.height - 841.99) < 0.2);
  await doc.destroy();
});

test('FEE_SCHEDULE_ITEMS contains 20 civil-law rows synced in content and floor price with FEE_HOMEPAGE_GROUPS', () => {
  assert.equal(FEE_SCHEDULE_ITEMS.length, 20);
  const validCategories = new Set(FEE_CATEGORIES.map((c) => c.id).filter((id) => id !== 'all'));
  const bannedTerms = ['Mild Sunshine', 'Hải quan', 'visa', 'hình sự', 'Đăng ký kinh doanh', 'môi giới thương mại', 'Tổi thiểu'];

  FEE_SCHEDULE_ITEMS.forEach((item, idx) => {
    assert.equal(item.stt, idx + 1);
    assert.ok(validCategories.has(item.category), `Invalid category on item ${item.stt}`);
    assert.ok(item.service.vi.length > 0 && item.service.en.length > 0);
    assert.ok(item.fee.vi.length > 0 && item.fee.en.length > 0);
    for (const banned of bannedTerms) {
      assert.equal(item.service.vi.toLowerCase().includes(banned.toLowerCase()), false);
      assert.equal(item.fee.vi.toLowerCase().includes(banned.toLowerCase()), false);
    }
  });

  assert.equal(FEE_HOMEPAGE_GROUPS.vi.length, 3);
  assert.equal(FEE_HOMEPAGE_GROUPS.en.length, 3);
  assert.equal(FEE_HOMEPAGE_GROUPS.vi[1].priceText, '5.000.000');
  assert.equal(FEE_HOMEPAGE_GROUPS.en[1].priceText, '5.000.000');
  for (const group of FEE_HOMEPAGE_GROUPS.vi) {
    const groupRows = FEE_SCHEDULE_ITEMS.filter((row) => row.category === group.id);
    assert.ok(groupRows.length >= 4, `Group ${group.id} should back homepage bullets`);
    assert.ok(
      groupRows.some((row) => row.fee.vi.includes(group.priceText)),
      `Expected homepage floor ${group.priceText} to appear in ${group.id} detailed schedule`
    );
  }
});

test('Consent numbering formatters and legacy chronological fallback avoid collisions', () => {
  // Dec 31 2026 18:00 UTC is Jan 1 2027 01:00 in GMT+7
  assert.equal(getConsentYear('2026-12-31T18:00:00.000Z'), '2027');
  assert.equal(getConsentYear('2026-11-19T01:00:00.000Z'), '2026');

  assert.equal(formatConsentDocumentNumber(1, '2026'), '01/2026/TCT-HCS');
  assert.equal(formatConsentDocumentNumber(12, '2026'), '12/2026/TCT-HCS');
  assert.equal(formatConsentDocumentNumber(105, '2026'), '105/2026/TCT-HCS');
  assert.equal(formatConsentDocumentNumber(0, '2026'), '');
  assert.equal(formatConsentDocumentNumber(-2, '2026'), '');

  const lines = formatConsentNumberLines('07/2026/TCT-HCS', '2026-11-19T01:00:00.000Z');
  assert.deepEqual(lines, {
    vi: 'Số: 07/2026/TCT-HCS',
    en: 'Ref. No.: 07/2026/TCT-HCS',
    legacyEn: 'Ref. No. 07/2026/TCT-HCS',
  });

  const placeholderLines = formatConsentNumberLines('', '2026-11-19T01:00:00.000Z');
  assert.equal(placeholderLines.vi, 'Số: ....../2026/TCT-HCS');
  assert.equal(placeholderLines.en, 'Ref. No.: ....../2026/TCT-HCS');

  const inquiries = [
    { id: 'c3', createdAt: '2026-11-18T00:00:00.000Z', consentSeq: 2 },
    { id: 'c1', createdAt: '2026-11-15T00:00:00.000Z' },
    { id: 'c2', createdAt: '2026-11-16T00:00:00.000Z' },
    { id: 'c4', createdAt: '2026-11-19T00:00:00.000Z', consentNumber: '04/2026/TCT-HCS' },
  ];
  assert.equal(deriveFallbackConsentNumber(inquiries[1], inquiries), '01/2026/TCT-HCS');
  assert.equal(deriveFallbackConsentNumber(inquiries[0], inquiries), '02/2026/TCT-HCS');
  // c2 skips seq 2 because c3 already claimed 2, gets 03/2026/TCT-HCS
  assert.equal(deriveFallbackConsentNumber(inquiries[2], inquiries), '03/2026/TCT-HCS');
  assert.equal(deriveFallbackConsentNumber(inquiries[3], inquiries), '04/2026/TCT-HCS');
});

test('buildConsentPageOverlays builds interleaved Page 1 and legacy split Page 1/6 overlays', () => {
  const dateLabels = formatConsentDateLabels('2026-11-19T01:00:00.000Z');
  const interleavedEntry = { version: 'HP-PDPL-03/2026', layout: 'interleaved' };

  const p1 = buildConsentPageOverlays({
    pageNumber: 1,
    archiveEntry: interleavedEntry,
    dateLabels,
    consentNumber: '05/2026/TCT-HCS',
    isoTimestamp: '2026-11-19T01:00:00.000Z',
  });
  assert.equal(p1.length, 4);
  assert.deepEqual(p1[0], { placeholder: 'Số: 00/2026/TCT-HCS', text: 'Số: 05/2026/TCT-HCS', fontStyle: 'normal' });
  assert.deepEqual(p1[1], { placeholder: 'Ref. No.: 00/2026/TCT-HCS', text: 'Ref. No.: 05/2026/TCT-HCS', fontStyle: 'italic' });
  assert.equal(p1[2].placeholder, 'Đắk Lắk, năm 2026');
  assert.equal(p1[3].placeholder, 'Dak Lak, 2026');

  assert.deepEqual(
    buildConsentPageOverlays({ pageNumber: 2, archiveEntry: interleavedEntry, dateLabels, consentNumber: '05/2026/TCT-HCS' }),
    []
  );

  const splitEntry = { version: 'HP-PDPL-02/2026', layout: 'split' };
  const legacyP1 = buildConsentPageOverlays({ pageNumber: 1, archiveEntry: splitEntry, dateLabels, consentNumber: '05/2026/TCT-HCS' });
  assert.equal(legacyP1.length, 2);
  assert.equal(legacyP1[0].placeholder, 'Số: 02/2026/TCT-HCS');
  const legacyP6 = buildConsentPageOverlays({ pageNumber: 6, archiveEntry: splitEntry, dateLabels, consentNumber: '05/2026/TCT-HCS' });
  assert.equal(legacyP6.length, 2);
  assert.deepEqual(legacyP6[0], { placeholder: 'Ref. No. 02/2026/TCT-HCS', text: 'Ref. No. 05/2026/TCT-HCS', fontStyle: 'italic' });
});

test('HP-PDPL-03-2026.pdf contains single unified interleaved bilingual content and Page 1 placeholders', async () => {
  const fs = await import('node:fs');
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(fs.readFileSync(new URL('../assets/consent/HP-PDPL-03-2026.pdf', import.meta.url)));
  const doc = await pdfjsLib.getDocument({ data, verbosity: 0 }).promise;
  assert.ok(doc.numPages >= 6);

  const pageTexts = [];
  for (let p = 1; p <= doc.numPages; p += 1) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    if (p === 1) {
      for (const expectedPlaceholder of ['Số: 00/2026/TCT-HCS', 'Ref. No.: 00/2026/TCT-HCS', 'Đắk Lắk, năm 2026', 'Dak Lak, 2026']) {
        assert.ok(
          tc.items.some((item) => item.str?.trim() === expectedPlaceholder),
          `Expected exact single text item ${expectedPlaceholder} on Page 1`
        );
      }
    }
    pageTexts.push(tc.items.map((i) => i.str).join(' '));
  }
  await doc.destroy();

  const normalize = (s) => s.replace(/\s+/g, ' ');
  const p1Text = normalize(pageTexts[0]);
  assert.ok(p1Text.includes('THƯ CHẤP THUẬN') && p1Text.includes('LETTER OF CONSENT'));

  const allText = normalize(pageTexts.join(' '));
  assert.ok(allText.includes('Điều 2.') && allText.includes('Article 2.'));
  assert.ok(allText.includes('Điều 5.') && allText.includes('Article 5.'));
  // Ensure unified bilingual text: only ONE LETTER OF CONSENT heading across the whole PDF
  assert.equal(allText.match(/LETTER OF CONSENT/g)?.length, 1);
  // Single signature block at end has both VN & EN party headers together
  const lastPageText = normalize(pageTexts[pageTexts.length - 1]);
  assert.ok(lastPageText.includes('KHÁCH HÀNG /') && lastPageText.includes('HOA & ASSOCIATES LAW FIRM LLC'));
});

test('normalizePhone canonicalizes Vietnamese and international phone formats', () => {
  assert.equal(normalizePhone('098.888.6447'), '0988886447');
  assert.equal(normalizePhone('+84 988 886 447'), '0988886447');
  assert.equal(normalizePhone('84988886447'), '0988886447');
  assert.equal(normalizePhone('0084988886447'), '0988886447');
  assert.equal(normalizePhone('+1 (415) 555-2671'), '+14155552671');
  assert.equal(normalizePhone('0014155552671'), '+14155552671');
  assert.equal(normalizePhone(null), '');
});

test('Offline manual sources, source labels, Zalo summary builder, and consent number skipping', () => {
  assert.equal(isOfflineManualSource('zalo'), true);
  assert.equal(isOfflineManualSource('hotline'), true);
  assert.equal(isOfflineManualSource('office'), true);
  assert.equal(isOfflineManualSource('web_contact_form'), false);
  assert.equal(isOfflineManualSource('bang_gia:#01'), false);

  assert.equal(formatConsultationSource(''), 'Form liên hệ');
  assert.equal(formatConsultationSource('web_contact_form'), 'Form liên hệ');
  assert.equal(formatConsultationSource('zalo'), 'Zalo');
  assert.equal(formatConsultationSource('hotline'), 'Hotline');
  assert.equal(formatConsultationSource('office'), 'Trực tiếp VP');
  assert.equal(formatConsultationSource('bang_gia:#01'), 'Bảng giá #01');
  assert.equal(formatConsultationSource('trang_chu:advisory'), 'Trang chủ • Tư vấn');
  assert.equal(formatConsultationSource('trang_chu:representation'), 'Trang chủ • Ngoài tố tụng');
  assert.equal(formatConsultationSource('trang_chu:litigation'), 'Trang chủ • Tranh tụng');

  const msgVi = buildZaloContextMessage({
    fullName: 'Nguyễn Văn A',
    consentNumber: '08/2026/TCT-HCS',
    notes: 'A'.repeat(400),
    lang: 'vi',
  });
  assert.ok(msgVi.length <= 350);
  assert.ok(msgVi.includes('Nguyễn Văn A'));
  assert.ok(msgVi.includes('08/2026/TCT-HCS'));
  assert.ok(msgVi.endsWith('...'));

  const msgEn = buildZaloContextMessage({
    fullName: 'Jane Doe',
    notes: 'Boundary claim inquiry',
    lang: 'en',
  });
  assert.ok(msgEn.includes('Hello Hoa Quyen Law Firm LLC (Jane Doe)'));
  assert.ok(msgEn.includes('Boundary claim inquiry'));

  const mixedInquiries = [
    { id: 'w1', createdAt: '2026-11-15T00:00:00.000Z', source: 'web_contact_form' },
    { id: 'm1', createdAt: '2026-11-14T00:00:00.000Z', source: 'zalo' },
    { id: 'm2', createdAt: '2026-11-16T00:00:00.000Z', source: 'hotline' },
    { id: 'w2', createdAt: '2026-11-17T00:00:00.000Z', source: 'bang_gia:#01' },
  ];
  assert.equal(deriveFallbackConsentNumber(mixedInquiries[1], mixedInquiries), '');
  assert.equal(deriveFallbackConsentNumber(mixedInquiries[2], mixedInquiries), '');
  assert.equal(deriveFallbackConsentNumber(mixedInquiries[0], mixedInquiries), '01/2026/TCT-HCS');
  assert.equal(deriveFallbackConsentNumber(mixedInquiries[3], mixedInquiries), '02/2026/TCT-HCS');
});

test('createManualConsultation rejects invalid inputs and disallowed sources', async () => {
  await assert.rejects(
    () => createManualConsultation({ fullName: '  ', phone: '0988886447', notes: 'Tư vấn', source: 'zalo' }),
    { code: 'validation/invalid-input' }
  );
  await assert.rejects(
    () => createManualConsultation({ fullName: 'Trần Văn B', phone: '123', notes: 'Tư vấn', source: 'zalo' }),
    { code: 'validation/invalid-input' }
  );
  await assert.rejects(
    () => createManualConsultation({ fullName: 'Trần Văn B', phone: '0988886447', notes: '', source: 'hotline' }),
    { code: 'validation/invalid-input' }
  );
  await assert.rejects(
    () => createManualConsultation({ fullName: 'Trần Văn B', phone: '0988886447', notes: 'Hồ sơ', source: 'web_contact_form' }),
    { code: 'validation/invalid-input' }
  );
});

test('GEO/AEO artifacts (index.html JSON-LD, llms.txt, robots.txt, sitemap.xml) stay in sync', async () => {
  const fs = await import('node:fs');
  const baseUrl = 'https://hoabestrong.com/';

  const indexHtml = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const ldMatch = indexHtml.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
  assert.ok(ldMatch, 'Expected application/ld+json script in index.html');
  const jsonLd = JSON.parse(ldMatch[1]);
  const graph = jsonLd['@graph'];
  assert.ok(Array.isArray(graph));

  const firm = graph.find((node) => node['@type'] === 'LegalService');
  const lawyer = graph.find((node) => node['@type'] === 'Person');
  const faq = graph.find((node) => node['@type'] === 'FAQPage');
  assert.ok(firm && lawyer && faq);

  assert.equal(firm.hasOfferCatalog.itemListElement.length, FEE_SCHEDULE_ITEMS.length);
  for (const item of FEE_SCHEDULE_ITEMS) {
    assert.ok(
      firm.hasOfferCatalog.itemListElement.some((offer) => offer.itemOffered?.name === item.service.vi),
      `Missing service in JSON-LD OfferCatalog: ${item.service.vi}`
    );
  }
  const offers = firm.hasOfferCatalog.itemListElement;
  assert.equal(offers[3]?.priceSpecification?.maxPrice, 10000000);
  assert.equal(offers[5]?.priceSpecification?.minPrice, 3000000);
  assert.equal(offers[6]?.priceSpecification?.minPrice, 6000000);
  assert.equal(offers[6]?.priceSpecification?.maxPrice, 12000000);
  assert.equal(offers[8]?.priceSpecification?.minPrice, 5000000);
  assert.equal(offers[10]?.priceSpecification?.minPrice, 15000000);
  assert.equal(offers[10]?.priceSpecification?.maxPrice, undefined);

  assert.equal(FAQ_ITEMS.vi.length, 6);
  assert.equal(FAQ_ITEMS.en.length, 6);
  assert.equal(faq.mainEntity.length, FAQ_ITEMS.vi.length);
  faq.mainEntity.forEach((qNode, idx) => {
    assert.equal(qNode.name, FAQ_ITEMS.vi[idx].q);
    assert.equal(qNode.acceptedAnswer?.text, FAQ_ITEMS.vi[idx].a);
  });

  const llmsTxt = fs.readFileSync(new URL('../../public/llms.txt', import.meta.url), 'utf8');
  assert.ok(llmsTxt.includes(baseUrl));
  assert.ok(llmsTxt.includes('098.888.6447'));
  for (const item of FEE_SCHEDULE_ITEMS) {
    assert.ok(llmsTxt.includes(item.service.vi), `Missing fee item in llms.txt: ${item.service.vi}`);
  }
  for (const qa of FAQ_ITEMS.vi) {
    assert.ok(llmsTxt.includes(qa.q), `Missing FAQ question in llms.txt: ${qa.q}`);
  }

  const robotsTxt = fs.readFileSync(new URL('../../public/robots.txt', import.meta.url), 'utf8');
  assert.ok(robotsTxt.includes(`Sitemap: ${baseUrl}sitemap.xml`));

  const sitemapXml = fs.readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8');
  assert.ok(sitemapXml.includes(`<loc>${baseUrl}</loc>`));
  assert.ok(sitemapXml.includes(`<loc>${baseUrl}llms.txt</loc>`));
  for (const slug of ['/luat-su', '/bang-gia', '/lien-he', '/kien-thuc-phap-luat', '/chinh-sach-bao-mat', '/dieu-khoan-su-dung']) {
    assert.ok(sitemapXml.includes(`<loc>https://hoabestrong.com${slug}</loc>`), `Missing ${slug} in sitemap.xml`);
  }
  for (const article of LEGAL_KNOWLEDGE.vi.articles) {
    assert.ok(
      sitemapXml.includes(`<loc>https://hoabestrong.com/kien-thuc-phap-luat/${article.id}</loc>`),
      `Missing article ${article.id} in sitemap.xml`
    );
  }
  assert.equal(sitemapXml.includes('#/'), false);
  assert.equal(robotsTxt.includes('Disallow: /quan-tri'), true);
});

test('Consent modal zoom clamping and pinch focal-point scroll calculation', () => {
  assert.equal(clampConsentZoom(0.2), 0.75);
  assert.equal(clampConsentZoom(4.5), 2.5);
  assert.equal(clampConsentZoom(1.456), 1.46);
  assert.equal(clampConsentZoom('invalid'), 1);

  const zoomedIn = computePinchZoomScroll({
    startZoom: 1,
    targetZoom: 2,
    startScrollLeft: 0,
    startScrollTop: 100,
    focalX: 150,
    focalY: 200,
  });
  assert.deepEqual(zoomedIn, { zoom: 2, scrollLeft: 150, scrollTop: 400 });

  const zoomedOutFloor = computePinchZoomScroll({
    startZoom: 1,
    targetZoom: 0.5,
    startScrollLeft: 0,
    startScrollTop: 0,
    focalX: 200,
    focalY: 200,
  });
  assert.deepEqual(zoomedOutFloor, { zoom: 0.75, scrollLeft: 0, scrollTop: 0 });
});

test('P0 security hardening: admin email allowlist removed from firebase.js and firestore.rules tightened', async () => {
  const fs = await import('node:fs');
  const firebaseModule = await import('../services/firebase.js');
  const firebaseSrc = fs.readFileSync(new URL('../services/firebase.js', import.meta.url), 'utf8');
  assert.equal('AUTHORIZED_EMAILS' in firebaseModule, false);
  assert.equal('isAuthorizedAdmin' in firebaseModule, false);
  assert.equal(firebaseSrc.includes('vovanhoa.bank@gmail.com'), false);
  assert.equal(firebaseSrc.includes('AUTHORIZED_EMAILS'), false);
  assert.ok(firebaseSrc.includes('ReCaptchaEnterpriseProvider'));
  assert.ok(firebaseSrc.includes('VITE_FIREBASE_APPCHECK_SITE_KEY'));

  const rules = fs.readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
  assert.ok(rules.includes('request.auth.token.admin == true'));
  assert.ok(rules.includes('request.auth.token.email_verified == true'));
  assert.equal(rules.includes('email_verified == true : true'), false);
  assert.ok(rules.includes('data.createdAt == request.time'));
  assert.ok(rules.includes("'consentVersion' in data"));
  assert.ok(rules.includes("'consentAcceptedAt' in data"));
  for (const field of ['practiceArea', 'priority', 'nextActionAt', 'nextActionNote', 'conflictCheck', 'conflictNotes']) {
    assert.ok(rules.includes(`'${field}'`), `Missing ${field} in firestore.rules`);
  }
});

test('updateConsultation rejects invalid CRM Phase 2 patch fields', async () => {
  await assert.rejects(
    () => updateConsultation('doc-1', { priority: 'critical' }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { conflictCheck: 'unknown' }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { practiceArea: 'tax-fraud' }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { nextActionNote: 'a'.repeat(301) }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { conflictNotes: 'b'.repeat(1001) }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { nextActionAt: 'not-a-date' }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
});

test('P0 bilingual Hero, Legal Disclaimer, Privacy Policy, and Terms copy exist for VI & EN', () => {
  for (const locale of ['vi', 'en']) {
    const t = TRANSLATIONS[locale];
    assert.ok(t.hero?.headlineLine1 && t.hero?.headlineLine2 && t.hero?.subtitle);
    assert.ok(t.hero?.primaryCta && t.hero?.secondaryCta);
    assert.ok(t.footer?.privacyLink && t.footer?.termsLink && t.footer?.disclaimer);
    assert.ok(t.contactPage?.form?.disclaimerTitle && t.contactPage?.form?.disclaimerText);
    assert.ok(t.articleDisclaimer?.title && t.articleDisclaimer?.text);
    assert.ok(t.legalPages?.privacy?.sections?.length >= 4);
    assert.ok(t.legalPages?.terms?.sections?.length >= 4);
  }
});

test('Structured Privacy Policy content covers 8 PDPL articles, SLAs, 10 rights, and safety advisory in VI & EN', () => {
  for (const locale of ['vi', 'en']) {
    const content = PRIVACY_POLICY_CONTENT[locale];
    assert.ok(content.viewConsentBtn && !content.viewConsentBtn.includes('HP-PDPL-03/2026'));
    assert.equal(content.articles?.length, 8);

    const ids = content.articles.map((a) => a.id);
    assert.equal(new Set(ids).size, 8);
    for (const id of ids) {
      assert.match(id, /^[a-z0-9-]+$/);
    }

    const byId = Object.fromEntries(content.articles.map((a) => [a.id, a]));
    assert.equal(byId['du-lieu-thu-thap']?.twoColCards?.length, 2);
    assert.equal(byId['muc-dich-xu-ly']?.purposeGroups?.length, 2);
    assert.equal(byId['chia-se-va-xuyen-bien-gioi']?.recipientCards?.length, 3);
    assert.ok(byId['bao-mat-va-khuyen-cao']?.safetyAdvisory?.items?.length >= 3);
    assert.equal(byId['luu-tru-va-thoi-han']?.slaRows?.length, 5);
    assert.equal(byId['quyen-va-nghia-vu']?.rightsList?.length, 10);
  }
});

test('Structured Terms of Use & Legal Disclaimer adapts Kirkland disclaimer to Vietnamese law for VI & EN', () => {
  for (const locale of ['vi', 'en']) {
    const content = TERMS_OF_USE_CONTENT[locale];
    assert.equal(content.articles?.length, 7);

    const ids = content.articles.map((a) => a.id);
    assert.equal(new Set(ids).size, 7);
    for (const id of ids) {
      assert.match(id, /^[a-z0-9-]+$/);
    }

    const serialized = JSON.stringify(content);
    assert.equal(serialized.includes('Kirkland'), false);
    assert.equal(serialized.includes('certain states'), false);

    const byId = Object.fromEntries(content.articles.map((a) => [a.id, a]));
    if (locale === 'vi') {
      const externalText = byId['lien-ket-ngoai']?.paragraphs?.join(' ') || '';
      assert.ok(externalText.includes('tuyên bố hay cam đoan'));
      assert.equal(externalText.includes('bảo đảm'), false);
    }
    const ipText = byId['thong-tin-hanh-nghe-va-shtt']?.paragraphs?.join(' ') || '';
    assert.ok(ipText.includes('Duy Nguyen'));
    assert.ok(ipText.includes('Pexels License'));
  }
});

test('P1 content accuracy, EN formatting consistency, and source labels hold across locales', () => {
  for (const locale of ['vi', 'en']) {
    const serialized = JSON.stringify(LEGAL_KNOWLEDGE[locale]);
    assert.equal(serialized.includes('25 năm'), false);
    assert.equal(serialized.includes('25 years'), false);
    assert.ok(LEGAL_KNOWLEDGE[locale].ctaTitle && LEGAL_KNOWLEDGE[locale].ctaBtn1);
  }

  for (const card of FEE_HOMEPAGE_GROUPS.en) {
    assert.equal(card.currency, 'VND');
  }
  assert.equal(TRANSLATIONS.en.lawyerBio.phoneFormatted, '+84 98.888.6447');
  assert.equal(TRANSLATIONS.en.contactPage.sidebar.zaloVal, '+84 98.888.6447');
  assert.equal(formatConsultationSource('kien_thuc'), 'Cập nhật pháp luật');
  assert.equal(formatConsultationSource('luat_su'), 'Hồ sơ luật sư');
});

test('Clean URL router resolves canonical paths, legacy hash redirects, and Cloudflare Pages security headers', async () => {
  const fs = await import('node:fs');

  assert.equal(normalizePathname('/bang-gia/'), '/bang-gia');
  assert.equal(normalizePathname('luat-su?utm=1#top'), '/luat-su');
  assert.equal(normalizePathname('/kien-thuc-phap-luat/index.html'), '/kien-thuc-phap-luat');

  assert.deepEqual(resolveRoute('/'), { key: 'home', canonicalPath: '/', articleId: null });
  assert.deepEqual(resolveRoute('/gioi-thieu'), { key: 'lawyer', canonicalPath: '/luat-su', articleId: null });
  assert.deepEqual(resolveRoute('/phi-dich-vu/'), { key: 'feeSchedule', canonicalPath: '/bang-gia', articleId: null });
  assert.deepEqual(resolveRoute('/kien-thuc-phap-luat/bay-phap-ly-hop-dong-dat-coc-luat-dat-dai-2024'), {
    key: 'knowledge',
    canonicalPath: '/kien-thuc-phap-luat/bay-phap-ly-hop-dong-dat-coc-luat-dat-dai-2024',
    articleId: 'bay-phap-ly-hop-dong-dat-coc-luat-dat-dai-2024',
  });

  assert.equal(parseLegacyHashPath('#/bang-gia'), '/bang-gia');
  assert.equal(parseLegacyHashPath('#/kien-thuc-phap-luat/bay-phap-ly-hop-dong-dat-coc-luat-dat-dai-2024'), '/kien-thuc-phap-luat/bay-phap-ly-hop-dong-dat-coc-luat-dat-dai-2024');
  assert.equal(parseLegacyHashPath('#linh-vuc'), null);

  const headers = fs.readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8');
  assert.ok(headers.includes('X-Frame-Options: DENY'));
  assert.ok(headers.includes("frame-ancestors 'none'"));
  assert.ok(headers.includes('Strict-Transport-Security:'));
  assert.ok(headers.includes('Cross-Origin-Opener-Policy: same-origin-allow-popups'));
  assert.ok(headers.includes('X-Robots-Tag: noindex, nofollow'));

  const redirects = fs.readFileSync(new URL('../../public/_redirects', import.meta.url), 'utf8');
  assert.ok(redirects.includes('/contact /lien-he 301'));
  assert.ok(redirects.includes('/admin /quan-tri 301'));
});

test('Telegram Pages Function origin allowlist, payload validation, and PDPL minimal formatting', () => {
  assert.equal(isAllowedOrigin('https://hoabestrong.com'), true);
  assert.equal(isAllowedOrigin('https://www.hoabestrong.com'), true);
  assert.equal(isAllowedOrigin('https://hoa-partners-lawfirm.pages.dev'), true);
  assert.equal(isAllowedOrigin('https://evil.com'), false);
  assert.equal(isAllowedOrigin('http://hoabestrong.com'), false);
  assert.equal(isAllowedOrigin(''), false);

  assert.equal(validateNotificationPayload({ fullName: '  ', phone: '0988886447' }).ok, false);
  assert.equal(validateNotificationPayload({ fullName: 'Nguyễn Văn A', phone: '123' }).ok, false);
  assert.equal(
    validateNotificationPayload({ fullName: 'Nguyễn Văn A', phone: '0988886447', email: 'bad-email' }).ok,
    false
  );

  const malformedConsent = validateNotificationPayload({
    fullName: 'Nguyễn Văn A',
    phone: '0988886447',
    consentNumber: '<script>09/2026</script>',
  });
  assert.equal(malformedConsent.ok, true);
  assert.equal(malformedConsent.data.consentNumber, '');

  const valid = validateNotificationPayload({
    fullName: 'Trần <script>An</script> & Con',
    phone: '0988886447',
    email: 'an@example.com',
    service: 'Tư vấn > Đất đai',
    source: 'bang_gia:#01',
    lang: 'vi',
    consentNumber: '09/2026/TCT-HCS',
    notes: 'BÍ MẬT VỤ ÁN TUYỆT ĐỐI KHÔNG GỬI TELEGRAM',
  });
  assert.equal(valid.ok, true);
  assert.equal('notes' in valid.data, false);
  assert.equal(valid.data.consentNumber, '09/2026/TCT-HCS');

  const alertText = formatTelegramAlert(
    { ...valid.data, notes: 'BÍ MẬT VỤ ÁN TUYỆT ĐỐI KHÔNG GỬI TELEGRAM' },
    new Date('2026-11-29T03:45:00.000Z')
  );
  assert.ok(alertText.includes('09/2026/TCT-HCS'));
  assert.ok(alertText.includes('Trần &lt;script&gt;An&lt;/script&gt; &amp; Con'));
  assert.ok(alertText.includes('Tư vấn &gt; Đất đai'));
  assert.ok(alertText.includes('Bảng giá #01 (VI)'));
  assert.ok(alertText.includes('10:45 29/11/2026 (GMT+7)'));
  assert.ok(alertText.includes('https://hoabestrong.com/quan-tri'));
  assert.equal(alertText.includes('BÍ MẬT VỤ ÁN'), false);
  assert.equal(alertText.includes('<script>'), false);
});

test('Telegram Pages Function verifies Firebase App Check RS256 JWTs and rejects forged/expired tokens', async () => {
  const { publicKey, privateKey } = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify']
  );

  const publicJwk = await crypto.subtle.exportKey('jwk', publicKey);
  const kid = 'test-kid-1';
  const jwks = { keys: [{ ...publicJwk, kid, use: 'sig', alg: 'RS256' }] };
  const now = 1_800_000_000;

  const toB64Url = (objOrBytes) => {
    const bytes =
      objOrBytes instanceof Uint8Array
        ? objOrBytes
        : new TextEncoder().encode(JSON.stringify(objOrBytes));
    return Buffer.from(bytes).toString('base64url');
  };

  const signJwt = async (header, payload) => {
    const signingInput = `${toB64Url(header)}.${toB64Url(payload)}`;
    const sig = await crypto.subtle.sign(
      'RSASSA-PKCS1-v1_5',
      privateKey,
      new TextEncoder().encode(signingInput)
    );
    return `${signingInput}.${toB64Url(new Uint8Array(sig))}`;
  };

  const baseHeader = { alg: 'RS256', typ: 'JWT', kid };
  const basePayload = {
    iss: 'https://firebaseappcheck.googleapis.com/1017268024729',
    aud: ['projects/1017268024729', 'projects/hoa-partners'],
    sub: '1:1017268024729:web:6158e79e04cbd6af5dcf08',
    iat: now - 30,
    exp: now + 300,
  };

  const validToken = await signJwt(baseHeader, basePayload);
  assert.deepEqual(
    (await verifyAppCheckJwt(validToken, { jwks, nowSeconds: now })).valid,
    true
  );

  const expiredToken = await signJwt(baseHeader, { ...basePayload, exp: now - 1 });
  assert.deepEqual(await verifyAppCheckJwt(expiredToken, { jwks, nowSeconds: now }), {
    valid: false,
    reason: 'token-expired',
  });

  const wrongSubToken = await signJwt(baseHeader, { ...basePayload, sub: 'wrong-app-id' });
  assert.deepEqual(await verifyAppCheckJwt(wrongSubToken, { jwks, nowSeconds: now }), {
    valid: false,
    reason: 'invalid-sub',
  });

  const wrongAudToken = await signJwt(baseHeader, { ...basePayload, aud: ['projects/999'] });
  assert.deepEqual(await verifyAppCheckJwt(wrongAudToken, { jwks, nowSeconds: now }), {
    valid: false,
    reason: 'invalid-aud',
  });

  const wrongIssToken = await signJwt(baseHeader, { ...basePayload, iss: 'https://evil.example' });
  assert.deepEqual(await verifyAppCheckJwt(wrongIssToken, { jwks, nowSeconds: now }), {
    valid: false,
    reason: 'invalid-iss',
  });

  const tamperedParts = validToken.split('.');
  const tamperedPayload = toB64Url({ ...basePayload, exp: now + 9999 });
  const tamperedToken = `${tamperedParts[0]}.${tamperedPayload}.${tamperedParts[2]}`;
  assert.deepEqual(await verifyAppCheckJwt(tamperedToken, { jwks, nowSeconds: now }), {
    valid: false,
    reason: 'invalid-signature',
  });

  const unknownKidToken = await signJwt({ ...baseHeader, kid: 'rotated-kid' }, basePayload);
  assert.deepEqual(await verifyAppCheckJwt(unknownKidToken, { jwks, nowSeconds: now }), {
    valid: false,
    reason: 'unknown-kid',
  });
});

test('Telegram Pages Function enforces POST method, Origin allowlist, and App Check token before running', async () => {
  const getRes = await notifyTelegramHandler({
    request: new Request('https://hoabestrong.com/api/notify-telegram', { method: 'GET' }),
    env: {},
  });
  assert.equal(getRes.status, 405);
  assert.equal(getRes.headers.get('Allow'), 'POST');
  assert.equal(getRes.headers.get('Cache-Control'), 'no-store');

  const badOriginRes = await notifyTelegramHandler({
    request: new Request('https://hoabestrong.com/api/notify-telegram', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    }),
    env: {},
  });
  assert.equal(badOriginRes.status, 403);

  const missingTokenRes = await notifyTelegramHandler({
    request: new Request('https://hoabestrong.com/api/notify-telegram', {
      method: 'POST',
      headers: { Origin: 'https://hoabestrong.com' },
    }),
    env: {},
  });
  assert.equal(missingTokenRes.status, 401);
});

test('ContactPage renders explicit cross-browser visible consent checkbox (#contact-agreement) without adblock-filtered IDs', async () => {
  const fs = await import('node:fs');
  const contactSrc = fs.readFileSync(new URL('../components/ContactPage.jsx', import.meta.url), 'utf8');
  const pdfModalSrc = fs.readFileSync(new URL('../components/PdfConsentModal.jsx', import.meta.url), 'utf8');
  assert.ok(contactSrc.includes('id="contact-agreement"'));
  assert.equal(contactSrc.includes('privacyConsent'), false);
  assert.ok(contactSrc.includes('role="checkbox"'));
  assert.ok(contactSrc.includes('onClick={toggleConsent}'));
  assert.ok(contactSrc.includes("borderWidth: '2px'"));
  assert.ok(contactSrc.includes("borderColor: '#0F2144'"));
  assert.ok(contactSrc.includes("formData.consent ? '#0F2144' : '#FFFFFF'"));
  assert.equal(pdfModalSrc.includes('pdf-consent-modal-title'), false);
  assert.ok(pdfModalSrc.includes('id="hp-doc-viewer-title"'));
});

test('FeeSchedulePage aligns body/price typography with site Be Vietnam Pro + Lora system (no monospace)', async () => {
  const fs = await import('node:fs');
  const feeSrc = fs.readFileSync(new URL('../components/FeeSchedulePage.jsx', import.meta.url), 'utf8');
  assert.equal(feeSrc.includes('font-mono'), false);
  assert.ok(feeSrc.includes('font-sans'));
  assert.ok(feeSrc.includes('font-serif'));
  assert.ok(feeSrc.includes('font-extrabold text-[#0F2144] tracking-tight tabular-nums'));
  assert.ok(feeSrc.includes('chưa gồm VAT'));
  assert.ok(feeSrc.includes('excl. VAT'));
  assert.ok(feeSrc.includes('40%–50%'));
});

test('Practice Area detail pages resolve all 6 canonical slugs, bilingual LFG sections, CRM/Telegram labels, and sitemap URLs', async () => {
  const fs = await import('node:fs');
  const articleIds = new Set(LEGAL_KNOWLEDGE.vi.articles.map((a) => a.id));
  const sitemapXml = fs.readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8');
  const pageSrc = fs.readFileSync(new URL('../components/PracticeAreaPage.jsx', import.meta.url), 'utf8');

  assert.equal(PRACTICE_AREA_DETAILS.length, 6);
  assert.equal(pageSrc.includes('font-mono'), false);

  for (const locale of ['vi', 'en']) {
    const merged = getAllPracticeAreas(locale);
    assert.equal(merged.length, 6);
    for (const area of merged) {
      assert.ok(area.title && area.shortName && area.basis && area.deliverables);
      assert.equal(area.overview.length >= 2, true);
      assert.equal(area.servicesList.length >= 5, true);
      assert.equal(area.steps.length, 4);
      assert.equal(getPracticeAreaPath(area.id), `/linh-vuc/${area.slug}`);

      for (const relId of area.relatedArticleIds) {
        assert.ok(articleIds.has(relId), `Missing related article ${relId} on ${area.slug}`);
      }

      assert.deepEqual(resolveRoute(`/linh-vuc/${area.slug}`), {
        key: 'practiceArea',
        canonicalPath: `/linh-vuc/${area.slug}`,
        articleId: null,
        practiceSlug: area.slug,
      });
      assert.deepEqual(resolveRoute(`/linh-vuc/${area.id}`), {
        key: 'practiceArea',
        canonicalPath: `/linh-vuc/${area.slug}`,
        articleId: null,
        practiceSlug: area.slug,
      });
      assert.ok(
        sitemapXml.includes(`<loc>https://hoabestrong.com/linh-vuc/${area.slug}</loc>`),
        `Missing /linh-vuc/${area.slug} in sitemap.xml`
      );
    }
  }

  assert.equal(formatConsultationSource('linh_vuc:real-estate'), 'Lĩnh vực • Đất đai & BĐS');
  const tgAlert = formatTelegramAlert(
    {
      fullName: 'Khách thử',
      phone: '0988886447',
      source: 'linh_vuc:real-estate',
      lang: 'vi',
    },
    new Date('2026-11-30T04:00:00.000Z')
  );
  assert.ok(tgAlert.includes('Lĩnh vực • Đất đai &amp; BĐS (VI)'));
});

test('resolveRoute resolves mixed-case and uppercase static, practice-area, and knowledge paths', () => {
  assert.deepEqual(resolveRoute('/Bang-Gia'), {
    key: 'feeSchedule',
    canonicalPath: '/bang-gia',
    articleId: null,
  });
  assert.deepEqual(resolveRoute('/LIEN-HE/'), {
    key: 'contact',
    canonicalPath: '/lien-he',
    articleId: null,
  });
  assert.deepEqual(resolveRoute('/Linh-Vuc/Real-Estate'), {
    key: 'practiceArea',
    canonicalPath: '/linh-vuc/tranh-chap-dat-dai-bat-dong-san',
    articleId: null,
    practiceSlug: 'tranh-chap-dat-dai-bat-dong-san',
  });
  assert.deepEqual(resolveRoute('/Kien-Thuc-Phap-Luat/Lap-Di-Chuc-Hop-Phap-Phan-Chia-Di-San-Thua-Ke'), {
    key: 'knowledge',
    canonicalPath: '/kien-thuc-phap-luat/lap-di-chuc-hop-phap-phan-chia-di-san-thua-ke',
    articleId: 'lap-di-chuc-hop-phap-phan-chia-di-san-thua-ke',
  });
});

test('sanitizeInput defeats nested HTML tag and protocol obfuscation', () => {
  assert.equal(/javascript:/i.test(sanitizeInput('jjavascript:avascript:alert(1)')), false);
  assert.equal(/data:/i.test(sanitizeInput('ddata:ata:text/html,<script>')), false);
  const nestedHtml = sanitizeInput('<scr<script>ipt>alert(1)</script>');
  assert.equal(nestedHtml.includes('<'), false);
  assert.equal(nestedHtml.includes('>'), false);
});

test('checkRateLimit and recordSubmissionTimestamp enforce 60s cooldown and 5-submission cap', () => {
  const store = new Map();
  const prevDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
    },
  });

  try {
    assert.deepEqual(checkRateLimit(), { allowed: true, reason: null, waitSeconds: 0 });

    recordSubmissionTimestamp();
    const duringCooldown = checkRateLimit();
    assert.equal(duringCooldown.allowed, false);
    assert.equal(duringCooldown.reason, 'cooldown');
    assert.ok(duringCooldown.waitSeconds > 0 && duringCooldown.waitSeconds <= 60);

    store.set('hp_rate_limit_ts', String(Date.now() - 61 * 1000));
    assert.deepEqual(checkRateLimit(), { allowed: true, reason: null, waitSeconds: 0 });

    store.set('hp_rate_limit_count', '5');
    assert.deepEqual(checkRateLimit(), { allowed: false, reason: 'max_reached', waitSeconds: 0 });
  } finally {
    if (prevDescriptor) {
      Object.defineProperty(globalThis, 'sessionStorage', prevDescriptor);
    } else {
      delete globalThis.sessionStorage;
    }
  }
});

test('Automatic system dark mode assets, color-scheme meta tags, BrandEmblem media source, and CSS variables are configured', async () => {
  const fs = await import('node:fs');
  const indexHtml = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const indexCss = fs.readFileSync(new URL('../index.css', import.meta.url), 'utf8');
  const brandEmblemSrc = fs.readFileSync(new URL('../components/BrandEmblem.jsx', import.meta.url), 'utf8');
  const faviconSvg = fs.readFileSync(new URL('../../public/favicon.svg', import.meta.url), 'utf8');

  assert.ok(indexHtml.includes('<meta name="color-scheme" content="light dark" />'));
  assert.ok(indexHtml.includes('media="(prefers-color-scheme: dark)" content="#0B1324"'));
  assert.ok(fs.existsSync(new URL('../../public/logo-hqvn-emblem-dark.png', import.meta.url)));
  assert.ok(fs.existsSync(new URL('../../public/logo-hqvn-emblem-dark.webp', import.meta.url)));
  assert.ok(brandEmblemSrc.includes('media="(prefers-color-scheme: dark)"'));
  assert.ok(brandEmblemSrc.includes('/logo-hqvn-emblem-dark.png'));
  assert.ok(faviconSvg.includes('@media (prefers-color-scheme: dark)'));
  assert.ok(indexCss.includes('@media (prefers-color-scheme: dark)'));
  assert.ok(indexCss.includes('#contact-agreement'));
});

test('updateConsultation validates Growth CRM billing, matterCode, contractSigned, and Drive URL bounds', async () => {
  await assert.rejects(
    () => updateConsultation('doc-1', { matterCode: 'm'.repeat(41) }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { assignedLawyer: 'l'.repeat(121) }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { contractSigned: 'yes' }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { feeQuoted: -1000 }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { feePaid: 10.5 }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { billingStatus: 'overdue_bad' }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
  await assert.rejects(
    () => updateConsultation('doc-1', { driveUrl: 'https://evil.example/folder' }, 'gautamahoa@gmail.com'),
    (err) => err?.code === 'validation/invalid-input'
  );
});

test('Server-side /api/submit-consultation validates requests, handles honeypot, and executes atomic Firestore REST transaction', async () => {
  const getRes = await submitConsultationHandler({
    request: new Request('https://hoabestrong.com/api/submit-consultation', { method: 'GET' }),
    env: {},
  });
  assert.equal(getRes.status, 405);

  const badOriginRes = await submitConsultationHandler({
    request: new Request('https://hoabestrong.com/api/submit-consultation', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    }),
    env: {},
  });
  assert.equal(badOriginRes.status, 403);

  const noTokenRes = await submitConsultationHandler({
    request: new Request('https://hoabestrong.com/api/submit-consultation', {
      method: 'POST',
      headers: { Origin: 'https://hoabestrong.com' },
    }),
    env: {},
  });
  assert.equal(noTokenRes.status, 401);

  assert.deepEqual(
    validateSubmissionPayload({
      fullName: 'Bot',
      phone: '0988886447',
      notes: 'Spam',
      consent: true,
      botField: 'http://spam.example',
    }),
    { ok: true, honeypot: true }
  );

  assert.equal(
    validateSubmissionPayload({
      fullName: 'Khách thật',
      phone: '0988886447',
      notes: 'Tư vấn đất đai',
      consent: true,
      source: 'zalo',
    }).ok,
    false
  );

  const validSub = validateSubmissionPayload({
    fullName: '<b>Nguyễn Văn A</b>',
    phone: '+84 988.886.447',
    email: 'a@example.com',
    notes: 'Tranh chấp đặt cọc',
    consent: true,
    consentAcceptedAt: '2026-12-04T09:00:00.000Z',
  });
  assert.equal(validSub.ok, true);
  assert.equal(validSub.data.fullName, 'Nguyễn Văn A');
  assert.equal(validSub.data.phone, '0988886447');

  const calls = [];
  const mockFetch = async (url, init) => {
    calls.push({ url: String(url), method: init?.method || 'GET', body: init?.body });
    if (String(url).includes(':beginTransaction')) {
      return new Response(JSON.stringify({ transaction: 'tx-abc' }), { status: 200 });
    }
    if (String(url).includes('/counters/consent_2026')) {
      return new Response(JSON.stringify({ fields: { count: { integerValue: '14' } } }), { status: 200 });
    }
    if (String(url).includes(':commit')) {
      return new Response(JSON.stringify({ commitTime: '2026-12-04T09:00:01Z' }), { status: 200 });
    }
    return new Response('{}', { status: 404 });
  };

  const txResult = await writeConsultationRestTransaction(validSub.data, 'oauth-token', {
    fetchImpl: mockFetch,
    docIdGenerator: () => 'docXYZ123',
  });
  assert.deepEqual(txResult, {
    id: 'docXYZ123',
    consentSeq: 15,
    consentNumber: '15/2026/TCT-HCS',
  });
  assert.equal(calls.length, 3);
  const commitPayload = JSON.parse(calls[2].body);
  assert.equal(commitPayload.writes[0].update.fields.count.integerValue, '15');
  assert.equal(commitPayload.writes[1].update.fields.consentNumber.stringValue, '15/2026/TCT-HCS');

  const fallbackRes = await submitConsultationViaApi(
    { fullName: 'Test', phone: '0988886447', notes: 'Case', consent: true },
    { appCheckTokenProvider: async () => '' }
  );
  assert.equal(fallbackRes.ok, false);
  assert.equal(fallbackRes.fallback, true);
});
