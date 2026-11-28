import React, { useState, useEffect, useRef } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  getIdTokenResult,
} from 'firebase/auth';
import { auth, googleProvider } from '../services/firebase';
import {
  CONSULTATION_STATUSES,
  subscribeConsultations,
  updateConsultation,
  deleteConsultation,
  exportConsultationsCsv,
  syncConsentCounterFloor,
  createManualConsultation,
} from '../services/consultations';
import {
  deriveFallbackConsentNumber,
  isOfflineManualSource,
  formatConsultationSource,
} from '../utils/formatters';
import { normalizePhone } from '../utils/security';
import { PhoneIcon } from './Icons';

const STATUS_META = {
  new: { label: 'Mới tiếp nhận', badgeClass: 'bg-amber-50 text-amber-900 border-amber-300' },
  contacted: { label: 'Đã liên hệ', badgeClass: 'bg-blue-50 text-blue-900 border-blue-300' },
  in_progress: { label: 'Đang thụ lý', badgeClass: 'bg-purple-50 text-purple-900 border-purple-300' },
  completed: { label: 'Đã hoàn tất', badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-300' },
};

function formatViTimestamp(ts, fallback = '') {
  if (!ts) return fallback;
  const date = typeof ts?.toDate === 'function' ? ts.toDate() : new Date(ts);
  return Number.isNaN(date.getTime()) ? String(ts) : date.toLocaleString('vi-VN');
}

export default function AdminPage({ onBack }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [adminStatus, setAdminStatus] = useState('idle'); // 'idle' | 'checking' | 'authorized' | 'denied'
  const [authError, setAuthError] = useState('');
  const [inquiries, setInquiries] = useState([]);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [exportingPdfId, setExportingPdfId] = useState(null);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualSource, setManualSource] = useState('zalo');
  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualNotes, setManualNotes] = useState('');
  const [manualError, setManualError] = useState('');
  const [isSavingManual, setIsSavingManual] = useState(false);
  const hasSyncedCounterRef = useRef(false);

  // Lắng nghe trạng thái đăng nhập (không lưu danh sách email admin trong client bundle)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsAuthLoading(false);
      setAuthError('');
      if (!user) {
        setAdminStatus('idle');
      } else {
        setAdminStatus('checking');
      }
    });

    return () => unsubscribe();
  }, []);

  // Kiểm tra quyền qua Custom Claims (nếu có) và Firestore Security Rules trên server
  useEffect(() => {
    if (!currentUser) {
      setInquiries([]);
      setDataError('');
      return;
    }

    let cancelled = false;
    setIsDataLoading(true);
    setDataError('');
    setAdminStatus('checking');

    getIdTokenResult(currentUser).catch(() => {});

    const unsubscribe = subscribeConsultations(
      (list) => {
        if (cancelled) return;
        setAdminStatus('authorized');
        setInquiries(list);
        setIsDataLoading(false);
        setDataError('');
        if (list.length > 0 && !hasSyncedCounterRef.current) {
          hasSyncedCounterRef.current = true;
          syncConsentCounterFloor(list).catch(() => {});
        }
      },
      (error) => {
        if (cancelled) return;
        console.error('Lỗi tải dữ liệu Firestore:', error);
        if (error?.code === 'permission-denied') {
          setAdminStatus('denied');
          setInquiries([]);
          setAuthError(`Tài khoản ${currentUser.email} không có quyền truy cập vào cổng quản trị của Luật sư.`);
        } else {
          setDataError(`Không thể tải danh sách hồ sơ: ${error?.message || 'Lỗi kết nối Firestore.'}`);
        }
        setIsDataLoading(false);
      }
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [currentUser]);

  const handleGoogleLogin = async () => {
    try {
      setAuthError('');
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Lỗi đăng nhập Google:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setAuthError('Cửa sổ đăng nhập đã bị đóng trước khi hoàn tất.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setAuthError('Tên miền trang web chưa được thêm vào mục Authorized domains trên Firebase Console.');
      } else {
        setAuthError(err.message || 'Đăng nhập không thành công. Vui lòng thử lại.');
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setAuthError('');
    } catch (err) {
      console.error('Lỗi đăng xuất:', err);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      setDataError('');
      await updateConsultation(id, { status: newStatus }, currentUser?.email || '');
    } catch (err) {
      console.error('Lỗi cập nhật trạng thái:', err);
      setDataError(`Không thể cập nhật trạng thái hồ sơ: ${err?.message || 'Vui lòng thử lại.'}`);
    }
  };

  const handleSaveNotes = async (id) => {
    if (isSavingNote) return;
    setIsSavingNote(true);
    try {
      setDataError('');
      await updateConsultation(id, { lawyerNotes: noteDraft.trim() }, currentUser?.email || '');
      setEditingNoteId(null);
      setNoteDraft('');
    } catch (err) {
      console.error('Lỗi lưu ghi chú luật sư:', err);
      setDataError(`Không thể lưu ghi chú nội bộ: ${err?.message || 'Vui lòng thử lại.'}`);
    } finally {
      setIsSavingNote(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa yêu cầu tư vấn này khỏi hệ thống?')) return;
    try {
      setDataError('');
      await deleteConsultation(id);
    } catch (err) {
      console.error('Lỗi xóa yêu cầu:', err);
      setDataError(`Không thể xóa hồ sơ: ${err?.message || 'Vui lòng thử lại.'}`);
    }
  };

  const handleExportConsentPdf = async (item, resolvedConsentNumber) => {
    if (!item || exportingPdfId) return;
    setExportingPdfId(item.id);
    try {
      setDataError('');
      const { downloadClientConsentPdf } = await import('../utils/consentArchive');
      await downloadClientConsentPdf({
        ...item,
        consentNumber: resolvedConsentNumber || item.consentNumber || '',
      });
    } catch (err) {
      console.error('Lỗi xuất PDF Thư chấp thuận:', err);
      setDataError(`Không thể xuất file PDF chấp thuận: ${err?.message || 'Vui lòng thử lại.'}`);
    } finally {
      setExportingPdfId(null);
    }
  };

  const phoneCounts = new Map();
  for (const row of inquiries) {
    const norm = normalizePhone(row.phone);
    if (norm) {
      phoneCounts.set(norm, (phoneCounts.get(norm) || 0) + 1);
    }
  }

  const normalizedManualPhone = normalizePhone(manualPhone);
  const manualDuplicateCount = normalizedManualPhone ? (phoneCounts.get(normalizedManualPhone) || 0) : 0;

  const handleCreateManualLead = async (e) => {
    e.preventDefault();
    if (isSavingManual) return;
    setIsSavingManual(true);
    setManualError('');
    setDataError('');
    try {
      await createManualConsultation({
        fullName: manualName,
        phone: manualPhone,
        notes: manualNotes,
        source: manualSource,
        lang: 'vi',
      });
      setManualName('');
      setManualPhone('');
      setManualNotes('');
      setManualSource('zalo');
      setShowManualForm(false);
    } catch (err) {
      console.error('Lỗi ghi nhận hồ sơ thủ công:', err);
      setManualError(
        err?.code === 'validation/invalid-input'
          ? 'Vui lòng nhập đầy đủ Họ tên, SĐT hợp lệ (9–15 số) và Nội dung vụ việc.'
          : `Không thể lưu hồ sơ: ${err?.message || 'Vui lòng thử lại.'}`
      );
    } finally {
      setIsSavingManual(false);
    }
  };

  const normalizedSearch = searchTerm.toLowerCase();
  const normalizedPhoneQuery = normalizePhone(searchTerm);
  const filteredInquiries = inquiries.filter((item) => {
    const resolvedNumber = deriveFallbackConsentNumber(item, inquiries);
    const normItemPhone = normalizePhone(item.phone);
    const sourceLabel = formatConsultationSource(item.source).toLowerCase();
    const matchesSearch =
      (item.fullName || '').toLowerCase().includes(normalizedSearch) ||
      (item.phone || '').includes(searchTerm) ||
      (item.email || '').toLowerCase().includes(normalizedSearch) ||
      (item.service || '').toLowerCase().includes(normalizedSearch) ||
      (normalizedPhoneQuery && normItemPhone.includes(normalizedPhoneQuery)) ||
      sourceLabel.includes(normalizedSearch) ||
      (item.notes || '').toLowerCase().includes(normalizedSearch) ||
      (item.lawyerNotes || '').toLowerCase().includes(normalizedSearch) ||
      (item.consentVersion || '').toLowerCase().includes(normalizedSearch) ||
      resolvedNumber.toLowerCase().includes(normalizedSearch);

    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'new' && (!item.status || item.status === 'new')) ||
      item.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#0F2144] text-white px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-white/10 p-1 flex items-center justify-center shrink-0">
            <picture className="w-full h-full block">
              <source srcSet="./logo-emblem-gold.webp" type="image/webp" />
              <img
                src="./logo-emblem-gold.png"
                alt="Công ty Luật TNHH Hoà và Cộng sự"
                width="36"
                height="36"
                decoding="async"
                className="w-full h-full object-contain"
              />
            </picture>
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-tight">HÒA & CỘNG SỰ — CỔNG QUẢN TRỊ NỘI BỘ</h1>
            <p className="text-[10px] text-slate-300 font-medium uppercase tracking-wider">Tiếp nhận hồ sơ & Quản trị vụ việc</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="text-xs text-slate-200 hover:text-white px-3 py-1.5 rounded border border-white/20 hover:bg-white/10 transition-colors"
          >
            ← Về trang chủ
          </button>
          {currentUser && (
            <button
              onClick={handleLogout}
              className="text-xs bg-red-600/80 hover:bg-red-600 text-white px-3 py-1.5 rounded transition-colors"
            >
              Đăng xuất
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="flex-grow p-4 sm:p-8 max-w-7xl mx-auto w-full">
        {isAuthLoading || (currentUser && adminStatus === 'checking') ? (
          <div className="py-20 text-center text-slate-600 text-sm">
            Đang xác thực thông tin tài khoản và phân quyền quản trị...
          </div>
        ) : !currentUser ? (
          /* Màn hình đăng nhập dành cho Luật sư */
          <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center space-y-6">
            <div className="w-14 h-14 bg-[#0F2144] rounded-2xl p-2.5 mx-auto flex items-center justify-center">
              <picture className="w-full h-full block">
                <source srcSet="./logo-emblem-gold.webp" type="image/webp" />
                <img
                  src="./logo-emblem-gold.png"
                  alt="Biểu trưng Công ty Luật TNHH Hoà và Cộng sự"
                  width="48"
                  height="48"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </picture>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#0F2144]">Đăng Nhập Cổng Luật Sư</h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Khu vực dành riêng cho Luật sư và Ban Quản trị Công ty Luật TNHH Hòa & Cộng sự.
              </p>
            </div>

            {authError && (
              <div className="p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200 text-left">
                {authError}
              </div>
            )}

            <button
              onClick={handleGoogleLogin}
              className="w-full py-3.5 px-4 rounded-xl border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs sm:text-sm flex items-center justify-center gap-3 shadow-sm transition-all cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              <span>Đăng nhập với Google</span>
            </button>

            <div className="pt-2 text-[11px] text-slate-600 border-t border-slate-100 leading-relaxed">
              Hệ thống bảo mật xác thực bởi Google Firebase. Chỉ email trong danh sách quản trị viên được cấp quyền truy cập dữ liệu.
            </div>
          </div>
        ) : adminStatus === 'denied' ? (
          /* Màn hình chặn truy cập khi tài khoản Google không thuộc danh sách luật sư */
          <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-red-200 p-8 shadow-sm text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto text-xl font-bold">
              ✕
            </div>
            <h2 className="text-lg font-bold text-red-700">Truy Cập Bị Từ Chối</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Tài khoản <strong>{currentUser.email}</strong> chưa được phân quyền Quản trị viên tại Hãng luật Hoà & Cộng sự.
            </p>
            <div className="pt-4">
              <button
                onClick={handleLogout}
                className="px-5 py-2.5 rounded-lg bg-[#0F2144] text-white text-xs font-semibold hover:bg-[#162A56] transition-colors"
              >
                Đăng xuất & Đổi tài khoản khác
              </button>
            </div>
          </div>
        ) : (
          /* Giao diện Bảng điều khiển Quản trị viên & Luật sư */
          <div className="space-y-6">
            {/* Thanh thông tin luật sư & Thống kê nhanh */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={currentUser.photoURL || './logo-emblem-gold.png'}
                  alt={currentUser.displayName || 'Quản trị viên Luật Hoà & Cộng sự'}
                  className="w-12 h-12 rounded-full object-cover border-2 border-amber-400"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-[#0F2144]">
                      {currentUser.displayName || 'Luật sư Điều Hành'}
                    </h2>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full uppercase">
                      Admin
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-mono mt-0.5">{currentUser.email}</p>
                </div>
              </div>

              {/* Thẻ thống kê nhanh */}
              <div className="flex items-center gap-3 text-xs">
                <div className="bg-slate-100 px-3.5 py-2 rounded-lg">
                  <span className="text-slate-600 block text-[10px] uppercase font-semibold">Tổng hồ sơ</span>
                  <span className="text-base font-extrabold text-[#0F2144]">{inquiries.length}</span>
                </div>
                <div className="bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-lg">
                  <span className="text-amber-800 block text-[10px] uppercase font-semibold">Chưa xử lý</span>
                  <span className="text-base font-extrabold text-amber-900">
                    {inquiries.filter((i) => !i.status || i.status === 'new').length}
                  </span>
                </div>
              </div>
            </div>

            {/* Thông báo lỗi thao tác dữ liệu */}
            {dataError && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-xs flex items-center justify-between gap-3"
              >
                <span>{dataError}</span>
                <button
                  type="button"
                  onClick={() => setDataError('')}
                  className="text-red-700 hover:text-red-900 font-semibold shrink-0"
                >
                  Đóng
                </button>
              </div>
            )}

            {/* Thanh công cụ tìm kiếm và lọc */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="w-full sm:w-80">
                <input
                  type="text"
                  placeholder="Tìm theo tên, SĐT hoặc nội dung..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0F2144]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto text-xs font-semibold justify-end">
                <span className="text-slate-600 shrink-0">Lọc theo:</span>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F2144] bg-white"
                >
                  <option value="all">Tất cả ({inquiries.length})</option>
                  {CONSULTATION_STATUSES.map((st) => {
                    const count = inquiries.filter((i) => (st === 'new' ? !i.status || i.status === 'new' : i.status === st)).length;
                    return (
                      <option key={st} value={st}>
                        {STATUS_META[st]?.label || st} ({count})
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setShowManualForm((prev) => !prev);
                    setManualError('');
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#0F2144]/25 bg-[#0F2144]/5 hover:bg-[#0F2144]/10 text-[#0F2144] text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                >
                  {showManualForm ? 'Đóng nhập nhanh' : '+ Ghi nhận Zalo / Hotline'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportConsultationsCsv(
                      filteredInquiries.map((row) => ({
                        ...row,
                        consentNumber: deriveFallbackConsentNumber(row, inquiries),
                      }))
                    )
                  }
                  disabled={filteredInquiries.length === 0}
                  className="px-3.5 py-2 rounded-lg bg-[#0F2144] hover:bg-[#162A56] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors shrink-0"
                >
                  Xuất CSV
                </button>
              </div>
            </div>

            {showManualForm && (
              <form
                onSubmit={handleCreateManualLead}
                className="bg-white rounded-xl border border-[#0F2144]/20 p-5 shadow-sm space-y-4 text-left"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F2144]">
                      Ghi nhận khách liên hệ ngoài website (Zalo / Hotline / Trực tiếp)
                    </h3>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Số điện thoại được tự động chuẩn hóa để phát hiện trùng lặp, không cấp số Thư chấp thuận trực tuyến.
                    </p>
                  </div>
                </div>

                {manualError && (
                  <div role="alert" className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                    {manualError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0F2144] uppercase mb-1">
                      Kênh tiếp nhận
                    </label>
                    <select
                      value={manualSource}
                      onChange={(e) => setManualSource(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2144]"
                    >
                      <option value="zalo">Zalo</option>
                      <option value="hotline">Hotline</option>
                      <option value="office">Trực tiếp VP</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#0F2144] uppercase mb-1">
                      Họ và tên <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={manualName}
                      onChange={(e) => setManualName(e.target.value)}
                      placeholder="Ví dụ: Trần Văn B"
                      required
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0F2144]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#0F2144] uppercase mb-1">
                      Số điện thoại <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      maxLength={20}
                      value={manualPhone}
                      onChange={(e) => setManualPhone(e.target.value)}
                      placeholder="0988 886 447"
                      required
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0F2144]"
                    />
                    {manualDuplicateCount > 0 && (
                      <p className="mt-1 text-[11px] font-semibold text-amber-700">
                        SĐT này đã có {manualDuplicateCount} hồ sơ trước đó ({normalizedManualPhone}).
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#0F2144] uppercase mb-1">
                    Tóm tắt vụ việc <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={manualNotes}
                    onChange={(e) => setManualNotes(e.target.value)}
                    placeholder="Ghi nhận ngắn nội dung khách trao đổi qua Zalo hoặc điện thoại..."
                    required
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0F2144]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isSavingManual}
                    onClick={() => {
                      setShowManualForm(false);
                      setManualError('');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingManual}
                    className="px-4 py-2 rounded-lg bg-[#0F2144] hover:bg-[#162A56] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                  >
                    {isSavingManual ? 'Đang lưu...' : 'Lưu hồ sơ'}
                  </button>
                </div>
              </form>
            )}

            {/* Bảng danh sách yêu cầu tư vấn */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F2144] uppercase tracking-wider">
                  Danh Sách Khách Hàng Gửi Yêu Cầu Tư Vấn
                </h3>
                <span className="text-xs text-slate-600">Hiển thị {filteredInquiries.length} hồ sơ</span>
              </div>

              {isDataLoading ? (
                <div className="py-12 text-center text-xs text-slate-600">Đang tải dữ liệu hồ sơ từ đám mây...</div>
              ) : filteredInquiries.length === 0 ? (
                <div className="py-14 text-center text-slate-600 space-y-2">
                  <p className="text-sm font-medium">Chưa có hồ sơ yêu cầu tư vấn nào phù hợp.</p>
                  <p className="text-xs text-slate-600">Dữ liệu từ trang liên hệ của khách hàng sẽ tự động xuất hiện tại đây theo thời gian thực.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredInquiries.map((item) => {
                    const formattedDate = formatViTimestamp(item.createdAt, 'Vừa xong');
                    const consentTimeLabel = formatViTimestamp(item.consentAcceptedAt);
                    const resolvedConsentNumber = deriveFallbackConsentNumber(item, inquiries);
                    const status = item.status || 'new';
                    const statusMeta = STATUS_META[status] || STATUS_META.new;
                    const isEditingNote = editingNoteId === item.id;
                    const normPhone = normalizePhone(item.phone);
                    const duplicateCount = normPhone ? (phoneCounts.get(normPhone) || 0) : 0;

                    return (
                      <div key={item.id} className="p-5 hover:bg-slate-50/70 transition-colors">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="space-y-2 max-w-2xl w-full">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="text-base font-bold text-[#0F2144]">{item.fullName}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusMeta.badgeClass}`}>
                                {statusMeta.label}
                              </span>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                {formatConsultationSource(item.source)}
                              </span>
                              {item.service && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-[#0F2144] border border-blue-200">
                                  {item.service}
                                </span>
                              )}
                              <span className="text-[11px] text-slate-600">{formattedDate}</span>
                              {resolvedConsentNumber && (
                                <span
                                  className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#0F2144]/5 text-[#0F2144] border border-[#0F2144]/20"
                                  title="Số Thư chấp thuận cấp tự động theo khách hàng"
                                >
                                  Số: {resolvedConsentNumber}
                                </span>
                              )}
                              {item.consentVersion ? (
                                <span
                                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                                  title={consentTimeLabel ? `Xác nhận lúc ${consentTimeLabel}` : 'Đã xác nhận Thư chấp thuận'}
                                >
                                  Chấp thuận: {item.consentVersion}
                                  {consentTimeLabel ? ` (${consentTimeLabel})` : ''}
                                </span>
                              ) : isOfflineManualSource(item.source) ? (
                                <span
                                  className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200"
                                  title="Hồ sơ ghi nhận thủ công từ kênh liên hệ ngoài website"
                                >
                                  Tiếp nhận ngoài web
                                </span>
                              ) : (
                                <span
                                  className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200"
                                  title="Hồ sơ tiếp nhận trước thời điểm bật lưu dấu vết chấp thuận trên Firestore Rules"
                                >
                                  Thiếu dấu vết chấp thuận
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2.5 flex-wrap text-xs">
                              <a
                                href={`tel:${item.phone}`}
                                className="inline-flex items-center gap-1.5 font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200"
                              >
                                <PhoneIcon className="w-3.5 h-3.5" />
                                <span>{item.phone}</span>
                              </a>
                              {item.email && (
                                <a
                                  href={`mailto:${item.email}`}
                                  className="inline-flex items-center font-medium text-[#0F2144] hover:underline bg-slate-100 px-2.5 py-1 rounded border border-slate-200"
                                >
                                  {item.email}
                                </a>
                              )}
                              {duplicateCount > 1 && (
                                <button
                                  type="button"
                                  onClick={() => setSearchTerm(normPhone)}
                                  className="text-[10px] font-bold px-2 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
                                  title="Lọc tất cả hồ sơ trùng số điện thoại này"
                                >
                                  Trùng SĐT ({duplicateCount})
                                </button>
                              )}
                            </div>

                            <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200/80 leading-relaxed whitespace-pre-wrap font-sans">
                              {item.notes}
                            </div>

                            {/* Ghi chú nội bộ của Luật sư */}
                            <div className="pt-1">
                              {isEditingNote ? (
                                <div className="space-y-2 bg-amber-50/60 border border-amber-200 rounded-lg p-3">
                                  <label className="block text-[11px] font-semibold text-amber-900">
                                    Ghi chú nội bộ của Luật sư
                                  </label>
                                  <textarea
                                    rows={3}
                                    maxLength={5000}
                                    value={noteDraft}
                                    onChange={(e) => setNoteDraft(e.target.value)}
                                    placeholder="Nhập đánh giá sơ bộ, hướng xử lý hoặc lịch hẹn..."
                                    className="w-full text-xs p-2.5 rounded-lg border border-amber-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2144]"
                                  />
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={isSavingNote}
                                      onClick={() => handleSaveNotes(item.id)}
                                      className="px-3 py-1.5 rounded bg-[#0F2144] hover:bg-[#162A56] disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                                    >
                                      {isSavingNote ? 'Đang lưu...' : 'Lưu ghi chú'}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isSavingNote}
                                      onClick={() => {
                                        setEditingNoteId(null);
                                        setNoteDraft('');
                                      }}
                                      className="px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
                                    >
                                      Hủy
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-start justify-between gap-3 bg-amber-50/40 border border-amber-200/70 rounded-lg px-3 py-2">
                                  <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                                    <span className="font-semibold text-amber-900">Ghi chú luật sư: </span>
                                    {item.lawyerNotes ? (
                                      <span>{item.lawyerNotes}</span>
                                    ) : (
                                      <span className="text-slate-600 italic">Chưa có ghi chú nội bộ</span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingNoteId(item.id);
                                      setNoteDraft(item.lawyerNotes || '');
                                    }}
                                    className="text-[11px] font-semibold text-[#0F2144] hover:underline shrink-0"
                                  >
                                    {item.lawyerNotes ? 'Sửa ghi chú' : 'Thêm ghi chú'}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Hành động của luật sư */}
                          <div className="flex md:flex-col items-center md:items-end gap-2 shrink-0">
                            <select
                              value={status}
                              onChange={(e) => handleUpdateStatus(item.id, e.target.value)}
                              className="text-xs px-2.5 py-1.5 rounded border border-slate-300 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0F2144]"
                            >
                              {CONSULTATION_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {STATUS_META[st]?.label || st}
                                </option>
                              ))}
                            </select>

                            {(item.consentVersion || item.consentAcceptedAt || item.consentNumber) && (
                              <button
                                type="button"
                                disabled={exportingPdfId === item.id}
                                onClick={() => handleExportConsentPdf(item, resolvedConsentNumber)}
                                className="text-xs font-semibold text-[#0F2144] bg-slate-100 hover:bg-slate-200 disabled:opacity-50 px-2.5 py-1.5 rounded border border-slate-300 transition-colors cursor-pointer"
                              >
                                {exportingPdfId === item.id ? 'Đang xuất PDF...' : 'Tải PDF Chấp thuận'}
                              </button>
                            )}

                            <button
                              onClick={() => handleDelete(item.id)}
                              className="text-xs text-red-600 hover:text-red-800 hover:bg-red-50 px-2.5 py-1.5 rounded transition-colors"
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
