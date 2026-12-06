import { useState } from 'react';
import { Footprints, Lamp, Package, Shirt, Sparkles } from 'lucide-react';
import { ColorTheme } from '../design-engine/config';
import { sanitizeImageSrc } from '../utils/formatting';

interface ProductVisualProps {
  src?: string;
  title: string;
  category: string;
  theme: ColorTheme;
  aspectClass?: string;
}

export function ProductVisual({
  src,
  title,
  category,
  theme,
  aspectClass = 'aspect-[4/3]',
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeImageSrc(src || '');

  if (safeSrc && !failed) {
    return (
      <div
        className={`relative w-full overflow-hidden ${aspectClass}`}
        style={{ backgroundColor: theme.surfaceAlt }}
      >
        <img
          src={safeSrc}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const lowerCat = category.toLowerCase();
  const Icon = lowerCat.includes('foot') || lowerCat.includes('loafer') || lowerCat.includes('jutti') || lowerCat.includes('sandal')
    ? Footprints
    : lowerCat.includes('stoneware') || lowerCat.includes('brass') || lowerCat.includes('home') || lowerCat.includes('linen')
    ? Lamp
    : lowerCat.includes('saree') || lowerCat.includes('silk') || lowerCat.includes('organza') || lowerCat.includes('chanderi') || lowerCat.includes('dupatta')
    ? Sparkles
    : lowerCat.includes('shirt') || lowerCat.includes('hoodie') || lowerCat.includes('denim') || lowerCat.includes('tee') || lowerCat.includes('bandhgala') || lowerCat.includes('trouser')
    ? Shirt
    : Package;

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden p-6 text-center ${aspectClass}`}
      style={{
        backgroundColor: theme.surfaceAlt,
        backgroundImage: `radial-gradient(circle at 80% 20%, ${theme.accent}18, transparent 58%)`,
      }}
    >
      <div
        className="mb-3 flex h-12 w-12 items-center justify-center border"
        style={{
          borderColor: theme.border,
          backgroundColor: theme.surface,
          color: theme.accent,
        }}
      >
        <Icon className="h-5 w-5" strokeWidth={1.5} />
      </div>
      <p
        className="text-xs font-medium tracking-wide uppercase"
        style={{ color: theme.muted }}
      >
        {category || 'Catalog Item'}
      </p>
      <p
        className="mt-1 line-clamp-2 max-w-[22ch] text-sm font-medium"
        style={{ color: theme.text }}
      >
        {title}
      </p>
    </div>
  );
}
