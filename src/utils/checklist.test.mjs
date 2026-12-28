import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChecklistSummary } from './checklist.js';

const ITEMS_VI = [
  'Đơn yêu cầu hòa giải',
  'Bản sao Giấy chứng nhận',
  'Bản sao CCCD',
];

const ITEMS_EN = [
  'Mediation request petition',
  'Copy of Land Certificate',
  'Copy of Citizen ID',
];

test('buildChecklistSummary handles 0 checked items in VI', () => {
  const res = buildChecklistSummary({
    articleTitle: 'Hòa giải đất đai',
    items: ITEMS_VI,
    checkedIndices: [],
    lang: 'vi',
  });
  assert.equal(res.checkedCount, 0);
  assert.equal(res.total, 3);
  assert.deepEqual(res.missingItems, ITEMS_VI);
  assert.ok(res.message.includes('(0/3 mục đã sẵn sàng)'));
  assert.ok(res.message.includes('1. Đơn yêu cầu hòa giải'));
  assert.ok(res.message.includes('3. Bản sao CCCD'));
  assert.ok(res.mailtoHref.startsWith('mailto:hoa@hoabestrong.com?subject='));
});

test('buildChecklistSummary handles partial completion in VI and EN', () => {
  const vi = buildChecklistSummary({
    articleTitle: 'Hòa giải đất đai',
    items: ITEMS_VI,
    checkedIndices: [0, 2, 99, -1],
    lang: 'vi',
  });
  assert.equal(vi.checkedCount, 2);
  assert.equal(vi.total, 3);
  assert.deepEqual(vi.missingItems, ['Bản sao Giấy chứng nhận']);
  assert.ok(vi.message.includes('(2/3 mục đã sẵn sàng)'));
  assert.ok(vi.message.includes('1. Bản sao Giấy chứng nhận'));

  const en = buildChecklistSummary({
    articleTitle: 'Land Mediation',
    items: ITEMS_EN,
    checkedIndices: [1],
    lang: 'en',
  });
  assert.equal(en.checkedCount, 1);
  assert.deepEqual(en.missingItems, ['Mediation request petition', 'Copy of Citizen ID']);
  assert.ok(en.message.includes('(1/3 ready)'));
  assert.ok(en.mailtoHref.includes(encodeURIComponent('Checklist Review: Land Mediation')));
});

test('buildChecklistSummary handles all items checked in VI and EN', () => {
  const vi = buildChecklistSummary({
    articleTitle: 'Hòa giải đất đai',
    items: ITEMS_VI,
    checkedIndices: [0, 1, 2],
    lang: 'vi',
  });
  assert.equal(vi.checkedCount, 3);
  assert.equal(vi.missingItems.length, 0);
  assert.ok(vi.message.includes('3/3 mục'));

  const en = buildChecklistSummary({
    articleTitle: 'Land Mediation',
    items: ITEMS_EN,
    checkedIndices: [0, 1, 2],
    lang: 'en',
  });
  assert.equal(en.checkedCount, 3);
  assert.equal(en.missingItems.length, 0);
  assert.ok(en.message.includes('all 3/3 items'));
});
