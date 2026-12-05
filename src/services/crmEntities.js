import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase.js';
import {
  validateContactPayload,
  validateMatterPayload,
  validateMatterPatch,
  validateActivityPayload,
  validateTaskPayload,
  validateTaskPatch,
  deriveMatterFromLead,
} from '../utils/crmClio.js';
import { validatePaymentPayload, validatePaymentPatch } from '../utils/crmBilling.js';

const CONTACTS_COLLECTION = 'contacts';
const MATTERS_COLLECTION = 'matters';
const ACTIVITIES_COLLECTION = 'activities';
const TASKS_COLLECTION = 'tasks';
const PAYMENTS_COLLECTION = 'payments';
const CONSULTATIONS_COLLECTION = 'consultations';

function subscribeOrderedCollection(name, orderField, onData, onError, maxResults) {
  try {
    const q = query(collection(db, name), orderBy(orderField, 'desc'), limit(maxResults));
    return onSnapshot(
      q,
      (snapshot) => {
        onData?.(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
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

export function subscribeContacts(onData, onError, maxResults = 300) {
  return subscribeOrderedCollection(CONTACTS_COLLECTION, 'createdAt', onData, onError, maxResults);
}

export function subscribeMatters(onData, onError, maxResults = 300) {
  return subscribeOrderedCollection(MATTERS_COLLECTION, 'createdAt', onData, onError, maxResults);
}

export function subscribeActivities(onData, onError, maxResults = 500) {
  return subscribeOrderedCollection(ACTIVITIES_COLLECTION, 'createdAt', onData, onError, maxResults);
}

export function subscribeTasks(onData, onError, maxResults = 400) {
  return subscribeOrderedCollection(TASKS_COLLECTION, 'createdAt', onData, onError, maxResults);
}

export function subscribePayments(onData, onError, maxResults = 500) {
  return subscribeOrderedCollection(PAYMENTS_COLLECTION, 'createdAt', onData, onError, maxResults);
}

/**
 * Create a new Contact record in Firestore.
 */
export async function createContact(payload, adminEmail = '') {
  const clean = validateContactPayload(payload);
  const ref = await addDoc(collection(db, CONTACTS_COLLECTION), {
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: typeof adminEmail === 'string' ? adminEmail.trim() : '',
  });
  return { id: ref.id, ...clean };
}

/**
 * Update an existing Contact record in Firestore.
 */
export async function updateContact(id, payload, adminEmail = '') {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Contact ID is required.');
  }
  const clean = validateContactPayload(payload);
  await updateDoc(doc(db, CONTACTS_COLLECTION, id), {
    ...clean,
    updatedAt: serverTimestamp(),
    updatedBy: typeof adminEmail === 'string' ? adminEmail.trim() : '',
  });
  return { id, ...clean };
}

/**
 * Delete a Contact document by ID.
 */
export async function deleteContact(id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Contact ID is required.');
  }
  return deleteDoc(doc(db, CONTACTS_COLLECTION, id));
}

/**
 * Create a new Matter document directly in Firestore.
 */
export async function createMatter(payload, adminEmail = '') {
  const clean = validateMatterPayload(payload);
  const actor = typeof adminEmail === 'string' ? adminEmail.trim() : '';
  const batch = writeBatch(db);
  const matterRef = doc(collection(db, MATTERS_COLLECTION));
  const activityRef = doc(collection(db, ACTIVITIES_COLLECTION));

  batch.set(matterRef, {
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: actor,
  });
  batch.set(activityRef, {
    matterId: matterRef.id,
    type: 'system',
    summary: `Khởi tạo vụ việc ${clean.matterCode}: ${clean.title}`,
    occurredAt: new Date().toISOString(),
    actor,
    createdAt: serverTimestamp(),
  });
  await batch.commit();
  return { id: matterRef.id, ...clean };
}

/**
 * Update an existing Matter document with domain validation.
 */
export async function updateMatter(id, patch, adminEmail = '') {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Matter ID is required.');
  }
  const cleanPatch = validateMatterPatch(patch);
  return updateDoc(doc(db, MATTERS_COLLECTION, id), {
    ...cleanPatch,
    updatedAt: serverTimestamp(),
    updatedBy: typeof adminEmail === 'string' ? adminEmail.trim() : '',
  });
}

/**
 * Delete a Matter document by ID.
 */
export async function deleteMatter(id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Matter ID is required.');
  }
  return deleteDoc(doc(db, MATTERS_COLLECTION, id));
}

/**
 * Append a new activity log entry to a Matter.
 */
export async function createActivity(payload, adminEmail = '') {
  const clean = validateActivityPayload(payload);
  const ref = await addDoc(collection(db, ACTIVITIES_COLLECTION), {
    ...clean,
    actor: typeof adminEmail === 'string' ? adminEmail.trim() : '',
    createdAt: serverTimestamp(),
  });
  return { id: ref.id, ...clean };
}

/**
 * Delete an activity entry by ID.
 */
export async function deleteActivity(id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Activity ID is required.');
  }
  return deleteDoc(doc(db, ACTIVITIES_COLLECTION, id));
}

/**
 * Atomically convert a Lead into a Contact (reused if phone matches) + Matter + initial Activity.
 */
export async function convertLeadToMatter(
  lead,
  { existingContacts = [], existingMatters = [], adminEmail = '' } = {}
) {
  const derived = deriveMatterFromLead(lead, { existingContacts, existingMatters });
  const actor = typeof adminEmail === 'string' ? adminEmail.trim() : '';
  const batch = writeBatch(db);

  let contactId = derived.existingContact?.id || '';
  if (!contactId) {
    const contactRef = doc(collection(db, CONTACTS_COLLECTION));
    contactId = contactRef.id;
    batch.set(contactRef, {
      ...derived.newContact,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: actor,
    });
  }

  const matterRef = doc(collection(db, MATTERS_COLLECTION));
  const matterData = {
    ...derived.matter,
    contactId,
  };
  batch.set(matterRef, {
    ...matterData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: actor,
  });

  const activityRef = doc(collection(db, ACTIVITIES_COLLECTION));
  batch.set(activityRef, {
    matterId: matterRef.id,
    ...derived.activity,
    actor,
    createdAt: serverTimestamp(),
  });

  if (lead?.id) {
    batch.update(doc(db, CONSULTATIONS_COLLECTION, lead.id), {
      convertedMatterId: matterRef.id,
      convertedContactId: contactId,
      convertedAt: serverTimestamp(),
      status: 'in_progress',
      matterCode: matterData.matterCode,
      updatedAt: serverTimestamp(),
      updatedBy: actor,
    });
  }

  await batch.commit();
  return {
    contactId,
    matterId: matterRef.id,
    matter: { id: matterRef.id, ...matterData },
  };
}

/**
 * Create a new Task or Court Hearing document in Firestore.
 */
export async function createTask(payload, adminEmail = '') {
  const clean = validateTaskPayload(payload);
  const actor = typeof adminEmail === 'string' ? adminEmail.trim() : '';
  const ref = await addDoc(collection(db, TASKS_COLLECTION), {
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: actor,
  });
  return { id: ref.id, ...clean };
}

/**
 * Update an existing Task or Court Hearing document in Firestore.
 */
export async function updateTask(id, patch, adminEmail = '') {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Task ID is required.');
  }
  const cleanPatch = validateTaskPatch(patch);
  return updateDoc(doc(db, TASKS_COLLECTION, id), {
    ...cleanPatch,
    updatedAt: serverTimestamp(),
    updatedBy: typeof adminEmail === 'string' ? adminEmail.trim() : '',
  });
}

/**
 * Delete a Task document by ID.
 */
export async function deleteTask(id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Task ID is required.');
  }
  return deleteDoc(doc(db, TASKS_COLLECTION, id));
}

/**
 * Create a new fee installment or disbursement Payment record in Firestore.
 */
export async function createPayment(payload, adminEmail = '') {
  const clean = validatePaymentPayload(payload);
  const actor = typeof adminEmail === 'string' ? adminEmail.trim() : '';
  const ref = await addDoc(collection(db, PAYMENTS_COLLECTION), {
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: actor,
  });
  return { id: ref.id, ...clean };
}

/**
 * Update an existing Payment record in Firestore.
 */
export async function updatePayment(id, patch, adminEmail = '') {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Payment ID is required.');
  }
  const cleanPatch = validatePaymentPatch(patch);
  return updateDoc(doc(db, PAYMENTS_COLLECTION, id), {
    ...cleanPatch,
    updatedAt: serverTimestamp(),
    updatedBy: typeof adminEmail === 'string' ? adminEmail.trim() : '',
  });
}

/**
 * Delete a Payment record by ID.
 */
export async function deletePayment(id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('Payment ID is required.');
  }
  return deleteDoc(doc(db, PAYMENTS_COLLECTION, id));
}
