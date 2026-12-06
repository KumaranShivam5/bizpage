import { BusinessRecord } from '../types/directory';

export interface LayoutDefinition {
  id: number;
  name: string;
  heroStyle:
    | 'split'
    | 'fullbleed'
    | 'minimal-card'
    | 'asymmetric'
    | 'lookbook'
    | 'compact'
    | 'framed'
    | 'spotlight'
    | 'poster'
    | 'sticky-sidebar'
    | 'split-reverse'
    | 'banner-top'
    | 'story-first'
    | 'mosaic-dual'
    | 'typographic-strip';
  catalogStyle:
    | 'grid-3'
    | 'carousel'
    | 'list'
    | 'masonry'
    | 'lookbook-2'
    | 'grid-4'
    | 'editorial-tabs';
  summary: string;
}

export interface FontPairing {
  id: number;
  name: string;
  displayFont: string;
  bodyFont: string;
  googleFontsQuery: string;
  vibe: string;
}

export interface ColorTheme {
  id: number;
  name: string;
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  accentText: string;
  secondaryAccent: string;
}

export const DESIGN_AXIS_COUNT = 15;
export const TOTAL_PERMUTATIONS = DESIGN_AXIS_COUNT * DESIGN_AXIS_COUNT * DESIGN_AXIS_COUNT;

export const LAYOUT_DEFINITIONS: LayoutDefinition[] = [
  {
    id: 1,
    name: 'Split Editorial + Grid',
    heroStyle: 'split',
    catalogStyle: 'grid-3',
    summary: '50/50 editorial hero split followed by a crisp 3-column catalog grid',
  },
  {
    id: 2,
    name: 'Full-Bleed Cinema + Carousel',
    heroStyle: 'fullbleed',
    catalogStyle: 'carousel',
    summary: 'Widescreen banner hero with horizontal spotlight carousel and filter grid',
  },
  {
    id: 3,
    name: 'Minimalist Card + List View',
    heroStyle: 'minimal-card',
    catalogStyle: 'list',
    summary: 'Centered typographic header card with structured row-by-row catalog',
  },
  {
    id: 4,
    name: 'Asymmetric Offset + Masonry',
    heroStyle: 'asymmetric',
    catalogStyle: 'masonry',
    summary: 'Asymmetric editorial framing with staggered masonry catalog columns',
  },
  {
    id: 5,
    name: 'Lookbook Magazine + 2-Col',
    heroStyle: 'lookbook',
    catalogStyle: 'lookbook-2',
    summary: 'Large-format fashion lookbook plates and spacious 2-column showcase',
  },
  {
    id: 6,
    name: 'Catalog-First Compact Boutique',
    heroStyle: 'compact',
    catalogStyle: 'grid-3',
    summary: 'Slim top masthead putting filterable inventory immediately above the fold',
  },
  {
    id: 7,
    name: 'Framed Gallery + Dense Grid',
    heroStyle: 'framed',
    catalogStyle: 'grid-4',
    summary: 'Gallery-framed header with 4-column dense architectural catalog',
  },
  {
    id: 8,
    name: 'Spotlight Feature + Grid',
    heroStyle: 'spotlight',
    catalogStyle: 'grid-3',
    summary: 'Hero paired with an adjacent signature item spotlight card',
  },
  {
    id: 9,
    name: 'Neighborhood Poster + Tabs',
    heroStyle: 'poster',
    catalogStyle: 'editorial-tabs',
    summary: 'Offer-led poster masthead with tabbed catalog and store story views',
  },
  {
    id: 10,
    name: 'Sticky Sidebar + Scrolling Catalog',
    heroStyle: 'sticky-sidebar',
    catalogStyle: 'grid-3',
    summary: 'Persistent left store identity rail paired with a scrolling product showcase',
  },
  {
    id: 11,
    name: 'Reverse Split + Lookbook',
    heroStyle: 'split-reverse',
    catalogStyle: 'lookbook-2',
    summary: 'Left editorial store photography paired with right brand lockup and 2-col lookbook',
  },
  {
    id: 12,
    name: 'Panoramic Banner + List Catalog',
    heroStyle: 'banner-top',
    catalogStyle: 'list',
    summary: 'Widescreen store ribbon banner with inline CTA bar and structured row catalog',
  },
  {
    id: 13,
    name: 'Story-First Heritage + Grid',
    heroStyle: 'story-first',
    catalogStyle: 'grid-3',
    summary: 'Leads with store craftsmanship & highlights before the 3-column catalog',
  },
  {
    id: 14,
    name: 'Dual-Panel Mosaic + Masonry',
    heroStyle: 'mosaic-dual',
    catalogStyle: 'masonry',
    summary: 'Two-panel visual hero combining store banner and offer plate above masonry items',
  },
  {
    id: 15,
    name: 'Typographic Masthead + 4-Col Grid',
    heroStyle: 'typographic-strip',
    catalogStyle: 'grid-4',
    summary: 'Clean oversized display header leading straight into a 4-column visual catalog',
  },
];

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 1,
    name: 'Playfair Display + Lato',
    displayFont: '"Playfair Display", Georgia, serif',
    bodyFont: '"Lato", system-ui, sans-serif',
    googleFontsQuery: 'family=Playfair+Display:wght@500;600;700&family=Lato:wght@400;700',
    vibe: 'Heritage Luxury',
  },
  {
    id: 2,
    name: 'Montserrat + Open Sans',
    displayFont: '"Montserrat", system-ui, sans-serif',
    bodyFont: '"Open Sans", system-ui, sans-serif',
    googleFontsQuery: 'family=Montserrat:wght@600;700&family=Open+Sans:wght@400;600',
    vibe: 'Clean Contemporary',
  },
  {
    id: 3,
    name: 'Cormorant Garamond + Proza Libre',
    displayFont: '"Cormorant Garamond", Georgia, serif',
    bodyFont: '"Proza Libre", system-ui, sans-serif',
    googleFontsQuery: 'family=Cormorant+Garamond:wght@500;600;700&family=Proza+Libre:wght@400;600',
    vibe: 'Atelier Editorial',
  },
  {
    id: 4,
    name: 'Fraunces + Plus Jakarta Sans',
    displayFont: '"Fraunces", Georgia, serif',
    bodyFont: '"Plus Jakarta Sans", system-ui, sans-serif',
    googleFontsQuery: 'family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700',
    vibe: 'Warm Sartorial',
  },
  {
    id: 5,
    name: 'Cinzel + Raleway',
    displayFont: '"Cinzel", Georgia, serif',
    bodyFont: '"Raleway", system-ui, sans-serif',
    googleFontsQuery: 'family=Cinzel:wght@500;600;700&family=Raleway:wght@400;500;600',
    vibe: 'Royal Heritage',
  },
  {
    id: 6,
    name: 'Bodoni Moda + DM Sans',
    displayFont: '"Bodoni Moda", Georgia, serif',
    bodyFont: '"DM Sans", system-ui, sans-serif',
    googleFontsQuery: 'family=Bodoni+Moda:opsz,wght@6..96,500;6..96,700&family=DM+Sans:wght@400;500;700',
    vibe: 'High Fashion',
  },
  {
    id: 7,
    name: 'Outfit + Work Sans',
    displayFont: '"Outfit", system-ui, sans-serif',
    bodyFont: '"Work Sans", system-ui, sans-serif',
    googleFontsQuery: 'family=Outfit:wght@500;600;700&family=Work+Sans:wght@400;500;600',
    vibe: 'Modern Retail',
  },
  {
    id: 8,
    name: 'Bricolage Grotesque + Public Sans',
    displayFont: '"Bricolage Grotesque", system-ui, sans-serif',
    bodyFont: '"Public Sans", system-ui, sans-serif',
    googleFontsQuery: 'family=Bricolage+Grotesque:wght@500;600;700&family=Public+Sans:wght@400;500;600',
    vibe: 'Independent Streetwear',
  },
  {
    id: 9,
    name: 'Oswald + Source Sans 3',
    displayFont: '"Oswald", system-ui, sans-serif',
    bodyFont: '"Source Sans 3", system-ui, sans-serif',
    googleFontsQuery: 'family=Oswald:wght@500;600;700&family=Source+Sans+3:wght@400;600',
    vibe: 'Bold Architectural',
  },
  {
    id: 10,
    name: 'Lora + Manrope',
    displayFont: '"Lora", Georgia, serif',
    bodyFont: '"Manrope", system-ui, sans-serif',
    googleFontsQuery: 'family=Lora:wght@500;600;700&family=Manrope:wght@400;500;600;700',
    vibe: 'Artisanal Craft',
  },
  {
    id: 11,
    name: 'Syne + Plus Jakarta Sans',
    displayFont: '"Syne", system-ui, sans-serif',
    bodyFont: '"Plus Jakarta Sans", system-ui, sans-serif',
    googleFontsQuery: 'family=Syne:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600',
    vibe: 'Design Studio',
  },
  {
    id: 12,
    name: 'Libre Baskerville + Source Sans 3',
    displayFont: '"Libre Baskerville", Georgia, serif',
    bodyFont: '"Source Sans 3", system-ui, sans-serif',
    googleFontsQuery: 'family=Libre+Baskerville:wght@400;700&family=Source+Sans+3:wght@400;600',
    vibe: 'Classic Heritage Print',
  },
  {
    id: 13,
    name: 'DM Serif Display + DM Sans',
    displayFont: '"DM Serif Display", Georgia, serif',
    bodyFont: '"DM Sans", system-ui, sans-serif',
    googleFontsQuery: 'family=DM+Serif+Display&family=DM+Sans:wght@400;500;700',
    vibe: 'Refined Boutique',
  },
  {
    id: 14,
    name: 'Archivo + Work Sans',
    displayFont: '"Archivo", system-ui, sans-serif',
    bodyFont: '"Work Sans", system-ui, sans-serif',
    googleFontsQuery: 'family=Archivo:wght@600;700&family=Work+Sans:wght@400;500;600',
    vibe: 'Industrial Crisp',
  },
  {
    id: 15,
    name: 'EB Garamond + Lato',
    displayFont: '"EB Garamond", Georgia, serif',
    bodyFont: '"Lato", system-ui, sans-serif',
    googleFontsQuery: 'family=EB+Garamond:wght@500;600;700&family=Lato:wght@400;700',
    vibe: 'Timeless Atelier',
  },
];

export const COLOR_THEMES: ColorTheme[] = [
  {
    id: 1,
    name: 'Minimal Monochrome',
    isDark: false,
    bg: '#FFFFFF',
    surface: '#F7F7F8',
    surfaceAlt: '#EFEFF1',
    text: '#09090B',
    muted: '#52525B',
    border: '#E4E4E7',
    accent: '#18181B',
    accentText: '#FFFFFF',
    secondaryAccent: '#3F3F46',
  },
  {
    id: 2,
    name: 'Warm Terracotta',
    isDark: false,
    bg: '#FBF7F2',
    surface: '#FFFFFF',
    surfaceAlt: '#F3EAE0',
    text: '#231915',
    muted: '#66544D',
    border: '#E6D8CC',
    accent: '#9A3412',
    accentText: '#FFFFFF',
    secondaryAccent: '#B45309',
  },
  {
    id: 3,
    name: 'Royal Navy & Gold',
    isDark: false,
    bg: '#FAF8F4',
    surface: '#FFFFFF',
    surfaceAlt: '#EFECE4',
    text: '#111D35',
    muted: '#4B5568',
    border: '#DFDAD0',
    accent: '#1B315E',
    accentText: '#FFFFFF',
    secondaryAccent: '#8F6B20',
  },
  {
    id: 4,
    name: 'Sage & Cream',
    isDark: false,
    bg: '#F7F8F4',
    surface: '#FFFFFF',
    surfaceAlt: '#EBF0E6',
    text: '#19241B',
    muted: '#526055',
    border: '#D7E0D1',
    accent: '#2F5D46',
    accentText: '#FFFFFF',
    secondaryAccent: '#4C7A61',
  },
  {
    id: 5,
    name: 'Vibrant Streetwear',
    isDark: true,
    bg: '#0E0F12',
    surface: '#17191E',
    surfaceAlt: '#20232A',
    text: '#F4F4F5',
    muted: '#A1A1AA',
    border: '#2B2E38',
    accent: '#E11D48',
    accentText: '#FFFFFF',
    secondaryAccent: '#F59E0B',
  },
  {
    id: 6,
    name: 'Pastel Boutique',
    isDark: false,
    bg: '#FDF8F8',
    surface: '#FFFFFF',
    surfaceAlt: '#F6EBEB',
    text: '#271A1D',
    muted: '#6E565C',
    border: '#EAD8D9',
    accent: '#8E3B4E',
    accentText: '#FFFFFF',
    secondaryAccent: '#B06172',
  },
  {
    id: 7,
    name: 'Midnight Indigo & Amber',
    isDark: true,
    bg: '#0D111C',
    surface: '#151B2B',
    surfaceAlt: '#1D253B',
    text: '#F8FAFC',
    muted: '#94A3B8',
    border: '#28334E',
    accent: '#D97706',
    accentText: '#FFFFFF',
    secondaryAccent: '#F59E0B',
  },
  {
    id: 8,
    name: 'Charcoal & Crimson',
    isDark: true,
    bg: '#141416',
    surface: '#1D1D21',
    surfaceAlt: '#27272C',
    text: '#F5F5F4',
    muted: '#A8A29E',
    border: '#323238',
    accent: '#B91C1C',
    accentText: '#FFFFFF',
    secondaryAccent: '#DC2626',
  },
  {
    id: 9,
    name: 'Forest Olive & Sand',
    isDark: false,
    bg: '#F6F3EC',
    surface: '#FFFFFF',
    surfaceAlt: '#EAE4D7',
    text: '#1F2419',
    muted: '#5D6352',
    border: '#DAD2C2',
    accent: '#4A5D23',
    accentText: '#FFFFFF',
    secondaryAccent: '#7C5D32',
  },
  {
    id: 10,
    name: 'Dusty Rose & Espresso',
    isDark: false,
    bg: '#FAF5F3',
    surface: '#FFFFFF',
    surfaceAlt: '#F1E6E2',
    text: '#261917',
    muted: '#6B5551',
    border: '#E4D3CD',
    accent: '#7C2D36',
    accentText: '#FFFFFF',
    secondaryAccent: '#A1555E',
  },
  {
    id: 11,
    name: 'Royal Plum & Ivory',
    isDark: false,
    bg: '#FCF9FC',
    surface: '#FFFFFF',
    surfaceAlt: '#F3EAF4',
    text: '#241429',
    muted: '#65516B',
    border: '#E4D7E8',
    accent: '#6D28D9',
    accentText: '#FFFFFF',
    secondaryAccent: '#8B5CF6',
  },
  {
    id: 12,
    name: 'Ocean Teal & Sand',
    isDark: false,
    bg: '#F7F9F8',
    surface: '#FFFFFF',
    surfaceAlt: '#E6EFEF',
    text: '#102428',
    muted: '#4C6266',
    border: '#D2E0E0',
    accent: '#0F766E',
    accentText: '#FFFFFF',
    secondaryAccent: '#14B8A6',
  },
  {
    id: 13,
    name: 'Espresso & Champagne',
    isDark: true,
    bg: '#16110E',
    surface: '#211A16',
    surfaceAlt: '#2C231D',
    text: '#F7F2EA',
    muted: '#B8ADA1',
    border: '#3C3029',
    accent: '#C99546',
    accentText: '#16110E',
    secondaryAccent: '#E2B874',
  },
  {
    id: 14,
    name: 'Cobalt & Crisp Chalk',
    isDark: false,
    bg: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceAlt: '#EBF1F8',
    text: '#0F172A',
    muted: '#475569',
    border: '#D8E2EE',
    accent: '#1D4ED8',
    accentText: '#FFFFFF',
    secondaryAccent: '#3B82F6',
  },
  {
    id: 15,
    name: 'Emerald & Charcoal',
    isDark: true,
    bg: '#111614',
    surface: '#1A221E',
    surfaceAlt: '#232E28',
    text: '#F2F7F4',
    muted: '#9AAEA3',
    border: '#2E3C35',
    accent: '#059669',
    accentText: '#FFFFFF',
    secondaryAccent: '#34D399',
  },
];

export function getLayoutDef(id: number): LayoutDefinition {
  return LAYOUT_DEFINITIONS.find((l) => l.id === id) || LAYOUT_DEFINITIONS[0];
}

export function getFontPairing(id: number): FontPairing {
  return FONT_PAIRINGS.find((f) => f.id === id) || FONT_PAIRINGS[0];
}

export function getColorTheme(id: number): ColorTheme {
  return COLOR_THEMES.find((t) => t.id === id) || COLOR_THEMES[0];
}

export function getComboKey(layoutId: number, fontId: number, themeId: number): string {
  return `${layoutId}-${fontId}-${themeId}`;
}

export function getPermutationNumber(layoutId: number, fontId: number, themeId: number): number {
  return (
    (layoutId - 1) * (DESIGN_AXIS_COUNT * DESIGN_AXIS_COUNT) +
    (fontId - 1) * DESIGN_AXIS_COUNT +
    themeId
  );
}

export function pickUniqueRandomCombo(
  existingBusinesses: Pick<BusinessRecord, 'id' | 'layoutId' | 'fontId' | 'themeId'>[],
  excludeBusinessId?: string
): { layoutId: number; fontId: number; themeId: number } {
  const used = new Set(
    existingBusinesses
      .filter((b) => b.id !== excludeBusinessId)
      .map((b) => getComboKey(b.layoutId, b.fontId, b.themeId))
  );

  for (let attempt = 0; attempt < 300; attempt++) {
    const layoutId = Math.floor(Math.random() * DESIGN_AXIS_COUNT) + 1;
    const fontId = Math.floor(Math.random() * DESIGN_AXIS_COUNT) + 1;
    const themeId = Math.floor(Math.random() * DESIGN_AXIS_COUNT) + 1;
    if (!used.has(getComboKey(layoutId, fontId, themeId))) {
      return { layoutId, fontId, themeId };
    }
  }

  for (let l = 1; l <= DESIGN_AXIS_COUNT; l++) {
    for (let f = 1; f <= DESIGN_AXIS_COUNT; f++) {
      for (let t = 1; t <= DESIGN_AXIS_COUNT; t++) {
        if (!used.has(getComboKey(l, f, t))) {
          return { layoutId: l, fontId: f, themeId: t };
        }
      }
    }
  }

  return {
    layoutId: Math.floor(Math.random() * DESIGN_AXIS_COUNT) + 1,
    fontId: Math.floor(Math.random() * DESIGN_AXIS_COUNT) + 1,
    themeId: Math.floor(Math.random() * DESIGN_AXIS_COUNT) + 1,
  };
}

const loadedFontIds = new Set<number>();

export function ensureGoogleFontLoaded(fontId: number): void {
  if (typeof document === 'undefined') return;
  const pairing = getFontPairing(fontId);
  if (loadedFontIds.has(pairing.id)) return;
  loadedFontIds.add(pairing.id);

  const linkId = `agarwaldial-font-${pairing.id}`;
  if (document.getElementById(linkId)) return;

  const link = document.createElement('link');
  link.id = linkId;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${pairing.googleFontsQuery}&display=swap`;
  document.head.appendChild(link);
}
