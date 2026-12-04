import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateSubmissionPayload,
  createGoogleJwt,
  getGoogleAccessToken,
  clearGoogleTokenCache,
  writeConsultationRestTransaction,
  onRequest,
} from './submit-consultation.js';

async function generateTestServiceAccountKey() {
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
  const pkcs8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', privateKey));
  const b64 = Buffer.from(pkcs8).toString('base64');
  const wrapped = b64.match(/.{1,64}/g).join('\n');
  const multiLinePem = `-----BEGIN PRIVATE KEY-----\n${wrapped}\n-----END PRIVATE KEY-----\n`;
  const singleLinePem = multiLinePem.replace(/\n/g, '\\n');
  return { publicKey, multiLinePem, singleLinePem };
}

function makeValidPayload(overrides = {}) {
  return {
    fullName: 'Nguyễn Văn A',
    phone: '0988886447',
    email: 'a@example.com',
    service: 'Tranh chấp đất đai',
    notes: 'Tư vấn hợp đồng đặt cọc',
    lang: 'vi',
    source: 'web_contact_form',
    consent: true,
    consentAcceptedAt: '2026-12-04T09:00:00.000Z',
    ...overrides,
  };
}

describe('validateSubmissionPayload', () => {
  it('rejects non-object payloads', () => {
    assert.equal(validateSubmissionPayload(null).ok, false);
    assert.equal(validateSubmissionPayload([]).ok, false);
    assert.equal(validateSubmissionPayload('text').ok, false);
  });

  it('requires explicit boolean consent === true', () => {
    assert.equal(validateSubmissionPayload(makeValidPayload({ consent: false })).ok, false);
    assert.equal(validateSubmissionPayload(makeValidPayload({ consent: undefined })).ok, false);
    assert.equal(validateSubmissionPayload(makeValidPayload({ consent: 'true' })).ok, false);
  });

  it('detects honeypot botField without failing validation', () => {
    assert.deepEqual(
      validateSubmissionPayload(makeValidPayload({ botField: 'http://spam.example' })),
      { ok: true, honeypot: true }
    );
  });

  it('rejects invalid fullName, phone, email, and notes', () => {
    assert.equal(validateSubmissionPayload(makeValidPayload({ fullName: '<script></script>' })).ok, false);
    assert.equal(validateSubmissionPayload(makeValidPayload({ phone: '12345' })).ok, false);
    assert.equal(validateSubmissionPayload(makeValidPayload({ email: 'not-an-email' })).ok, false);
    assert.equal(validateSubmissionPayload(makeValidPayload({ notes: '   ' })).ok, false);
  });

  it('rejects offline manual sources submitted via public intake', () => {
    for (const source of ['zalo', 'hotline', 'office']) {
      assert.equal(validateSubmissionPayload(makeValidPayload({ source })).ok, false);
    }
  });

  it('sanitizes HTML, canonicalizes phone, and applies defaults on valid payload', () => {
    const res = validateSubmissionPayload(
      makeValidPayload({
        fullName: '<b>Nguyễn Văn A</b>',
        phone: '+84 988.886.447',
        consentAcceptedAt: '',
        lang: 'fr',
      })
    );
    assert.equal(res.ok, true);
    assert.equal(res.honeypot, false);
    assert.equal(res.data.fullName, 'Nguyễn Văn A');
    assert.equal(res.data.phone, '0988886447');
    assert.equal(res.data.lang, 'vi');
    assert.match(res.data.consentAcceptedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });
});

describe('createGoogleJwt & getGoogleAccessToken', () => {
  beforeEach(() => {
    clearGoogleTokenCache();
  });

  it('signs a verifiable RS256 Google OAuth JWT from both multi-line and escaped single-line PEMs', async () => {
    const { publicKey, multiLinePem, singleLinePem } = await generateTestServiceAccountKey();
    const now = 1_800_000_000;

    for (const pem of [multiLinePem, singleLinePem]) {
      const jwt = await createGoogleJwt({
        clientEmail: 'cf-intake@hoa-partners.iam.gserviceaccount.com',
        privateKeyPem: pem,
        nowSeconds: now,
      });
      const [h, p, s] = jwt.split('.');
      assert.ok(h && p && s);

      const claims = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
      assert.equal(claims.iss, 'cf-intake@hoa-partners.iam.gserviceaccount.com');
      assert.equal(claims.scope, 'https://www.googleapis.com/auth/datastore');
      assert.equal(claims.aud, 'https://oauth2.googleapis.com/token');
      assert.equal(claims.iat, now);
      assert.equal(claims.exp, now + 3600);

      const sigBytes = Uint8Array.from(Buffer.from(s, 'base64url'));
      const validSig = await crypto.subtle.verify(
        'RSASSA-PKCS1-v1_5',
        publicKey,
        sigBytes,
        new TextEncoder().encode(`${h}.${p}`)
      );
      assert.equal(validSig, true);
    }
  });

  it('returns null when service account credentials are missing', async () => {
    assert.equal(await getGoogleAccessToken({}), null);
    assert.equal(await getGoogleAccessToken({ FIREBASE_SERVICE_ACCOUNT_EMAIL: 'a@b.c' }), null);
  });

  it('exchanges JWT for an access token, caches per email, and invalidates when email changes', async () => {
    const { singleLinePem } = await generateTestServiceAccountKey();
    let fetchCalls = 0;
    const fakeFetch = async () => {
      fetchCalls += 1;
      return new Response(
        JSON.stringify({ access_token: `oauth-tok-${fetchCalls}`, expires_in: 3600 }),
        { status: 200 }
      );
    };

    const t1 = await getGoogleAccessToken(
      { FIREBASE_SERVICE_ACCOUNT_EMAIL: 'sa1@hoa-partners.iam.gserviceaccount.com', FIREBASE_PRIVATE_KEY: singleLinePem },
      fakeFetch
    );
    const t2 = await getGoogleAccessToken(
      { FIREBASE_SERVICE_ACCOUNT_EMAIL: 'sa1@hoa-partners.iam.gserviceaccount.com', FIREBASE_PRIVATE_KEY: singleLinePem },
      fakeFetch
    );
    const t3 = await getGoogleAccessToken(
      { FIREBASE_SERVICE_ACCOUNT_EMAIL: 'sa2@hoa-partners.iam.gserviceaccount.com', FIREBASE_PRIVATE_KEY: singleLinePem },
      fakeFetch
    );

    assert.equal(t1, 'oauth-tok-1');
    assert.equal(t2, 'oauth-tok-1');
    assert.equal(t3, 'oauth-tok-2');
    assert.equal(fetchCalls, 2);
  });

  it('throws when Google OAuth token endpoint returns an error status', async () => {
    const { singleLinePem } = await generateTestServiceAccountKey();
    await assert.rejects(
      () =>
        getGoogleAccessToken(
          { FIREBASE_SERVICE_ACCOUNT_EMAIL: 'sa@hoa-partners.iam.gserviceaccount.com', FIREBASE_PRIVATE_KEY: singleLinePem },
          async () => new Response('invalid_grant', { status: 400 })
        ),
      /OAuth token exchange failed \(400\)/
    );
  });
});

describe('writeConsultationRestTransaction', () => {
  it('commits incremented counter and consultation fields atomically', async () => {
    const calls = [];
    const data = validateSubmissionPayload(makeValidPayload()).data;
    const result = await writeConsultationRestTransaction(data, 'tok-1', {
      docIdGenerator: () => 'doc-123',
      fetchImpl: async (url, init) => {
        calls.push({ url: String(url), body: init?.body });
        if (String(url).includes(':beginTransaction')) {
          return new Response(JSON.stringify({ transaction: 'tx-1' }), { status: 200 });
        }
        if (String(url).includes('/counters/consent_2026')) {
          return new Response(JSON.stringify({ fields: { count: { integerValue: '14' } } }), { status: 200 });
        }
        if (String(url).includes(':commit')) {
          return new Response(JSON.stringify({ commitTime: '2026-12-04T09:00:01Z' }), { status: 200 });
        }
        return new Response('{}', { status: 404 });
      },
    });

    assert.deepEqual(result, {
      id: 'doc-123',
      consentSeq: 15,
      consentNumber: '15/2026/TCT-HCS',
    });
    const commitPayload = JSON.parse(calls[2].body);
    assert.equal(commitPayload.writes[0].update.fields.count.integerValue, '15');
    assert.equal(commitPayload.writes[1].update.fields.consentNumber.stringValue, '15/2026/TCT-HCS');
  });

  it('initializes consentSeq = 1 when yearly counter document does not exist yet (404)', async () => {
    const data = validateSubmissionPayload(makeValidPayload()).data;
    const result = await writeConsultationRestTransaction(data, 'tok-1', {
      docIdGenerator: () => 'first-doc',
      fetchImpl: async (url) => {
        if (String(url).includes(':beginTransaction')) {
          return new Response(JSON.stringify({ transaction: 'tx-first' }), { status: 200 });
        }
        if (String(url).includes('/counters/consent_2026')) {
          return new Response('NOT_FOUND', { status: 404 });
        }
        if (String(url).includes(':commit')) {
          return new Response(JSON.stringify({ commitTime: '2026-12-04T09:00:01Z' }), { status: 200 });
        }
        return new Response('{}', { status: 500 });
      },
    });

    assert.deepEqual(result, {
      id: 'first-doc',
      consentSeq: 1,
      consentNumber: '01/2026/TCT-HCS',
    });
  });

  it('retries on Firestore 409 ABORTED commit conflicts and succeeds with fresh counter', async () => {
    let attempt = 0;
    const data = validateSubmissionPayload(makeValidPayload()).data;
    const result = await writeConsultationRestTransaction(data, 'tok-1', {
      docIdGenerator: () => 'retry-doc',
      maxAttempts: 3,
      retryDelayMs: 0,
      fetchImpl: async (url) => {
        if (String(url).includes(':beginTransaction')) {
          attempt += 1;
          return new Response(JSON.stringify({ transaction: `tx-${attempt}` }), { status: 200 });
        }
        if (String(url).includes('/counters/consent_2026')) {
          const val = attempt === 1 ? '4' : '5';
          return new Response(JSON.stringify({ fields: { count: { integerValue: val } } }), { status: 200 });
        }
        if (String(url).includes(':commit')) {
          if (attempt === 1) {
            return new Response('ABORTED: contention', { status: 409 });
          }
          return new Response(JSON.stringify({ commitTime: '2026-12-04T09:00:02Z' }), { status: 200 });
        }
        return new Response('{}', { status: 500 });
      },
    });

    assert.equal(attempt, 2);
    assert.deepEqual(result, {
      id: 'retry-doc',
      consentSeq: 6,
      consentNumber: '06/2026/TCT-HCS',
    });
  });

  it('rolls back an open transaction best-effort when counter read fails before commit', async () => {
    const urls = [];
    const data = validateSubmissionPayload(makeValidPayload()).data;

    await assert.rejects(
      () =>
        writeConsultationRestTransaction(data, 'tok-1', {
          retryDelayMs: 0,
          fetchImpl: async (url) => {
            urls.push(String(url));
            if (String(url).includes(':beginTransaction')) {
              return new Response(JSON.stringify({ transaction: 'tx-open' }), { status: 200 });
            }
            if (String(url).includes('/counters/consent_2026')) {
              return new Response('UNAVAILABLE', { status: 500 });
            }
            if (String(url).includes(':rollback')) {
              return new Response('{}', { status: 200 });
            }
            return new Response('{}', { status: 500 });
          },
        }),
      /Counter read failed \(500\)/
    );

    assert.equal(urls.some((u) => u.includes(':rollback')), true);
  });

  it('throws when beginTransaction fails or commit returns a non-retryable 500', async () => {
    const data = validateSubmissionPayload(makeValidPayload()).data;

    await assert.rejects(
      () =>
        writeConsultationRestTransaction(data, 'tok-1', {
          fetchImpl: async () => new Response('DENIED', { status: 403 }),
        }),
      /beginTransaction failed \(403\)/
    );

    await assert.rejects(
      () =>
        writeConsultationRestTransaction(data, 'tok-1', {
          maxAttempts: 2,
          retryDelayMs: 0,
          fetchImpl: async (url) => {
            if (String(url).includes(':beginTransaction')) {
              return new Response(JSON.stringify({ transaction: 'tx-err' }), { status: 200 });
            }
            if (String(url).includes('/counters/consent_2026')) {
              return new Response(JSON.stringify({ fields: { count: { integerValue: '1' } } }), { status: 200 });
            }
            return new Response('INTERNAL', { status: 500 });
          },
        }),
      /Firestore commit failed \(500\)/
    );
  });
});

describe('onRequest /api/submit-consultation', () => {
  beforeEach(() => {
    clearGoogleTokenCache();
  });

  const allowAppCheck = async () => ({ valid: true, payload: { sub: 'app' } });

  it('rejects non-POST requests with 405 and security headers', async () => {
    const res = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', { method: 'GET' }),
      env: {},
    });
    assert.equal(res.status, 405);
    assert.equal(res.headers.get('Allow'), 'POST');
    assert.equal(res.headers.get('Cache-Control'), 'no-store');
  });

  it('rejects disallowed Origin headers with 403', async () => {
    const res = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', {
        method: 'POST',
        headers: { Origin: 'https://evil.example' },
      }),
      env: {},
    });
    assert.equal(res.status, 403);
  });

  it('rejects requests without a valid App Check token with 401', async () => {
    const res = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com' },
      }),
      env: {},
    });
    assert.equal(res.status, 401);
  });

  it('rejects payloads exceeding MAX_BODY_BYTES (8192) with 413', async () => {
    const res = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: 'x'.repeat(8200),
      }),
      env: {},
      verifyAppCheck: allowAppCheck,
    });
    assert.equal(res.status, 413);
  });

  it('rejects invalid JSON and invalid domain payloads with 400', async () => {
    const badJsonRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: '{bad-json',
      }),
      env: {},
      verifyAppCheck: allowAppCheck,
    });
    assert.equal(badJsonRes.status, 400);

    const invalidPayloadRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: JSON.stringify(makeValidPayload({ consent: false })),
      }),
      env: {},
      verifyAppCheck: allowAppCheck,
    });
    assert.equal(invalidPayloadRes.status, 400);
  });

  it('returns 200 honeypot mode immediately without touching Firestore or Telegram', async () => {
    let downstreamCalled = false;
    const res = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: JSON.stringify(makeValidPayload({ botField: 'bot-filled' })),
      }),
      env: {},
      verifyAppCheck: allowAppCheck,
      fetchImpl: async () => {
        downstreamCalled = true;
        return new Response('{}', { status: 500 });
      },
    });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, mode: 'honeypot' });
    assert.equal(downstreamCalled, false);
  });

  it('returns 503 when server intake credentials are not configured', async () => {
    const res = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: JSON.stringify(makeValidPayload()),
      }),
      env: {},
      verifyAppCheck: allowAppCheck,
    });
    assert.equal(res.status, 503);
    assert.equal((await res.json()).configured, false);
  });

  it('returns 502 when Google OAuth token exchange or Firestore write fails', async () => {
    const { singleLinePem } = await generateTestServiceAccountKey();
    const env = {
      FIREBASE_SERVICE_ACCOUNT_EMAIL: 'sa@hoa-partners.iam.gserviceaccount.com',
      FIREBASE_PRIVATE_KEY: singleLinePem,
    };

    const authFailRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: JSON.stringify(makeValidPayload()),
      }),
      env,
      verifyAppCheck: allowAppCheck,
      fetchImpl: async () => new Response('oauth-error', { status: 500 }),
    });
    assert.equal(authFailRes.status, 502);

    clearGoogleTokenCache();
    const firestoreFailRes = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: JSON.stringify(makeValidPayload()),
      }),
      env,
      verifyAppCheck: allowAppCheck,
      retryDelayMs: 0,
      fetchImpl: async (url) => {
        if (String(url).includes('oauth2.googleapis.com')) {
          return new Response(JSON.stringify({ access_token: 'tok', expires_in: 3600 }), { status: 200 });
        }
        return new Response('down', { status: 503 });
      },
    });
    assert.equal(firestoreFailRes.status, 502);
  });

  it('returns 200 mode:server end-to-end with real RS256 signing and waitUntil Telegram dispatch', async () => {
    const { singleLinePem } = await generateTestServiceAccountKey();
    const bgTasks = [];
    let telegramPayload = null;

    const res = await onRequest({
      request: new Request('https://hoabestrong.com/api/submit-consultation', {
        method: 'POST',
        headers: { Origin: 'https://hoabestrong.com', 'X-Firebase-AppCheck': 'tok' },
        body: JSON.stringify(makeValidPayload()),
      }),
      env: {
        FIREBASE_SERVICE_ACCOUNT_EMAIL: 'sa@hoa-partners.iam.gserviceaccount.com',
        FIREBASE_PRIVATE_KEY: singleLinePem,
      },
      waitUntil: (p) => bgTasks.push(p),
      docIdGenerator: () => 'e2e-doc-1',
      retryDelayMs: 0,
      verifyAppCheck: allowAppCheck,
      notifyTelegram: async (data) => {
        telegramPayload = data;
        return { ok: true, configured: true, status: 200 };
      },
      fetchImpl: async (url) => {
        if (String(url).includes('oauth2.googleapis.com')) {
          return new Response(JSON.stringify({ access_token: 'goog-tok', expires_in: 3600 }), { status: 200 });
        }
        if (String(url).includes(':beginTransaction')) {
          return new Response(JSON.stringify({ transaction: 'tx-e2e' }), { status: 200 });
        }
        if (String(url).includes('/counters/consent_2026')) {
          return new Response(JSON.stringify({ fields: { count: { integerValue: '9' } } }), { status: 200 });
        }
        if (String(url).includes(':commit')) {
          return new Response(JSON.stringify({ commitTime: '2026-12-04T09:00:05Z' }), { status: 200 });
        }
        return new Response('{}', { status: 404 });
      },
    });

    await Promise.all(bgTasks);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      ok: true,
      mode: 'server',
      id: 'e2e-doc-1',
      consentSeq: 10,
      consentNumber: '10/2026/TCT-HCS',
    });
    assert.equal(telegramPayload?.consentNumber, '10/2026/TCT-HCS');
    assert.equal(telegramPayload?.fullName, 'Nguyễn Văn A');
  });
});
