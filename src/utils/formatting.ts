function resolveBundledAssetPath(trimmed: string): string | null {
  if (trimmed.includes('..')) return null;

  const rawBase = import.meta.env.BASE_URL || '/';
  const baseWithSlash = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const baseTrimmed = baseWithSlash.replace(/\/+$/, '');

  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('src/assets/')) {
    return `${baseWithSlash}${trimmed.replace(/^\/+/, '')}`;
  }

  if (trimmed.startsWith('./assets/') || trimmed.startsWith('assets/')) {
    const rel = trimmed.replace(/^\.\//, '');
    return baseWithSlash === './' ? `./${rel}` : `${baseWithSlash}${rel}`;
  }

  if (trimmed.startsWith('/assets/')) {
    return baseTrimmed && baseTrimmed !== '.'
      ? `${baseTrimmed}${trimmed}`
      : trimmed;
  }

  if (
    baseTrimmed &&
    (trimmed.startsWith(`${baseTrimmed}/assets/`) ||
      trimmed.startsWith(`${baseTrimmed}/src/assets/`))
  ) {
    return trimmed;
  }

  return null;
}

export function sanitizeExternalUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';

  const bundled = resolveBundledAssetPath(trimmed);
  if (bundled) {
    return bundled;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeImageSrc(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';

  const bundled = resolveBundledAssetPath(trimmed);
  if (bundled) {
    return bundled;
  }

  if (trimmed.startsWith('data:image/')) {
    return trimmed.length < 250_000 ? trimmed : '';
  }
  return sanitizeExternalUrl(trimmed);
}

export function normalizeIndianPhoneDigits(rawPhone: string): string {
  const digits = (rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `91${digits}`;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeIndianPhoneDigits(phone);
  if (!normalized) return '';
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export function buildTelUrl(phone: string): string {
  const digits = (phone || '').replace(/[^\d+]/g, '');
  return digits ? `tel:${digits}` : '';
}

export function slugifyBusinessName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function formatInrPrice(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'Price on inquiry';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function parsePriceNumeric(rawPrice: string): { display: string; numeric: number } {
  const cleaned = (rawPrice || '').trim();
  if (!cleaned) return { display: 'Price on inquiry', numeric: 0 };
  const numericText = cleaned.replace(/[^0-9.]/g, '');
  const numeric = Number.parseFloat(numericText);
  if (!Number.isFinite(numeric)) return { display: cleaned, numeric: 0 };
  return {
    display: cleaned.includes('₹') ? cleaned : formatInrPrice(numeric),
    numeric,
  };
}
