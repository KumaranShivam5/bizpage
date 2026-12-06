import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  LayoutGrid,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  Shuffle,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import { MicrositeRenderer } from '../components/MicrositeRenderer';
import { SetupGuideModal } from '../components/SetupGuideModal';
import { useDirectory } from '../context/DirectoryContext';
import { DEMO_STORE_BUNDLES } from '../data/demoBusinesses';
import {
  COLOR_THEMES,
  FONT_PAIRINGS,
  getComboKey,
  getPermutationNumber,
  LAYOUT_DEFINITIONS,
  pickUniqueRandomCombo,
} from '../design-engine/config';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  createBusinessRecord,
  deleteBusinessRecord,
  updateBusinessRecord,
  uploadBusinessMedia,
} from '../lib/firebase';
import { fetchBusinessSheet } from '../services/sheetClient';
import { BusinessRecord, SheetFetchResponse } from '../types/directory';
import { sanitizeImageSrc, slugifyBusinessName } from '../utils/formatting';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
}

type AdminEditorTab = 'details' | 'design' | 'media';

const EMPTY_DRAFT: Omit<BusinessRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt' | 'isDemo'> = {
  name: '',
  slug: '',
  category: 'Clothing & Apparel',
  locality: '',
  tagline: '',
  description: '',
  whatsappNumber: '+91 ',
  phoneNumber: '',
  address: '',
  openingHours: 'Mon – Sun · 10:30 AM – 8:30 PM',
  googleMapsUrl: '',
  googleSheetId: '',
  sheetTabName: '',
  layoutId: 1,
  fontId: 1,
  themeId: 1,
  heroImageUrl: '',
  logoUrl: '',
  offerBannerUrl: '',
  offerHeadline: '',
  hasActiveOffer: false,
  isPublished: true,
};

export function AdminDashboardPage({ onNavigate }: AdminDashboardPageProps) {
  const {
    allAdminBusinesses,
    authReady,
    user,
    isAdmin,
    checkingAdmin,
    signIn,
    signOut,
    refreshBusinesses,
    seedDemoStoresToFirestore,
  } = useDirectory();

  const [selectedId, setSelectedId] = useState<string | 'new'>('new');
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [slugEditedManually, setSlugEditedManually] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminEditorTab>('details');
  const [sidebarSearch, setSidebarSearch] = useState('');

  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [verifyingSheet, setVerifyingSheet] = useState(false);
  const [sheetResult, setSheetResult] = useState<SheetFetchResponse | null>(null);

  const [uploadingSlot, setUploadingSlot] = useState<'hero' | 'logo' | 'offer' | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const [guideOpen, setGuideOpen] = useState(false);

  const filteredSidebarList = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return allAdminBusinesses;
    return allAdminBusinesses.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.locality.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
    );
  }, [allAdminBusinesses, sidebarSearch]);

  useEffect(() => {
    if (selectedId === 'new') return;
    const found = allAdminBusinesses.find((b) => b.id === selectedId);
    if (found) {
      setDraft({
        name: found.name,
        slug: found.slug,
        category: found.category,
        locality: found.locality,
        tagline: found.tagline,
        description: found.description,
        whatsappNumber: found.whatsappNumber,
        phoneNumber: found.phoneNumber,
        address: found.address,
        openingHours: found.openingHours,
        googleMapsUrl: found.googleMapsUrl,
        googleSheetId: found.googleSheetId,
        sheetTabName: found.sheetTabName,
        layoutId: found.layoutId,
        fontId: found.fontId,
        themeId: found.themeId,
        heroImageUrl: found.heroImageUrl,
        logoUrl: found.logoUrl,
        offerBannerUrl: found.offerBannerUrl,
        offerHeadline: found.offerHeadline,
        hasActiveOffer: found.hasActiveOffer,
        isPublished: found.isPublished,
      });
      setSlugEditedManually(true);
      setConfirmDelete(false);
    }
  }, [selectedId, allAdminBusinesses]);

  const startNewBusiness = () => {
    const uniqueCombo = pickUniqueRandomCombo(allAdminBusinesses);
    setSelectedId('new');
    setDraft({
      ...EMPTY_DRAFT,
      ...uniqueCombo,
    });
    setSlugEditedManually(false);
    setSheetResult(null);
    setFeedback(null);
    setConfirmDelete(false);
  };

  const handleNameChange = (name: string) => {
    setDraft((prev) => ({
      ...prev,
      name,
      slug: slugEditedManually ? prev.slug : slugifyBusinessName(name),
    }));
  };

  const handleRandomizeUniqueCombo = () => {
    const combo = pickUniqueRandomCombo(
      allAdminBusinesses,
      selectedId === 'new' ? undefined : selectedId
    );
    setDraft((prev) => ({
      ...prev,
      layoutId: combo.layoutId,
      fontId: combo.fontId,
      themeId: combo.themeId,
    }));
    setFeedback({
      type: 'success',
      text: `Assigned unused permutation #${getPermutationNumber(
        combo.layoutId,
        combo.fontId,
        combo.themeId
      )} (Layout ${combo.layoutId}, Font ${combo.fontId}, Theme ${combo.themeId}).`,
    });
  };

  const isCurrentComboUnique = useMemo(() => {
    const currentKey = getComboKey(draft.layoutId, draft.fontId, draft.themeId);
    return !allAdminBusinesses.some(
      (b) => b.id !== selectedId && getComboKey(b.layoutId, b.fontId, b.themeId) === currentKey
    );
  }, [allAdminBusinesses, draft.layoutId, draft.fontId, draft.themeId, selectedId]);

  const handleVerifySheet = async () => {
    if (!draft.googleSheetId.trim()) {
      setFeedback({ type: 'error', text: 'Paste a Google Sheet ID or spreadsheet URL first.' });
      return;
    }
    setVerifyingSheet(true);
    setFeedback(null);
    try {
      const res = await fetchBusinessSheet(draft.googleSheetId, draft.sheetTabName, true);
      setSheetResult(res);
      if (res.ok) {
        setFeedback({
          type: 'success',
          text: `Sheet verified: ${res.counts.products} products, ${res.counts.info} info notes, ${res.counts.offers} offers found.`,
        });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Sheet verification returned an error.' });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to reach Sheet verification endpoint.',
      });
    } finally {
      setVerifyingSheet(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const cleanSlug = slugifyBusinessName(draft.slug || draft.name);
    if (!draft.name.trim()) {
      setFeedback({ type: 'error', text: 'Store name is required.' });
      return;
    }
    if (!cleanSlug) {
      setFeedback({ type: 'error', text: 'A valid URL slug (letters, numbers, hyphens) is required.' });
      return;
    }
    if (!draft.locality.trim()) {
      setFeedback({ type: 'error', text: 'Locality / Neighborhood is required.' });
      return;
    }
    if (draft.whatsappNumber.replace(/\D/g, '').length < 7) {
      setFeedback({ type: 'error', text: 'Please provide a valid WhatsApp phone number.' });
      return;
    }

    const duplicateSlug = allAdminBusinesses.find(
      (b) => b.slug === cleanSlug && b.id !== selectedId
    );
    if (duplicateSlug) {
      setFeedback({
        type: 'error',
        text: `Slug "${cleanSlug}" is already assigned to ${duplicateSlug.name}.`,
      });
      return;
    }

    setSaving(true);
    try {
      const payload = { ...draft, slug: cleanSlug };
      if (selectedId === 'new') {
        const docId = `${cleanSlug}-${Date.now().toString(36).slice(-4)}`;
        await createBusinessRecord(docId, payload);
        await refreshBusinesses();
        setSelectedId(docId);
        setFeedback({ type: 'success', text: `${payload.name} published to Firestore.` });
      } else {
        await updateBusinessRecord(selectedId, payload);
        await refreshBusinesses();
        setFeedback({ type: 'success', text: `Saved changes for ${payload.name}.` });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save store.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (selectedId === 'new') return;
    setDeleting(true);
    try {
      await deleteBusinessRecord(selectedId);
      await refreshBusinesses();
      startNewBusiness();
      setFeedback({ type: 'success', text: 'Business removed from directory.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete business.',
      });
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const handleSeedDemoStores = async () => {
    setSeeding(true);
    setFeedback(null);
    try {
      const count = await seedDemoStoresToFirestore();
      setFeedback({
        type: 'success',
        text:
          count > 0
            ? `Seeded ${count} demo Indian retail storefronts into Firestore.`
            : 'All 5 demo storefronts are already present in Firestore.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to seed demo stores.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleMediaFileUpload = async (
    slot: 'hero' | 'logo' | 'offer',
    file: File | undefined
  ) => {
    if (!file) return;
    setUploadingSlot(slot);
    setUploadProgress(0);
    setUploadNotice(null);
    try {
      const targetId = selectedId === 'new' ? draft.slug || 'draft-store' : selectedId;
      const res = await uploadBusinessMedia(targetId, slot, file, setUploadProgress);
      setDraft((prev) => ({
        ...prev,
        ...(slot === 'hero' ? { heroImageUrl: res.url } : {}),
        ...(slot === 'logo' ? { logoUrl: res.url } : {}),
        ...(slot === 'offer' ? { offerBannerUrl: res.url } : {}),
      }));
      setUploadNotice('Image uploaded to Firebase Storage.');
    } catch (err) {
      setUploadNotice(
        err instanceof Error
          ? `${err.message} You can paste any HTTPS image URL or choose a studio preset below.`
          : 'Storage upload unavailable; paste an image URL below.'
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const previewBusiness: BusinessRecord = {
    id: selectedId === 'new' ? 'preview-store' : selectedId,
    ownerUid: user?.uid || 'admin',
    ...draft,
    name: draft.name || 'Sample Local Store',
    slug: draft.slug || 'sample-local-store',
    category: draft.category || 'Boutique Retail',
    locality: draft.locality || 'Indiranagar, Bengaluru',
    tagline:
      draft.tagline ||
      'Curated neighborhood collection crafted with timeless materials and personal service.',
    whatsappNumber: draft.whatsappNumber || '+91 98450 00000',
  };

  const previewProducts =
    sheetResult?.ok && sheetResult.products.length > 0
      ? sheetResult.products
      : DEMO_STORE_BUNDLES[0].products;
  const previewInfo =
    sheetResult?.ok && sheetResult.info.length > 0
      ? sheetResult.info
      : DEMO_STORE_BUNDLES[0].info;
  const previewOffers =
    sheetResult?.ok && sheetResult.offers.length > 0
      ? sheetResult.offers
      : DEMO_STORE_BUNDLES[0].offers;

  if (!authReady || checkingAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Verifying Admin session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-6 text-[#18181B]">
        <div className="w-full max-w-md border border-[#E5E0D8] bg-white p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412]">
            AgarwalDial Admin Console
          </p>
          <h1
            className="mt-2 text-2xl font-semibold"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Sign in to manage storefronts
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
            Add local businesses, link per-store Google Sheets, upload hero banners, and assign unique 3,375-permutation website themes.
          </p>

          <button
            type="button"
            onClick={() => signIn().catch(() => {})}
            className="mt-6 flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#9A3412] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            <span>Continue with Google</span>
          </button>

          <div className="mt-6 flex items-center justify-between border-t border-[#E5E0D8] pt-4 text-xs text-[#52525B]">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1 hover:text-[#18181B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Directory</span>
            </button>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="underline underline-offset-4 hover:text-[#18181B]"
            >
              Setup Guide
            </button>
          </div>
        </div>
        <SetupGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-6 text-[#18181B]">
        <div className="w-full max-w-md border border-[#E5E0D8] bg-white p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#B91C1C]">
            <ShieldAlert className="h-4 w-4" />
            <span>Admin Access Required</span>
          </div>
          <h1
            className="mt-2 text-2xl font-semibold"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Account not authorized
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
            Signed in as <strong>{user.email}</strong>. Write access to Firestore is restricted to verified admins ({BOOTSTRAPPED_ADMIN_EMAIL} or UIDs in <code className="font-mono text-xs">/admins</code>).
          </p>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => signOut()}
              className="min-h-[40px] border border-[#E5E0D8] px-4 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#FAF8F5]"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="min-h-[40px] bg-[#9A3412] px-4 py-2 text-xs font-semibold text-white"
            >
              Return to Directory
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 lg:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white lg:w-72 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Public Directory</span>
          </button>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Setup Guide</span>
          </button>
        </div>

        <div className="p-4 space-y-3 border-b border-slate-200">
          <button
            type="button"
            onClick={startNewBusiness}
            className="flex min-h-[40px] w-full items-center justify-center gap-2 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Business</span>
          </button>

          {allAdminBusinesses.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDemoStores}
              className="flex min-h-[40px] w-full items-center justify-center gap-2 border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${seeding ? 'animate-spin' : ''}`} />
              <span>{seeding ? 'Seeding Firestore...' : 'Seed 5 Demo Stores'}</span>
            </button>
          )}

          <input
            type="search"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Filter stores..."
            aria-label="Filter managed businesses"
            className="h-9 w-full border border-slate-200 bg-slate-50 px-3 text-xs focus:border-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredSidebarList.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-slate-500">
              No businesses in Firestore yet. Add one or seed the 5 demo stores.
            </p>
          ) : (
            filteredSidebarList.map((biz) => {
              const active = selectedId === biz.id;
              return (
                <button
                  key={biz.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(biz.id);
                    setFeedback(null);
                    setSheetResult(null);
                  }}
                  className={`w-full border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-transparent bg-white text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold">{biz.name}</span>
                    <span
                      className={`shrink-0 font-mono text-[10px] tabular-nums ${
                        active ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      #{getPermutationNumber(biz.layoutId, biz.fontId, biz.themeId)}
                    </span>
                  </div>
                  <div
                    className={`mt-0.5 truncate text-[11px] ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {biz.category} · {biz.locality}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="border-t border-slate-200 px-4 py-3 text-xs">
          <p className="truncate font-medium text-slate-800">{user.email}</p>
          <button
            type="button"
            onClick={() => signOut()}
            className="mt-1.5 inline-flex items-center gap-1 text-slate-500 hover:text-slate-900"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Editor Viewport */}
      <div className="flex-1 min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <p className="text-xs text-slate-500">
              Admin Console / {selectedId === 'new' ? 'New Storefront' : draft.name}
            </p>
            <h1 className="text-lg font-semibold text-slate-900">
              {selectedId === 'new' ? 'Create Storefront Listing' : `Editing ${draft.name}`}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {selectedId !== 'new' && draft.slug && (
              <button
                type="button"
                onClick={() => onNavigate(`/biz/${draft.slug}`)}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>View Website</span>
              </button>
            )}

            <button
              type="submit"
              form="business-editor-form"
              disabled={saving}
              className="inline-flex min-h-[38px] items-center gap-1.5 bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : selectedId === 'new' ? 'Publish Store' : 'Save Changes'}</span>
            </button>
          </div>
        </header>

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center gap-1 border-b border-slate-200 bg-white px-6">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold whitespace-nowrap ${
              activeTab === 'details'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Details & Google Sheet</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('design')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold whitespace-nowrap ${
              activeTab === 'design'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Look & Feel (3,375 Combos)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('media')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold whitespace-nowrap ${
              activeTab === 'media'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>Media Uploader</span>
          </button>
        </div>

        <div className="p-6">
          {feedback && (
            <div
              className={`mb-6 border px-4 py-3 text-xs font-medium ${
                feedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form id="business-editor-form" onSubmit={handleSave} className="space-y-6">
            {activeTab === 'details' && (
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="space-y-5 border border-slate-200 bg-white p-6 xl:col-span-7">
                  <h2 className="text-sm font-semibold text-slate-900">Store Profile & Contact</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Business Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={draft.name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        placeholder="e.g., Varanasi Looms & Co."
                        className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        URL Slug (/biz/:slug) *
                      </label>
                      <input
                        type="text"
                        required
                        value={draft.slug}
                        onChange={(e) => {
                          setSlugEditedManually(true);
                          setDraft({ ...draft, slug: slugifyBusinessName(e.target.value) });
                        }}
                        placeholder="varanasi-looms"
                        className="mt-1 h-10 w-full border border-slate-300 font-mono px-3 text-sm focus:border-slate-900 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700">Category *</label>
                      <input
                        type="text"
                        required
                        value={draft.category}
                        onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                        placeholder="Sarees & Handloom, Men's Wear, Footwear..."
                        className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Locality / Area *
                      </label>
                      <input
                        type="text"
                        required
                        value={draft.locality}
                        onChange={(e) => setDraft({ ...draft, locality: e.target.value })}
                        placeholder="Indiranagar, Bengaluru"
                        className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        WhatsApp Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={draft.whatsappNumber}
                        onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                        placeholder="+91 98450 11234"
                        className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm tabular-nums focus:border-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Phone Number</label>
                      <input
                        type="text"
                        value={draft.phoneNumber}
                        onChange={(e) => setDraft({ ...draft, phoneNumber: e.target.value })}
                        placeholder="+91 80 4123 7890"
                        className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm tabular-nums focus:border-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">Hero Tagline</label>
                    <input
                      type="text"
                      value={draft.tagline}
                      onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                      placeholder="Short one-line store value proposition"
                      className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      About & Specialties
                    </label>
                    <textarea
                      rows={3}
                      value={draft.description}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                      placeholder="Describe craftsmanship, brands stocked, tailoring services..."
                      className="mt-1 w-full border border-slate-300 p-3 text-sm focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Address</label>
                      <input
                        type="text"
                        value={draft.address}
                        onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                        className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Opening Hours
                      </label>
                      <input
                        type="text"
                        value={draft.openingHours}
                        onChange={(e) => setDraft({ ...draft, openingHours: e.target.value })}
                        className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Google Maps Link
                    </label>
                    <input
                      type="url"
                      value={draft.googleMapsUrl}
                      onChange={(e) => setDraft({ ...draft, googleMapsUrl: e.target.value })}
                      placeholder="https://maps.google.com/?q=..."
                      className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-6 border-t border-slate-200 pt-4">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800">
                      <input
                        type="checkbox"
                        checked={draft.isPublished}
                        onChange={(e) => setDraft({ ...draft, isPublished: e.target.checked })}
                        className="h-4 w-4"
                      />
                      <span>Published in Directory</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800">
                      <input
                        type="checkbox"
                        checked={draft.hasActiveOffer}
                        onChange={(e) => setDraft({ ...draft, hasActiveOffer: e.target.checked })}
                        className="h-4 w-4"
                      />
                      <span>Highlight Active Offer</span>
                    </label>
                  </div>

                  {draft.hasActiveOffer && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Promotional Offer Headline
                      </label>
                      <input
                        type="text"
                        value={draft.offerHeadline}
                        onChange={(e) => setDraft({ ...draft, offerHeadline: e.target.value })}
                        placeholder="e.g., Festive Edit — Flat 15% Off on Orders Above ₹4,999"
                        className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Google Sheet Linker & Verifier */}
                <div className="space-y-5 xl:col-span-5">
                  <div className="border border-slate-200 bg-white p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-slate-900">
                        Per-Business Google Sheet
                      </h2>
                      <button
                        type="button"
                        onClick={() => setGuideOpen(true)}
                        className="text-xs font-medium text-slate-600 underline underline-offset-4"
                      >
                        Sheet Format
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-500">
                      Paste the shop owner&apos;s Google Sheet ID (or full spreadsheet URL). Share the Sheet as &quot;Anyone with the link can view&quot; so live inventory syncs cleanly.
                    </p>

                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Google Sheet ID or URL
                      </label>
                      <input
                        type="text"
                        value={draft.googleSheetId}
                        onChange={(e) => setDraft({ ...draft, googleSheetId: e.target.value })}
                        placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                        className="mt-1 h-10 w-full border border-slate-300 font-mono px-3 text-xs focus:border-slate-900 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Tab Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={draft.sheetTabName}
                        onChange={(e) => setDraft({ ...draft, sheetTabName: e.target.value })}
                        placeholder="Sheet1 or Inventory"
                        className="mt-1 h-10 w-full border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={verifyingSheet}
                      onClick={handleVerifySheet}
                      className="flex min-h-[40px] w-full items-center justify-center gap-2 border border-slate-900 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{verifyingSheet ? 'Verifying Sheet...' : 'Verify Sheet Connection'}</span>
                    </button>

                    {sheetResult && (
                      <div className="border border-slate-200 bg-slate-50 p-4 text-xs space-y-3">
                        <div className="grid grid-cols-4 gap-2 text-center">
                          <div className="border border-slate-200 bg-white p-2">
                            <div className="font-mono text-sm font-bold tabular-nums">
                              {sheetResult.counts.totalRows}
                            </div>
                            <div className="text-[11px] text-slate-500">Rows</div>
                          </div>
                          <div className="border border-slate-200 bg-white p-2">
                            <div className="font-mono text-sm font-bold tabular-nums">
                              {sheetResult.counts.products}
                            </div>
                            <div className="text-[11px] text-slate-500">Products</div>
                          </div>
                          <div className="border border-slate-200 bg-white p-2">
                            <div className="font-mono text-sm font-bold tabular-nums">
                              {sheetResult.counts.info}
                            </div>
                            <div className="text-[11px] text-slate-500">Info</div>
                          </div>
                          <div className="border border-slate-200 bg-white p-2">
                            <div className="font-mono text-sm font-bold tabular-nums">
                              {sheetResult.counts.offers}
                            </div>
                            <div className="text-[11px] text-slate-500">Offers</div>
                          </div>
                        </div>

                        {sheetResult.columnsFound.length > 0 && (
                          <div>
                            <span className="font-semibold text-slate-700">Columns detected: </span>
                            <span className="font-mono text-slate-600">
                              {sheetResult.columnsFound.join(', ')}
                            </span>
                          </div>
                        )}

                        {sheetResult.warnings.length > 0 && (
                          <div className="text-amber-800">
                            {sheetResult.warnings.map((w, i) => (
                              <p key={i}>• {w}</p>
                            ))}
                          </div>
                        )}

                        {sheetResult.products.length > 0 && (
                          <div className="border-t border-slate-200 pt-2">
                            <p className="mb-1 font-semibold text-slate-700">Sample Parsed Items:</p>
                            {sheetResult.products.slice(0, 3).map((item) => (
                              <div key={item.item_id} className="flex justify-between py-0.5">
                                <span className="truncate pr-2">{item.title}</span>
                                <span className="shrink-0 font-mono tabular-nums">
                                  {item.priceDisplay}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {selectedId !== 'new' && (
                    <div className="border border-red-200 bg-white p-5">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-red-700">
                        Danger Zone
                      </h3>
                      {!confirmDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          className="mt-3 inline-flex items-center gap-1.5 border border-red-300 px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Business</span>
                        </button>
                      ) : (
                        <div className="mt-3 space-y-2">
                          <p className="text-xs text-slate-600">
                            Confirm removing <strong>{draft.name}</strong> from Firestore?
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={deleting}
                              onClick={handleDelete}
                              className="bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                            >
                              {deleting ? 'Deleting...' : 'Yes, Delete'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(false)}
                              className="border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'design' && (
              <div className="space-y-6">
                <div className="border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        3,375-Permutation Website Design Engine
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Combination #{getPermutationNumber(draft.layoutId, draft.fontId, draft.themeId)} of 3,375 ·{' '}
                        {isCurrentComboUnique
                          ? 'Unique across all stores'
                          : 'Already used by another store'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRandomizeUniqueCombo}
                      className="inline-flex min-h-[40px] items-center gap-2 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      <span>Randomize Unique Combo</span>
                    </button>
                  </div>

                  <div className="mt-5 grid gap-5 md:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        1. Page Layout (1–15)
                      </label>
                      <select
                        value={draft.layoutId}
                        onChange={(e) => setDraft({ ...draft, layoutId: Number(e.target.value) })}
                        className="mt-1.5 h-10 w-full border border-slate-300 bg-white px-3 text-sm focus:border-slate-900 focus:outline-none"
                      >
                        {LAYOUT_DEFINITIONS.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.id}. {l.name}
                          </option>
                        ))}
                      </select>
                      <p className="mt-1.5 text-xs text-slate-500">
                        {LAYOUT_DEFINITIONS.find((l) => l.id === draft.layoutId)?.summary}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        2. Font Pairing (1–15)
                      </label>
                      <select
                        value={draft.fontId}
                        onChange={(e) => setDraft({ ...draft, fontId: Number(e.target.value) })}
                        className="mt-1.5 h-10 w-full border border-slate-300 bg-white px-3 text-sm focus:border-slate-900 focus:outline-none"
                      >
                        {FONT_PAIRINGS.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.id}. {f.name} ({f.vibe})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        3. Color Theme (1–15)
                      </label>
                      <select
                        value={draft.themeId}
                        onChange={(e) => setDraft({ ...draft, themeId: Number(e.target.value) })}
                        className="mt-1.5 h-10 w-full border border-slate-300 bg-white px-3 text-sm focus:border-slate-900 focus:outline-none"
                      >
                        {COLOR_THEMES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.id}. {t.name}
                          </option>
                        ))}
                      </select>
                      <div className="mt-2 flex items-center gap-1.5">
                        {(() => {
                          const t = COLOR_THEMES.find((c) => c.id === draft.themeId) || COLOR_THEMES[0];
                          return (
                            <>
                              <span className="h-5 w-5 border border-slate-300" style={{ backgroundColor: t.bg }} title="Background" />
                              <span className="h-5 w-5 border border-slate-300" style={{ backgroundColor: t.surfaceAlt }} title="Surface" />
                              <span className="h-5 w-5 border border-slate-300" style={{ backgroundColor: t.accent }} title="Accent" />
                              <span className="h-5 w-5 border border-slate-300" style={{ backgroundColor: t.text }} title="Ink" />
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Website Preview */}
                <div className="border border-slate-300 bg-white">
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-2 text-xs text-slate-600">
                    <span className="font-medium">Live Website Preview</span>
                    <span className="font-mono">/biz/{draft.slug || 'sample-local-store'}</span>
                  </div>
                  <div className="max-h-[680px] overflow-y-auto">
                    <MicrositeRenderer
                      business={previewBusiness}
                      infoRows={previewInfo}
                      offerRows={previewOffers}
                      products={previewProducts}
                      isPreview
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'media' && (
              <div className="space-y-6 border border-slate-200 bg-white p-6">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Admin Media Uploader (Firebase Storage + URL Fallback)
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Upload store hero images, logos, and offer banners directly to Firebase Storage, or paste an image URL if Storage is not enabled yet.
                  </p>
                  {uploadNotice && (
                    <p className="mt-3 border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                      {uploadNotice}
                    </p>
                  )}
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                  {(
                    [
                      { key: 'hero', label: 'Hero Banner (16:9)', field: 'heroImageUrl' },
                      { key: 'logo', label: 'Store Logo (1:1)', field: 'logoUrl' },
                      { key: 'offer', label: 'Offer Banner', field: 'offerBannerUrl' },
                    ] as const
                  ).map((slot) => {
                    const currentVal = draft[slot.field];
                    const safePreview = sanitizeImageSrc(currentVal);
                    const isUploading = uploadingSlot === slot.key;

                    return (
                      <div key={slot.key} className="space-y-3 border border-slate-200 p-4">
                        <div className="text-xs font-semibold text-slate-800">{slot.label}</div>
                        <div className="aspect-[16/10] w-full overflow-hidden border border-slate-200 bg-slate-50">
                          {safePreview ? (
                            <img
                              src={safePreview}
                              alt={slot.label}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-slate-400">
                              No image set
                            </div>
                          )}
                        </div>

                        <label className="flex min-h-[38px] cursor-pointer items-center justify-center gap-2 border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100">
                          <Upload className="h-3.5 w-3.5" />
                          <span>
                            {isUploading ? `Uploading ${uploadProgress}%` : 'Upload File'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => handleMediaFileUpload(slot.key, e.target.files?.[0])}
                          />
                        </label>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-500">
                            Or Image URL
                          </label>
                          <input
                            type="text"
                            value={currentVal}
                            onChange={(e) =>
                              setDraft({ ...draft, [slot.field]: e.target.value })
                            }
                            placeholder="https://... or /src/assets/..."
                            className="mt-1 h-9 w-full border border-slate-300 px-2.5 text-xs focus:border-slate-900 focus:outline-none"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      <SetupGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
