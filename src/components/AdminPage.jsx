import React, { useState, useEffect, useRef } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  getIdTokenResult,
} from 'firebase/auth';
import { auth, googleProvider } from '../services/firebase';
import {
  subscribeConsultations,
  updateConsultation,
  deleteConsultation,
  exportConsultationsCsv,
  syncConsentCounterFloor,
  createManualConsultation,
} from '../services/consultations';
import {
  subscribeContacts,
  subscribeMatters,
  subscribeActivities,
  subscribeTasks,
  subscribePayments,
  createContact,
  updateContact,
  deleteContact,
  createMatter,
  updateMatter,
  deleteMatter,
  createActivity,
  deleteActivity,
  createTask,
  updateTask,
  deleteTask,
  createPayment,
  updatePayment,
  deletePayment,
  convertLeadToMatter,
} from '../services/crmEntities';
import { deriveFallbackConsentNumber } from '../utils/formatters';
import { CRM_FONT_STACK } from './crm/crmTheme';
import CrmWorkspace from './crm/CrmWorkspace';
import BrandEmblem from './BrandEmblem';

export default function AdminPage({ onBack }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [adminStatus, setAdminStatus] = useState('idle'); // 'idle' | 'checking' | 'authorized' | 'denied'
  const [authError, setAuthError] = useState('');
  const [inquiries, setInquiries] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [matters, setMatters] = useState([]);
  const [activities, setActivities] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [payments, setPayments] = useState([]);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [exportingPdfId, setExportingPdfId] = useState(null);
  const hasSyncedCounterRef = useRef(false);

  // Lắng nghe trạng thái đăng nhập (không lưu danh sách email admin trong client bundle)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsAuthLoading(false);
      setAuthError('');
      setAdminStatus(user ? 'checking' : 'idle');
    });

    return () => unsubscribe();
  }, []);

  // Kiểm tra quyền qua Custom Claims (nếu có) và Firestore Security Rules trên server
  useEffect(() => {
    if (!currentUser) {
      setInquiries([]);
      setContacts([]);
      setMatters([]);
      setActivities([]);
      setTasks([]);
      setPayments([]);
      setDataError('');
      return;
    }

    let cancelled = false;
    setIsDataLoading(true);
    setDataError('');
    setAdminStatus('checking');

    getIdTokenResult(currentUser).catch(() => {});

    const unsubConsultations = subscribeConsultations(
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
          setAuthError(
            `Tài khoản ${currentUser.email} không có quyền truy cập vào cổng quản trị của Luật sư.`
          );
        } else {
          setDataError(
            `Không thể tải danh sách hồ sơ: ${error?.message || 'Lỗi kết nối Firestore.'}`
          );
        }
        setIsDataLoading(false);
      }
    );

    const onEntityError = (err) => {
      if (cancelled || err?.code === 'permission-denied') return;
      console.error('Lỗi tải dữ liệu CRM:', err);
    };

    const unsubContacts = subscribeContacts((list) => !cancelled && setContacts(list), onEntityError);
    const unsubMatters = subscribeMatters((list) => !cancelled && setMatters(list), onEntityError);
    const unsubActivities = subscribeActivities((list) => !cancelled && setActivities(list), onEntityError);
    const unsubTasks = subscribeTasks((list) => !cancelled && setTasks(list), onEntityError);
    const unsubPayments = subscribePayments((list) => !cancelled && setPayments(list), onEntityError);

    return () => {
      cancelled = true;
      unsubConsultations();
      unsubContacts();
      unsubMatters();
      unsubActivities();
      unsubTasks();
      unsubPayments();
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
      } else if (err.code === 'auth/popup-blocked') {
        setAuthError(
          'Trình duyệt iPhone đang chặn cửa sổ đăng nhập Google. Vui lòng bật Cho phép cửa sổ bật lên trong Cài đặt > Safari rồi thử lại.'
        );
      } else if (err.code === 'auth/unauthorized-domain') {
        setAuthError(
          'Tên miền trang web chưa được thêm vào mục Authorized domains trên Firebase Console.'
        );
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
      setDataError(
        `Không thể cập nhật trạng thái hồ sơ: ${err?.message || 'Vui lòng thử lại.'}`
      );
    }
  };

  const handleSaveNotes = async (id, text) => {
    try {
      setDataError('');
      await updateConsultation(id, { lawyerNotes: text }, currentUser?.email || '');
      return true;
    } catch (err) {
      console.error('Lỗi lưu ghi chú luật sư:', err);
      setDataError(
        `Không thể lưu ghi chú nội bộ: ${err?.message || 'Vui lòng thử lại.'}`
      );
      return false;
    }
  };

  const handleUpdateFields = async (id, patch) => {
    try {
      setDataError('');
      await updateConsultation(id, patch, currentUser?.email || '');
      return true;
    } catch (err) {
      console.error('Lỗi cập nhật thông tin hồ sơ:', err);
      setDataError(
        `Không thể cập nhật hồ sơ: ${err?.message || 'Vui lòng thử lại.'}`
      );
      return false;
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

  const handleCreateManualLead = async (payload) => {
    try {
      setDataError('');
      await createManualConsultation(payload);
      return { ok: true };
    } catch (err) {
      console.error('Lỗi ghi nhận hồ sơ thủ công:', err);
      const message =
        err?.code === 'validation/invalid-input'
          ? 'Vui lòng nhập đầy đủ Họ tên, SĐT hợp lệ (9–15 số) và Nội dung vụ việc.'
          : `Không thể lưu hồ sơ: ${err?.message || 'Vui lòng thử lại.'}`;
      return { ok: false, error: message };
    }
  };

  const handleExportCsv = (rows) => {
    exportConsultationsCsv(
      (rows || []).map((row) => ({
        ...row,
        consentNumber: deriveFallbackConsentNumber(row, inquiries),
      }))
    );
  };

  const runEntityAction = async (fn, fallbackMsg) => {
    try {
      setDataError('');
      const res = await fn();
      return { ok: true, ...(res && typeof res === 'object' ? res : {}) };
    } catch (err) {
      console.error(fallbackMsg, err);
      const message = err?.message || fallbackMsg;
      setDataError(message);
      return { ok: false, error: message };
    }
  };

  const handleConvertLead = (lead) =>
    runEntityAction(
      () =>
        convertLeadToMatter(lead, {
          existingContacts: contacts,
          existingMatters: matters,
          adminEmail: currentUser?.email || '',
        }),
      'Không thể chuyển Lead thành Vụ việc.'
    );

  const handleCreateContact = (payload) =>
    runEntityAction(() => createContact(payload, currentUser?.email || ''), 'Không thể tạo liên hệ.');

  const handleUpdateContact = (id, payload) =>
    runEntityAction(() => updateContact(id, payload, currentUser?.email || ''), 'Không thể cập nhật liên hệ.');

  const handleDeleteContact = async (id) => {
    if (!window.confirm('Xóa liên hệ này khỏi Danh bạ?')) return;
    await runEntityAction(() => deleteContact(id), 'Không thể xóa liên hệ.');
  };

  const handleCreateMatter = (payload) =>
    runEntityAction(() => createMatter(payload, currentUser?.email || ''), 'Không thể tạo vụ việc.');

  const handleUpdateMatter = (id, patch) =>
    runEntityAction(() => updateMatter(id, patch, currentUser?.email || ''), 'Không thể cập nhật vụ việc.');

  const handleDeleteMatter = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa Vụ việc này khỏi hệ thống?')) return;
    await runEntityAction(() => deleteMatter(id), 'Không thể xóa vụ việc.');
  };

  const handleCreateActivity = (payload) =>
    runEntityAction(() => createActivity(payload, currentUser?.email || ''), 'Không thể lưu nhật ký.');

  const handleDeleteActivity = (id) =>
    runEntityAction(() => deleteActivity(id), 'Không thể xóa nhật ký.');

  const handleCreateTask = (payload) =>
    runEntityAction(() => createTask(payload, currentUser?.email || ''), 'Không thể tạo công việc.');

  const handleUpdateTask = (id, patch) =>
    runEntityAction(() => updateTask(id, patch, currentUser?.email || ''), 'Không thể cập nhật công việc.');

  const handleDeleteTask = (id) =>
    runEntityAction(() => deleteTask(id), 'Không thể xóa công việc.');

  const handleCreatePayment = (payload) =>
    runEntityAction(() => createPayment(payload, currentUser?.email || ''), 'Không thể tạo khoản thu.');

  const handleUpdatePayment = (id, patch) =>
    runEntityAction(() => updatePayment(id, patch, currentUser?.email || ''), 'Không thể cập nhật khoản thu.');

  const handleDeletePayment = (id) =>
    runEntityAction(() => deletePayment(id), 'Không thể xóa khoản thu.');

  if (isAuthLoading || (currentUser && adminStatus === 'checking')) {
    return (
      <div
        style={{ fontFamily: CRM_FONT_STACK }}
        className="min-h-[100dvh] bg-[#F5F5F7] text-[#1D1D1F] flex flex-col items-center justify-center px-4 sm:px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[13px]"
      >
        <div className="w-full max-w-md rounded-[16px] bg-white border border-black/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.06)] p-8 text-center space-y-3">
          <div className="w-11 h-11 rounded-[12px] bg-white dark:bg-[#0F172A] p-0.5 border border-black/[0.06] dark:border-white/[0.14] mx-auto flex items-center justify-center">
            <BrandEmblem alt="Công ty Luật TNHH Hoà Quyên (HQVN)" size={36} />
          </div>
          <p className="text-[14px] font-medium text-[#1D1D1F]">
            Đang xác thực tài khoản và quyền truy cập…
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div
        style={{ fontFamily: CRM_FONT_STACK }}
        className="min-h-[100dvh] bg-[#F5F5F7] text-[#1D1D1F] flex flex-col items-center justify-center px-4 sm:px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[13px]"
      >
        <main
          id="main-content"
          className="w-full max-w-md rounded-[16px] bg-white border border-black/[0.08] shadow-[0_16px_40px_rgba(0,0,0,0.08)] p-6 sm:p-8 text-center space-y-6"
        >
          <div className="w-12 h-12 rounded-[12px] bg-white dark:bg-[#0F172A] p-0.5 border border-black/[0.06] dark:border-white/[0.14] mx-auto flex items-center justify-center">
            <BrandEmblem alt="Biểu trưng Công ty Luật TNHH Hoà Quyên (HQVN)" size={40} />
          </div>

          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-[#1D1D1F]">
              Cổng luật sư
            </h1>
            <p className="text-[13px] text-[#6E6E73] mt-1.5 leading-relaxed">
              Khu vực quản trị hồ sơ dành riêng cho Luật sư và Ban Quản trị Công ty Luật TNHH Hoà Quyên (HQVN).
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3 text-[13px] bg-[#FF3B30]/10 text-[#B42318] rounded-[8px] border border-[#FF3B30]/20 text-left"
            >
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full min-h-[48px] py-2.5 px-4 rounded-[10px] sm:rounded-[8px] border border-black/[0.14] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] font-medium text-[15px] sm:text-[13px] flex items-center justify-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] transition-colors motion-reduce:transition-none"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span>Đăng nhập với Google</span>
          </button>

          <div className="pt-4 border-t border-black/[0.08] flex items-center justify-between gap-3 text-[12px] text-[#6E6E73]">
            <span>Chỉ email quản trị viên được cấp quyền mới truy cập được dữ liệu.</span>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] sm:min-h-0 shrink-0 font-medium text-[#0F2144] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-[6px] px-1"
            >
              Về trang chủ
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (adminStatus === 'denied') {
    return (
      <div
        style={{ fontFamily: CRM_FONT_STACK }}
        className="min-h-[100dvh] bg-[#F5F5F7] text-[#1D1D1F] flex flex-col items-center justify-center px-4 sm:px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[13px]"
      >
        <main
          id="main-content"
          className="w-full max-w-md rounded-[16px] bg-white border border-[#FF3B30]/25 shadow-[0_16px_40px_rgba(0,0,0,0.08)] p-6 sm:p-8 text-center space-y-4"
        >
          <div className="w-11 h-11 rounded-full bg-[#FF3B30]/12 text-[#C93400] flex items-center justify-center mx-auto text-[18px] font-semibold">
            !
          </div>
          <h1 className="text-[18px] font-semibold text-[#1D1D1F]">Truy cập bị từ chối</h1>
          <p className="text-[13px] text-[#6E6E73] leading-relaxed">
            Tài khoản <strong className="text-[#1D1D1F]">{currentUser.email}</strong> chưa được phân quyền Quản trị viên tại Hãng luật Hoà Quyên (HQVN).
          </p>
          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-[8px] border border-black/[0.12] bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] text-[14px] sm:text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              Về trang chủ
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-[8px] bg-[#0F2144] hover:bg-[#162A56] text-white text-[14px] sm:text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              Đổi tài khoản
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <CrmWorkspace
      currentUser={currentUser}
      inquiries={inquiries}
      contacts={contacts}
      matters={matters}
      activities={activities}
      tasks={tasks}
      payments={payments}
      isDataLoading={isDataLoading}
      dataError={dataError}
      onDismissError={() => setDataError('')}
      onBack={onBack}
      onLogout={handleLogout}
      onUpdateStatus={handleUpdateStatus}
      onSaveNotes={handleSaveNotes}
      onUpdateFields={handleUpdateFields}
      onDelete={handleDelete}
      onExportPdf={handleExportConsentPdf}
      exportingPdfId={exportingPdfId}
      onCreateManualLead={handleCreateManualLead}
      onExportCsv={handleExportCsv}
      onConvertLead={handleConvertLead}
      onCreateContact={handleCreateContact}
      onUpdateContact={handleUpdateContact}
      onDeleteContact={handleDeleteContact}
      onCreateMatter={handleCreateMatter}
      onUpdateMatter={handleUpdateMatter}
      onDeleteMatter={handleDeleteMatter}
      onCreateActivity={handleCreateActivity}
      onDeleteActivity={handleDeleteActivity}
      onCreateTask={handleCreateTask}
      onUpdateTask={handleUpdateTask}
      onDeleteTask={handleDeleteTask}
      onCreatePayment={handleCreatePayment}
      onUpdatePayment={handleUpdatePayment}
      onDeletePayment={handleDeletePayment}
    />
  );
}
