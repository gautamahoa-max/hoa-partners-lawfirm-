import React, { useState, useMemo } from 'react';
import {
  CONTACT_TYPES,
  CONTACT_TYPE_LABELS,
  searchConflictMatches,
  filterContacts,
} from '../../utils/crmClio';

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  email: '',
  type: 'client',
  idNumber: '',
  address: '',
  notes: '',
};

const TYPE_BADGE_STYLE = {
  client: { bg: 'var(--crm-tint-blue, rgba(10,132,255,0.12))', color: 'var(--crm-blue-text, #0040DD)' },
  opposing: { bg: 'var(--crm-tint-red, rgba(255,59,48,0.12))', color: 'var(--crm-red-text, #B42318)' },
  witness: { bg: 'var(--crm-tint-amber, rgba(255,159,10,0.12))', color: 'var(--crm-amber-text, #C93400)' },
  other: { bg: 'var(--crm-tint-neutral, rgba(0,0,0,0.06))', color: 'var(--crm-ink-secondary, #6E6E73)' },
};

export default function ClioContactsView({
  contacts = [],
  matters = [],
  leads = [],
  onCreateContact,
  onUpdateContact,
  onDeleteContact,
  onOpenMatter,
}) {
  const [conflictQuery, setConflictQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const conflictReport = useMemo(
    () => searchConflictMatches(conflictQuery, { contacts, matters, leads }),
    [conflictQuery, contacts, matters, leads]
  );

  const filteredContacts = useMemo(
    () => filterContacts(contacts, { type: typeFilter, query: conflictQuery }),
    [contacts, typeFilter, conflictQuery]
  );

  const matterCountByContact = useMemo(() => {
    const map = new Map();
    for (const m of matters || []) {
      if (m?.contactId) {
        map.set(m.contactId, (map.get(m.contactId) || 0) + 1);
      }
    }
    return map;
  }, [matters]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (contact) => {
    setEditingId(contact.id);
    setForm({
      fullName: contact.fullName || '',
      phone: contact.phone || '',
      email: contact.email || '',
      type: contact.type || 'client',
      idNumber: contact.idNumber || '',
      address: contact.address || '',
      notes: contact.notes || '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    setFormError('');
    try {
      const res = editingId
        ? await onUpdateContact(editingId, form)
        : await onCreateContact(form);
      if (res?.ok === false) {
        setFormError(res.error || 'Không thể lưu liên hệ.');
      } else {
        setShowModal(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const totalMatches =
    conflictReport.matches.contacts.length +
    conflictReport.matches.matters.length +
    conflictReport.matches.leads.length;

  return (
    <div className="h-full overflow-y-auto p-5 space-y-4">
      {/* Global Conflict Check Box */}
      <section
        aria-label="Tra cứu xung đột lợi ích toàn văn phòng"
        className="rounded-[14px] bg-white border border-black/[0.08] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1D1D1F]">
              Tra cứu Danh bạ &amp; Xung đột lợi ích
            </h2>
            <p className="text-[12px] text-[#6E6E73]">
              Nhập tên đương sự, bên đối phương, SĐT hoặc số CCCD/MST để quét chéo toàn bộ Khách hàng, Vụ việc &amp; Leads.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-3.5 py-1.5 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors"
          >
            + Thêm liên hệ
          </button>
        </div>

        <div className="relative">
          <label htmlFor="conflict-search-input" className="sr-only">
            Tìm kiếm xung đột lợi ích
          </label>
          <input
            id="conflict-search-input"
            type="text"
            value={conflictQuery}
            onChange={(e) => setConflictQuery(e.target.value)}
            placeholder="Ví dụ: Nguyễn Văn Hùng, 0903111222, CCCD..."
            className="w-full px-3.5 py-2 pr-14 rounded-[10px] border border-black/[0.14] bg-white text-[13px] text-[#1D1D1F] placeholder:text-[#6E6E73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
          />
          {conflictQuery && (
            <button
              type="button"
              onClick={() => setConflictQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded text-[11px] font-medium text-[#6E6E73] hover:text-[#1D1D1F]"
            >
              Xóa
            </button>
          )}
        </div>

        {conflictQuery.trim().length >= 2 && (
          <div
            className={`rounded-[10px] border p-3 text-[12px] space-y-2 ${
              conflictReport.hasConflictRisk
                ? 'bg-[#FF3B30]/[0.07] border-[#FF3B30]/30 text-[#B42318]'
                : totalMatches > 0
                  ? 'bg-[#FF9F0A]/[0.07] border-[#FF9F0A]/30 text-[#C93400]'
                  : 'bg-[#30D158]/[0.08] border-[#30D158]/25 text-[#248A3D]'
            }`}
          >
            <p className="font-semibold">
              {conflictReport.hasConflictRisk
                ? 'Cảnh báo xung đột: phát hiện trùng khớp với Bên đối phương!'
                : totalMatches > 0
                  ? `Tìm thấy ${totalMatches} bản ghi liên quan (không ghi nhận là Bên đối phương).`
                  : 'Không tìm thấy trùng khớp nào — an toàn để tiếp nhận.'}
            </p>
            {conflictReport.matches.matters.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {conflictReport.matches.matters.slice(0, 6).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onOpenMatter?.(m.id)}
                    className="px-2.5 py-1 rounded-[7px] bg-white border border-black/[0.12] text-[#1D1D1F] hover:bg-[#F5F5F7] text-[11px] font-medium"
                  >
                    {m.matterCode} · {m.title}
                    {m.opposingParty ? ` (Đối phương: ${m.opposingParty})` : ''}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Contact Type Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {['all', ...CONTACT_TYPES].map((t) => {
          const active = typeFilter === t;
          const label = t === 'all' ? 'Tất cả' : CONTACT_TYPE_LABELS[t];
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1 rounded-full text-[12px] font-medium border transition-colors ${
                active
                  ? 'bg-[#0F2144] text-white border-[#0F2144]'
                  : 'bg-white text-[#6E6E73] border-black/[0.1] hover:text-[#1D1D1F]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Contacts Table */}
      <div className="rounded-[14px] bg-white border border-black/[0.08] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        {filteredContacts.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-[#6E6E73]">
            Chưa có liên hệ nào phù hợp bộ lọc. Bấm <strong>+ Thêm liên hệ</strong> hoặc chuyển từ mục <strong>Khách tiềm năng</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-black/[0.08] bg-[#F5F5F7] text-[11px] uppercase tracking-wide text-[#6E6E73]">
                  <th className="py-2.5 px-4 font-semibold">Họ tên / Đơn vị</th>
                  <th className="py-2.5 px-3 font-semibold">Vai trò</th>
                  <th className="py-2.5 px-3 font-semibold">SĐT / Email</th>
                  <th className="py-2.5 px-3 font-semibold">CCCD / MST</th>
                  <th className="py-2.5 px-3 font-semibold">Vụ việc</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06]">
                {filteredContacts.map((c) => {
                  const badge = TYPE_BADGE_STYLE[c.type] || TYPE_BADGE_STYLE.other;
                  const count = matterCountByContact.get(c.id) || 0;
                  return (
                    <tr key={c.id} className="hover:bg-[#F5F5F7]/70">
                      <td className="py-2.5 px-4">
                        <p className="font-medium text-[#1D1D1F]">{c.fullName}</p>
                        {c.address && <p className="text-[11px] text-[#6E6E73] truncate max-w-[260px]">{c.address}</p>}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold"
                          style={{ backgroundColor: badge.bg, color: badge.color }}
                        >
                          {CONTACT_TYPE_LABELS[c.type] || c.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 tabular-nums">
                        <p className="text-[#1D1D1F]">{c.phone}</p>
                        {c.email && <p className="text-[11px] text-[#6E6E73]">{c.email}</p>}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-[#6E6E73]">{c.idNumber || '—'}</td>
                      <td className="py-2.5 px-3 tabular-nums font-medium text-[#1D1D1F]">{count}</td>
                      <td className="py-2.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          className="text-[12px] font-medium text-[#0071E3] hover:underline"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteContact(c.id)}
                          className="text-[12px] font-medium text-[#B42318] hover:underline"
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Contact Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clio-contact-modal-title"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-[16px] bg-white border border-black/[0.08] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-black/[0.08] flex items-center justify-between">
              <h3 id="clio-contact-modal-title" className="text-[15px] font-semibold text-[#1D1D1F]">
                {editingId ? 'Cập nhật liên hệ' : 'Thêm liên hệ mới'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F]"
              >
                Đóng
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[70dvh] overflow-y-auto text-[13px]">
              {formError && (
                <div role="alert" className="p-2.5 rounded-[8px] bg-[#FF3B30]/10 text-[#B42318] text-[12px]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Họ tên / Tên tổ chức *</label>
                  <input
                    required
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Vai trò *</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                  >
                    {CONTACT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {CONTACT_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Số điện thoại *</label>
                  <input
                    required
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">CCCD / Mã số thuế</label>
                  <input
                    type="text"
                    value={form.idNumber}
                    onChange={(e) => setForm((p) => ({ ...p, idNumber: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Địa chỉ</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#1D1D1F] mb-1">Ghi chú liên hệ</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-black/[0.14] bg-white text-[#1D1D1F]"
                />
              </div>
            </div>

            <div className="px-5 py-3 border-t border-black/[0.08] bg-[#F5F5F7] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-3.5 py-1.5 rounded-[8px] border border-black/[0.12] bg-white text-[#1D1D1F] text-[12px] font-medium"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-1.5 rounded-[8px] bg-[#0F2144] text-white text-[12px] font-medium disabled:opacity-50"
              >
                {isSaving ? 'Đang lưu…' : 'Lưu liên hệ'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
