import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  getDocs,
  query,
  where,
  limit,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
} from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';
import { BusinessRecord } from '../types/directory';

export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'kumaranshivam57@gmail.com',
  'enggific@gmail.com',
];
export const BOOTSTRAPPED_ADMIN_EMAIL = BOOTSTRAPPED_ADMIN_EMAILS.join(', ');

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionChecked = false;
export async function testConnection(): Promise<boolean> {
  if (connectionChecked) return true;
  connectionChecked = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore connection check: client is offline. Check Firebase config.');
    }
    return false;
  }
}

export async function signInAdminWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(auth, provider);
}

export async function signOutAdmin() {
  return firebaseSignOut(auth);
}

export async function checkIsUserAdmin(uid: string, email: string | null | undefined, emailVerified: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email && BOOTSTRAPPED_ADMIN_EMAILS.includes(email.toLowerCase())) {
    return true;
  }
  try {
    const snap = await getDocFromServer(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

function normalizeBusinessDoc(id: string, data: Record<string, unknown>): BusinessRecord {
  return {
    id,
    name: String(data.name || ''),
    slug: String(data.slug || ''),
    category: String(data.category || ''),
    locality: String(data.locality || ''),
    tagline: String(data.tagline || ''),
    description: String(data.description || ''),
    whatsappNumber: String(data.whatsappNumber || ''),
    phoneNumber: String(data.phoneNumber || ''),
    address: String(data.address || ''),
    openingHours: String(data.openingHours || ''),
    googleMapsUrl: String(data.googleMapsUrl || ''),
    googleSheetId: String(data.googleSheetId || ''),
    sheetTabName: String(data.sheetTabName || ''),
    layoutId: Number(data.layoutId) || 1,
    fontId: Number(data.fontId) || 1,
    themeId: Number(data.themeId) || 1,
    heroImageUrl: String(data.heroImageUrl || ''),
    logoUrl: String(data.logoUrl || ''),
    offerBannerUrl: String(data.offerBannerUrl || ''),
    offerHeadline: String(data.offerHeadline || ''),
    hasActiveOffer: Boolean(data.hasActiveOffer),
    isPublished: data.isPublished !== false,
    ownerUid: String(data.ownerUid || ''),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    isDemo: false,
  };
}

export async function fetchPublishedBusinesses(maxCount = 75): Promise<BusinessRecord[]> {
  const path = 'businesses';
  try {
    const q = query(
      collection(db, path),
      where('isPublished', '==', true),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => normalizeBusinessDoc(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllBusinessesForAdmin(maxCount = 100): Promise<BusinessRecord[]> {
  const path = 'businesses';
  try {
    const q = query(collection(db, path), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => normalizeBusinessDoc(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function sanitizeBusinessPayloadForWrite(
  input: Omit<BusinessRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt' | 'isDemo'>
) {
  const clampInt = (n: number) => Math.min(15, Math.max(1, Math.round(Number(n) || 1)));
  return {
    name: input.name.trim().slice(0, 120),
    slug: input.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80),
    category: input.category.trim().slice(0, 60),
    locality: input.locality.trim().slice(0, 80),
    tagline: (input.tagline || '').trim().slice(0, 180),
    description: (input.description || '').trim().slice(0, 1200),
    whatsappNumber: input.whatsappNumber.trim().slice(0, 24),
    phoneNumber: (input.phoneNumber || '').trim().slice(0, 24),
    address: (input.address || '').trim().slice(0, 300),
    openingHours: (input.openingHours || '').trim().slice(0, 120),
    googleMapsUrl: (input.googleMapsUrl || '').trim().slice(0, 500),
    googleSheetId: (input.googleSheetId || '').trim().slice(0, 120),
    sheetTabName: (input.sheetTabName || '').trim().slice(0, 80),
    layoutId: clampInt(input.layoutId),
    fontId: clampInt(input.fontId),
    themeId: clampInt(input.themeId),
    heroImageUrl: (input.heroImageUrl || '').trim().slice(0, 1000),
    logoUrl: (input.logoUrl || '').trim().slice(0, 1000),
    offerBannerUrl: (input.offerBannerUrl || '').trim().slice(0, 1000),
    offerHeadline: (input.offerHeadline || '').trim().slice(0, 180),
    hasActiveOffer: Boolean(input.hasActiveOffer),
    isPublished: Boolean(input.isPublished),
  };
}

export async function createBusinessRecord(
  id: string,
  input: Omit<BusinessRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt' | 'isDemo'>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin sign-in required.');
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `businesses/${safeId}`;
  const payload = sanitizeBusinessPayloadForWrite(input);
  try {
    await setDoc(doc(db, 'businesses', safeId), {
      ...payload,
      ownerUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBusinessRecord(
  id: string,
  input: Omit<BusinessRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt' | 'isDemo'>
): Promise<void> {
  const path = `businesses/${id}`;
  const payload = sanitizeBusinessPayloadForWrite(input);
  try {
    await updateDoc(doc(db, 'businesses', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBusinessRecord(id: string): Promise<void> {
  const path = `businesses/${id}`;
  try {
    await deleteDoc(doc(db, 'businesses', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface MediaUploadResult {
  url: string;
  usedFallback: boolean;
  notice?: string;
}

export async function uploadBusinessMedia(
  businessId: string,
  assetType: 'hero' | 'logo' | 'offer',
  file: File,
  onProgress?: (pct: number) => void
): Promise<MediaUploadResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (PNG, JPG, WebP) are supported.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be smaller than 5 MB.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);
  const safeBizId = (businessId || 'new-store').replace(/[^a-zA-Z0-9_-]/g, '-');
  const fileRef = storageRef(storage, `businesses/${safeBizId}/${assetType}/${Date.now()}_${safeName}`);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(fileRef, file, { contentType: file.type });
    const timeout = setTimeout(() => {
      task.cancel();
      reject(new Error('Storage upload timed out. Paste a direct image URL below instead.'));
    }, 12000);

    task.on(
      'state_changed',
      (snap) => {
        if (onProgress && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (error) => {
        clearTimeout(timeout);
        reject(
          new Error(
            error?.message ||
              'Firebase Storage bucket is not enabled yet. Use a direct image URL as fallback.'
          )
        );
      },
      async () => {
        clearTimeout(timeout);
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({ url, usedFallback: false });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}
