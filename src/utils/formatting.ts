export function sanitizeExternalUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return trimmed;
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
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  if (trimmed.startsWith('data:image/')) {
    // Allow small data URLs only if uploaded in URL-fallback mode
    return trimmed.length < 1500 ? trimmed : '';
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
