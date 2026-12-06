import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  auth,
  checkIsUserAdmin,
  createBusinessRecord,
  fetchAllBusinessesForAdmin,
  fetchPublishedBusinesses,
  signInAdminWithGoogle,
  signOutAdmin,
  testConnection,
} from '../lib/firebase';
import { DEMO_STORE_BUNDLES } from '../data/demoBusinesses';
import { BusinessRecord } from '../types/directory';

interface DirectoryContextValue {
  businesses: BusinessRecord[];
  allAdminBusinesses: BusinessRecord[];
  isDemoMode: boolean;
  loadingBusinesses: boolean;
  businessesError: string | null;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  checkingAdmin: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshBusinesses: () => Promise<void>;
  seedDemoStoresToFirestore: () => Promise<number>;
}

const DirectoryContext = createContext<DirectoryContextValue | null>(null);

export function DirectoryProvider({ children }: { children: React.ReactNode }) {
  const [liveBusinesses, setLiveBusinesses] = useState<BusinessRecord[]>([]);
  const [adminBusinesses, setAdminBusinesses] = useState<BusinessRecord[]>([]);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);
  const [businessesError, setBusinessesError] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  const loadPublicBusinesses = useCallback(async () => {
    setLoadingBusinesses(true);
    setBusinessesError(null);
    try {
      const docs = await fetchPublishedBusinesses(75);
      setLiveBusinesses(docs);
    } catch (err) {
      console.warn('Firestore public load fell back to demo mode:', err);
      setBusinessesError(null);
      setLiveBusinesses([]);
    } finally {
      setLoadingBusinesses(false);
    }
  }, []);

  const loadAdminBusinesses = useCallback(async () => {
    try {
      const docs = await fetchAllBusinessesForAdmin(100);
      setAdminBusinesses(docs);
    } catch (err) {
      console.warn('Unable to load all admin businesses:', err);
    }
  }, []);

  useEffect(() => {
    testConnection().catch(() => {});
    loadPublicBusinesses();
  }, [loadPublicBusinesses]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setCheckingAdmin(true);
        const adminStatus = await checkIsUserAdmin(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified
        );
        setIsAdmin(adminStatus);
        setCheckingAdmin(false);
        if (adminStatus) {
          loadAdminBusinesses();
        } else {
          setAdminBusinesses([]);
        }
      } else {
        setIsAdmin(false);
        setCheckingAdmin(false);
        setAdminBusinesses([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadAdminBusinesses]);

  const signIn = useCallback(async () => {
    await signInAdminWithGoogle();
  }, []);

  const signOut = useCallback(async () => {
    await signOutAdmin();
  }, []);

  const refreshBusinesses = useCallback(async () => {
    await loadPublicBusinesses();
    if (isAdmin) {
      await loadAdminBusinesses();
    }
  }, [isAdmin, loadAdminBusinesses, loadPublicBusinesses]);

  const seedDemoStoresToFirestore = useCallback(async () => {
    if (!isAdmin) throw new Error('Admin authentication required.');
    const existingSlugs = new Set(adminBusinesses.map((b) => b.slug));
    let seededCount = 0;

    for (const bundle of DEMO_STORE_BUNDLES) {
      const b = bundle.business;
      if (existingSlugs.has(b.slug)) continue;
      await createBusinessRecord(b.slug, {
        name: b.name,
        slug: b.slug,
        category: b.category,
        locality: b.locality,
        tagline: b.tagline,
        description: b.description,
        whatsappNumber: b.whatsappNumber,
        phoneNumber: b.phoneNumber,
        address: b.address,
        openingHours: b.openingHours,
        googleMapsUrl: b.googleMapsUrl,
        googleSheetId: b.googleSheetId,
        sheetTabName: b.sheetTabName,
        layoutId: b.layoutId,
        fontId: b.fontId,
        themeId: b.themeId,
        heroImageUrl: b.heroImageUrl,
        logoUrl: b.logoUrl,
        offerBannerUrl: b.offerBannerUrl,
        offerHeadline: b.offerHeadline,
        hasActiveOffer: b.hasActiveOffer,
        isPublished: true,
      });
      seededCount++;
    }

    await refreshBusinesses();
    return seededCount;
  }, [adminBusinesses, isAdmin, refreshBusinesses]);

  const isDemoMode = liveBusinesses.length === 0;
  const businesses = isDemoMode
    ? DEMO_STORE_BUNDLES.map((b) => b.business)
    : liveBusinesses;

  return (
    <DirectoryContext.Provider
      value={{
        businesses,
        allAdminBusinesses: adminBusinesses,
        isDemoMode,
        loadingBusinesses,
        businessesError,
        authReady,
        user,
        isAdmin,
        checkingAdmin,
        signIn,
        signOut,
        refreshBusinesses,
        seedDemoStoresToFirestore,
      }}
    >
      {children}
    </DirectoryContext.Provider>
  );
}

export function useDirectory() {
  const ctx = useContext(DirectoryContext);
  if (!ctx) {
    throw new Error('useDirectory must be used inside DirectoryProvider');
  }
  return ctx;
}
