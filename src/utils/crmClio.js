import {
  sanitizeInput,
  isValidPhone,
  normalizePhone,
  isValidEmail,
} from './security.js';
import { normalizeSearchText } from './feeFilter.js';
import {
  CRM_PRACTICE_AREAS,
  CRM_CONFLICT_STATES,
  suggestMatterCode,
  isValidDriveUrl,
} from './crm.js';

export const CONTACT_TYPES = ['client', 'opposing', 'witness', 'other'];
export const CONTACT_TYPE_LABELS = {
  client: 'Khách hàng',
  opposing: 'Bên đối phương',
  witness: 'Nhân chứng',
  other: 'Khác',
};

export const MATTER_STATUSES = ['open', 'pending', 'closed'];
export const MATTER_STATUS_LABELS = {
  open: 'Đang mở',
  pending: 'Tạm dừng',
  closed: 'Đã đóng',
};

export const MATTER_STAGES = [
  'intake',
  'pre_litigation',
  'first_instance',
  'appeal',
  'execution',
  'closed',
];
export const MATTER_STAGE_LABELS = {
  intake: 'Tiếp nhận & Thẩm định',
  pre_litigation: 'Tiền tố tụng / Hòa giải',
  first_instance: 'Sơ thẩm',
  appeal: 'Phúc thẩm / Giám đốc thẩm',
  execution: 'Thi hành án',
  closed: 'Đã kết thúc',
};

export const DOC_CATEGORIES = ['contract', 'pleading', 'evidence', 'judgment', 'poa', 'other'];
export const DOC_CATEGORY_LABELS = {
  contract: 'Hợp đồng',
  pleading: 'Đơn khởi kiện / Tố tụng',
  evidence: 'Chứng cứ',
  judgment: 'Bản án / Quyết định',
  poa: 'Ủy quyền',
  other: 'Khác',
};

export const ACTIVITY_TYPES = ['note', 'call', 'email', 'hearing', 'status_change', 'billing', 'system'];
export const ACTIVITY_TYPE_LABELS = {
  note: 'Ghi chú',
  call: 'Cuộc gọi',
  email: 'Email',
  hearing: 'Phiên tòa / Làm việc',
  status_change: 'Đổi trạng thái',
  billing: 'Thu phí',
  system: 'Hệ thống',
};

const MAX_FEE_VND = 100000000000;
const CONTACT_TYPE_SET = new Set(CONTACT_TYPES);
const MATTER_STATUS_SET = new Set(MATTER_STATUSES);
const MATTER_STAGE_SET = new Set(MATTER_STAGES);
const DOC_CATEGORY_SET = new Set(DOC_CATEGORIES);
const ACTIVITY_TYPE_SET = new Set(ACTIVITY_TYPES);
const PRACTICE_AREA_SET = new Set(['', ...CRM_PRACTICE_AREAS]);
const CONFLICT_STATE_SET = new Set(CRM_CONFLICT_STATES);

const MATTER_PATCH_ALLOWED_KEYS = new Set([
  'matterCode',
  'title',
  'contactId',
  'contactName',
  'contactPhone',
  'leadId',
  'practiceArea',
  'status',
  'stage',
  'assignedLawyer',
  'opposingParty',
  'courtName',
  'docketNumber',
  'conflictCheck',
  'conflictNotes',
  'contractSigned',
  'feeQuoted',
  'driveFolderUrl',
  'docLinks',
  'notes',
]);

function validationError(message, code = 'validation/invalid-input') {
  const err = new Error(message);
  err.code = code;
  return err;
}

/**
 * Validate and normalize a Contacts collection payload.
 */
export function validateContactPayload(raw = {}) {
  const fullName = sanitizeInput(raw.fullName || '', 150).trim();
  if (fullName.length < 1 || fullName.length > 150) {
    throw validationError('Họ tên liên hệ phải từ 1 đến 150 ký tự.');
  }

  const rawPhone = sanitizeInput(raw.phone || '', 25).trim();
  if (!isValidPhone(rawPhone)) {
    throw validationError('Số điện thoại liên hệ không hợp lệ (cần 9–15 chữ số).');
  }
  const normalizedPhone = normalizePhone(rawPhone);

  const email = sanitizeInput(raw.email || '', 150).trim();
  if (email && !isValidEmail(email)) {
    throw validationError('Địa chỉ email không hợp lệ.');
  }

  const type = String(raw.type || 'client').trim();
  if (!CONTACT_TYPE_SET.has(type)) {
    throw validationError(`Loại liên hệ không hợp lệ: ${type}`);
  }

  return {
    fullName,
    phone: rawPhone,
    normalizedPhone,
    email,
    type,
    idNumber: sanitizeInput(raw.idNumber || '', 30).trim(),
    address: sanitizeInput(raw.address || '', 300).trim(),
    notes: sanitizeInput(raw.notes || '', 2000).trim(),
  };
}

/**
 * Validate a single Google Drive/Docs link entry attached to a Matter.
 */
export function validateDocLink(raw = {}) {
  const label = sanitizeInput(raw.label || '', 100).trim();
  const url = String(raw.url || '').trim();
  const category = String(raw.category || 'other').trim();

  if (label.length < 1) {
    throw validationError('Tên tài liệu không được để trống.');
  }
  if (!url || !isValidDriveUrl(url)) {
    throw validationError('Liên kết tài liệu phải bắt đầu bằng https://drive.google.com/ hoặc https://docs.google.com/.');
  }
  if (!DOC_CATEGORY_SET.has(category)) {
    throw validationError(`Nhóm tài liệu không hợp lệ: ${category}`);
  }
  return { label, url, category };
}

function validateDocLinksList(docLinks) {
  if (docLinks === undefined) return [];
  if (!Array.isArray(docLinks) || docLinks.length > 30) {
    throw validationError('Danh sách tài liệu tối đa 30 liên kết.');
  }
  return docLinks.map((entry) => validateDocLink(entry));
}

function validateMatterFieldSubset(raw = {}, { requireAll = true } = {}) {
  const out = {};

  if (requireAll || raw.matterCode !== undefined) {
    const code = sanitizeInput(raw.matterCode || '', 40).trim();
    if (code.length < 1 || code.length > 40) {
      throw validationError('Mã vụ việc phải từ 1 đến 40 ký tự.');
    }
    out.matterCode = code;
  }

  if (requireAll || raw.title !== undefined) {
    const title = sanitizeInput(raw.title || '', 200).trim();
    if (title.length < 1 || title.length > 200) {
      throw validationError('Tên vụ việc phải từ 1 đến 200 ký tự.');
    }
    out.title = title;
  }

  if (requireAll || raw.contactId !== undefined) {
    const contactId = sanitizeInput(raw.contactId || '', 128).trim();
    if (!contactId) {
      throw validationError('Thiếu liên kết Khách hàng (contactId).');
    }
    out.contactId = contactId;
  }

  if (requireAll || raw.contactName !== undefined) {
    const contactName = sanitizeInput(raw.contactName || '', 150).trim();
    if (!contactName) {
      throw validationError('Tên khách hàng không được để trống.');
    }
    out.contactName = contactName;
  }

  if (raw.contactPhone !== undefined) {
    out.contactPhone = sanitizeInput(raw.contactPhone || '', 25).trim();
  }
  if (raw.leadId !== undefined) {
    out.leadId = sanitizeInput(raw.leadId || '', 128).trim();
  }

  if (raw.practiceArea !== undefined) {
    const area = String(raw.practiceArea || '').trim();
    if (!PRACTICE_AREA_SET.has(area)) {
      throw validationError(`Lĩnh vực hành nghề không hợp lệ: ${area}`);
    }
    out.practiceArea = area;
  } else if (requireAll) {
    out.practiceArea = '';
  }

  if (requireAll || raw.status !== undefined) {
    const status = String(raw.status || (requireAll ? 'open' : '')).trim();
    if (!MATTER_STATUS_SET.has(status)) {
      throw validationError(`Trạng thái vụ việc không hợp lệ: ${status}`);
    }
    out.status = status;
  }

  if (requireAll || raw.stage !== undefined) {
    const stage = String(raw.stage || (requireAll ? 'intake' : '')).trim();
    if (!MATTER_STAGE_SET.has(stage)) {
      throw validationError(`Giai đoạn tố tụng không hợp lệ: ${stage}`);
    }
    out.stage = stage;
  }

  if (raw.assignedLawyer !== undefined) {
    out.assignedLawyer = sanitizeInput(raw.assignedLawyer || '', 120).trim();
  } else if (requireAll) {
    out.assignedLawyer = '';
  }

  if (raw.opposingParty !== undefined) {
    out.opposingParty = sanitizeInput(raw.opposingParty || '', 200).trim();
  }
  if (raw.courtName !== undefined) {
    out.courtName = sanitizeInput(raw.courtName || '', 200).trim();
  }
  if (raw.docketNumber !== undefined) {
    out.docketNumber = sanitizeInput(raw.docketNumber || '', 80).trim();
  }

  if (raw.conflictCheck !== undefined) {
    const cc = String(raw.conflictCheck || '').trim();
    if (!CONFLICT_STATE_SET.has(cc)) {
      throw validationError(`Trạng thái xung đột không hợp lệ: ${cc}`);
    }
    out.conflictCheck = cc;
  } else if (requireAll) {
    out.conflictCheck = 'pending';
  }

  if (raw.conflictNotes !== undefined) {
    out.conflictNotes = sanitizeInput(raw.conflictNotes || '', 1000).trim();
  }

  if (raw.contractSigned !== undefined) {
    if (typeof raw.contractSigned !== 'boolean') {
      throw validationError('contractSigned phải là giá trị boolean.');
    }
    out.contractSigned = raw.contractSigned;
  } else if (requireAll) {
    out.contractSigned = false;
  }

  if (raw.feeQuoted !== undefined) {
    const fee = raw.feeQuoted;
    if (!Number.isInteger(fee) || fee < 0 || fee > MAX_FEE_VND) {
      throw validationError(`Thù lao báo giá phải là số nguyên từ 0 đến ${MAX_FEE_VND}.`);
    }
    out.feeQuoted = fee;
  } else if (requireAll) {
    out.feeQuoted = 0;
  }

  if (raw.driveFolderUrl !== undefined) {
    const url = String(raw.driveFolderUrl || '').trim();
    if (!isValidDriveUrl(url)) {
      throw validationError('Link thư mục Drive phải là liên kết HTTPS google drive/docs hợp lệ.');
    }
    out.driveFolderUrl = url;
  } else if (requireAll) {
    out.driveFolderUrl = '';
  }

  if (raw.docLinks !== undefined) {
    out.docLinks = validateDocLinksList(raw.docLinks);
  } else if (requireAll) {
    out.docLinks = [];
  }

  if (raw.notes !== undefined) {
    out.notes = sanitizeInput(raw.notes || '', 5000).trim();
  }

  return out;
}

/**
 * Validate a complete Matter creation payload.
 */
export function validateMatterPayload(raw = {}) {
  return validateMatterFieldSubset(raw, { requireAll: true });
}

/**
 * Validate a partial Matter update patch, discarding non-editable fields.
 */
export function validateMatterPatch(patch = {}) {
  const filtered = {};
  for (const [key, val] of Object.entries(patch || {})) {
    if (MATTER_PATCH_ALLOWED_KEYS.has(key) && val !== undefined) {
      filtered[key] = val;
    }
  }
  const validated = validateMatterFieldSubset(filtered, { requireAll: false });
  if (Object.keys(validated).length === 0) {
    throw validationError('Không có trường hợp lệ để cập nhật.');
  }
  return validated;
}

/**
 * Validate a Matter activity log entry payload.
 */
export function validateActivityPayload(raw = {}) {
  const matterId = sanitizeInput(raw.matterId || '', 128).trim();
  if (!matterId) {
    throw validationError('Thiếu matterId cho nhật ký hoạt động.');
  }

  const type = String(raw.type || 'note').trim();
  if (!ACTIVITY_TYPE_SET.has(type)) {
    throw validationError(`Loại hoạt động không hợp lệ: ${type}`);
  }

  const summary = sanitizeInput(raw.summary || '', 2000).trim();
  if (summary.length < 1 || summary.length > 2000) {
    throw validationError('Nội dung nhật ký phải từ 1 đến 2000 ký tự.');
  }

  const occurredAt =
    typeof raw.occurredAt === 'string' && raw.occurredAt.trim()
      ? raw.occurredAt.trim().slice(0, 50)
      : new Date().toISOString();

  return { matterId, type, summary, occurredAt };
}

/**
 * Derive Contact, Matter, and initial Activity records from a Consultation Lead without mutating inputs.
 */
export function deriveMatterFromLead(
  lead,
  { existingContacts = [], existingMatters = [], now = new Date() } = {}
) {
  if (!lead || typeof lead !== 'object') {
    throw validationError('Dữ liệu Lead không hợp lệ.');
  }
  if (lead.convertedMatterId) {
    throw validationError('Lead này đã được chuyển thành Vụ việc trước đó.', 'validation/already-converted');
  }

  const normPhone = normalizePhone(lead.phone);
  const existingContact =
    (existingContacts || []).find(
      (c) => normalizePhone(c?.normalizedPhone || c?.phone) === normPhone && normPhone
    ) || null;

  const newContact = existingContact
    ? null
    : validateContactPayload({
        fullName: lead.fullName,
        phone: lead.phone,
        email: lead.email || '',
        type: 'client',
      });

  const matterCode =
    sanitizeInput(lead.matterCode || '', 40).trim() ||
    suggestMatterCode(lead, [...(existingMatters || []), ...(lead ? [lead] : [])], now);

  const rawTitle = lead.service
    ? `${lead.fullName} — ${lead.service}`
    : `${lead.fullName} — Tư vấn pháp lý`;

  const contactId = existingContact ? existingContact.id : '__PENDING_CONTACT__';
  const matter = validateMatterPayload({
    matterCode,
    title: rawTitle.slice(0, 200),
    contactId,
    contactName: (existingContact?.fullName || lead.fullName || '').trim(),
    contactPhone: normPhone || lead.phone || '',
    leadId: lead.id || '',
    practiceArea: CRM_PRACTICE_AREAS.includes(lead.practiceArea) ? lead.practiceArea : '',
    status: 'open',
    stage: 'intake',
    assignedLawyer: lead.assignedLawyer || 'LS. Võ Văn Hoà',
    conflictCheck: CRM_CONFLICT_STATES.includes(lead.conflictCheck) ? lead.conflictCheck : 'pending',
    conflictNotes: lead.conflictNotes || '',
    contractSigned: Boolean(lead.contractSigned),
    feeQuoted: Number.isInteger(lead.feeQuoted) && lead.feeQuoted >= 0 ? lead.feeQuoted : 0,
    driveFolderUrl: isValidDriveUrl(lead.driveUrl || '') ? lead.driveUrl || '' : '',
    docLinks: [],
    notes: lead.lawyerNotes || lead.notes || '',
  });

  const activity = {
    type: 'system',
    summary: `Khởi tạo vụ việc ${matter.matterCode} từ hồ sơ tiếp nhận (${lead.consentNumber || lead.source || 'Lead'}).`,
    occurredAt: now instanceof Date ? now.toISOString() : new Date(now).toISOString(),
  };

  return { existingContact, newContact, matter, activity };
}

/**
 * Check potential conflicts of interest across Contacts, Matters (including opposing parties), and Leads.
 */
export function searchConflictMatches(rawQuery, { contacts = [], matters = [], leads = [] } = {}) {
  const q = normalizeSearchText(rawQuery);
  const qDigits = String(rawQuery || '').replace(/\D/g, '');
  if (!q && !qDigits) {
    return { hasConflictRisk: false, matches: { contacts: [], matters: [], leads: [] } };
  }

  const matchesText = (value) => (q ? normalizeSearchText(value).includes(q) : false);
  const matchesDigits = (value) =>
    qDigits.length >= 4 ? String(value || '').replace(/\D/g, '').includes(qDigits) : false;

  const matchedContacts = (contacts || []).filter(
    (c) =>
      matchesText(c?.fullName) ||
      matchesText(c?.idNumber) ||
      matchesText(c?.notes) ||
      matchesDigits(c?.normalizedPhone || c?.phone)
  );

  const matchedMatters = (matters || []).filter(
    (m) =>
      matchesText(m?.opposingParty) ||
      matchesText(m?.contactName) ||
      matchesText(m?.title) ||
      matchesText(m?.matterCode) ||
      matchesText(m?.docketNumber) ||
      matchesDigits(m?.contactPhone)
  );

  const matchedLeads = (leads || []).filter(
    (l) =>
      matchesText(l?.fullName) ||
      matchesText(l?.notes) ||
      matchesText(l?.conflictNotes) ||
      matchesDigits(l?.phone)
  );

  const hasOpposingContact = matchedContacts.some((c) => c?.type === 'opposing');
  const hasOpposingInMatter = matchedMatters.some((m) => matchesText(m?.opposingParty));

  return {
    hasConflictRisk: hasOpposingContact || hasOpposingInMatter,
    matches: {
      contacts: matchedContacts,
      matters: matchedMatters,
      leads: matchedLeads,
    },
  };
}

/**
 * Filter Matters by status, stage, practiceArea, and diacritic-insensitive search query.
 */
export function filterMatters(matters = [], { status = 'all', stage = 'all', practiceArea = 'all', query = '' } = {}) {
  const q = normalizeSearchText(query);
  const qDigits = String(query || '').replace(/\D/g, '');

  return (matters || []).filter((m) => {
    if (status && status !== 'all' && m?.status !== status) return false;
    if (stage && stage !== 'all' && m?.stage !== stage) return false;
    if (practiceArea && practiceArea !== 'all' && m?.practiceArea !== practiceArea) return false;
    if (!q && !qDigits) return true;
    const hay = normalizeSearchText(
      [
        m?.matterCode,
        m?.title,
        m?.contactName,
        m?.opposingParty,
        m?.courtName,
        m?.docketNumber,
        m?.assignedLawyer,
      ].join(' ')
    );
    if (q && hay.includes(q)) return true;
    if (qDigits && String(m?.contactPhone || '').replace(/\D/g, '').includes(qDigits)) return true;
    return false;
  });
}

/**
 * Filter Contacts by type and diacritic-insensitive name/phone/ID query.
 */
export function filterContacts(contacts = [], { type = 'all', query = '' } = {}) {
  const q = normalizeSearchText(query);
  const qDigits = String(query || '').replace(/\D/g, '');

  return (contacts || []).filter((c) => {
    if (type && type !== 'all' && c?.type !== type) return false;
    if (!q && !qDigits) return true;
    const hay = normalizeSearchText([c?.fullName, c?.email, c?.idNumber, c?.address, c?.notes].join(' '));
    if (q && hay.includes(q)) return true;
    if (qDigits && String(c?.normalizedPhone || c?.phone || '').replace(/\D/g, '').includes(qDigits)) return true;
    return false;
  });
}
