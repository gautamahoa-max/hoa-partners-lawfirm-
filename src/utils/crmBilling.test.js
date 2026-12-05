import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PAYMENT_KINDS,
  PAYMENT_STATUSES,
  PAYMENT_METHODS,
  validatePaymentPayload,
  validatePaymentPatch,
  isPaymentOverdue,
  computeMatterBillingSummary,
  computeFirmBillingSummary,
  filterPayments,
  loadBankInfo,
  saveBankInfo,
  buildPaymentRequestHtml,
} from './crmBilling.js';

describe('crmBilling validators & overdue classification', () => {
  it('validates fee and expense payment payloads and rejects negative, float, or invalid enums', () => {
    assert.deepEqual(PAYMENT_KINDS, ['fee', 'expense']);
    assert.deepEqual(PAYMENT_STATUSES, ['unpaid', 'paid']);
    assert.deepEqual(PAYMENT_METHODS, ['bank_transfer', 'cash', 'other']);

    const fee = validatePaymentPayload({
      matterId: 'm1',
      matterCode: '2026-DD-001',
      kind: 'fee',
      label: '<b>Đợt 1 - Ký hợp đồng dịch vụ</b>',
      amount: 15000000,
      dueDate: '2026-12-10',
      status: 'paid',
      paidAt: '2026-12-05T09:00',
      method: 'bank_transfer',
      notes: 'Chuyển khoản VCB',
    });
    assert.equal(fee.label, 'Đợt 1 - Ký hợp đồng dịch vụ');
    assert.equal(fee.amount, 15000000);
    assert.equal(fee.dueDate, '2026-12-10');
    assert.equal(fee.paidAt, '2026-12-05T09:00:00+07:00');
    assert.equal(fee.method, 'bank_transfer');

    assert.throws(
      () =>
        validatePaymentPayload({
          matterId: '',
          kind: 'fee',
          label: 'Đợt 1',
          amount: 1000000,
          status: 'unpaid',
        }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () =>
        validatePaymentPayload({
          matterId: 'm1',
          kind: 'fee',
          label: 'Âm tiền',
          amount: -500,
          status: 'unpaid',
        }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () =>
        validatePaymentPayload({
          matterId: 'm1',
          kind: 'fee',
          label: 'Số lẻ',
          amount: 1000.5,
          status: 'unpaid',
        }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () =>
        validatePaymentPayload({
          matterId: 'm1',
          kind: 'donation',
          label: 'Loại sai',
          amount: 1000000,
          status: 'unpaid',
        }),
      { code: 'validation/invalid-input' }
    );
    assert.throws(
      () =>
        validatePaymentPayload({
          matterId: 'm1',
          kind: 'fee',
          label: 'Phương thức sai',
          amount: 1000000,
          status: 'unpaid',
          method: 'crypto',
        }),
      { code: 'validation/invalid-input' }
    );

    const patch = validatePaymentPatch({ status: 'paid', paidAt: '2026-12-05T10:15:00+07:00', hack: 1 });
    assert.deepEqual(patch, { status: 'paid', paidAt: '2026-12-05T10:15:00+07:00' });
    assert.throws(() => validatePaymentPatch({ hack: 1 }), { code: 'validation/invalid-input' });
  });

  it('classifies unpaid payments strictly before today VN GMT+7 as overdue', () => {
    const now = new Date('2026-12-05T03:00:00.000Z'); // 2026-12-05T10:00+07:00
    assert.equal(isPaymentOverdue({ status: 'unpaid', dueDate: '2026-12-04' }, now), true);
    assert.equal(isPaymentOverdue({ status: 'unpaid', dueDate: '2026-12-05' }, now), false);
    assert.equal(isPaymentOverdue({ status: 'unpaid', dueDate: '2026-12-06' }, now), false);
    assert.equal(isPaymentOverdue({ status: 'paid', dueDate: '2026-12-01' }, now), false);
    assert.equal(isPaymentOverdue({ status: 'unpaid', dueDate: '' }, now), false);
  });
});

describe('crmBilling rollups, filters & bank persistence', () => {
  it('computes per-matter and firm-wide billing summaries accurately with zero NaN', () => {
    const now = new Date('2026-12-05T03:00:00.000Z');
    const matters = [
      { id: 'm1', matterCode: '2026-TK-001', feeQuoted: 50000000 },
      { id: 'm2', matterCode: '2026-DD-002', feeQuoted: 30000000 },
    ];
    const payments = [
      { id: 'p1', matterId: 'm1', matterCode: '2026-TK-001', kind: 'fee', label: 'Đợt 1', amount: 25000000, dueDate: '2026-12-01', status: 'paid' },
      { id: 'p2', matterId: 'm1', matterCode: '2026-TK-001', kind: 'fee', label: 'Đợt 2', amount: 25000000, dueDate: '2026-12-03', status: 'unpaid' },
      { id: 'p3', matterId: 'm1', matterCode: '2026-TK-001', kind: 'expense', label: 'Lệ phí đo vẽ', amount: 3000000, dueDate: '2026-12-10', status: 'unpaid' },
      { id: 'p4', matterId: 'm2', matterCode: '2026-DD-002', kind: 'expense', label: 'Tạm ứng án phí', amount: 2000000, dueDate: '2026-11-28', status: 'paid' },
    ];

    const m1 = computeMatterBillingSummary(matters[0], payments, now);
    assert.equal(m1.feeQuoted, 50000000);
    assert.equal(m1.feeBilled, 50000000);
    assert.equal(m1.expenseBilled, 3000000);
    assert.equal(m1.totalBilled, 53000000);
    assert.equal(m1.totalPaid, 25000000);
    assert.equal(m1.totalUnpaid, 28000000);
    assert.equal(m1.overdueAmount, 25000000);
    assert.equal(m1.overdueCount, 1);
    assert.equal(m1.unpaidCount, 2);
    assert.equal(m1.paidCount, 1);
    assert.equal(m1.unscheduledQuote, 0);

    const firm = computeFirmBillingSummary(matters, payments, now);
    assert.equal(firm.totalPaid, 27000000);
    assert.equal(firm.totalUnpaid, 28000000);
    assert.equal(firm.overdueAmount, 25000000);
    assert.equal(firm.overdueCount, 1);
    assert.equal(firm.expensePaid, 2000000);
    assert.equal(firm.expenseUnpaid, 3000000);

    assert.deepEqual(filterPayments(payments, { filter: 'overdue' }, now).map((p) => p.id), ['p2']);
    assert.deepEqual(filterPayments(payments, { filter: 'expense' }, now).map((p) => p.id), ['p3', 'p4']);
    assert.deepEqual(filterPayments(payments, { filter: 'all', query: 'do ve' }, now).map((p) => p.id), ['p3']);
  });

  it('returns safe default HQVN bank info when localStorage is unavailable', () => {
    const bank = loadBankInfo();
    assert.equal(bank.accountHolder, 'CÔNG TY LUẬT TNHH HOÀ QUYÊN');
    const saved = saveBankInfo({ accountNumber: '123456789', bankName: 'Vietcombank', branch: 'CN Thủ Đức' });
    assert.equal(saved.accountNumber, '123456789');
  });
});

describe('buildPaymentRequestHtml (HQVN A4 Payment Request)', () => {
  it('renders official HQVN header, itemized installments, bank details, and escapes HTML injection', () => {
    const html = buildPaymentRequestHtml({
      matter: {
        id: 'm1',
        matterCode: '2026-TK-001',
        title: 'Tranh chấp di sản <script>alert(1)</script>',
        contactName: 'Phạm Hoàng Yến',
        contactPhone: '0977234901',
      },
      payments: [
        { id: 'p1', matterId: 'm1', kind: 'fee', label: 'Đợt 1 - Ký HĐ', amount: 25000000, status: 'paid', paidAt: '2026-12-01' },
        { id: 'p2', matterId: 'm1', kind: 'fee', label: 'Đợt 2 - Nộp đơn khởi kiện', amount: 25000000, status: 'unpaid', dueDate: '2026-12-10' },
        { id: 'p3', matterId: 'm1', kind: 'expense', label: 'Lệ phí sao lục hồ sơ', amount: 2000000, status: 'unpaid', dueDate: '2026-12-10' },
      ],
      bankInfo: {
        accountHolder: 'CÔNG TY LUẬT TNHH HOÀ QUYÊN',
        accountNumber: '0071000999888',
        bankName: 'Ngân hàng Vietcombank',
        branch: 'Chi nhánh TP. Hồ Chí Minh',
      },
      now: new Date('2026-12-05T03:00:00.000Z'),
    });

    assert.equal(html.includes('CÔNG TY LUẬT TNHH HOÀ QUYÊN'), true);
    assert.equal(html.includes('GIẤY ĐỀ NGHỊ THANH TOÁN'), true);
    assert.equal(html.includes('2026-TK-001'), true);
    assert.equal(html.includes('Phạm Hoàng Yến'), true);
    assert.equal(html.includes('0071000999888'), true);
    assert.equal(html.includes('TT 2026-TK-001'), true);
    assert.equal(html.includes('27.000.000'), true);
    assert.equal(html.includes('<script>'), false);
    assert.equal(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
  });
});
