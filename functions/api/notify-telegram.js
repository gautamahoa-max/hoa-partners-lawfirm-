const FIREBASE_PROJECT_NUMBER = '1017268024729';
const FIREBASE_APP_ID = '1:1017268024729:web:6158e79e04cbd6af5dcf08';
const APP_CHECK_ISSUER = `https://firebaseappcheck.googleapis.com/${FIREBASE_PROJECT_NUMBER}`;
const APP_CHECK_AUDIENCE = `projects/${FIREBASE_PROJECT_NUMBER}`;
const APP_CHECK_JWKS_URL = 'https://firebaseappcheck.googleapis.com/v1/jwks';

const ALLOWED_ORIGINS = new Set([
  'https://hoabestrong.com',
  'https://www.hoabestrong.com',
  'https://hoa-partners-lawfirm.pages.dev',
]);

const MAX_BODY_BYTES = 4096;
const JWKS_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const JWKS_REFRESH_COOLDOWN_MS = 60 * 1000;
const CONSENT_NUMBER_RE = /^\d{2,6}\/20\d{2}\/TCT-HCS$/;
const PHONE_CHARS_RE = /^[+\d][\d\s().-]{7,24}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const SOURCE_LABELS = {
  web_contact_form: 'Form liên hệ',
  kien_thuc: 'Cập nhật pháp luật',
  luat_su: 'Hồ sơ luật sư',
  'trang_chu:advisory': 'Trang chủ • Tư vấn',
  'trang_chu:representation': 'Trang chủ • Ngoài tố tụng',
  'trang_chu:litigation': 'Trang chủ • Tranh tụng',
  'linh_vuc:litigation': 'Lĩnh vực • Tranh tụng Dân sự',
  'linh_vuc:real-estate': 'Lĩnh vực • Đất đai & BĐS',
  'linh_vuc:inheritance': 'Lĩnh vực • Thừa kế & Di sản',
  'linh_vuc:contract': 'Lĩnh vực • Hợp đồng Dân sự',
  'linh_vuc:family': 'Lĩnh vực • Hôn nhân & Gia đình',
  'linh_vuc:tort': 'Lĩnh vực • Bồi thường Dân sự',
};

const BASE_SECURITY_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};

const textDecoder = new TextDecoder();
const textEncoder = new TextEncoder();

let cachedJwks = null;
let cachedJwksFetchedAt = 0;

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...BASE_SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function decodeBase64UrlBytes(segment) {
  if (typeof segment !== 'string' || !segment || !/^[A-Za-z0-9_-]+$/.test(segment)) {
    throw new Error('Invalid base64url segment');
  }
  const padded = segment + '='.repeat((4 - (segment.length % 4)) % 4);
  const base64 = padded.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64UrlJson(segment) {
  const bytes = decodeBase64UrlBytes(segment);
  return JSON.parse(textDecoder.decode(bytes));
}

/**
 * Strip ASCII control characters, collapse whitespace, and cap length.
 */
function cleanText(value, maxLength = 150) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Escape HTML special characters for Telegram HTML parse_mode.
 */
export function escapeTelegramHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Check whether the Origin header matches an authorized first-party deployment origin.
 */
export function isAllowedOrigin(origin) {
  return typeof origin === 'string' && ALLOWED_ORIGINS.has(origin.trim());
}

/**
 * Map a stored consultation source slug into a concise Vietnamese label.
 */
function formatSourceLabel(source) {
  const clean = cleanText(source, 100);
  if (!clean) return 'Form liên hệ';
  if (SOURCE_LABELS[clean]) return SOURCE_LABELS[clean];
  const feeMatch = clean.match(/^bang_gia:#(\d+)$/);
  if (feeMatch) return `Bảng giá #${feeMatch[1]}`;
  return clean;
}

/**
 * Validate and sanitize minimal notification metadata (strictly omits sensitive case notes).
 */
export function validateNotificationPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid payload object' };
  }

  const fullName = cleanText(raw.fullName, 120);
  if (fullName.length < 1) {
    return { ok: false, error: 'Missing fullName' };
  }

  const phone = cleanText(raw.phone, 25);
  const digitsCount = phone.replace(/\D/g, '').length;
  if (!PHONE_CHARS_RE.test(phone) || digitsCount < 9 || digitsCount > 15) {
    return { ok: false, error: 'Invalid phone number' };
  }

  const email = cleanText(raw.email, 150);
  if (email && !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Invalid email address' };
  }

  const service = cleanText(raw.service, 100);
  const source = cleanText(raw.source, 100) || 'web_contact_form';
  const lang = raw.lang === 'en' ? 'en' : 'vi';
  const rawConsentNumber = cleanText(raw.consentNumber, 30);
  const consentNumber = CONSENT_NUMBER_RE.test(rawConsentNumber) ? rawConsentNumber : '';

  return {
    ok: true,
    data: {
      fullName,
      phone,
      email,
      service,
      source,
      lang,
      consentNumber,
    },
  };
}

function formatGmt7Timestamp(nowDate = new Date()) {
  const date = nowDate instanceof Date && !Number.isNaN(nowDate.getTime()) ? nowDate : new Date();
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour12: false,
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.hour}:${map.minute} ${map.day}/${map.month}/${map.year} (GMT+7)`;
}

/**
 * Format an HTML-safe operational Telegram alert linking directly to /quan-tri without case notes.
 */
export function formatTelegramAlert(data, nowDate = new Date()) {
  const safe = data || {};
  const lines = ['<b>⚖️ HỒ SƠ TƯ VẤN MỚI — HOABESTRONG.COM</b>', ''];

  if (safe.consentNumber) {
    lines.push(`<b>Mã Thư chấp thuận:</b> <code>${escapeTelegramHtml(safe.consentNumber)}</code>`);
  }
  lines.push(`<b>Khách hàng:</b> ${escapeTelegramHtml(safe.fullName || '')}`);
  lines.push(`<b>Điện thoại:</b> <code>${escapeTelegramHtml(safe.phone || '')}</code>`);

  if (safe.email) {
    lines.push(`<b>Email:</b> ${escapeTelegramHtml(safe.email)}`);
  }
  if (safe.service) {
    lines.push(`<b>Dịch vụ:</b> ${escapeTelegramHtml(safe.service)}`);
  }

  const sourceLabel = formatSourceLabel(safe.source);
  const langLabel = safe.lang === 'en' ? 'EN' : 'VI';
  lines.push(`<b>Nguồn:</b> ${escapeTelegramHtml(sourceLabel)} (${langLabel})`);
  lines.push(`<b>Thời gian:</b> ${escapeTelegramHtml(formatGmt7Timestamp(nowDate))}`);
  lines.push('');
  lines.push('<i>🔒 Bảo mật theo Điều 25 Luật Luật sư: Chi tiết vụ việc lưu riêng tại cổng quản trị.</i>');
  lines.push('👉 <a href="https://hoabestrong.com/quan-tri">Mở Cổng Quản Trị (/quan-tri)</a>');

  return lines.join('\n');
}

/**
 * Cryptographically verify a Firebase App Check RS256 JWT against Firebase's JWKS keys.
 */
export async function verifyAppCheckJwt(
  token,
  { jwks, nowSeconds = Math.floor(Date.now() / 1000) } = {}
) {
  if (typeof token !== 'string' || !token.trim()) {
    return { valid: false, reason: 'missing-token' };
  }

  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    return { valid: false, reason: 'malformed-jwt' };
  }

  let header;
  let payload;
  let signatureBytes;
  try {
    header = decodeBase64UrlJson(parts[0]);
    payload = decodeBase64UrlJson(parts[1]);
    signatureBytes = decodeBase64UrlBytes(parts[2]);
  } catch {
    return { valid: false, reason: 'invalid-encoding' };
  }

  if (
    !header ||
    header.alg !== 'RS256' ||
    (header.typ !== undefined && header.typ !== 'JWT') ||
    typeof header.kid !== 'string' ||
    !header.kid
  ) {
    return { valid: false, reason: 'invalid-header' };
  }

  if (!payload || typeof payload !== 'object') {
    return { valid: false, reason: 'invalid-payload' };
  }
  if (payload.iss !== APP_CHECK_ISSUER) {
    return { valid: false, reason: 'invalid-iss' };
  }
  const audValid = Array.isArray(payload.aud)
    ? payload.aud.includes(APP_CHECK_AUDIENCE)
    : payload.aud === APP_CHECK_AUDIENCE;
  if (!audValid) {
    return { valid: false, reason: 'invalid-aud' };
  }
  if (payload.sub !== FIREBASE_APP_ID) {
    return { valid: false, reason: 'invalid-sub' };
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSeconds) {
    return { valid: false, reason: 'token-expired' };
  }
  if (payload.nbf !== undefined && (typeof payload.nbf !== 'number' || payload.nbf > nowSeconds + 60)) {
    return { valid: false, reason: 'token-not-yet-valid' };
  }
  if (payload.iat !== undefined && (typeof payload.iat !== 'number' || payload.iat > nowSeconds + 60)) {
    return { valid: false, reason: 'invalid-iat' };
  }

  const keys = Array.isArray(jwks?.keys) ? jwks.keys : [];
  const matchingKey = keys.find((key) => key?.kid === header.kid && key?.kty === 'RSA');
  if (!matchingKey) {
    return { valid: false, reason: 'unknown-kid' };
  }

  try {
    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      matchingKey,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const signingInput = textEncoder.encode(`${parts[0]}.${parts[1]}`);
    const verified = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      signatureBytes,
      signingInput
    );
    if (!verified) {
      return { valid: false, reason: 'invalid-signature' };
    }
    return { valid: true, payload };
  } catch {
    return { valid: false, reason: 'crypto-verify-error' };
  }
}

export function resetJwksCache() {
  cachedJwks = null;
  cachedJwksFetchedAt = 0;
}

async function getCachedJwks(forceRefresh = false, { fetchImpl = fetch, nowMs = Date.now() } = {}) {
  if (!forceRefresh && cachedJwks && nowMs - cachedJwksFetchedAt < JWKS_CACHE_TTL_MS) {
    return { jwks: cachedJwks, ageMs: nowMs - cachedJwksFetchedAt };
  }
  const response = await fetchImpl(APP_CHECK_JWKS_URL, {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`JWKS fetch failed with status ${response.status}`);
  }
  const data = await response.json();
  if (!Array.isArray(data?.keys)) {
    throw new Error('Invalid JWKS payload');
  }
  cachedJwks = data;
  cachedJwksFetchedAt = nowMs;
  return { jwks: cachedJwks, ageMs: 0 };
}

/**
 * Verify an X-Firebase-AppCheck JWT header against cached Firebase JWKS (with 1 kid-miss refresh).
 */
export async function verifyAppCheckRequestToken(
  appCheckToken,
  { fetchImpl = fetch, nowMs = Date.now() } = {}
) {
  if (typeof appCheckToken !== 'string' || !appCheckToken.trim()) {
    return { valid: false, status: 401, error: 'Missing App Check token' };
  }
  try {
    let { jwks, ageMs } = await getCachedJwks(false, { fetchImpl, nowMs });
    const nowSeconds = Math.floor(nowMs / 1000);
    let check = await verifyAppCheckJwt(appCheckToken, { jwks, nowSeconds });
    if (!check.valid && check.reason === 'unknown-kid' && ageMs > JWKS_REFRESH_COOLDOWN_MS) {
      ({ jwks } = await getCachedJwks(true, { fetchImpl, nowMs }));
      check = await verifyAppCheckJwt(appCheckToken, { jwks, nowSeconds });
    }
    if (!check.valid) {
      return { valid: false, status: 401, error: 'Invalid App Check token' };
    }
    return { valid: true, payload: check.payload };
  } catch {
    return { valid: false, status: 503, error: 'App Check verification unavailable' };
  }
}

/**
 * Deliver a sanitized HTML Telegram operational alert when bot credentials are configured.
 */
export async function sendTelegramNotification(data, env, { fetchImpl = fetch } = {}) {
  const botToken = String(env?.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(env?.TELEGRAM_CHAT_ID || '').trim();
  if (!botToken || !chatId) {
    return { ok: false, configured: false, status: 200 };
  }

  const text = formatTelegramAlert(data);
  try {
    const tgRes = await fetchImpl(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
    const tgData = await tgRes.json().catch(() => null);
    if (!tgRes.ok || tgData?.ok !== true) {
      console.error('Telegram API error', tgRes.status, tgData?.description || '');
      return { ok: false, configured: true, status: 502, error: 'Telegram delivery failed' };
    }
    return { ok: true, configured: true, status: 200 };
  } catch {
    console.error('Telegram API request failed');
    return { ok: false, configured: true, status: 502, error: 'Telegram delivery failed' };
  }
}

/**
 * Cloudflare Pages Function entry point for POST /api/notify-telegram.
 */
export async function onRequest(context) {
  const {
    request,
    env,
    verifyAppCheck = verifyAppCheckRequestToken,
    fetchImpl = fetch,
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
  // shortcut: relies on Origin + Firebase App Check RS256 verification; add Cloudflare WAF rate-limit rule if valid-token abuse occurs.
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

  const validated = validateNotificationPayload(parsedBody);
  if (!validated.ok) {
    return jsonResponse({ ok: false, error: validated.error }, 400);
  }

  const delivery = await sendTelegramNotification(validated.data, env, { fetchImpl });
  if (!delivery.configured) {
    return jsonResponse({ ok: false, configured: false }, 200);
  }
  if (!delivery.ok) {
    return jsonResponse({ ok: false, error: delivery.error }, delivery.status || 502);
  }
  return jsonResponse({ ok: true }, 200);
}
