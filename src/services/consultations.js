import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  runTransaction,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db, getAppCheckToken } from './firebase.js';
import { sanitizeInput, isValidPhone, normalizePhone, isValidEmail } from '../utils/security.js';
import {
  getConsentYear,
  formatConsentDocumentNumber,
  OFFLINE_MANUAL_SOURCES,
  isUnconsentedManualLead,
} from '../utils/formatters.js';

export const CONSULTATION_STATUSES = ['new', 'contacted', 'in_progress', 'completed'];
export const CONSENT_DOCUMENT_VERSION = 'HP-PDPL-03/2026';

const COLLECTION_NAME = 'consultations';
const COUNTERS_COLLECTION = 'counters';
const SUBMIT_TIMEOUT_MS = 10000;
const RETRY_DELAY_MS = 400;
const ISO_TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?$/;
const NON_RETRYABLE_CODES = new Set([
  'validation/invalid-input',
  'permission-denied',
  'invalid-argument',
  'unauthenticated',
  'failed-precondition',
]);

/**
 * Normalize consent evidence fields stored alongside a consultation (Law 91/2025/QH15 Art. 9.3).
 */
export function buildConsentAuditFields({ consentVersion, consentAcceptedAt } = {}) {
  const cleanVersion =
    sanitizeInput(consentVersion || CONSENT_DOCUMENT_VERSION, 50).trim() || CONSENT_DOCUMENT_VERSION;
  const trimmedTime = typeof consentAcceptedAt === 'string' ? consentAcceptedAt.trim() : '';
  const cleanAcceptedAt =
    trimmedTime.length > 0 && trimmedTime.length <= 50 && ISO_TIMESTAMP_RE.test(trimmedTime)
      ? trimmedTime
      : new Date().toISOString();

  return {
    consentVersion: cleanVersion,
    consentAcceptedAt: cleanAcceptedAt,
  };
}

function createValidationError(message) {
  const err = new Error(message);
  err.code = 'validation/invalid-input';
  return err;
}

function withTimeout(promise, ms) {
  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      const err = new Error(`Request timed out after ${ms}ms`);
      err.code = 'deadline-exceeded';
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timerId));
}

function isRetryable(err) {
  return !NON_RETRYABLE_CODES.has(err?.code);
}

/**
 * Read current annual consent sequence from Firestore to preview the next automatic document number.
 */
export async function fetchNextConsentNumber(isoTimestamp) {
  const year = getConsentYear(isoTimestamp);
  try {
    const snap = await getDoc(doc(db, COUNTERS_COLLECTION, `consent_${year}`));
    const currentCount = snap.exists() ? Number(snap.data()?.count || 0) : 0;
    const seq = Number.isInteger(currentCount) && currentCount >= 0 ? currentCount + 1 : 1;
    return {
      seq,
      year,
      consentNumber: formatConsentDocumentNumber(seq, year),
    };
  } catch {
    return { seq: null, year, consentNumber: '' };
  }
}

/**
 * Ensure the Firestore counter floor matches existing consultation records in the current year.
 */
export async function syncConsentCounterFloor(inquiries = []) {
  const year = getConsentYear();
  const sameYear = (Array.isArray(inquiries) ? inquiries : []).filter(
    (item) =>
      !isUnconsentedManualLead(item) &&
      getConsentYear(item?.consentAcceptedAt || item?.createdAt) === year
  );

  let maxSeq = sameYear.length;
  for (const item of sameYear) {
    if (Number.isInteger(item?.consentSeq) && item.consentSeq > maxSeq) {
      maxSeq = item.consentSeq;
    } else if (typeof item?.consentNumber === 'string' && item.consentNumber.trim()) {
      const parsed = Number.parseInt(item.consentNumber.split('/')[0], 10);
      if (Number.isInteger(parsed) && parsed > maxSeq) maxSeq = parsed;
    }
  }

  if (maxSeq <= 0) return null;

  const counterRef = doc(db, COUNTERS_COLLECTION, `consent_${year}`);
  const snap = await getDoc(counterRef);
  const currentCount = snap.exists() ? Number(snap.data()?.count || 0) : 0;
  if (!snap.exists() || !Number.isInteger(currentCount) || currentCount < maxSeq) {
    await setDoc(counterRef, { count: maxSeq }, { merge: true });
    return maxSeq;
  }
  return currentCount;
}

/**
 * Sanitize, validate, and submit a consultation inquiry with atomic per-client Consent Letter numbering.
 */
export async function submitConsultation({
  fullName,
  phone,
  email,
  service,
  notes,
  lang,
  source,
  consent,
  consentVersion,
  consentAcceptedAt,
} = {}) {
  if (consent !== true) {
    throw createValidationError('Consent to personal data processing is required.');
  }

  const cleanName = sanitizeInput(fullName, 120).trim();
  const cleanPhone = sanitizeInput(phone, 25).trim();
  const cleanEmail = sanitizeInput(email || '', 150).trim();
  const cleanService = sanitizeInput(service || '', 100).trim();
  const cleanNotes = sanitizeInput(notes, 2000).trim();
  const cleanLang = sanitizeInput(lang || 'vi', 10).trim() || 'vi';
  const cleanSource = sanitizeInput(source || 'web_contact_form', 100).trim() || 'web_contact_form';

  if (cleanName.length < 1 || cleanName.length > 120) {
    throw createValidationError('Full name must be between 1 and 120 characters.');
  }
  if (!isValidPhone(cleanPhone)) {
    throw createValidationError('Invalid phone number.');
  }
  if (cleanEmail && !isValidEmail(cleanEmail)) {
    throw createValidationError('Invalid email address.');
  }
  if (cleanNotes.length < 1 || cleanNotes.length > 2000) {
    throw createValidationError('Case notes must be between 1 and 2000 characters.');
  }

  const normalizedPhone = normalizePhone(cleanPhone);
  const consentAudit = buildConsentAuditFields({ consentVersion, consentAcceptedAt });
  const year = getConsentYear(consentAudit.consentAcceptedAt);

  const basePayload = {
    fullName: cleanName,
    phone: normalizedPhone,
    ...(cleanEmail ? { email: cleanEmail } : {}),
    ...(cleanService ? { service: cleanService } : {}),
    notes: cleanNotes,
    status: 'new',
    source: cleanSource,
    lang: cleanLang,
    createdAt: serverTimestamp(),
  };

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await withTimeout(
        runTransaction(db, async (tx) => {
          const counterRef = doc(db, COUNTERS_COLLECTION, `consent_${year}`);
          const counterSnap = await tx.get(counterRef);
          const prevCount = counterSnap.exists() ? Number(counterSnap.data()?.count || 0) : 0;
          const nextSeq = Number.isInteger(prevCount) && prevCount >= 0 ? prevCount + 1 : 1;
          const consentNumber = formatConsentDocumentNumber(nextSeq, year);

          const consultationRef = doc(collection(db, COLLECTION_NAME));
          tx.set(counterRef, {
            count: nextSeq,
            lastConsultationId: consultationRef.id,
          });
          tx.set(consultationRef, {
            ...basePayload,
            ...consentAudit,
            consentSeq: nextSeq,
            consentNumber,
          });

          return {
            id: consultationRef.id,
            consentSeq: nextSeq,
            consentNumber,
          };
        }),
        SUBMIT_TIMEOUT_MS
      );
    } catch (err) {
      if (attempt === 0 && isRetryable(err)) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
        continue;
      }
      throw err;
    }
  }
}

/**
 * Record an offline/manual consultation lead (Zalo, Hotline, Office) directly from Admin without incrementing web consent counters.
 */
export async function createManualConsultation({
  fullName,
  phone,
  notes,
  source = 'zalo',
  lang = 'vi',
} = {}) {
  const cleanName = sanitizeInput(fullName, 120).trim();
  const cleanPhone = sanitizeInput(phone, 25).trim();
  const cleanNotes = sanitizeInput(notes, 2000).trim();
  const cleanSource = sanitizeInput(source || 'zalo', 100).trim();
  const cleanLang = sanitizeInput(lang || 'vi', 10).trim() || 'vi';

  if (cleanName.length < 1 || cleanName.length > 120) {
    throw createValidationError('Full name must be between 1 and 120 characters.');
  }
  if (!isValidPhone(cleanPhone)) {
    throw createValidationError('Invalid phone number.');
  }
  if (cleanNotes.length < 1 || cleanNotes.length > 2000) {
    throw createValidationError('Case notes must be between 1 and 2000 characters.');
  }
  if (!OFFLINE_MANUAL_SOURCES.includes(cleanSource)) {
    throw createValidationError(`Invalid manual consultation source: ${cleanSource}`);
  }

  const normalizedPhone = normalizePhone(cleanPhone);
  const consultationRef = doc(collection(db, COLLECTION_NAME));

  await withTimeout(
    setDoc(consultationRef, {
      fullName: cleanName,
      phone: normalizedPhone,
      notes: cleanNotes,
      status: 'new',
      source: cleanSource,
      lang: cleanLang,
      createdAt: serverTimestamp(),
    }),
    SUBMIT_TIMEOUT_MS
  );

  return {
    id: consultationRef.id,
    phone: normalizedPhone,
    source: cleanSource,
  };
}

/**
 * Send a non-blocking minimal consultation alert to /api/notify-telegram (never transmits case notes).
 */
export async function notifyTelegramConsultation({
  fullName,
  phone,
  email,
  service,
  source,
  lang,
  consentNumber,
} = {}) {
  // shortcut: client triggers /api/notify-telegram after Firestore commit (0 VND Spark plan); upgrade to Firestore onDocumentCreated trigger if moving to Firebase Blaze.
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return { ok: false, skipped: 'non-browser' };
  }
  try {
    const token = await getAppCheckToken();
    if (!token) return { ok: false, skipped: 'no-appcheck-token' };

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timerId = controller ? setTimeout(() => controller.abort(), 5000) : null;
    try {
      const response = await fetch('/api/notify-telegram', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Firebase-AppCheck': token,
        },
        keepalive: true,
        ...(controller ? { signal: controller.signal } : {}),
        body: JSON.stringify({
          fullName: sanitizeInput(fullName || '', 120).trim(),
          phone: normalizePhone(sanitizeInput(phone || '', 25).trim()),
          email: sanitizeInput(email || '', 150).trim(),
          service: sanitizeInput(service || '', 100).trim(),
          source: sanitizeInput(source || 'web_contact_form', 100).trim() || 'web_contact_form',
          lang: lang === 'en' ? 'en' : 'vi',
          consentNumber: sanitizeInput(consentNumber || '', 30).trim(),
        }),
      });
      if (!response.ok) return { ok: false, status: response.status };
      return await response.json().catch(() => ({ ok: true }));
    } finally {
      if (timerId) clearTimeout(timerId);
    }
  } catch {
    return { ok: false, skipped: 'network-error' };
  }
}

/**
 * Attempt server-side intake via /api/submit-consultation (App Check + Firestore REST transaction).
 * Falls back cleanly when Service Account secrets are not yet configured or App Check is unavailable.
 */
export async function submitConsultationViaApi(
  {
    fullName,
    phone,
    email,
    service,
    notes,
    lang,
    source,
    consent,
    consentVersion,
    consentAcceptedAt,
    botField,
  } = {},
  { fetchImpl = typeof fetch === 'function' ? fetch : null, appCheckTokenProvider = getAppCheckToken } = {}
) {
  if (typeof window === 'undefined' || typeof fetchImpl !== 'function') {
    return { ok: false, fallback: true, reason: 'non-browser' };
  }
  try {
    const token = await appCheckTokenProvider();
    if (!token) {
      return { ok: false, fallback: true, reason: 'no-appcheck-token' };
    }

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timerId = controller ? setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS) : null;
    try {
      const response = await fetchImpl('/api/submit-consultation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Firebase-AppCheck': token,
        },
        ...(controller ? { signal: controller.signal } : {}),
        body: JSON.stringify({
          fullName: sanitizeInput(fullName || '', 120).trim(),
          phone: sanitizeInput(phone || '', 25).trim(),
          email: sanitizeInput(email || '', 150).trim(),
          service: sanitizeInput(service || '', 100).trim(),
          notes: sanitizeInput(notes || '', 2000).trim(),
          lang: lang === 'en' ? 'en' : 'vi',
          source: sanitizeInput(source || 'web_contact_form', 100).trim() || 'web_contact_form',
          consent: Boolean(consent),
          consentVersion: sanitizeInput(consentVersion || CONSENT_DOCUMENT_VERSION, 50).trim() || CONSENT_DOCUMENT_VERSION,
          consentAcceptedAt: typeof consentAcceptedAt === 'string' ? consentAcceptedAt.trim() : '',
          botField: typeof botField === 'string' ? botField : '',
        }),
      });
      const json = await response.json().catch(() => null);
      if (response.ok && json?.ok) {
        return {
          ok: true,
          mode: json.mode || 'server',
          id: json.id || '',
          consentSeq: json.consentSeq ?? null,
          consentNumber: json.consentNumber || '',
        };
      }
      if (response.status === 400) {
        throw createValidationError(json?.error || 'Invalid consultation submission.');
      }
      if (response.status === 404 || response.status === 405 || response.status === 502 || response.status === 503 || json?.configured === false) {
        return { ok: false, fallback: true, status: response.status };
      }
      return { ok: false, fallback: true, status: response.status };
    } finally {
      if (timerId) clearTimeout(timerId);
    }
  } catch (err) {
    if (err?.code === 'validation/invalid-input') throw err;
    return { ok: false, fallback: true, reason: 'network-error' };
  }
}

/**
 * Subscribe to real-time consultation inquiries ordered by newest first.
 */
export function subscribeConsultations(onData, onError, maxResults = 200) {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc'),
      limit(maxResults)
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        onData?.(list);
      },
      (error) => {
        onError?.(error);
      }
    );
  } catch (err) {
    onError?.(err);
    return () => {};
  }
}

const PRACTICE_AREA_VALUES = new Set([
  '',
  'litigation',
  'real-estate',
  'inheritance',
  'contract',
  'family',
  'tort',
]);
const PRIORITY_VALUES = new Set(['low', 'normal', 'high', 'urgent']);
const CONFLICT_CHECK_VALUES = new Set(['pending', 'clear', 'conflict']);
const BILLING_STATUS_VALUES = new Set(['unquoted', 'quoted', 'partial', 'paid']);
const MAX_FEE_VND = 100000000000;
const DRIVE_URL_RE = /^https:\/\/(?:drive|docs)\.google\.com\/.+$/;
const NEXT_ACTION_AT_RE =
  /^20[2-9][0-9]-[0-1][0-9]-[0-3][0-9](?:T[0-2][0-9]:[0-5][0-9](?::[0-5][0-9](?:\.\d+)?)?(?:Z|[+-][0-2][0-9]:[0-5][0-9])?)?$/;

/**
 * Update a consultation document with audit metadata (updatedAt, updatedBy).
 */
export async function updateConsultation(id, patch, adminEmail) {
  if (typeof id !== 'string' || !id.trim()) {
    throw createValidationError('Consultation ID is required.');
  }
  if (!patch || typeof patch !== 'object') {
    throw createValidationError('Update patch must be an object.');
  }
  if (patch.status !== undefined && !CONSULTATION_STATUSES.includes(patch.status)) {
    throw createValidationError(`Invalid consultation status: ${patch.status}`);
  }
  if (
    patch.practiceArea !== undefined &&
    (typeof patch.practiceArea !== 'string' || !PRACTICE_AREA_VALUES.has(patch.practiceArea))
  ) {
    throw createValidationError(`Invalid practice area: ${patch.practiceArea}`);
  }
  if (
    patch.priority !== undefined &&
    (typeof patch.priority !== 'string' || !PRIORITY_VALUES.has(patch.priority))
  ) {
    throw createValidationError(`Invalid priority: ${patch.priority}`);
  }
  if (
    patch.conflictCheck !== undefined &&
    (typeof patch.conflictCheck !== 'string' || !CONFLICT_CHECK_VALUES.has(patch.conflictCheck))
  ) {
    throw createValidationError(`Invalid conflict check status: ${patch.conflictCheck}`);
  }
  if (patch.conflictNotes !== undefined) {
    if (typeof patch.conflictNotes !== 'string' || patch.conflictNotes.length > 1000) {
      throw createValidationError('Conflict notes must be a string <= 1000 chars.');
    }
  }
  if (patch.nextActionNote !== undefined) {
    if (typeof patch.nextActionNote !== 'string' || patch.nextActionNote.length > 300) {
      throw createValidationError('Next action note must be a string <= 300 chars.');
    }
  }
  if (patch.nextActionAt !== undefined) {
    const val = patch.nextActionAt;
    const isValidString =
      typeof val === 'string' &&
      (val === '' || (val.length <= 50 && NEXT_ACTION_AT_RE.test(val)));
    const isValidDate = val instanceof Date && !Number.isNaN(val.getTime());
    if (!isValidString && !isValidDate) {
      throw createValidationError('Invalid nextActionAt date format.');
    }
  }
  if (patch.matterCode !== undefined) {
    if (typeof patch.matterCode !== 'string' || patch.matterCode.length > 40) {
      throw createValidationError('Matter code must be a string <= 40 chars.');
    }
  }
  if (patch.assignedLawyer !== undefined) {
    if (typeof patch.assignedLawyer !== 'string' || patch.assignedLawyer.length > 120) {
      throw createValidationError('Assigned lawyer must be a string <= 120 chars.');
    }
  }
  if (patch.contractSigned !== undefined && typeof patch.contractSigned !== 'boolean') {
    throw createValidationError('contractSigned must be a boolean.');
  }
  for (const feeField of ['feeQuoted', 'feePaid']) {
    if (patch[feeField] !== undefined) {
      const val = patch[feeField];
      if (!Number.isInteger(val) || val < 0 || val > MAX_FEE_VND) {
        throw createValidationError(`${feeField} must be an integer between 0 and ${MAX_FEE_VND}.`);
      }
    }
  }
  if (
    patch.billingStatus !== undefined &&
    (typeof patch.billingStatus !== 'string' || !BILLING_STATUS_VALUES.has(patch.billingStatus))
  ) {
    throw createValidationError(`Invalid billing status: ${patch.billingStatus}`);
  }
  if (patch.driveUrl !== undefined) {
    if (typeof patch.driveUrl !== 'string') {
      throw createValidationError('driveUrl must be a string.');
    }
    const trimmedUrl = patch.driveUrl.trim();
    if (trimmedUrl && (trimmedUrl.length > 300 || !DRIVE_URL_RE.test(trimmedUrl))) {
      throw createValidationError('driveUrl must be empty or a valid Google Drive/Docs HTTPS link (<= 300 chars).');
    }
  }
  for (const idField of ['convertedMatterId', 'convertedContactId']) {
    if (patch[idField] !== undefined) {
      if (typeof patch[idField] !== 'string' || patch[idField].length > 128) {
        throw createValidationError(`${idField} must be a string <= 128 chars.`);
      }
    }
  }
  if (patch.convertedAt !== undefined) {
    const val = patch.convertedAt;
    const okStr = typeof val === 'string' && val.length <= 50;
    const okDate = val instanceof Date && !Number.isNaN(val.getTime());
    if (!okStr && !okDate) {
      throw createValidationError('convertedAt must be a Date or ISO string <= 50 chars.');
    }
  }

  // Keep createdAt and consent evidence immutable per firestore.rules
  const {
    createdAt: _ignoredCreatedAt,
    consentVersion: _ignoredConsentVersion,
    consentAcceptedAt: _ignoredConsentAcceptedAt,
    consentSeq: _ignoredConsentSeq,
    consentNumber: _ignoredConsentNumber,
    ...safePatch
  } = patch;
  if (typeof safePatch.conflictNotes === 'string') {
    safePatch.conflictNotes = sanitizeInput(safePatch.conflictNotes, 1000).trim();
  }
  if (typeof safePatch.nextActionNote === 'string') {
    safePatch.nextActionNote = sanitizeInput(safePatch.nextActionNote, 300).trim();
  }
  if (typeof safePatch.matterCode === 'string') {
    safePatch.matterCode = sanitizeInput(safePatch.matterCode, 40).trim();
  }
  if (typeof safePatch.assignedLawyer === 'string') {
    safePatch.assignedLawyer = sanitizeInput(safePatch.assignedLawyer, 120).trim();
  }
  if (typeof safePatch.driveUrl === 'string') {
    safePatch.driveUrl = safePatch.driveUrl.trim();
  }
  return updateDoc(doc(db, COLLECTION_NAME, id), {
    ...safePatch,
    updatedAt: serverTimestamp(),
    updatedBy: typeof adminEmail === 'string' ? adminEmail.trim() : '',
  });
}

/**
 * Delete a consultation document by ID.
 */
export async function deleteConsultation(id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw createValidationError('Consultation ID is required.');
  }
  return deleteDoc(doc(db, COLLECTION_NAME, id));
}

/**
 * Escape a single CSV cell per RFC 4180 and neutralize spreadsheet formula prefixes.
 */
export function escapeCsvField(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  // Neutralize formula injection (=, +, -, @, tab, CR) in spreadsheet apps
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatTimestampForCsv(ts) {
  if (!ts) return '';
  if (typeof ts?.toDate === 'function') return ts.toDate().toISOString();
  if (ts instanceof Date) return ts.toISOString();
  return String(ts);
}

/**
 * Build a UTF-8 CSV string (without BOM) from consultation records.
 */
export function buildConsultationsCsv(inquiries = []) {
  const headers = [
    'ID',
    'Họ và tên',
    'Số điện thoại',
    'Email',
    'Dịch vụ quan tâm',
    'Trạng thái',
    'Nội dung vụ việc',
    'Ghi chú luật sư',
    'Ngôn ngữ',
    'Nguồn',
    'Thời gian gửi',
    'Cập nhật lần cuối',
    'Người cập nhật',
    'Mã vụ việc',
    'Luật sư phụ trách',
    'Đã ký HĐ',
    'Thù lao báo giá',
    'Đã thu',
    'Còn phải thu',
    'Trạng thái thu phí',
    'Liên kết Drive',
    'Số Thư chấp thuận',
    'Phiên bản chấp thuận',
    'Thời điểm chấp thuận',
  ];

  const rows = inquiries.map((item = {}) => {
    const quoted = Number.isFinite(Number(item.feeQuoted)) ? Math.max(0, Math.round(Number(item.feeQuoted))) : '';
    const paid = Number.isFinite(Number(item.feePaid)) ? Math.max(0, Math.round(Number(item.feePaid))) : '';
    const balance =
      quoted !== '' || paid !== ''
        ? Math.max(0, (Number(quoted) || 0) - (Number(paid) || 0))
        : '';
    return [
      item.id || '',
      item.fullName || '',
      item.phone || '',
      item.email || '',
      item.service || '',
      item.status || 'new',
      item.notes || '',
      item.lawyerNotes || '',
      item.lang || '',
      item.source || '',
      formatTimestampForCsv(item.createdAt),
      formatTimestampForCsv(item.updatedAt),
      item.updatedBy || '',
      item.matterCode || '',
      item.assignedLawyer || '',
      item.contractSigned === true ? 'Có' : item.contractSigned === false ? 'Chưa' : '',
      quoted,
      paid,
      balance,
      item.billingStatus || '',
      item.driveUrl || '',
      item.consentNumber || '',
      item.consentVersion || '',
      formatTimestampForCsv(item.consentAcceptedAt),
    ];
  });

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvField).join(','))
    .join('\r\n');
}

/**
 * Trigger a UTF-8 BOM CSV file download named ho-so-tu-van-YYYY-MM-DD.csv.
 */
export function exportConsultationsCsv(inquiries = []) {
  const csvContent = `\uFEFF${buildConsultationsCsv(inquiries)}`;
  if (typeof document === 'undefined' || typeof Blob === 'undefined') {
    return csvContent;
  }

  const today = new Date().toISOString().slice(0, 10);
  const filename = `ho-so-tu-van-${today}.csv`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return csvContent;
}
