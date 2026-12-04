import {
  isAllowedOrigin,
  verifyAppCheckRequestToken,
  sendTelegramNotification,
} from './notify-telegram.js';

const FIREBASE_PROJECT_ID = 'hoa-partners';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const FIRESTORE_DOC_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;
const DATASTORE_SCOPE = 'https://www.googleapis.com/auth/datastore';
const CONSENT_VERSION_DEFAULT = 'HP-PDPL-03/2026';
const OFFLINE_MANUAL_SOURCES = new Set(['zalo', 'hotline', 'office']);
const MAX_BODY_BYTES = 8192;
const PHONE_CHARS_RE = /^[+\d][\d\s().-]{7,24}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ISO_TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

const BASE_SECURITY_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};

const textEncoder = new TextEncoder();
let cachedGoogleToken = null; // { email, accessToken, expiresAtMs }

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...BASE_SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function sanitizeField(value, maxLength = 2000) {
  if (typeof value !== 'string') return '';
  let out = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  let prev = '';
  for (let i = 0; i < 5 && out !== prev; i += 1) {
    prev = out;
    out = out
      .replace(/<[^>]*>?/gm, '')
      .replace(/javascript:/gi, '')
      .replace(/data:/gi, '')
      .replace(/vbscript:/gi, '');
  }
  return out.replace(/[<>]/g, '').slice(0, maxLength).trim();
}

function normalizePhoneServer(phone) {
  const cleaned = String(phone || '').replace(/[\s.()-]/g, '');
  if (!cleaned) return '';
  const vnMatch = cleaned.match(/^(?:\+?84|0084)([35789]\d{8})$/);
  if (vnMatch) return `0${vnMatch[1]}`;
  const intlDoubleZero = cleaned.match(/^00(\d{9,15})$/);
  if (intlDoubleZero) return `+${intlDoubleZero[1]}`;
  return cleaned;
}

function getConsentYearGmt7(isoTimestamp) {
  const date = isoTimestamp ? new Date(isoTimestamp) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
  }).format(safeDate);
}

function randomFirestoreDocId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  let id = '';
  for (let i = 0; i < bytes.length; i += 1) {
    id += chars[bytes[i] % chars.length];
  }
  return id;
}

function toBase64Url(input) {
  const bytes = typeof input === 'string' ? textEncoder.encode(input) : new Uint8Array(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pemToPkcs8Bytes(pem) {
  const normalized = String(pem || '')
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Validate and sanitize incoming consultation intake payload for server-side submission.
 */
export function validateSubmissionPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid payload object' };
  }
  if (typeof raw.botField === 'string' && raw.botField.trim().length > 0) {
    return { ok: true, honeypot: true };
  }
  if (raw.consent !== true) {
    return { ok: false, error: 'Consent to personal data processing is required' };
  }

  const fullName = sanitizeField(raw.fullName, 120);
  if (fullName.length < 1) {
    return { ok: false, error: 'Invalid fullName' };
  }

  const rawPhone = sanitizeField(raw.phone, 25);
  const digits = rawPhone.replace(/\D/g, '').length;
  if (!PHONE_CHARS_RE.test(rawPhone) || digits < 9 || digits > 15) {
    return { ok: false, error: 'Invalid phone number' };
  }
  const phone = normalizePhoneServer(rawPhone);

  const email = sanitizeField(raw.email || '', 150);
  if (email && !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Invalid email address' };
  }

  const service = sanitizeField(raw.service || '', 100);
  const notes = sanitizeField(raw.notes || '', 2000);
  if (notes.length < 1) {
    return { ok: false, error: 'Invalid case notes' };
  }

  const source = sanitizeField(raw.source || 'web_contact_form', 100) || 'web_contact_form';
  if (OFFLINE_MANUAL_SOURCES.has(source)) {
    return { ok: false, error: 'Disallowed intake source' };
  }

  const lang = raw.lang === 'en' ? 'en' : 'vi';
  const consentVersion = sanitizeField(raw.consentVersion || CONSENT_VERSION_DEFAULT, 50) || CONSENT_VERSION_DEFAULT;
  const rawAcceptedAt = typeof raw.consentAcceptedAt === 'string' ? raw.consentAcceptedAt.trim() : '';
  const consentAcceptedAt =
    rawAcceptedAt && rawAcceptedAt.length <= 50 && ISO_TIMESTAMP_RE.test(rawAcceptedAt)
      ? rawAcceptedAt
      : new Date().toISOString();

  return {
    ok: true,
    honeypot: false,
    data: {
      fullName,
      phone,
      email,
      service,
      notes,
      lang,
      source,
      consentVersion,
      consentAcceptedAt,
    },
  };
}

/**
 * Create a short-lived RS256 Google OAuth2 service-account assertion JWT using Web Crypto.
 */
export async function createGoogleJwt({
  clientEmail,
  privateKeyPem,
  nowSeconds = Math.floor(Date.now() / 1000),
}) {
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = toBase64Url(
    JSON.stringify({
      iss: clientEmail,
      scope: DATASTORE_SCOPE,
      aud: GOOGLE_TOKEN_URL,
      iat: nowSeconds,
      exp: nowSeconds + 3600,
    })
  );
  const signingInput = `${header}.${payload}`;
  const keyBytes = pemToPkcs8Bytes(privateKeyPem);
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    keyBytes,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    textEncoder.encode(signingInput)
  );
  return `${signingInput}.${toBase64Url(signature)}`;
}

export function clearGoogleTokenCache() {
  cachedGoogleToken = null;
}

export async function getGoogleAccessToken(env, fetchImpl = fetch) {
  const clientEmail = String(env?.FIREBASE_SERVICE_ACCOUNT_EMAIL || '').trim();
  const privateKeyPem = String(env?.FIREBASE_PRIVATE_KEY || '').trim();
  if (!clientEmail || !privateKeyPem) {
    return null;
  }

  const nowMs = Date.now();
  if (
    cachedGoogleToken &&
    cachedGoogleToken.email === clientEmail &&
    cachedGoogleToken.expiresAtMs - 60000 > nowMs
  ) {
    return cachedGoogleToken.accessToken;
  }

  const assertion = await createGoogleJwt({ clientEmail, privateKeyPem });
  const tokenRes = await fetchImpl(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    signal: AbortSignal.timeout(5000),
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
  });
  const tokenJson = await tokenRes.json().catch(() => null);
  if (!tokenRes.ok || !tokenJson?.access_token) {
    throw new Error(`OAuth token exchange failed (${tokenRes.status})`);
  }

  const ttlSec = Math.max(120, Number(tokenJson.expires_in) || 3600);
  cachedGoogleToken = {
    email: clientEmail,
    accessToken: tokenJson.access_token,
    expiresAtMs: nowMs + ttlSec * 1000,
  };
  return cachedGoogleToken.accessToken;
}

async function rollbackTransaction(transaction, authHeaders, fetchImpl) {
  await fetchImpl(`${FIRESTORE_DOC_BASE}:rollback`, {
    method: 'POST',
    headers: authHeaders,
    signal: AbortSignal.timeout(3000),
    body: JSON.stringify({ transaction }),
  }).catch(() => {});
}

async function runSingleFirestoreTransaction(data, authHeaders, accessToken, fetchImpl, docIdGenerator) {
  const beginRes = await fetchImpl(`${FIRESTORE_DOC_BASE}:beginTransaction`, {
    method: 'POST',
    headers: authHeaders,
    signal: AbortSignal.timeout(5000),
    body: JSON.stringify({ options: { readWrite: {} } }),
  });
  const beginJson = await beginRes.json().catch(() => null);
  if (!beginRes.ok || !beginJson?.transaction) {
    throw new Error(`beginTransaction failed (${beginRes.status})`);
  }

  const transaction = beginJson.transaction;
  let committed = false;
  try {
    const year = getConsentYearGmt7(data.consentAcceptedAt);
    const counterDocPath = `projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/counters/consent_${year}`;
    const docId = docIdGenerator();
    const consultationDocPath = `projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/consultations/${docId}`;

    const counterRes = await fetchImpl(
      `${FIRESTORE_DOC_BASE}/counters/consent_${year}?transaction=${encodeURIComponent(transaction)}`,
      {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(5000),
      }
    );

    let prevCount = 0;
    if (counterRes.ok) {
      const counterJson = await counterRes.json().catch(() => null);
      const parsed = Number.parseInt(counterJson?.fields?.count?.integerValue || '0', 10);
      if (Number.isInteger(parsed) && parsed >= 0) prevCount = parsed;
    } else if (counterRes.status !== 404) {
      throw new Error(`Counter read failed (${counterRes.status})`);
    }

    const nextSeq = prevCount + 1;
    const consentNumber = `${String(nextSeq).padStart(2, '0')}/${year}/TCT-HCS`;

    const fields = {
      fullName: { stringValue: data.fullName },
      phone: { stringValue: data.phone },
      notes: { stringValue: data.notes },
      status: { stringValue: 'new' },
      source: { stringValue: data.source },
      lang: { stringValue: data.lang },
      consentVersion: { stringValue: data.consentVersion },
      consentAcceptedAt: { stringValue: data.consentAcceptedAt },
      consentSeq: { integerValue: String(nextSeq) },
      consentNumber: { stringValue: consentNumber },
    };
    if (data.email) fields.email = { stringValue: data.email };
    if (data.service) fields.service = { stringValue: data.service };

    const commitRes = await fetchImpl(`${FIRESTORE_DOC_BASE}:commit`, {
      method: 'POST',
      headers: authHeaders,
      signal: AbortSignal.timeout(7000),
      body: JSON.stringify({
        transaction,
        writes: [
          {
            update: {
              name: counterDocPath,
              fields: {
                count: { integerValue: String(nextSeq) },
                lastConsultationId: { stringValue: docId },
              },
            },
          },
          {
            update: {
              name: consultationDocPath,
              fields,
            },
            currentDocument: { exists: false },
            updateTransforms: [
              { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
            ],
          },
        ],
      }),
    });

    if (!commitRes.ok) {
      const errText = await commitRes.text().catch(() => '');
      const err = new Error(`Firestore commit failed (${commitRes.status}): ${errText.slice(0, 200)}`);
      err.retryable = commitRes.status === 409;
      committed = commitRes.status === 409; // 409 aborts server-side; skip redundant rollback
      throw err;
    }

    committed = true;
    return {
      id: docId,
      consentSeq: nextSeq,
      consentNumber,
    };
  } finally {
    if (!committed) {
      await rollbackTransaction(transaction, authHeaders, fetchImpl);
    }
  }
}

/**
 * Execute an atomic Firestore REST API transaction updating counters/consent_YYYY and inserting consultations/{docId}.
 */
export async function writeConsultationRestTransaction(
  data,
  accessToken,
  { fetchImpl = fetch, docIdGenerator = randomFirestoreDocId, maxAttempts = 3, retryDelayMs = 50 } = {}
) {
  const authHeaders = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await runSingleFirestoreTransaction(
        data,
        authHeaders,
        accessToken,
        fetchImpl,
        docIdGenerator
      );
    } catch (err) {
      if (!err?.retryable || attempt >= maxAttempts) {
        throw err;
      }
      if (retryDelayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs * attempt));
      }
    }
  }
}

/**
 * Cloudflare Pages Function entry point for POST /api/submit-consultation.
 */
export async function onRequest(context) {
  const {
    request,
    env,
    waitUntil,
    verifyAppCheck = verifyAppCheckRequestToken,
    fetchImpl = fetch,
    notifyTelegram = sendTelegramNotification,
    docIdGenerator,
    retryDelayMs,
  } = context || {};

  if (!request || request.method !== 'POST') {
    return jsonResponse(
      { ok: false, error: 'Method Not Allowed' },
      405,
      { Allow: 'POST' }
    );
  }

  const origin = request.headers.get('Origin') || '';
  if (!isAllowedOrigin(origin)) {
    return jsonResponse({ ok: false, error: 'Forbidden origin' }, 403);
  }

  const appCheckToken = request.headers.get('X-Firebase-AppCheck') || '';
  const appCheckResult = await verifyAppCheck(appCheckToken, { fetchImpl });
  if (!appCheckResult.valid) {
    return jsonResponse({ ok: false, error: appCheckResult.error }, appCheckResult.status);
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return jsonResponse({ ok: false, error: 'Unable to read request body' }, 400);
  }

  if (textEncoder.encode(rawText).byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Payload too large' }, 413);
  }

  let parsedBody;
  try {
    parsedBody = rawText ? JSON.parse(rawText) : null;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);
  }

  const validated = validateSubmissionPayload(parsedBody);
  if (!validated.ok) {
    return jsonResponse({ ok: false, error: validated.error }, 400);
  }
  if (validated.honeypot) {
    return jsonResponse({ ok: true, mode: 'honeypot' }, 200);
  }

  let accessToken;
  try {
    accessToken = await getGoogleAccessToken(env, fetchImpl);
  } catch (err) {
    console.error('Service account auth failed:', err?.message || '');
    return jsonResponse({ ok: false, error: 'Server auth failed' }, 502);
  }

  if (!accessToken) {
    return jsonResponse(
      { ok: false, configured: false, error: 'Server intake not configured' },
      503
    );
  }

  try {
    const result = await writeConsultationRestTransaction(validated.data, accessToken, {
      fetchImpl,
      ...(docIdGenerator ? { docIdGenerator } : {}),
      ...(retryDelayMs !== undefined ? { retryDelayMs } : {}),
    });
    const notifyPromise = notifyTelegram(
      {
        fullName: validated.data.fullName,
        phone: validated.data.phone,
        email: validated.data.email,
        service: validated.data.service,
        source: validated.data.source,
        lang: validated.data.lang,
        consentNumber: result.consentNumber,
      },
      env,
      { fetchImpl }
    ).catch(() => {});

    if (typeof waitUntil === 'function') {
      waitUntil(notifyPromise);
    } else {
      await notifyPromise;
    }

    return jsonResponse(
      {
        ok: true,
        mode: 'server',
        id: result.id,
        consentSeq: result.consentSeq,
        consentNumber: result.consentNumber,
      },
      200
    );
  } catch (err) {
    console.error('Server intake write failed:', err?.message || '');
    return jsonResponse({ ok: false, error: 'Unable to store consultation' }, 502);
  }
}
