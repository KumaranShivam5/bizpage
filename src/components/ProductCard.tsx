import { MessageCircle } from 'lucide-react';
import { ColorTheme } from '../design-engine/config';
import { CatalogActionConfig, ProductItem } from '../types/directory';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  item: ProductItem;
  theme: ColorTheme;
  variant?: 'grid' | 'list' | 'lookbook' | 'masonry';
  actionConfig: CatalogActionConfig;
}

export function ProductCard({
  item,
  theme,
  variant = 'grid',
  actionConfig,
}: ProductCardProps) {
  if (variant === 'list') {
    return (
      <article
        className="group flex flex-col justify-between gap-4 border-b py-5 sm:flex-row sm:items-center"
        style={{ borderColor: theme.border }}
      >
        <div className="flex items-start gap-4">
          <div className="w-24 shrink-0 overflow-hidden border" style={{ borderColor: theme.border }}>
            <ProductVisual
              src={item.imageUrl}
              title={item.title}
              category={item.category}
              theme={theme}
              aspectClass="aspect-square"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: theme.muted }}>
              <span>{item.category}</span>
              <span aria-hidden="true">·</span>
              <span>{item.inStock ? 'In Stock' : 'Made to Order / Out of Stock'}</span>
            </div>
            <h3 className="mt-1 text-base font-semibold leading-snug" style={{ color: theme.text }}>
              {item.title}
            </h3>
            {item.description && (
              <p className="mt-1 max-w-xl text-sm leading-relaxed" style={{ color: theme.muted }}>
                {item.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
          <span
            className="text-base font-semibold tabular-nums"
            style={{ color: theme.text }}
          >
            {item.priceDisplay}
          </span>
          <button
            type="button"
            onClick={() => actionConfig.onAction(item)}
            className="inline-flex min-h-[40px] items-center gap-2 border px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: item.inStock ? theme.accent : 'transparent',
              color: item.inStock ? theme.accentText : theme.text,
              borderColor: item.inStock ? theme.accent : theme.border,
            }}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{item.inStock ? actionConfig.label : 'Check Availability'}</span>
          </button>
        </div>
      </article>
    );
  }

  const aspectClass =
    variant === 'lookbook'
      ? 'aspect-[3/4]'
      : variant === 'masonry'
      ? item.sourceRow && item.sourceRow % 2 === 0
        ? 'aspect-[3/4]'
        : 'aspect-[4/3]'
      : 'aspect-[4/3]';

  return (
    <article
      className={`group flex flex-col border transition-transform duration-200 hover:-translate-y-0.5 ${
        variant === 'masonry' ? 'mb-6 break-inside-avoid' : ''
      }`}
      style={{
        backgroundColor: theme.surface,
        borderColor: theme.border,
      }}
    >
      <ProductVisual
        src={item.imageUrl}
        title={item.title}
        category={item.category}
        theme={theme}
        aspectClass={aspectClass}
      />

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs" style={{ color: theme.muted }}>
            <span className="truncate">{item.category}</span>
            <span className="shrink-0">
              {item.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>
          <h3 className="mt-1.5 text-base font-semibold leading-snug" style={{ color: theme.text }}>
            {item.title}
          </h3>
          {item.description && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed" style={{ color: theme.muted }}>
              {item.description}
            </p>
          )}
        </div>

        <div
          className="mt-5 flex items-center justify-between gap-3 border-t pt-4"
          style={{ borderColor: theme.border }}
        >
          <span
            className="text-base font-semibold tabular-nums"
            style={{ color: theme.text }}
          >
            {item.priceDisplay}
          </span>
          <button
            type="button"
            onClick={() => actionConfig.onAction(item)}
            className="inline-flex min-h-[40px] items-center gap-1.5 border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: item.inStock ? theme.accent : 'transparent',
              color: item.inStock ? theme.accentText : theme.text,
              borderColor: item.inStock ? theme.accent : theme.border,
            }}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{item.inStock ? actionConfig.label : 'Notify Me'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
