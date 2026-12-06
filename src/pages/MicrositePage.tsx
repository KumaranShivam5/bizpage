import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { MicrositeRenderer } from '../components/MicrositeRenderer';
import { useDirectory } from '../context/DirectoryContext';
import { getDemoBundleBySlug } from '../data/demoBusinesses';
import { fetchBusinessSheet } from '../services/sheetClient';
import { ProductItem, SheetInfoRow, SheetOfferRow } from '../types/directory';

interface MicrositePageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function MicrositePage({ slug, onNavigate }: MicrositePageProps) {
  const { businesses, loadingBusinesses } = useDirectory();
  const business = businesses.find((b) => b.slug === slug);
  const demoFallback = getDemoBundleBySlug(slug);

  const [infoRows, setInfoRows] = useState<SheetInfoRow[]>([]);
  const [offerRows, setOfferRows] = useState<SheetOfferRow[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);

  useEffect(() => {
    if (!business) return;

    let cancelled = false;
    const sheetId = (business.googleSheetId || '').trim();

    if (!sheetId) {
      if (demoFallback) {
        setInfoRows(demoFallback.info);
        setOfferRows(demoFallback.offers);
        setProducts(demoFallback.products);
      } else {
        setInfoRows([]);
        setOfferRows([]);
        setProducts([]);
      }
      setSheetError(null);
      setLoadingSheet(false);
      return;
    }

    setLoadingSheet(true);
    setSheetError(null);

    fetchBusinessSheet(sheetId, business.sheetTabName)
      .then((res) => {
        if (cancelled) return;
        if (!res.ok) {
          setSheetError(res.error || 'Unable to parse linked Google Sheet.');
          setInfoRows(demoFallback?.info || []);
          setOfferRows(demoFallback?.offers || []);
          setProducts(demoFallback?.products || []);
        } else {
          setInfoRows(res.info);
          setOfferRows(res.offers);
          setProducts(res.products);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setSheetError(err instanceof Error ? err.message : 'Network error loading sheet.');
        setInfoRows(demoFallback?.info || []);
        setOfferRows(demoFallback?.offers || []);
        setProducts(demoFallback?.products || []);
      })
      .finally(() => {
        if (!cancelled) setLoadingSheet(false);
      });

    return () => {
      cancelled = true;
    };
  }, [business, demoFallback]);

  if (loadingBusinesses && !business) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] text-sm text-[#52525B]">
        Loading storefront...
      </div>
    );
  }

  if (!business) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-6 text-center text-[#18181B]">
        <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          Storefront Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#52525B]">
          No published business matched the URL <code className="font-mono text-xs">/biz/{slug}</code>.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-6 inline-flex min-h-[42px] items-center gap-2 bg-[#9A3412] px-5 py-2.5 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to AgarwalDial Directory</span>
        </button>
      </div>
    );
  }

  return (
    <MicrositeRenderer
      business={business}
      infoRows={infoRows}
      offerRows={offerRows}
      products={products}
      loadingSheet={loadingSheet}
      sheetError={sheetError}
      onBackToDirectory={() => onNavigate('/')}
    />
  );
}
