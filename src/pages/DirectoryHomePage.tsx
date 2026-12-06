import { useMemo, useState } from 'react';
import { ArrowUpRight, MapPin, Search, Sparkles, Store } from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { SetupGuideModal } from '../components/SetupGuideModal';
import { sanitizeImageSrc } from '../utils/formatting';

interface DirectoryHomePageProps {
  onNavigate: (path: string) => void;
}

export function DirectoryHomePage({ onNavigate }: DirectoryHomePageProps) {
  const { businesses, loadingBusinesses, isDemoMode } = useDirectory();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocality, setSelectedLocality] = useState('All');
  const [activeOffersOnly, setActiveOffersOnly] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>();
    businesses.forEach((b) => {
      if (b.category) set.add(b.category);
    });
    return ['All', ...Array.from(set).sort()];
  }, [businesses]);

  const localities = useMemo(() => {
    const set = new Set<string>();
    businesses.forEach((b) => {
      if (b.locality) set.add(b.locality);
    });
    return ['All', ...Array.from(set).sort()];
  }, [businesses]);

  const filteredBusinesses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return businesses.filter((b) => {
      if (selectedCategory !== 'All' && b.category !== selectedCategory) return false;
      if (selectedLocality !== 'All' && b.locality !== selectedLocality) return false;
      if (activeOffersOnly && !b.hasActiveOffer) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.locality.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q)
      );
    });
  }, [businesses, searchTerm, selectedCategory, selectedLocality, activeOffersOnly]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedLocality('All');
    setActiveOffersOnly(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#18181B]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="border-b border-[#E5E0D8] bg-[#FAF8F5]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-xl font-bold tracking-tight text-[#18181B] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            AgarwalDial
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#52525B]">
            <a href="#directory-grid" className="hover:text-[#18181B] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Directory
            </a>
            <button
              type="button"
              onClick={() => {
                setActiveOffersOnly(true);
                document.getElementById('directory-grid')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-[#18181B] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Active Offers
            </button>
            <a href="#localities-band" className="hover:text-[#18181B] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Localities
            </a>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="hover:text-[#18181B] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Setup Guide
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="min-h-[40px] bg-[#9A3412] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90"
            >
              Admin Console
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Warm Editorial Masthead */}
        <section className="border-b border-[#E5E0D8] bg-[#FAF8F5]">
          <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412]">
                Independent Neighborhood Retail Guide
              </p>
              <h1
                className="mt-3 text-4xl font-semibold leading-[1.1] text-[#18181B] sm:text-5xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Discover local boutiques, tailors, and craft houses across your city.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#52525B]">
                Each storefront features live inventory maintained directly by the shop owner, seasonal neighborhood offers, and instant WhatsApp inquiry.
              </p>
            </div>

            {/* Search & Filter Controls */}
            <div className="mt-8 grid gap-3 border border-[#E5E0D8] bg-white p-3 sm:grid-cols-12">
              <div className="relative sm:col-span-5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search stores, sarees, footwear, areas..."
                  aria-label="Search local businesses"
                  className="h-11 w-full border border-[#E5E0D8] bg-[#FAF8F5] pl-9 pr-3 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#9A3412] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <select
                  aria-label="Filter by category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="h-11 w-full border border-[#E5E0D8] bg-[#FAF8F5] px-3 text-sm text-[#18181B] focus:border-[#9A3412] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <select
                  aria-label="Filter by locality"
                  value={selectedLocality}
                  onChange={(e) => setSelectedLocality(e.target.value)}
                  className="h-11 w-full border border-[#E5E0D8] bg-[#FAF8F5] px-3 text-sm text-[#18181B] focus:border-[#9A3412] focus:outline-none"
                >
                  {localities.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc === 'All' ? 'All Localities' : loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setActiveOffersOnly((v) => !v)}
                  className={`flex h-11 w-full items-center justify-center gap-1.5 border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeOffersOnly
                      ? 'border-[#9A3412] bg-[#9A3412] text-white'
                      : 'border-[#E5E0D8] bg-[#FAF8F5] text-[#18181B] hover:bg-[#F2EFE9]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Active Offers</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Directory Listing Grid */}
        <section id="directory-grid" className="mx-auto max-w-6xl px-6 py-12">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <h2
                className="text-2xl font-semibold text-[#18181B]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Featured Storefronts
              </h2>
              <span className="text-sm text-[#52525B] tabular-nums">
                {filteredBusinesses.length} {filteredBusinesses.length === 1 ? 'store' : 'stores'}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#52525B]">
              {isDemoMode && (
                <span>Showing curated demo stores · Connect or seed via Admin Console</span>
              )}
              {(searchTerm || selectedCategory !== 'All' || selectedLocality !== 'All' || activeOffersOnly) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-semibold text-[#9A3412] underline underline-offset-4"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {loadingBusinesses ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div key={idx} className="h-88 animate-pulse border border-[#E5E0D8] bg-[#F2EFE9]" />
              ))}
            </div>
          ) : filteredBusinesses.length === 0 ? (
            <div className="border border-[#E5E0D8] bg-white p-12 text-center">
              <p className="text-base font-medium text-[#18181B]">
                No local businesses matched your filters.
              </p>
              <p className="mt-1 text-sm text-[#52525B]">
                Try clearing the locality or active offers filter to view all neighborhood stores.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 bg-[#9A3412] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Show All Stores
              </button>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBusinesses.map((biz) => {
                const safeHero = sanitizeImageSrc(biz.heroImageUrl);
                return (
                  <article
                    key={biz.id}
                    onClick={() => onNavigate(`/biz/${biz.slug}`)}
                    className="group flex cursor-pointer flex-col border border-[#E5E0D8] bg-white transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F2EFE9]">
                      {safeHero ? (
                        <img
                          src={safeHero}
                          alt={biz.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#71717A]">
                          <Store className="mb-2 h-8 w-8 text-[#9A3412]" strokeWidth={1.4} />
                          <span className="text-xs font-medium">{biz.category}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#52525B]">
                          <span className="truncate">{biz.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{biz.locality}</span>
                        </div>

                        <h3
                          className="mt-2 text-xl font-semibold leading-snug text-[#18181B] group-hover:text-[#9A3412]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {biz.name}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#52525B]">
                          {biz.tagline || biz.description}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-[#E5E0D8] pt-3.5">
                        {biz.hasActiveOffer && biz.offerHeadline ? (
                          <p className="mb-2.5 line-clamp-1 text-xs font-medium text-[#9A3412]">
                            Offer: {biz.offerHeadline}
                          </p>
                        ) : null}

                        <div className="flex items-center justify-between text-xs font-semibold text-[#18181B]">
                          <span>Open Website</span>
                          <ArrowUpRight className="h-4 w-4 text-[#9A3412] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Localities Quick Filter Band */}
        <section id="localities-band" className="border-t border-[#E5E0D8] bg-[#F2EFE9]/70 py-12">
          <div className="mx-auto max-w-6xl px-6">
            <h2
              className="text-xl font-semibold text-[#18181B]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Browse by Neighborhood
            </h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {localities
                .filter((loc) => loc !== 'All')
                .map((loc) => {
                  const active = selectedLocality === loc;
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        setSelectedLocality(active ? 'All' : loc);
                        document.getElementById('directory-grid')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 border px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'border-[#9A3412] bg-[#9A3412] text-white'
                          : 'border-[#E5E0D8] bg-white text-[#18181B] hover:border-[#9A3412]'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{loc}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E5E0D8] bg-[#FAF8F5] py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-[#52525B]">
          <span>AgarwalDial · Curated Local Retail Directory</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="hover:text-[#18181B] hover:underline underline-offset-4"
            >
              Google Sheets & Firebase Setup Guide
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="hover:text-[#18181B] hover:underline underline-offset-4"
            >
              Admin Sign In
            </button>
          </div>
        </div>
      </footer>

      <SetupGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
