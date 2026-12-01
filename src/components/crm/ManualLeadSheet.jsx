import React, { useState, useEffect, useRef } from 'react';
import { normalizePhone } from '../../utils/security';

const SOURCE_OPTIONS = [
  { id: 'zalo', label: 'Zalo' },
  { id: 'hotline', label: 'Hotline' },
  { id: 'office', label: 'Trực tiếp VP' },
];

export default function ManualLeadSheet({ phoneCounts, onClose, onCreate }) {
  const [source, setSource] = useState('zalo');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const nameInputRef = useRef(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  const normPhone = normalizePhone(phone);
  const duplicateCount = normPhone ? phoneCounts.get(normPhone) || 0 : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    setError('');
    try {
      const res = await onCreate({
        fullName,
        phone,
        notes,
        source,
        lang: 'vi',
      });
      if (res?.ok) {
        onClose();
      } else {
        setError(res?.error || 'Không thể lưu hồ sơ. Vui lòng kiểm tra thông tin và thử lại.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 backdrop-blur-sm p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="manual-lead-title"
        className="w-full sm:max-w-lg rounded-t-[20px] sm:rounded-[16px] bg-white border border-black/[0.08] shadow-[0_24px_48px_rgba(0,0,0,0.18)] max-h-[92dvh] overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-0 text-left"
      >
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
          <div className="w-9 h-1 rounded-full bg-black/[0.18]" aria-hidden="true" />
        </div>

        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-black/[0.08] flex items-center justify-between">
          <div>
            <h2 id="manual-lead-title" className="text-[16px] sm:text-[15px] font-semibold text-[#1D1D1F]">
              Ghi nhận liên hệ ngoài website
            </h2>
            <p className="text-[12px] text-[#6E6E73] mt-0.5">
              Lưu khách liên hệ qua Zalo, Hotline hoặc trực tiếp tại văn phòng.
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="min-h-[40px] sm:min-h-0 px-3 sm:px-2.5 py-1 rounded-[8px] text-[14px] sm:text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.05] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
          >
            Đóng
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-[8px] bg-[#FF3B30]/10 border border-[#FF3B30]/20 text-[13px] text-[#B42318]"
            >
              {error}
            </div>
          )}

          <div>
            <span className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">Kênh tiếp nhận</span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-[10px] sm:rounded-[8px] bg-[#F5F5F7] border border-black/[0.08]">
              {SOURCE_OPTIONS.map((opt) => {
                const selected = source === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSource(opt.id)}
                    className={`min-h-[40px] sm:min-h-0 py-1.5 px-2.5 rounded-[8px] sm:rounded-[6px] text-[13px] font-medium transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                      selected
                        ? 'bg-white text-[#1D1D1F] shadow-sm'
                        : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="manual-fullName" className="block text-[13px] font-medium text-[#1D1D1F] mb-1">
                Họ và tên
              </label>
              <input
                ref={nameInputRef}
                id="manual-fullName"
                type="text"
                maxLength={120}
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Trần Văn An"
                className="w-full min-h-[44px] sm:min-h-0 px-3 py-2 rounded-[8px] border border-black/[0.12] bg-white text-[16px] sm:text-[13px] text-[#1D1D1F] placeholder:text-[#6E6E73]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
              />
            </div>

            <div>
              <label htmlFor="manual-phone" className="block text-[13px] font-medium text-[#1D1D1F] mb-1">
                Số điện thoại
              </label>
              <input
                id="manual-phone"
                type="tel"
                maxLength={20}
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0988 886 447"
                className="w-full min-h-[44px] sm:min-h-0 px-3 py-2 rounded-[8px] border border-black/[0.12] bg-white text-[16px] sm:text-[13px] text-[#1D1D1F] placeholder:text-[#6E6E73]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] tabular-nums"
              />
              {duplicateCount > 0 && (
                <p className="mt-1 text-[12px] font-medium text-[#C93400]">
                  Số này đã có {duplicateCount} hồ sơ ({normPhone})
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="manual-notes" className="block text-[13px] font-medium text-[#1D1D1F] mb-1">
              Tóm tắt vụ việc
            </label>
            <textarea
              id="manual-notes"
              rows={4}
              maxLength={2000}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Nội dung vướng mắc khách trao đổi qua điện thoại hoặc Zalo..."
              className="w-full px-3 py-2 rounded-[8px] border border-black/[0.12] bg-white text-[16px] sm:text-[13px] text-[#1D1D1F] placeholder:text-[#6E6E73]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-black/[0.08]">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[14px] sm:text-[13px] font-medium text-[#1D1D1F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] disabled:opacity-50 text-[14px] sm:text-[13px] font-medium text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
            >
              {isSaving ? 'Đang lưu...' : 'Lưu hồ sơ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
