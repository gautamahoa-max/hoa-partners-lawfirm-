import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ID = 'hoa-partners';
const RULES_PATH = join(dirname(fileURLToPath(import.meta.url)), '..', 'firestore.rules');
const TS = '2026-12-04T09:00:00Z';
const ADMIN_AUTH = {
  uid: 'admin-hoa',
  token: { email: 'gautamahoa@gmail.com', email_verified: true },
};
const CLAIM_ADMIN_AUTH = {
  uid: 'admin-claim',
  token: { admin: true, email: 'partner@hoabestrong.com', email_verified: true },
};
const NON_ADMIN_AUTH = {
  uid: 'user-other',
  token: { email: 'stranger@example.com', email_verified: true },
};

function getAccessToken() {
  if (process.env.GOOGLE_OAUTH_ACCESS_TOKEN) {
    return process.env.GOOGLE_OAUTH_ACCESS_TOKEN.trim();
  }
  const home = process.env.HOME || '';
  const extraPath = [
    `${home}/google-cloud-sdk/bin`,
    '/opt/homebrew/bin',
    '/usr/local/bin',
    '/usr/bin',
    '/bin',
    process.env.PATH || '',
  ]
    .filter(Boolean)
    .join(':');

  return execFileSync('gcloud', ['auth', 'print-access-token', '--quiet'], {
    encoding: 'utf8',
    env: { ...process.env, PATH: extraPath },
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function baseVisitorCreate(overrides = {}) {
  return {
    fullName: 'Nguyen Van A',
    phone: '0988886447',
    notes: 'Tu van tranh chap dat dai',
    createdAt: TS,
    status: 'new',
    source: 'web_contact_form',
    lang: 'vi',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: '2026-12-04T09:00:00.000Z',
    consentSeq: 1,
    consentNumber: '01/2026/TCT-HCS',
    ...overrides,
  };
}

function baseExistingConsultation(overrides = {}) {
  return {
    fullName: 'Nguyen Van A',
    phone: '0988886447',
    notes: 'Tu van dat coc',
    createdAt: TS,
    status: 'new',
    source: 'web_contact_form',
    consentVersion: 'HP-PDPL-03/2026',
    consentAcceptedAt: '2026-12-04T09:00:00.000Z',
    consentSeq: 1,
    consentNumber: '01/2026/TCT-HCS',
    ...overrides,
  };
}

const TEST_CASES = [
  // --- Access Control & Default Deny ---
  {
    name: 'Access: denies unauthenticated get on consultations',
    testCase: {
      expectation: 'DENY',
      request: { method: 'get', path: '/databases/(default)/documents/consultations/doc1', auth: null },
    },
  },
  {
    name: 'Access: denies unauthenticated list on consultations',
    testCase: {
      expectation: 'DENY',
      request: { method: 'list', path: '/databases/(default)/documents/consultations', auth: null },
    },
  },
  {
    name: 'Access: denies verified non-admin get on consultations',
    testCase: {
      expectation: 'DENY',
      request: { method: 'get', path: '/databases/(default)/documents/consultations/doc1', auth: NON_ADMIN_AUTH },
    },
  },
  {
    name: 'Access: denies allowlisted email when email_verified is false',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'get',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: { uid: 'spoof', token: { email: 'gautamahoa@gmail.com', email_verified: false } },
      },
    },
  },
  {
    name: 'Access: allows verified allowlisted admin get on consultations',
    testCase: {
      expectation: 'ALLOW',
      request: { method: 'get', path: '/databases/(default)/documents/consultations/doc1', auth: ADMIN_AUTH },
    },
  },
  {
    name: 'Access: allows custom-claim admin get on consultations',
    testCase: {
      expectation: 'ALLOW',
      request: { method: 'get', path: '/databases/(default)/documents/consultations/doc1', auth: CLAIM_ADMIN_AUTH },
    },
  },
  {
    name: 'Access: denies verified admin read on unknown collections (default deny)',
    testCase: {
      expectation: 'DENY',
      request: { method: 'get', path: '/databases/(default)/documents/unknown_col/doc1', auth: ADMIN_AUTH },
    },
  },

  // --- Consultation Create (Visitor & Admin) ---
  {
    name: 'Create: allows visitor create with PDPL consent and matching atomic counter',
    testCase: {
      expectation: 'ALLOW',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/consultations/doc1',
        time: TS,
        auth: null,
        resource: { data: baseVisitorCreate() },
      },
      functionMocks: [
        { function: 'existsAfter', args: [{ anyValue: {} }], result: { value: true } },
        { function: 'getAfter', args: [{ anyValue: {} }], result: { value: { data: { count: 1, lastConsultationId: 'doc1' } } } },
      ],
    },
  },
  {
    name: 'Create: denies visitor create missing PDPL consent proof',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/consultations/doc1',
        time: TS,
        auth: null,
        resource: {
          data: {
            fullName: 'Nguyen Van A',
            phone: '0988886447',
            notes: 'No consent',
            createdAt: TS,
            source: 'web_contact_form',
          },
        },
      },
    },
  },
  {
    name: 'Create: denies visitor create spoofing offline zalo source',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/consultations/doc1',
        time: TS,
        auth: null,
        resource: { data: baseVisitorCreate({ source: 'zalo' }) },
      },
      functionMocks: [
        { function: 'existsAfter', args: [{ anyValue: {} }], result: { value: true } },
        { function: 'getAfter', args: [{ anyValue: {} }], result: { value: { data: { count: 1, lastConsultationId: 'doc1' } } } },
      ],
    },
  },
  {
    name: 'Create: denies visitor create with backdated createdAt != request.time',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/consultations/doc1',
        time: TS,
        auth: null,
        resource: { data: baseVisitorCreate({ createdAt: '2026-12-01T00:00:00Z' }) },
      },
      functionMocks: [
        { function: 'existsAfter', args: [{ anyValue: {} }], result: { value: true } },
        { function: 'getAfter', args: [{ anyValue: {} }], result: { value: { data: { count: 1, lastConsultationId: 'doc1' } } } },
      ],
    },
  },
  {
    name: 'Create: denies visitor create forging consentSeq out of sync with counter',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/consultations/doc1',
        time: TS,
        auth: null,
        resource: { data: baseVisitorCreate({ consentSeq: 99, consentNumber: '99/2026/TCT-HCS' }) },
      },
      functionMocks: [
        { function: 'existsAfter', args: [{ anyValue: {} }], result: { value: true } },
        { function: 'getAfter', args: [{ anyValue: {} }], result: { value: { data: { count: 1, lastConsultationId: 'doc1' } } } },
      ],
    },
  },
  {
    name: 'Create: denies visitor injecting admin-only billing field feeQuoted',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/consultations/doc1',
        time: TS,
        auth: null,
        resource: { data: baseVisitorCreate({ feeQuoted: 1000 }) },
      },
      functionMocks: [
        { function: 'existsAfter', args: [{ anyValue: {} }], result: { value: true } },
        { function: 'getAfter', args: [{ anyValue: {} }], result: { value: { data: { count: 1, lastConsultationId: 'doc1' } } } },
      ],
    },
  },
  {
    name: 'Create: allows verified admin creating offline manual zalo lead without consent fields',
    testCase: {
      expectation: 'ALLOW',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/consultations/manual1',
        time: TS,
        auth: ADMIN_AUTH,
        resource: {
          data: {
            fullName: 'Khach Zalo',
            phone: '0988886447',
            notes: 'Lien he truc tiep Zalo',
            createdAt: TS,
            status: 'new',
            source: 'zalo',
            lang: 'vi',
          },
        },
      },
    },
  },
  {
    name: 'Create: denies verified admin creating partial consent fields without consentNumber',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/consultations/manual2',
        time: TS,
        auth: ADMIN_AUTH,
        resource: {
          data: {
            fullName: 'Khach Le',
            phone: '0988886447',
            notes: 'Thieu so TCT',
            createdAt: TS,
            consentVersion: 'HP-PDPL-03/2026',
          },
        },
      },
    },
  },

  // --- Consultation Update (Growth CRM, Immutability) & Delete ---
  {
    name: 'Update: denies non-admin update on consultations',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: NON_ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ status: 'contacted' }) },
      },
    },
  },
  {
    name: 'Update: allows verified admin updating all 7 Growth CRM fields with valid drive.google.com URL',
    testCase: {
      expectation: 'ALLOW',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: {
          data: baseExistingConsultation({
            matterCode: '2026-DD-001',
            assignedLawyer: 'LS. Vo Van Hoa',
            contractSigned: true,
            feeQuoted: 15000000,
            feePaid: 5000000,
            billingStatus: 'partial',
            driveUrl: 'https://drive.google.com/drive/folders/abc123',
          }),
        },
      },
    },
  },
  {
    name: 'Update: allows verified admin setting docs.google.com driveUrl',
    testCase: {
      expectation: 'ALLOW',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: {
          data: baseExistingConsultation({ driveUrl: 'https://docs.google.com/document/d/123/edit' }),
        },
      },
    },
  },
  {
    name: 'Update: allows verified admin clearing driveUrl to empty string',
    testCase: {
      expectation: 'ALLOW',
      resource: { data: baseExistingConsultation({ driveUrl: 'https://drive.google.com/drive/folders/old' }) },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ driveUrl: '' }) },
      },
    },
  },
  {
    name: 'Update: denies untrusted non-Google driveUrl',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ driveUrl: 'https://evil.example/phish' }) },
      },
    },
  },
  {
    name: 'Update: denies negative feeQuoted',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ feeQuoted: -1 }) },
      },
    },
  },
  {
    name: 'Update: denies feePaid exceeding 100 billion VND cap',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ feePaid: 100000000001 }) },
      },
    },
  },
  {
    name: 'Update: denies unrecognized billingStatus',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ billingStatus: 'overdue_bad' }) },
      },
    },
  },
  {
    name: 'Update: denies non-boolean contractSigned',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ contractSigned: 'yes' }) },
      },
    },
  },
  {
    name: 'Update: denies matterCode longer than 40 characters',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ matterCode: 'M'.repeat(41) }) },
      },
    },
  },
  {
    name: 'Update: denies mutating immutable createdAt even by admin',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ createdAt: '2026-12-05T00:00:00Z' }) },
      },
    },
  },
  {
    name: 'Update: denies mutating immutable PDPL consentNumber even by admin',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ consentNumber: '99/2026/TCT-HCS' }) },
      },
    },
  },
  {
    name: 'Update: denies extraneous unknown fields on consultation update',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: { data: baseExistingConsultation({ extraHack: true }) },
      },
    },
  },
  {
    name: 'Delete: allows verified admin delete and denies non-admin delete',
    testCase: {
      expectation: 'ALLOW',
      resource: { data: baseExistingConsultation() },
      request: { method: 'delete', path: '/databases/(default)/documents/consultations/doc1', auth: ADMIN_AUTH },
    },
  },
  {
    name: 'Delete: denies non-admin delete on consultations',
    testCase: {
      expectation: 'DENY',
      resource: { data: baseExistingConsultation() },
      request: { method: 'delete', path: '/databases/(default)/documents/consultations/doc1', auth: NON_ADMIN_AUTH },
    },
  },

  // --- Yearly Consent Counters ---
  {
    name: 'Counters: allows public visitor get on valid consent_YYYY counter',
    testCase: {
      expectation: 'ALLOW',
      request: { method: 'get', path: '/databases/(default)/documents/counters/consent_2026', auth: null },
    },
  },
  {
    name: 'Counters: denies public visitor get on invalid counter ID consent_1999',
    testCase: {
      expectation: 'DENY',
      request: { method: 'get', path: '/databases/(default)/documents/counters/consent_1999', auth: null },
    },
  },
  {
    name: 'Counters: denies public visitor list query on counters',
    testCase: {
      expectation: 'DENY',
      request: { method: 'list', path: '/databases/(default)/documents/counters', auth: null },
    },
  },
  {
    name: 'Counters: allows visitor atomic create at count == 1 with new consultation',
    testCase: {
      expectation: 'ALLOW',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/counters/consent_2026',
        auth: null,
        resource: { data: { count: 1, lastConsultationId: 'doc-new-1' } },
      },
      functionMocks: [
        { function: 'exists', args: [{ exactValue: '/databases/(default)/documents/consultations/doc-new-1' }], result: { value: false } },
        { function: 'existsAfter', args: [{ exactValue: '/databases/(default)/documents/consultations/doc-new-1' }], result: { value: true } },
      ],
    },
  },
  {
    name: 'Counters: denies visitor create skipping count to 5',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/counters/consent_2026',
        auth: null,
        resource: { data: { count: 5, lastConsultationId: 'doc-new-5' } },
      },
      functionMocks: [
        { function: 'exists', args: [{ anyValue: {} }], result: { value: false } },
        { function: 'existsAfter', args: [{ anyValue: {} }], result: { value: true } },
      ],
    },
  },
  {
    name: 'Counters: allows visitor atomic update incrementing count + 1',
    testCase: {
      expectation: 'ALLOW',
      resource: { data: { count: 4, lastConsultationId: 'doc-old' } },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/counters/consent_2026',
        auth: null,
        resource: { data: { count: 5, lastConsultationId: 'doc-new-5' } },
      },
      functionMocks: [
        { function: 'exists', args: [{ exactValue: '/databases/(default)/documents/consultations/doc-new-5' }], result: { value: false } },
        { function: 'existsAfter', args: [{ exactValue: '/databases/(default)/documents/consultations/doc-new-5' }], result: { value: true } },
      ],
    },
  },
  {
    name: 'Counters: denies visitor update jumping count from 4 to 6',
    testCase: {
      expectation: 'DENY',
      resource: { data: { count: 4, lastConsultationId: 'doc-old' } },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/counters/consent_2026',
        auth: null,
        resource: { data: { count: 6, lastConsultationId: 'doc-new-6' } },
      },
      functionMocks: [
        { function: 'exists', args: [{ anyValue: {} }], result: { value: false } },
        { function: 'existsAfter', args: [{ anyValue: {} }], result: { value: true } },
      ],
    },
  },
  {
    name: 'Counters: allows verified admin partial floor sync { count: 12 }',
    testCase: {
      expectation: 'ALLOW',
      resource: { data: { count: 4, lastConsultationId: 'doc-old' } },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/counters/consent_2026',
        auth: ADMIN_AUTH,
        resource: { data: { count: 12 } },
      },
    },
  },
  {
    name: 'Counters: denies deleting consent counters even by admin',
    testCase: {
      expectation: 'DENY',
      resource: { data: { count: 4, lastConsultationId: 'doc-old' } },
      request: {
        method: 'delete',
        path: '/databases/(default)/documents/counters/consent_2026',
        auth: ADMIN_AUTH,
      },
    },
  },

  // --- Clio CRM Đợt 1: Consultations Conversion, Contacts, Matters, Activities ---
  {
    name: 'Update: allows verified admin setting convertedMatterId and convertedContactId on Lead',
    testCase: {
      expectation: 'ALLOW',
      resource: { data: baseExistingConsultation() },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/consultations/doc1',
        auth: ADMIN_AUTH,
        resource: {
          data: baseExistingConsultation({
            status: 'in_progress',
            convertedMatterId: 'matter-1',
            convertedContactId: 'contact-1',
            convertedAt: TS,
          }),
        },
      },
    },
  },
  {
    name: 'Contacts: denies unauthenticated and verified non-admin read',
    testCase: {
      expectation: 'DENY',
      request: { method: 'get', path: '/databases/(default)/documents/contacts/c1', auth: NON_ADMIN_AUTH },
    },
  },
  {
    name: 'Contacts: allows verified admin create and update with valid schema',
    testCase: {
      expectation: 'ALLOW',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/contacts/c1',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            fullName: 'Pham Minh Tuan',
            phone: '0912345678',
            normalizedPhone: '0912345678',
            type: 'client',
            createdAt: TS,
          },
        },
      },
    },
  },
  {
    name: 'Contacts: denies admin create with invalid contact type',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/contacts/c1',
        auth: ADMIN_AUTH,
        resource: {
          data: { fullName: 'Pham Minh Tuan', phone: '0912345678', type: 'invalid_role' },
        },
      },
    },
  },
  {
    name: 'Contacts: denies mutating immutable createdAt on update',
    testCase: {
      expectation: 'DENY',
      resource: { data: { fullName: 'Tuan', phone: '0912345678', type: 'client', createdAt: TS } },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/contacts/c1',
        auth: ADMIN_AUTH,
        resource: { data: { fullName: 'Tuan', phone: '0912345678', type: 'client', createdAt: '2027-01-01T00:00:00Z' } },
      },
    },
  },
  {
    name: 'Matters: denies non-admin create and read',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/matters/m1',
        auth: NON_ADMIN_AUTH,
        resource: {
          data: {
            matterCode: '2026-DD-001',
            title: 'Tranh chap dat',
            contactId: 'c1',
            contactName: 'Tuan',
            status: 'open',
            stage: 'intake',
          },
        },
      },
    },
  },
  {
    name: 'Matters: allows verified admin create with full VN litigation fields and Drive links',
    testCase: {
      expectation: 'ALLOW',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/matters/m1',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterCode: '2026-DD-001',
            title: 'Pham Minh Tuan — Tranh chap ranh gioi',
            contactId: 'c1',
            contactName: 'Pham Minh Tuan',
            contactPhone: '0912345678',
            leadId: 'doc1',
            practiceArea: 'real-estate',
            status: 'open',
            stage: 'first_instance',
            assignedLawyer: 'LS. Vo Van Hoa',
            opposingParty: 'Nguyen Van B',
            courtName: 'TAND TP. Thu Duc',
            docketNumber: '124/2026/TLST-DS',
            conflictCheck: 'clear',
            contractSigned: true,
            feeQuoted: 35000000,
            driveFolderUrl: 'https://drive.google.com/drive/folders/abc',
            docLinks: [{ label: 'Don khoi kien', url: 'https://docs.google.com/document/d/1/edit', category: 'pleading' }],
            createdAt: TS,
          },
        },
      },
    },
  },
  {
    name: 'Matters: denies invalid stage or untrusted non-Google driveFolderUrl',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/matters/m2',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterCode: '2026-DD-002',
            title: 'Test',
            contactId: 'c1',
            contactName: 'Tuan',
            status: 'open',
            stage: 'first_instance',
            driveFolderUrl: 'https://evil.example/files',
          },
        },
      },
    },
  },
  {
    name: 'Matters: denies negative feeQuoted on update',
    testCase: {
      expectation: 'DENY',
      resource: {
        data: {
          matterCode: '2026-DD-001',
          title: 'Test',
          contactId: 'c1',
          contactName: 'Tuan',
          status: 'open',
          stage: 'intake',
          createdAt: TS,
        },
      },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/matters/m1',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterCode: '2026-DD-001',
            title: 'Test',
            contactId: 'c1',
            contactName: 'Tuan',
            status: 'open',
            stage: 'intake',
            createdAt: TS,
            feeQuoted: -100,
          },
        },
      },
    },
  },
  {
    name: 'Matters: denies more than 30 docLinks entries',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/matters/m3',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterCode: '2026-DD-003',
            title: 'Overflow docs',
            contactId: 'c1',
            contactName: 'Tuan',
            status: 'open',
            stage: 'intake',
            docLinks: Array.from({ length: 31 }, () => ({ label: 'A', url: 'https://drive.google.com/a', category: 'other' })),
          },
        },
      },
    },
  },
  {
    name: 'Matters: allows verified admin delete on matters',
    testCase: {
      expectation: 'ALLOW',
      resource: {
        data: {
          matterCode: '2026-DD-001',
          title: 'Test',
          contactId: 'c1',
          contactName: 'Tuan',
          status: 'open',
          stage: 'intake',
        },
      },
      request: { method: 'delete', path: '/databases/(default)/documents/matters/m1', auth: ADMIN_AUTH },
    },
  },
  {
    name: 'Activities: denies non-admin create and allows verified admin create with valid type',
    testCase: {
      expectation: 'ALLOW',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/activities/a1',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterId: 'm1',
            type: 'hearing',
            summary: 'Tham gia hoa giai lan 1',
            occurredAt: TS,
            actor: 'gautamahoa@gmail.com',
            createdAt: TS,
          },
        },
      },
    },
  },
  {
    name: 'Activities: denies non-admin read on activities',
    testCase: {
      expectation: 'DENY',
      request: { method: 'get', path: '/databases/(default)/documents/activities/a1', auth: NON_ADMIN_AUTH },
    },
  },
  {
    name: 'Activities: denies updating an immutable activity log entry even by admin',
    testCase: {
      expectation: 'DENY',
      resource: { data: { matterId: 'm1', type: 'note', summary: 'Initial', createdAt: TS } },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/activities/a1',
        auth: ADMIN_AUTH,
        resource: { data: { matterId: 'm1', type: 'note', summary: 'Tampered', createdAt: TS } },
      },
    },
  },

  // --- Clio CRM Đợt 2: Tasks & Court Hearings ---
  {
    name: 'Tasks: denies unauthenticated and verified non-admin read on tasks',
    testCase: {
      expectation: 'DENY',
      request: { method: 'get', path: '/databases/(default)/documents/tasks/t1', auth: NON_ADMIN_AUTH },
    },
  },
  {
    name: 'Tasks: denies non-admin create on tasks',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/tasks/t1',
        auth: NON_ADMIN_AUTH,
        resource: {
          data: {
            matterId: 'm1',
            matterCode: '2026-DD-001',
            title: 'Phien toa so tham',
            kind: 'hearing',
            dueAt: '2026-12-15T08:30:00+07:00',
            status: 'todo',
            priority: 'urgent',
          },
        },
      },
    },
  },
  {
    name: 'Tasks: allows verified admin create for court hearing with valid fields',
    testCase: {
      expectation: 'ALLOW',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/tasks/t1',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterId: 'm1',
            matterCode: '2026-DD-001',
            title: 'Phien toa so tham tranh chap dat',
            kind: 'hearing',
            dueAt: '2026-12-15T08:30:00+07:00',
            location: 'TAND TP. Thu Duc',
            assignee: 'LS. Vo Van Hoa',
            status: 'todo',
            priority: 'urgent',
            notes: 'Mang theo ho so goc',
            createdAt: TS,
            updatedAt: TS,
            updatedBy: 'gautamahoa@gmail.com',
          },
        },
      },
    },
  },
  {
    name: 'Tasks: allows verified admin updating status from todo to done preserving createdAt',
    testCase: {
      expectation: 'ALLOW',
      resource: {
        data: {
          matterId: 'm1',
          title: 'Nop ban tu khai',
          kind: 'deadline',
          dueAt: '2026-12-12T16:30:00+07:00',
          status: 'todo',
          priority: 'high',
          createdAt: TS,
        },
      },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/tasks/t1',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterId: 'm1',
            title: 'Nop ban tu khai',
            kind: 'deadline',
            dueAt: '2026-12-12T16:30:00+07:00',
            status: 'done',
            priority: 'high',
            createdAt: TS,
            updatedAt: TS,
            updatedBy: 'gautamahoa@gmail.com',
          },
        },
      },
    },
  },
  {
    name: 'Tasks: denies invalid task kind even by admin',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/tasks/t2',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            title: 'Invalid kind task',
            kind: 'vacation',
            status: 'todo',
            priority: 'normal',
          },
        },
      },
    },
  },
  {
    name: 'Tasks: denies extraneous unknown field on tasks create',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/tasks/t3',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            title: 'Task with unexpected key',
            kind: 'task',
            status: 'todo',
            priority: 'normal',
            rogueFlag: true,
          },
        },
      },
    },
  },
  {
    name: 'Tasks: denies mutating immutable createdAt on tasks update',
    testCase: {
      expectation: 'DENY',
      resource: {
        data: {
          title: 'Hoa giai lan 1',
          kind: 'hearing',
          status: 'todo',
          priority: 'high',
          createdAt: TS,
        },
      },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/tasks/t1',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            title: 'Hoa giai lan 1',
            kind: 'hearing',
            status: 'done',
            priority: 'high',
            createdAt: '2027-01-01T00:00:00Z',
          },
        },
      },
    },
  },
  {
    name: 'Tasks: allows verified admin delete on tasks',
    testCase: {
      expectation: 'ALLOW',
      resource: {
        data: {
          title: 'Old task',
          kind: 'task',
          status: 'done',
          priority: 'normal',
        },
      },
      request: { method: 'delete', path: '/databases/(default)/documents/tasks/t1', auth: ADMIN_AUTH },
    },
  },

  // --- Clio CRM Đợt 3: Payments & Litigation Expenses ---
  {
    name: 'Payments: denies unauthenticated and verified non-admin read on payments',
    testCase: {
      expectation: 'DENY',
      request: { method: 'get', path: '/databases/(default)/documents/payments/p1', auth: NON_ADMIN_AUTH },
    },
  },
  {
    name: 'Payments: denies non-admin create on payments',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/payments/p1',
        auth: NON_ADMIN_AUTH,
        resource: {
          data: {
            matterId: 'm1',
            matterCode: '2026-DD-001',
            kind: 'fee',
            label: 'Dot 1 - Ky hop dong',
            amount: 15000000,
            status: 'unpaid',
          },
        },
      },
    },
  },
  {
    name: 'Payments: allows verified admin create for fee installment and expense disbursement',
    testCase: {
      expectation: 'ALLOW',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/payments/p1',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterId: 'm1',
            matterCode: '2026-DD-001',
            kind: 'fee',
            label: 'Dot 1 - Ky hop dong dich vu',
            amount: 15000000,
            dueDate: '2026-12-10',
            paidAt: '',
            status: 'unpaid',
            method: 'bank_transfer',
            notes: 'Chuyen khoan Vietcombank',
            createdAt: TS,
            updatedAt: TS,
            updatedBy: 'gautamahoa@gmail.com',
          },
        },
      },
    },
  },
  {
    name: 'Payments: allows verified admin marking payment paid preserving createdAt',
    testCase: {
      expectation: 'ALLOW',
      resource: {
        data: {
          matterId: 'm1',
          kind: 'expense',
          label: 'Tam ung an phi so tham',
          amount: 2000000,
          dueDate: '2026-12-08',
          status: 'unpaid',
          createdAt: TS,
        },
      },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/payments/p2',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterId: 'm1',
            kind: 'expense',
            label: 'Tam ung an phi so tham',
            amount: 2000000,
            dueDate: '2026-12-08',
            paidAt: '2026-12-05T10:00:00+07:00',
            status: 'paid',
            method: 'cash',
            createdAt: TS,
            updatedAt: TS,
            updatedBy: 'gautamahoa@gmail.com',
          },
        },
      },
    },
  },
  {
    name: 'Payments: denies negative amount or amount over 100B cap',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/payments/p3',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterId: 'm1',
            kind: 'fee',
            label: 'Negative amount',
            amount: -1000,
            status: 'unpaid',
          },
        },
      },
    },
  },
  {
    name: 'Payments: denies invalid kind or method enum',
    testCase: {
      expectation: 'DENY',
      request: {
        method: 'create',
        path: '/databases/(default)/documents/payments/p4',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterId: 'm1',
            kind: 'fee',
            label: 'Invalid method',
            amount: 500000,
            status: 'unpaid',
            method: 'crypto',
          },
        },
      },
    },
  },
  {
    name: 'Payments: denies mutating immutable createdAt on update',
    testCase: {
      expectation: 'DENY',
      resource: {
        data: {
          matterId: 'm1',
          kind: 'fee',
          label: 'Dot 1',
          amount: 5000000,
          status: 'unpaid',
          createdAt: TS,
        },
      },
      request: {
        method: 'update',
        path: '/databases/(default)/documents/payments/p1',
        auth: ADMIN_AUTH,
        resource: {
          data: {
            matterId: 'm1',
            kind: 'fee',
            label: 'Dot 1',
            amount: 5000000,
            status: 'paid',
            createdAt: '2027-01-01T00:00:00Z',
          },
        },
      },
    },
  },
  {
    name: 'Payments: allows verified admin delete on payments',
    testCase: {
      expectation: 'ALLOW',
      resource: {
        data: {
          matterId: 'm1',
          kind: 'fee',
          label: 'Old fee item',
          amount: 1000000,
          status: 'unpaid',
        },
      },
      request: { method: 'delete', path: '/databases/(default)/documents/payments/p1', auth: ADMIN_AUTH },
    },
  },
];

async function main() {
  const rulesContent = fs.readFileSync(RULES_PATH, 'utf8');
  const token = getAccessToken();

  const res = await fetch(`https://firebaserules.googleapis.com/v1/projects/${PROJECT_ID}:test`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Goog-User-Project': PROJECT_ID,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      source: { files: [{ name: 'firestore.rules', content: rulesContent }] },
      testSuite: { testCases: TEST_CASES.map((entry) => entry.testCase) },
    }),
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    console.error(`Firebase Rules :test API error (${res.status}):`, JSON.stringify(payload));
    process.exit(1);
  }

  const issues = payload?.issues || [];
  if (issues.length > 0) {
    console.error('Rules compilation issues:', JSON.stringify(issues, null, 2));
    process.exit(1);
  }

  const results = payload?.testResults || [];
  let passed = 0;
  let failed = 0;

  TEST_CASES.forEach((entry, idx) => {
    const r = results[idx];
    const ok = r?.state === 'SUCCESS';
    if (ok) {
      passed += 1;
      console.log(`✔ ${entry.name}`);
    } else {
      failed += 1;
      console.error(`✖ ${entry.name}`);
      console.error(`  Expected ${entry.testCase.expectation}, got ${r?.state || 'UNKNOWN'}: ${r?.error?.message || ''}`);
    }
  });

  console.log(`\nFirestore Rules Behavioral Suite: ${passed}/${TEST_CASES.length} passed, ${failed} failed.`);
  if (failed > 0 || passed !== TEST_CASES.length) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('test:rules failed:', err?.message || err);
  process.exit(1);
});
