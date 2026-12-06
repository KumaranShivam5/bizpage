import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import {
  ensureGoogleFontLoaded,
  getColorTheme,
  getFontPairing,
  getLayoutDef,
  getPermutationNumber,
} from '../design-engine/config';
import {
  BusinessRecord,
  CatalogActionConfig,
  ProductItem,
  SheetInfoRow,
  SheetOfferRow,
} from '../types/directory';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  sanitizeExternalUrl,
  sanitizeImageSrc,
} from '../utils/formatting';
import { ProductCard } from './ProductCard';

interface MicrositeRendererProps {
  business: BusinessRecord;
  infoRows: SheetInfoRow[];
  offerRows: SheetOfferRow[];
  products: ProductItem[];
  loadingSheet?: boolean;
  sheetError?: string | null;
  isPreview?: boolean;
  onBackToDirectory?: () => void;
}

export function MicrositeRenderer({
  business,
  infoRows,
  offerRows,
  products,
  loadingSheet = false,
  sheetError = null,
  isPreview = false,
  onBackToDirectory,
}: MicrositeRendererProps) {
  const layout = getLayoutDef(business.layoutId);
  const font = getFontPairing(business.fontId);
  const theme = getColorTheme(business.themeId);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [activeTab, setActiveTab] = useState<'catalog' | 'about'>('catalog');
  const [inquiryItem, setInquiryItem] = useState<ProductItem | null>(null);
  const [inquiryNote, setInquiryNote] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [logoImgFailed, setLogoImgFailed] = useState(false);
  const [offerImgFailed, setOfferImgFailed] = useState(false);

  useEffect(() => {
    ensureGoogleFontLoaded(business.fontId);
  }, [business.fontId]);

  useEffect(() => {
    setHeroImgFailed(false);
    setLogoImgFailed(false);
    setOfferImgFailed(false);
  }, [business.heroImageUrl, business.logoUrl, business.offerBannerUrl]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (inStockOnly && !item.inStock) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, inStockOnly, searchQuery]);

  const safeHeroUrl = sanitizeImageSrc(business.heroImageUrl);
  const safeLogoUrl = sanitizeImageSrc(business.logoUrl);
  const safeOfferBannerUrl = sanitizeImageSrc(business.offerBannerUrl);
  const safeMapsUrl = sanitizeExternalUrl(business.googleMapsUrl);
  const telUrl = buildTelUrl(business.phoneNumber || business.whatsappNumber);
  const storeWhatsAppUrl = buildWhatsAppUrl(
    business.whatsappNumber,
    `Hi ${business.name}, I found your storefront on AgarwalDial and would like to inquire.`
  );

  const spotlightProduct = products.find((p) => p.inStock) || products[0] || null;
  const activeOfferHeadline =
    business.offerHeadline || (offerRows[0]?.title ?? '');
  const activeOfferDetails = offerRows[0]?.description || '';
  const showOfferSection = Boolean(
    business.hasActiveOffer || activeOfferHeadline || offerRows.length > 0
  );

  const actionConfig: CatalogActionConfig = {
    mode: 'whatsapp-inquiry',
    label: 'Inquire on WhatsApp',
    onAction: (item) => {
      setInquiryItem(item);
      setInquiryNote('');
      setCopiedMsg(false);
    },
  };

  const permutationNum = getPermutationNumber(
    business.layoutId,
    business.fontId,
    business.themeId
  );

  const renderHeroVisual = (className = 'aspect-[16/9] w-full') => {
    if (safeHeroUrl && !heroImgFailed) {
      return (
        <div
          className={`relative overflow-hidden ${className}`}
          style={{ backgroundColor: theme.surfaceAlt }}
        >
          <img
            src={safeHeroUrl}
            alt={`${business.name} storefront`}
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="h-full w-full object-cover"
          />
        </div>
      );
    }
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden p-8 text-center ${className}`}
        style={{
          backgroundColor: theme.surfaceAlt,
          backgroundImage: `radial-gradient(circle at 20% 20%, ${theme.accent}22, transparent 60%)`,
        }}
      >
        <Store className="mb-3 h-10 w-10" style={{ color: theme.accent }} strokeWidth={1.4} />
        <span className="text-sm font-medium" style={{ color: theme.muted }}>
          {business.category} · {business.locality}
        </span>
      </div>
    );
  };

  const renderPrimaryCtas = (onDarkHero = false) => {
    const primaryBg = onDarkHero ? '#FFFFFF' : theme.accent;
    const primaryFg = onDarkHero ? '#18181B' : theme.accentText;
    const outlineBorder = onDarkHero ? 'rgba(255,255,255,0.45)' : theme.border;
    const outlineText = onDarkHero ? '#FFFFFF' : theme.text;

    return (
      <div className="flex flex-wrap items-center gap-3">
        {storeWhatsAppUrl && (
          <a
            href={storeWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-2 px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90"
            style={{ backgroundColor: primaryBg, color: primaryFg }}
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp Inquiry</span>
          </a>
        )}
        {telUrl && (
          <a
            href={telUrl}
            className="inline-flex min-h-[42px] items-center gap-2 border px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-80"
            style={{ borderColor: outlineBorder, color: outlineText }}
          >
            <Phone className="h-4 w-4" />
            <span>Call Store</span>
          </a>
        )}
        {safeMapsUrl && (
          <a
            href={safeMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-2 border px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-80"
            style={{ borderColor: outlineBorder, color: outlineText }}
          >
            <MapPin className="h-4 w-4" />
            <span>Directions</span>
          </a>
        )}
      </div>
    );
  };

  const renderBrandHeader = () => (
    <header
      className="border-b px-5 py-4 sm:px-8"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6">
        <div className="flex min-w-0 items-center gap-3">
          {safeLogoUrl && !logoImgFailed ? (
            <img
              src={safeLogoUrl}
              alt={`${business.name} logo`}
              referrerPolicy="no-referrer"
              onError={() => setLogoImgFailed(true)}
              className="h-9 w-9 shrink-0 object-cover border"
              style={{ borderColor: theme.border }}
            />
          ) : (
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center border text-sm font-bold"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
                color: theme.accent,
                fontFamily: font.displayFont,
              }}
            >
              {business.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <span
            className="truncate text-lg font-semibold tracking-tight whitespace-nowrap"
            style={{ fontFamily: font.displayFont, color: theme.text }}
          >
            {business.name}
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm" style={{ color: theme.muted }}>
          {showOfferSection && (
            <a href="#offers" className="hover:underline whitespace-nowrap shrink-0">
              Offers
            </a>
          )}
          <a href="#catalog" className="hover:underline whitespace-nowrap shrink-0">
            Catalog
          </a>
          <a href="#about" className="hover:underline whitespace-nowrap shrink-0">
            About
          </a>
          <a href="#location" className="hover:underline whitespace-nowrap shrink-0">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {!isPreview && onBackToDirectory && (
            <button
              type="button"
              onClick={onBackToDirectory}
              className="inline-flex min-h-[40px] items-center gap-1.5 border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
              style={{ borderColor: theme.border, color: theme.text }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Directory</span>
            </button>
          )}
          {isPreview && (
            <span className="text-xs font-mono tabular-nums whitespace-nowrap" style={{ color: theme.muted }}>
              Design #{permutationNum} / 3,375
            </span>
          )}
        </div>
      </div>
    </header>
  );

  const renderOffersSection = () => {
    if (!showOfferSection) return null;
    return (
      <section id="offers" className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
        <div
          className="grid overflow-hidden border md:grid-cols-12"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <div className={`flex flex-col justify-center p-6 sm:p-8 ${safeOfferBannerUrl && !offerImgFailed ? 'md:col-span-8' : 'md:col-span-12'}`}>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide uppercase" style={{ color: theme.accent }}>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Active Store Offer</span>
            </div>
            <h2
              className="mt-2 text-xl font-semibold leading-snug sm:text-2xl"
              style={{ fontFamily: font.displayFont, color: theme.text }}
            >
              {activeOfferHeadline || 'Special In-Store Promotion'}
            </h2>
            {activeOfferDetails && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: theme.muted }}>
                {activeOfferDetails}
              </p>
            )}
            {offerRows.length > 1 && (
              <ul className="mt-4 space-y-1.5 border-t pt-3 text-sm" style={{ borderColor: theme.border, color: theme.text }}>
                {offerRows.slice(1).map((row, idx) => (
                  <li key={idx}>
                    <span className="font-medium">{row.title}</span>
                    {row.description ? <span style={{ color: theme.muted }}> — {row.description}</span> : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {safeOfferBannerUrl && !offerImgFailed && (
            <div className="md:col-span-4">
              <img
                src={safeOfferBannerUrl}
                alt={activeOfferHeadline || 'Promotional offer'}
                referrerPolicy="no-referrer"
                onError={() => setOfferImgFailed(true)}
                className="h-full max-h-56 w-full object-cover md:max-h-full"
              />
            </div>
          )}
        </div>
      </section>
    );
  };

  const renderHeroSection = () => {
    switch (layout.heroStyle) {
      case 'fullbleed':
        return (
          <section className="relative overflow-hidden border-b" style={{ borderColor: theme.border }}>
            <div className="relative min-h-[420px] sm:min-h-[480px]">
              <div className="absolute inset-0">{renderHeroVisual('h-full w-full')}</div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/25" />
              <div className="relative z-10 mx-auto flex min-h-[420px] max-w-6xl flex-col justify-end px-5 py-12 text-white sm:min-h-[480px] sm:px-8">
                <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
                  <span>{business.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{business.locality}</span>
                </div>
                <h1
                  className="mt-2 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl"
                  style={{ fontFamily: font.displayFont }}
                >
                  {business.name}
                </h1>
                {business.tagline && (
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
                    {business.tagline}
                  </p>
                )}
                <div className="mt-6">{renderPrimaryCtas(true)}</div>
              </div>
            </div>
          </section>
        );

      case 'minimal-card':
        return (
          <section className="mx-auto max-w-4xl px-5 pt-10 sm:px-8">
            <div
              className="border p-6 text-center sm:p-10"
              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
            >
              <div className="flex items-center justify-center gap-2 text-xs" style={{ color: theme.muted }}>
                <span>{business.category}</span>
                <span aria-hidden="true">·</span>
                <span>{business.locality}</span>
              </div>
              <h1
                className="mx-auto mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-5xl"
                style={{ fontFamily: font.displayFont, color: theme.text }}
              >
                {business.name}
              </h1>
              {business.tagline && (
                <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed" style={{ color: theme.muted }}>
                  {business.tagline}
                </p>
              )}
              <div className="mt-6 flex justify-center">{renderPrimaryCtas(false)}</div>
              <div className="mt-8 border" style={{ borderColor: theme.border }}>
                {renderHeroVisual('aspect-[16/9] w-full')}
              </div>
            </div>
          </section>
        );

      case 'asymmetric':
        return (
          <section className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
            <div className="grid items-stretch gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-between py-2 lg:col-span-5">
                <div>
                  <div className="text-xs font-medium" style={{ color: theme.accent }}>
                    {business.category} · {business.locality}
                  </div>
                  <h1
                    className="mt-3 text-4xl font-bold leading-[1.1] sm:text-5xl"
                    style={{ fontFamily: font.displayFont, color: theme.text }}
                  >
                    {business.name}
                  </h1>
                  {business.tagline && (
                    <p className="mt-4 text-base leading-relaxed" style={{ color: theme.muted }}>
                      {business.tagline}
                    </p>
                  )}
                </div>
                <div className="mt-8 border-t pt-6" style={{ borderColor: theme.border }}>
                  {renderPrimaryCtas(false)}
                </div>
              </div>
              <div className="border lg:col-span-7" style={{ borderColor: theme.border }}>
                {renderHeroVisual('aspect-[16/10] w-full lg:h-full')}
              </div>
            </div>
          </section>
        );

      case 'lookbook':
        return (
          <section className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
            <div className="border-b pb-8" style={{ borderColor: theme.border }}>
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h1
                  className="text-4xl font-bold leading-none sm:text-6xl"
                  style={{ fontFamily: font.displayFont, color: theme.text }}
                >
                  {business.name}
                </h1>
                <span className="text-sm" style={{ color: theme.muted }}>
                  {business.category} · {business.locality}
                </span>
              </div>
              {business.tagline && (
                <p className="mt-4 max-w-2xl text-base leading-relaxed sm:text-lg" style={{ color: theme.muted }}>
                  {business.tagline}
                </p>
              )}
              <div className="mt-6">{renderPrimaryCtas(false)}</div>
            </div>
            <div className="mt-6 border" style={{ borderColor: theme.border }}>
              {renderHeroVisual('aspect-[16/8] w-full')}
            </div>
          </section>
        );

      case 'compact':
        return (
          <section className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
            <div
              className="grid items-center gap-6 border p-6 lg:grid-cols-12"
              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
            >
              <div className="lg:col-span-8">
                <div className="text-xs" style={{ color: theme.muted }}>
                  {business.category} · {business.locality}
                </div>
                <h1
                  className="mt-1.5 text-2xl font-bold sm:text-3xl"
                  style={{ fontFamily: font.displayFont, color: theme.text }}
                >
                  {business.name}
                </h1>
                {business.tagline && (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: theme.muted }}>
                    {business.tagline}
                  </p>
                )}
                <div className="mt-4">{renderPrimaryCtas(false)}</div>
              </div>
              <div className="border lg:col-span-4" style={{ borderColor: theme.border }}>
                {renderHeroVisual('aspect-[16/10] w-full')}
              </div>
            </div>
          </section>
        );

      case 'framed':
        return (
          <section className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
            <div
              className="border-2 p-4 sm:p-8"
              style={{ borderColor: theme.text, backgroundColor: theme.surface }}
            >
              <div className="grid items-stretch gap-8 lg:grid-cols-12">
                <div className="border lg:col-span-6" style={{ borderColor: theme.border }}>
                  {renderHeroVisual('aspect-[4/3] w-full lg:h-full')}
                </div>
                <div className="flex flex-col justify-center lg:col-span-6">
                  <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: theme.accent }}>
                    {business.locality}
                  </span>
                  <h1
                    className="mt-2 text-3xl font-bold leading-tight sm:text-4xl"
                    style={{ fontFamily: font.displayFont, color: theme.text }}
                  >
                    {business.name}
                  </h1>
                  <p className="mt-1 text-sm font-medium" style={{ color: theme.muted }}>
                    {business.category}
                  </p>
                  {business.tagline && (
                    <p className="mt-4 text-base leading-relaxed" style={{ color: theme.muted }}>
                      {business.tagline}
                    </p>
                  )}
                  <div className="mt-6">{renderPrimaryCtas(false)}</div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'spotlight':
        return (
          <section className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
            <div className="grid items-stretch gap-6 lg:grid-cols-12">
              <div
                className="flex flex-col justify-between border p-6 sm:p-8 lg:col-span-8"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}
              >
                <div>
                  <div className="text-xs" style={{ color: theme.muted }}>
                    {business.category} · {business.locality}
                  </div>
                  <h1
                    className="mt-2 text-3xl font-bold leading-tight sm:text-5xl"
                    style={{ fontFamily: font.displayFont, color: theme.text }}
                  >
                    {business.name}
                  </h1>
                  {business.tagline && (
                    <p className="mt-3 max-w-xl text-base leading-relaxed" style={{ color: theme.muted }}>
                      {business.tagline}
                    </p>
                  )}
                  <div className="mt-6">{renderPrimaryCtas(false)}</div>
                </div>
                <div className="mt-6 border" style={{ borderColor: theme.border }}>
                  {renderHeroVisual('aspect-[16/8] w-full')}
                </div>
              </div>

              <div className="flex flex-col justify-between lg:col-span-4">
                {spotlightProduct ? (
                  <div className="flex h-full flex-col justify-between">
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: theme.accent }}>
                      Featured Piece
                    </div>
                    <ProductCard
                      item={spotlightProduct}
                      theme={theme}
                      variant="grid"
                      actionConfig={actionConfig}
                    />
                  </div>
                ) : (
                  <div
                    className="flex h-full items-center justify-center border p-6 text-sm"
                    style={{ borderColor: theme.border, color: theme.muted }}
                  >
                    Live inventory synced from Google Sheets.
                  </div>
                )}
              </div>
            </div>
          </section>
        );

      case 'poster':
        return (
          <section className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
            <div
              className="border p-6 sm:p-10"
              style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
            >
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: theme.accent }}>
                    {business.category} · {business.locality}
                  </p>
                  <h1
                    className="mt-3 text-4xl font-bold leading-[1.08] sm:text-5xl"
                    style={{ fontFamily: font.displayFont, color: theme.text }}
                  >
                    {business.name}
                  </h1>
                  {business.tagline && (
                    <p className="mt-4 max-w-xl text-base leading-relaxed" style={{ color: theme.muted }}>
                      {business.tagline}
                    </p>
                  )}
                  <div className="mt-6">{renderPrimaryCtas(false)}</div>
                </div>
                <div className="border lg:col-span-5" style={{ borderColor: theme.border }}>
                  {renderHeroVisual('aspect-[4/3] w-full')}
                </div>
              </div>
            </div>
          </section>
        );

      case 'split-reverse':
        return (
          <section className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
            <div
              className="grid items-stretch border lg:grid-cols-12"
              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
            >
              <div className="border-b lg:col-span-6 lg:border-r lg:border-b-0" style={{ borderColor: theme.border }}>
                {renderHeroVisual('aspect-[4/3] w-full lg:h-full')}
              </div>
              <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6">
                <div>
                  <div className="text-xs font-medium" style={{ color: theme.accent }}>
                    {business.category} · {business.locality}
                  </div>
                  <h1
                    className="mt-3 text-3xl font-bold leading-tight sm:text-5xl"
                    style={{ fontFamily: font.displayFont, color: theme.text }}
                  >
                    {business.name}
                  </h1>
                  {business.tagline && (
                    <p className="mt-4 text-base leading-relaxed" style={{ color: theme.muted }}>
                      {business.tagline}
                    </p>
                  )}
                </div>
                <div className="mt-8">{renderPrimaryCtas(false)}</div>
              </div>
            </div>
          </section>
        );

      case 'banner-top':
        return (
          <section className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
            <div className="border" style={{ borderColor: theme.border, backgroundColor: theme.surface }}>
              <div className="border-b" style={{ borderColor: theme.border }}>
                {renderHeroVisual('aspect-[21/8] w-full')}
              </div>
              <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <div className="text-xs font-medium" style={{ color: theme.accent }}>
                    {business.category} · {business.locality}
                  </div>
                  <h1
                    className="mt-1.5 text-3xl font-bold sm:text-4xl"
                    style={{ fontFamily: font.displayFont, color: theme.text }}
                  >
                    {business.name}
                  </h1>
                  {business.tagline && (
                    <p className="mt-2 text-sm leading-relaxed sm:text-base" style={{ color: theme.muted }}>
                      {business.tagline}
                    </p>
                  )}
                </div>
                <div className="shrink-0">{renderPrimaryCtas(false)}</div>
              </div>
            </div>
          </section>
        );

      case 'mosaic-dual':
        return (
          <section className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
            <div className="grid gap-6 lg:grid-cols-12">
              <div
                className="flex flex-col justify-between border p-6 sm:p-8 lg:col-span-5"
                style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: theme.accent }}>
                    {business.locality}
                  </span>
                  <h1
                    className="mt-2 text-3xl font-bold leading-tight sm:text-4xl"
                    style={{ fontFamily: font.displayFont, color: theme.text }}
                  >
                    {business.name}
                  </h1>
                  <p className="mt-1 text-xs font-medium" style={{ color: theme.muted }}>
                    {business.category}
                  </p>
                  {business.tagline && (
                    <p className="mt-4 text-sm leading-relaxed" style={{ color: theme.muted }}>
                      {business.tagline}
                    </p>
                  )}
                </div>
                <div className="mt-6">{renderPrimaryCtas(false)}</div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                <div className="border" style={{ borderColor: theme.border }}>
                  {renderHeroVisual('aspect-[4/5] w-full h-full')}
                </div>
                <div className="flex flex-col justify-between border p-5" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                  {safeOfferBannerUrl && !offerImgFailed ? (
                    <div className="mb-4 aspect-[4/3] overflow-hidden border" style={{ borderColor: theme.border }}>
                      <img
                        src={safeOfferBannerUrl}
                        alt={activeOfferHeadline || business.name}
                        referrerPolicy="no-referrer"
                        onError={() => setOfferImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: theme.accent }}>
                      Store Highlight
                    </div>
                    <p className="mt-2 text-sm font-semibold leading-snug" style={{ color: theme.text }}>
                      {activeOfferHeadline || business.openingHours || 'Walk-ins & WhatsApp orders welcome daily'}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: theme.muted }}>
                      {business.address || business.locality}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'typographic-strip':
        return (
          <section className="border-b px-5 py-10 sm:px-8" style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt }}>
            <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-3xl">
                <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: theme.accent }}>
                  {business.category} · {business.locality}
                </div>
                <h1
                  className="mt-2 text-4xl font-bold leading-[1.06] sm:text-6xl"
                  style={{ fontFamily: font.displayFont, color: theme.text }}
                >
                  {business.name}
                </h1>
                {business.tagline && (
                  <p className="mt-3 max-w-2xl text-base leading-relaxed" style={{ color: theme.muted }}>
                    {business.tagline}
                  </p>
                )}
              </div>
              <div className="shrink-0">{renderPrimaryCtas(false)}</div>
            </div>
          </section>
        );

      case 'story-first':
      case 'split':
      default:
        return (
          <section className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
            <div
              className="grid items-stretch border lg:grid-cols-12"
              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
            >
              <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6">
                <div>
                  <div className="text-xs font-medium" style={{ color: theme.accent }}>
                    {business.category} · {business.locality}
                  </div>
                  <h1
                    className="mt-3 text-3xl font-bold leading-tight sm:text-5xl"
                    style={{ fontFamily: font.displayFont, color: theme.text }}
                  >
                    {business.name}
                  </h1>
                  {business.tagline && (
                    <p className="mt-4 text-base leading-relaxed" style={{ color: theme.muted }}>
                      {business.tagline}
                    </p>
                  )}
                </div>
                <div className="mt-8">{renderPrimaryCtas(false)}</div>
              </div>
              <div className="border-t lg:col-span-6 lg:border-t-0 lg:border-l" style={{ borderColor: theme.border }}>
                {renderHeroVisual('aspect-[4/3] w-full lg:h-full')}
              </div>
            </div>
          </section>
        );
    }
  };

  const renderCatalogSection = () => (
    <section id="catalog" className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <div className="flex flex-col justify-between gap-4 border-b pb-6 md:flex-row md:items-end" style={{ borderColor: theme.border }}>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: theme.accent }}>
            Store Catalog
          </span>
          <h2
            className="mt-1 text-2xl font-semibold sm:text-3xl"
            style={{ fontFamily: font.displayFont, color: theme.text }}
          >
            Curated Pieces & Availability
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: theme.muted }}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items..."
              aria-label="Search store catalog"
              className="min-h-[40px] w-48 border pl-9 pr-3 text-sm focus:outline-none sm:w-56"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => setInStockOnly((v) => !v)}
            className="min-h-[40px] border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
            style={{
              backgroundColor: inStockOnly ? theme.accent : theme.surface,
              borderColor: inStockOnly ? theme.accent : theme.border,
              color: inStockOnly ? theme.accentText : theme.text,
            }}
          >
            {inStockOnly ? 'Showing In-Stock Only' : 'In-Stock Filter'}
          </button>
        </div>
      </div>

      {categories.length > 1 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className="min-h-[38px] border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                style={{
                  backgroundColor: active ? theme.accent : theme.surface,
                  borderColor: active ? theme.accent : theme.border,
                  color: active ? theme.accentText : theme.text,
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {sheetError && (
        <div
          className="mt-6 border p-4 text-sm"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border, color: theme.text }}
        >
          Unable to load live Google Sheet right now: {sheetError}
        </div>
      )}

      {loadingSheet ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse border"
              style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div
          className="mt-8 border p-10 text-center"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <p className="text-base font-medium" style={{ color: theme.text }}>
            No items match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setInStockOnly(false);
            }}
            className="mt-4 border px-4 py-2 text-xs font-medium"
            style={{ borderColor: theme.border, color: theme.text }}
          >
            Reset Catalog Filters
          </button>
        </div>
      ) : layout.catalogStyle === 'list' ? (
        <div className="mt-6 border-t" style={{ borderColor: theme.border }}>
          {filteredProducts.map((item) => (
            <ProductCard
              key={item.item_id}
              item={item}
              theme={theme}
              variant="list"
              actionConfig={actionConfig}
            />
          ))}
        </div>
      ) : layout.catalogStyle === 'carousel' ? (
        <div className="mt-8 flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory">
          {filteredProducts.map((item) => (
            <div key={item.item_id} className="w-[290px] shrink-0 snap-start sm:w-[320px]">
              <ProductCard
                item={item}
                theme={theme}
                variant="grid"
                actionConfig={actionConfig}
              />
            </div>
          ))}
        </div>
      ) : layout.catalogStyle === 'masonry' ? (
        <div className="mt-8 columns-1 gap-6 md:columns-2 lg:columns-3">
          {filteredProducts.map((item) => (
            <ProductCard
              key={item.item_id}
              item={item}
              theme={theme}
              variant="masonry"
              actionConfig={actionConfig}
            />
          ))}
        </div>
      ) : layout.catalogStyle === 'lookbook-2' ? (
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {filteredProducts.map((item) => (
            <ProductCard
              key={item.item_id}
              item={item}
              theme={theme}
              variant="lookbook"
              actionConfig={actionConfig}
            />
          ))}
        </div>
      ) : layout.catalogStyle === 'grid-4' ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((item) => (
            <ProductCard
              key={item.item_id}
              item={item}
              theme={theme}
              variant="grid"
              actionConfig={actionConfig}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((item) => (
            <ProductCard
              key={item.item_id}
              item={item}
              theme={theme}
              variant="grid"
              actionConfig={actionConfig}
            />
          ))}
        </div>
      )}
    </section>
  );

  const renderAboutSection = () => (
    <section id="about" className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <div
        className="grid gap-8 border p-6 sm:p-10 lg:grid-cols-12"
        style={{ backgroundColor: theme.surface, borderColor: theme.border }}
      >
        <div className="lg:col-span-6">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: theme.accent }}>
            About the Store
          </span>
          <h2
            className="mt-2 text-2xl font-semibold sm:text-3xl"
            style={{ fontFamily: font.displayFont, color: theme.text }}
          >
            Craft, Craftsmanship & Story
          </h2>
          <p className="mt-4 text-sm leading-relaxed sm:text-base" style={{ color: theme.muted }}>
            {business.description ||
              `${business.name} brings curated ${business.category.toLowerCase()} selections to ${business.locality}. Connect directly with our store team on WhatsApp for sizing, custom orders, and availability.`}
          </p>
        </div>

        <div className="space-y-4 lg:col-span-6">
          {infoRows.length > 0 ? (
            infoRows.map((info, idx) => (
              <div
                key={idx}
                className="border p-4"
                style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
              >
                <h3 className="text-sm font-semibold" style={{ color: theme.text }}>
                  {info.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: theme.muted }}>
                  {info.description}
                </p>
              </div>
            ))
          ) : (
            <div
              className="border p-4"
              style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
            >
              <h3 className="text-sm font-semibold" style={{ color: theme.text }}>
                Direct Store Assistance
              </h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: theme.muted }}>
                Message us on WhatsApp for real-time stock checks, video try-ons, and same-day neighborhood pickup.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );

  const renderContactSection = () => (
    <section id="location" className="mx-auto max-w-6xl px-5 pb-14 pt-4 sm:px-8">
      <div
        className="grid gap-6 border p-6 sm:p-10 md:grid-cols-3"
        style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide" style={{ color: theme.accent }}>
            <MapPin className="h-3.5 w-3.5" />
            <span>Address</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: theme.text }}>
            {business.address || business.locality}
          </p>
          {safeMapsUrl && (
            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4"
              style={{ color: theme.accent }}
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide" style={{ color: theme.accent }}>
            <Clock className="h-3.5 w-3.5" />
            <span>Opening Hours</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: theme.text }}>
            {business.openingHours || 'Open Daily · 10:30 AM – 8:30 PM'}
          </p>
          {business.phoneNumber && (
            <p className="mt-2 text-xs tabular-nums" style={{ color: theme.muted }}>
              Phone: {business.phoneNumber}
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide" style={{ color: theme.accent }}>
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Direct WhatsApp</span>
            </div>
            <p className="mt-2 text-sm tabular-nums" style={{ color: theme.text }}>
              {business.whatsappNumber}
            </p>
          </div>
          {storeWhatsAppUrl && (
            <a
              href={storeWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-opacity hover:opacity-90"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              <MessageCircle className="h-4 w-4" />
              <span>Message Store on WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );

  const renderLayoutBody = () => {
    if (layout.heroStyle === 'sticky-sidebar') {
      return (
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div
              className="border p-6 lg:sticky lg:top-6"
              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
            >
              <div className="border" style={{ borderColor: theme.border }}>
                {renderHeroVisual('aspect-[4/3] w-full')}
              </div>
              <div className="mt-5 text-xs font-medium" style={{ color: theme.accent }}>
                {business.category} · {business.locality}
              </div>
              <h1
                className="mt-1.5 text-2xl font-bold sm:text-3xl"
                style={{ fontFamily: font.displayFont, color: theme.text }}
              >
                {business.name}
              </h1>
              {business.tagline && (
                <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.muted }}>
                  {business.tagline}
                </p>
              )}
              <div className="mt-5">{renderPrimaryCtas(false)}</div>
              <div className="mt-6 space-y-2 border-t pt-4 text-xs" style={{ borderColor: theme.border, color: theme.muted }}>
                <p>{business.address || business.locality}</p>
                <p>{business.openingHours || 'Open Daily · 10:30 AM – 8:30 PM'}</p>
              </div>
            </div>
          </aside>

          <div className="min-w-0 lg:col-span-8">
            {showOfferSection && (
              <div className="mb-8">
                <div
                  className="border p-6"
                  style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
                >
                  <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: theme.accent }}>
                    Active Store Offer
                  </span>
                  <h2
                    className="mt-1 text-xl font-semibold"
                    style={{ fontFamily: font.displayFont, color: theme.text }}
                  >
                    {activeOfferHeadline || 'Special In-Store Offer'}
                  </h2>
                  {activeOfferDetails && (
                    <p className="mt-1.5 text-sm" style={{ color: theme.muted }}>
                      {activeOfferDetails}
                    </p>
                  )}
                </div>
              </div>
            )}
            <div className="[&>section]:px-0 [&>section]:py-0">{renderCatalogSection()}</div>
            <div className="mt-10 [&>section]:px-0 [&>section]:py-0">{renderAboutSection()}</div>
          </div>
        </div>
      );
    }

    if (layout.heroStyle === 'compact') {
      return (
        <>
          {renderHeroSection()}
          {renderCatalogSection()}
          {renderOffersSection()}
          {renderAboutSection()}
          {renderContactSection()}
        </>
      );
    }

    if (layout.heroStyle === 'poster') {
      return (
        <>
          {renderOffersSection()}
          {renderHeroSection()}
          <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
            <div className="inline-flex border" style={{ borderColor: theme.border, backgroundColor: theme.surface }}>
              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className="px-5 py-2.5 text-xs font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: activeTab === 'catalog' ? theme.accent : 'transparent',
                  color: activeTab === 'catalog' ? theme.accentText : theme.text,
                }}
              >
                Product Catalog ({products.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('about')}
                className="px-5 py-2.5 text-xs font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: activeTab === 'about' ? theme.accent : 'transparent',
                  color: activeTab === 'about' ? theme.accentText : theme.text,
                }}
              >
                About & Highlights
              </button>
            </div>
          </div>
          {activeTab === 'catalog' ? renderCatalogSection() : renderAboutSection()}
          {renderContactSection()}
        </>
      );
    }

    if (layout.heroStyle === 'story-first') {
      return (
        <>
          {renderHeroSection()}
          {renderAboutSection()}
          {renderOffersSection()}
          {renderCatalogSection()}
          {renderContactSection()}
        </>
      );
    }

    if (layout.heroStyle === 'typographic-strip') {
      return (
        <>
          {renderHeroSection()}
          {renderCatalogSection()}
          {renderOffersSection()}
          {renderAboutSection()}
          {renderContactSection()}
        </>
      );
    }

    return (
      <>
        {renderHeroSection()}
        {renderOffersSection()}
        {renderCatalogSection()}
        {renderAboutSection()}
        {renderContactSection()}
      </>
    );
  };

  const fullInquiryMessage = inquiryItem
    ? `Hi ${business.name}, I saw "${inquiryItem.title}" (${inquiryItem.priceDisplay}) on AgarwalDial.${
        inquiryNote.trim() ? ` Note: ${inquiryNote.trim()}` : ' Is it currently available?'
      }`
    : '';

  const itemWhatsAppHref = inquiryItem
    ? buildWhatsAppUrl(business.whatsappNumber, fullInquiryMessage)
    : '';

  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: font.bodyFont,
      }}
    >
      {renderBrandHeader()}
      <main>{renderLayoutBody()}</main>

      <footer
        className="border-t px-5 py-8 text-xs sm:px-8"
        style={{ borderColor: theme.border, color: theme.muted }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <span>
            © {new Date().getFullYear()} {business.name} · {business.locality}
          </span>
          {!isPreview && onBackToDirectory && (
            <button
              type="button"
              onClick={onBackToDirectory}
              className="underline underline-offset-4 hover:opacity-80"
            >
              Explore more local stores on AgarwalDial
            </button>
          )}
        </div>
      </footer>

      {inquiryItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-inquiry-title"
        >
          <div
            className="w-full max-w-md border p-6"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              color: theme.text,
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: theme.accent }}>
                  WhatsApp Product Inquiry
                </span>
                <h3
                  id="wa-inquiry-title"
                  className="mt-1 text-lg font-semibold"
                  style={{ fontFamily: font.displayFont }}
                >
                  {inquiryItem.title}
                </h3>
                <p className="mt-0.5 text-sm font-semibold tabular-nums" style={{ color: theme.muted }}>
                  {inquiryItem.priceDisplay} · {inquiryItem.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInquiryItem(null)}
                aria-label="Close inquiry dialog"
                className="flex h-9 w-9 items-center justify-center border"
                style={{ borderColor: theme.border }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium" style={{ color: theme.muted }}>
                Optional size, color, or pickup question
              </label>
              <input
                type="text"
                value={inquiryNote}
                onChange={(e) => setInquiryNote(e.target.value)}
                placeholder="e.g., Available in Size M / ready for pickup today?"
                className="mt-1.5 w-full border px-3 py-2 text-sm focus:outline-none"
                style={{
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.text,
                }}
              />
            </div>

            <div
              className="mt-4 border p-3 text-xs leading-relaxed"
              style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border, color: theme.muted }}
            >
              {fullInquiryMessage}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(fullInquiryMessage).then(() => {
                    setCopiedMsg(true);
                    setTimeout(() => setCopiedMsg(false), 1800);
                  }).catch(() => {});
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 border px-3.5 py-2 text-xs font-medium"
                style={{ borderColor: theme.border, color: theme.text }}
              >
                {copiedMsg ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedMsg ? 'Copied' : 'Copy Text'}</span>
              </button>

              {itemWhatsAppHref && (
                <a
                  href={itemWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 px-4 py-2 text-xs font-semibold"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Open WhatsApp Chat</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
