import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSearchText, formatDisplayFee, filterFeeItems } from './feeFilter.js';
import { FEE_SCHEDULE_ITEMS } from '../i18n/feeSchedule.js';

test('normalizeSearchText strips Vietnamese diacritics, converts d/D, lowercases, and trims whitespace', () => {
  assert.equal(
    normalizeSearchText('  Tranh chấp   Đất đai & Bất động sản  '),
    'tranh chap dat dai & bat dong san'
  );
  assert.equal(normalizeSearchText('Đơn phương / Đại diện'), 'don phuong / dai dien');
  assert.equal(normalizeSearchText(null), '');
});

test('formatDisplayFee formats numeric ranges with VNĐ/VND and optional unit while preserving agreement quotes', () => {
  assert.equal(
    formatDisplayFee('8.000.000 – 16.000.000', 'vi', '/tháng'),
    '8.000.000 – 16.000.000 VNĐ/tháng'
  );
  assert.equal(
    formatDisplayFee('8,000,000 – 16,000,000', 'en', '/month'),
    '8,000,000 – 16,000,000 VND/month'
  );
  assert.equal(formatDisplayFee('6.000.000 – 12.000.000', 'vi'), '6.000.000 – 12.000.000 VNĐ');
  assert.equal(formatDisplayFee('Theo thỏa thuận', 'vi'), 'Theo thỏa thuận');
  assert.equal(formatDisplayFee('By agreement', 'en'), 'By agreement');
  assert.equal(formatDisplayFee('', 'vi'), '');
  assert.equal(formatDisplayFee(null, 'en'), '');
});

test('filterFeeItems filters by category cleanly across all tabs', () => {
  assert.equal(filterFeeItems(FEE_SCHEDULE_ITEMS, { category: 'all' }).length, 20);
  const advisory = filterFeeItems(FEE_SCHEDULE_ITEMS, { category: 'advisory' });
  const rep = filterFeeItems(FEE_SCHEDULE_ITEMS, { category: 'representation' });
  const lit = filterFeeItems(FEE_SCHEDULE_ITEMS, { category: 'litigation' });

  assert.ok(advisory.length > 0 && advisory.every((item) => item.category === 'advisory'));
  assert.ok(rep.length > 0 && rep.every((item) => item.category === 'representation'));
  assert.ok(lit.length > 0 && lit.every((item) => item.category === 'litigation'));
  assert.equal(advisory.length + rep.length + lit.length, 20);
});

test('filterFeeItems matches Vietnamese queries entered without diacritics', () => {
  const datDai = filterFeeItems(FEE_SCHEDULE_ITEMS, { query: 'dat dai', locale: 'vi' });
  assert.ok(datDai.length > 0);
  assert.ok(datDai.some((item) => item.service.vi.includes('Đất đai')));

  const lyHon = filterFeeItems(FEE_SCHEDULE_ITEMS, { query: 'ly hon', locale: 'vi' });
  assert.ok(lyHon.some((item) => item.service.vi.toLowerCase().includes('ly hôn')));

  const phucTham = filterFeeItems(FEE_SCHEDULE_ITEMS, { query: 'phuc tham', locale: 'vi' });
  assert.ok(phucTham.some((item) => item.note.vi.toLowerCase().includes('phúc thẩm')));
});

test('filterFeeItems matches numeric fee queries written without dot or comma separators', () => {
  const viMatches = filterFeeItems(FEE_SCHEDULE_ITEMS, { query: '6000000', locale: 'vi' });
  assert.ok(viMatches.some((item) => item.stt === 7));

  const enMatches = filterFeeItems(FEE_SCHEDULE_ITEMS, { query: '6000000', locale: 'en' });
  assert.ok(enMatches.some((item) => item.stt === 7));
});

test('filterFeeItems matches recurring unit labels across VI and EN locales', () => {
  const viUnit = filterFeeItems(FEE_SCHEDULE_ITEMS, { query: 'thang', locale: 'vi' });
  assert.ok(viUnit.some((item) => item.stt === 12));

  const enUnit = filterFeeItems(FEE_SCHEDULE_ITEMS, { query: 'month', locale: 'en' });
  assert.ok(enUnit.some((item) => item.stt === 12));
});

test('filterFeeItems matches zero-padded item numbers such as 04', () => {
  const stt4 = filterFeeItems(FEE_SCHEDULE_ITEMS, { query: '04', locale: 'vi' });
  assert.ok(stt4.some((item) => item.stt === 4));
});
