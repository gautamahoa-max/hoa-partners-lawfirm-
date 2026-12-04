import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  isAllowedOrigin,
  validateNotificationPayload,
  formatTelegramAlert,
  verifyAppCheckJwt,
  verifyAppCheckRequestToken,
  resetJwksCache,
  sendTelegramNotification,
  onRequest,
} from './notify-telegram.js';

async function createAppCheckSigner(kid = 'test-kid-1') {
  const { publicKey, privateKey } = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify']
  );
  const publicJwk = await crypto.subtle.exportKey('jwk', publicKey);
  const jwk = { ...publicJwk, kid, use: 'sig', alg: 'RS256' };

  const toB64Url = (objOrBytes) => {
    const bytes =
      objOrBytes instanceof Uint8Array
        ? objOrBytes
        : new TextEncoder().encode(JSON.stringify(objOrBytes));
    return Buffer.from(bytes).toString('base64url');
  };

  const signJwt = async (header, payload) => {
    const signingInput = `${toB64Url(header)}.${toB64Url(payload)}`;
    const sig = await crypto.subtle.sign(
      'RSASSA-PKCS1-v1_5',
      privateKey,
      new TextEncoder().encode(signingInput)
    );
    return `${signingInput}.${toB64Url(new Uint8Array(sig))}`;
  };

  return { jwk, signJwt, toB64Url };
}

const BASE_CLAIMS = {
  iss: 'https://firebaseappcheck.googleapis.com/1017268024729',
  aud: ['projects/1017268024729', 'projects/hoa-partners'],
  sub: '1:1017268024729:web:6158e79e04cbd6af5dcf08',
};

describe('Origin allowlist, payload validation, and Telegram alert formatting', () => {
  it('allows trusted HTTPS origins and rejects untrusted or HTTP origins', () => {
    assert.equal(isAllowedOrigin('https://hoabestrong.com'), true);
    assert.equal(isAllowedOrigin('https://www.hoabestrong.com'), true);
    assert.equal(isAllowedOrigin('https://hoa-partners-lawfirm.pages.dev'), true);
    assert.equal(isAllowedOrigin('https://evil.com'), false);
    assert.equal(isAllowedOrigin('http://hoabestrong.com'), false);
    assert.equal(isAllowedOrigin(''), false);
  });

  it('rejects invalid name, phone, or email and clears malformed consent numbers', () => {
    assert.equal(validateNotificationPayload({ fullName: '  ', phone: '0988886447' }).ok, false);
    assert.equal(validateNotificationPayload({ fullName: 'Nguyễn Văn A', phone: '123' }).ok, false);
    assert.equal(
      validateNotificationPayload({ fullName: 'Nguyễn Văn A', phone: '0988886447', email: 'bad-email' }).ok,
      false
    );

    const malformedConsent = validateNotificationPayload({
      fullName: 'Nguyễn Văn A',
      phone: '0988886447',
      consentNumber: '<script>09/2026</script>',
    });
    assert.equal(malformedConsent.ok, true);
    assert.equal(malformedConsent.data.consentNumber, '');
  });

  it('formats PDPL-minimal HTML alert without exposing case notes or raw HTML tags', () => {
    const valid = validateNotificationPayload({
      fullName: 'Trần <script>An</script> & Con',
      phone: '0988886447',
      email: 'an@example.com',
      service: 'Tư vấn > Đất đai',
      source: 'bang_gia:#01',
      lang: 'vi',
      consentNumber: '09/2026/TCT-HCS',
      notes: 'BÍ MẬT VỤ ÁN TUYỆT ĐỐI KHÔNG GỬI TELEGRAM',
    });
    assert.equal(valid.ok, true);
    assert.equal('notes' in valid.data, false);

    const alertText = formatTelegramAlert(
      { ...valid.data, notes: 'BÍ MẬT VỤ ÁN TUYỆT ĐỐI KHÔNG GỬI TELEGRAM' },
      new Date('2026-11-29T03:45:00.000Z')
    );
    assert.ok(alertText.includes('09/2026/TCT-HCS'));
    assert.ok(alertText.includes('Trần &lt;script&gt;An&lt;/script&gt; &amp; Con'));
    assert.ok(alertText.includes('Tư vấn &gt; Đất đai'));
    assert.ok(alertText.includes('Bảng giá #01 (VI)'));
    assert.ok(alertText.includes('10:45 29/11/2026 (GMT+7)'));
    assert.ok(alertText.includes('https://hoabestrong.com/quan-tri'));
    assert.equal(alertText.includes('BÍ MẬT VỤ ÁN'), false);
    assert.equal(alertText.includes('<script>'), false);
  });
});

describe('verifyAppCheckJwt', () => {
  it('accepts a valid RS256 Firebase App Check token', async () => {
    const { jwk, signJwt } = await createAppCheckSigner('kid-ok');
    const now = 1_800_000_000;
    const token = await signJwt(
      { alg: 'RS256', typ: 'JWT', kid: 'kid-ok' },
      { ...BASE_CLAIMS, iat: now - 30, exp: now + 300 }
    );
    const res = await verifyAppCheckJwt(token, { jwks: { keys: [jwk] }, nowSeconds: now });
    assert.equal(res.valid, true);
  });

  it('rejects expired, future-nbf, future-iat, and malformed JWTs', async () => {
    const { jwk, signJwt } = await createAppCheckSigner('kid-1');
    const jwks = { keys: [jwk] };
    const now = 1_800_000_000;
    const header = { alg: 'RS256', typ: 'JWT', kid: 'kid-1' };

    const expired = await signJwt(header, { ...BASE_CLAIMS, iat: now - 30, exp: now - 1 });
    assert.deepEqual(await verifyAppCheckJwt(expired, { jwks, nowSeconds: now }), {
      valid: false,
      reason: 'token-expired',
    });

    const futureNbf = await signJwt(header, { ...BASE_CLAIMS, iat: now, nbf: now + 120, exp: now + 300 });
    assert.deepEqual(await verifyAppCheckJwt(futureNbf, { jwks, nowSeconds: now }), {
      valid: false,
      reason: 'token-not-yet-valid',
    });

    const futureIat = await signJwt(header, { ...BASE_CLAIMS, iat: now + 120, exp: now + 300 });
    assert.deepEqual(await verifyAppCheckJwt(futureIat, { jwks, nowSeconds: now }), {
      valid: false,
      reason: 'invalid-iat',
    });

    assert.equal((await verifyAppCheckJwt('not.a.valid.jwt', { jwks, nowSeconds: now })).valid, false);
  });

  it('rejects tokens with wrong sub, aud, iss, unknown kid, or tampered payload', async () => {
    const { jwk, signJwt, toB64Url } = await createAppCheckSigner('kid-1');
    const jwks = { keys: [jwk] };
    const now = 1_800_000_000;
    const header = { alg: 'RS256', typ: 'JWT', kid: 'kid-1' };
    const payload = { ...BASE_CLAIMS, iat: now - 30, exp: now + 300 };

    const wrongSub = await signJwt(header, { ...payload, sub: 'wrong-app-id' });
    assert.deepEqual(await verifyAppCheckJwt(wrongSub, { jwks, nowSeconds: now }), {
      valid: false,
      reason: 'invalid-sub',
    });

    const wrongAud = await signJwt(header, { ...payload, aud: ['projects/999'] });
    assert.deepEqual(await verifyAppCheckJwt(wrongAud, { jwks, nowSeconds: now }), {
      valid: false,
      reason: 'invalid-aud',
    });

    const wrongIss = await signJwt(header, { ...payload, iss: 'https://evil.example' });
    assert.deepEqual(await verifyAppCheckJwt(wrongIss, { jwks, nowSeconds: now }), {
      valid: false,
      reason: 'invalid-iss',
    });

    const unknownKid = await signJwt({ ...header, kid: 'rotated-kid' }, payload);
    assert.deepEqual(await verifyAppCheckJwt(unknownKid, { jwks, nowSeconds: now }), {
      valid: false,
      reason: 'unknown-kid',
    });

    const validToken = await signJwt(header, payload);
    const parts = validToken.split('.');
    const tampered = `${parts[0]}.${toB64Url({ ...payload, exp: now + 9999 })}.${parts[2]}`;
    assert.deepEqual(await verifyAppCheckJwt(tampered, { jwks, nowSeconds: now }), {
      valid: false,
      reason: 'invalid-signature',
    });
  });
});

describe('verifyAppCheckRequestToken JWKS cache & rotation', () => {
  beforeEach(() => {
    resetJwksCache();
  });

  it('caches JWKS across requests and refreshes once on rotated kid after cooldown', async () => {
    const signer1 = await createAppCheckSigner('kid-old');
    const signer2 = await createAppCheckSigner('kid-new');
    const baseMs = 1_800_000_000_000;
    const nowSec = Math.floor(baseMs / 1000);

    const tok1 = await signer1.signJwt(
      { alg: 'RS256', typ: 'JWT', kid: 'kid-old' },
      { ...BASE_CLAIMS, iat: nowSec - 10, exp: nowSec + 600 }
    );
    const tok2 = await signer2.signJwt(
      { alg: 'RS256', typ: 'JWT', kid: 'kid-new' },
      { ...BASE_CLAIMS, iat: nowSec - 10, exp: nowSec + 600 }
    );

    let jwksFetches = 0;
    const fetchJwks = async () => {
      jwksFetches += 1;
      const keys = jwksFetches === 1 ? [signer1.jwk] : [signer1.jwk, signer2.jwk];
      return new Response(JSON.stringify({ keys }), { status: 200 });
    };

    const r1 = await verifyAppCheckRequestToken(tok1, { fetchImpl: fetchJwks, nowMs: baseMs });
    const r2 = await verifyAppCheckRequestToken(tok1, { fetchImpl: fetchJwks, nowMs: baseMs + 10_000 });
    assert.equal(r1.valid, true);
    assert.equal(r2.valid, true);
    assert.equal(jwksFetches, 1);

    const r3 = await verifyAppCheckRequestToken(tok2, { fetchImpl: fetchJwks, nowMs: baseMs + 65_000 });
    assert.equal(r3.valid, true);
    assert.equal(jwksFetches, 2);
  });

  it('returns 503 when JWKS endpoint fails', async () => {
    const res = await verifyAppCheckRequestToken('header.payload.sig', {
      fetchImpl: async () => new Response('upstream error', { status: 500 }),
    });
    assert.equal(res.valid, false);
    assert.equal(res.status, 503);
  });
});

describe('sendTelegramNotification & onRequest /api/notify-telegram', () => {
  const allowAppCheck = async () => ({ valid: true, payload: { sub: 'app' } });

  it('returns configured:false when bot credentials are absent and handles delivery success or 502 error', async () => {
    const unconfigured = await sendTelegramNotification(
      { fullName: 'An', phone: '0988886447' },
      {}
    );
    assert.deepEqual(unconfigured, { ok: false, configured: false, status: 200 });

    const ok = await sendTelegramNotification(
      { fullName: 'An', phone: '0988886447' },
      { TELEGRAM_BOT_TOKEN: 'bot-tok', TELEGRAM_CHAT_ID: '123' },
      { fetchImpl: async () => new Response(JSON.stringify({ ok: true }), { status: 200 }) }
    );
    assert.deepEqual(ok, { ok: true, configured: true, status: 200 });

    const apiErr = await sendTelegramNotification(
      { fullName: 'An', phone: '0988886447' },
      { TELEGRAM_BOT_TOKEN: 'bot-tok', TELEGRAM_CHAT_ID: '123' },
      { fetchImpl: async () => new Response(JSON.stringify({ ok: false, description: 'Forbidden' }), { status: 403 }) }
    );
    assert.equal(apiErr.status, 502);

    const netErr = await sendTelegramNotification(
      { fullName: 'An', phone: '0988886447' },
      { TELEGRAM_BOT_TOKEN: 'bot-tok', TELEGRAM_CHAT_ID: '123' },
      {
        fetchImpl: async () => {
          throw new Error('timeout');
        },
      }
    );
    assert.equal(netErr.status, 502);
  });

  it('enforces method, Origin, App Check, size limit, and JSON validation', async () => {
    const getRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/notify-telegram', { method: 'GET' }),
      env: {},
    });
    assert.equal(getRes.status, 405);
    assert.equal(getRes.headers.get('Allow'), 'POST');
    assert.equal(getRes.headers.get('Cache-Control'), 'no-store');

    const badOriginRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/notify-telegram', {
        method: 'POST',
        headers: { Origin: 'https://evil.example' },
      }),
      env: {},
    });
    assert.equal(badOriginRes.status, 403);

    const missingTokenRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/notify-telegram', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com' },
      }),
      env: {},
    });
    assert.equal(missingTokenRes.status, 401);

    const tooLargeRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/notify-telegram', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: 'x'.repeat(4200),
      }),
      env: {},
      verifyAppCheck: allowAppCheck,
    });
    assert.equal(tooLargeRes.status, 413);

    const badJsonRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/notify-telegram', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: '{oops',
      }),
      env: {},
      verifyAppCheck: allowAppCheck,
    });
    assert.equal(badJsonRes.status, 400);
  });

  it('returns 200 on valid delivery and 502 when Telegram upstream fails', async () => {
    const okRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/notify-telegram', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: JSON.stringify({ fullName: 'Nguyễn Văn A', phone: '0988886447' }),
      }),
      env: { TELEGRAM_BOT_TOKEN: 'bot', TELEGRAM_CHAT_ID: 'chat' },
      verifyAppCheck: allowAppCheck,
      fetchImpl: async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
    });
    assert.equal(okRes.status, 200);
    assert.deepEqual(await okRes.json(), { ok: true });

    const unconfiguredRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/notify-telegram', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: JSON.stringify({ fullName: 'Nguyễn Văn A', phone: '0988886447' }),
      }),
      env: {},
      verifyAppCheck: allowAppCheck,
    });
    assert.equal(unconfiguredRes.status, 200);
    assert.deepEqual(await unconfiguredRes.json(), { ok: false, configured: false });

    const upstreamFailRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/notify-telegram', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: JSON.stringify({ fullName: 'Nguyễn Văn A', phone: '0988886447' }),
      }),
      env: { TELEGRAM_BOT_TOKEN: 'bot', TELEGRAM_CHAT_ID: 'chat' },
      verifyAppCheck: allowAppCheck,
      fetchImpl: async () => new Response(JSON.stringify({ ok: false }), { status: 500 }),
    });
    assert.equal(upstreamFailRes.status, 502);
  });
});
