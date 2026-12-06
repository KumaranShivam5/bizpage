import {
  ProductItem,
  SheetFetchResponse,
  SheetInfoRow,
  SheetOfferRow,
} from '../types/directory';
import { parsePriceNumeric, sanitizeImageSrc } from '../utils/formatting';

const EXPECTED_COLUMNS = [
  'Section_Type',
  'Title',
  'Description',
  'Price',
  'Image_URL',
  'Category',
  'In_Stock',
];

function extractSheetIdClient(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{15,120}$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'docs.google.com') {
      return null;
    }
    const match = parsed.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{15,120})/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function parseCsvClient(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentCell += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentCell += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(currentCell.trim());
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
      i++;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(currentCell.trim());
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell !== ''));
}

function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseClientCsvResponse(
  csvText: string,
  sheetId: string,
  tabName: string | null,
  sourceUrl: string
): SheetFetchResponse {
  const rows = parseCsvClient(csvText);
  if (rows.length === 0) {
    return {
      ok: false,
      error: 'The Google Sheet returned no rows.',
      sheetId,
      tabName,
      sourceUrl,
      columnsFound: [],
      missingColumns: EXPECTED_COLUMNS,
      counts: { totalRows: 0, info: 0, products: 0, offers: 0 },
      warnings: ['Sheet is empty or not published for public CSV access.'],
      info: [],
      offers: [],
      products: [],
    };
  }

  const rawHeaders = rows[0];
  const headerIndex = new Map<string, number>();
  rawHeaders.forEach((h, idx) => headerIndex.set(normalizeHeader(h), idx));

  const missingColumns = EXPECTED_COLUMNS.filter(
    (col) => !headerIndex.has(normalizeHeader(col))
  );

  const getCell = (row: string[], col: string) => {
    const idx = headerIndex.get(normalizeHeader(col));
    return idx === undefined ? '' : (row[idx] ?? '').trim();
  };

  const info: SheetInfoRow[] = [];
  const offers: SheetOfferRow[] = [];
  const products: ProductItem[] = [];
  const warnings: string[] = [];

  if (missingColumns.length > 0) {
    warnings.push(`Missing recommended columns: ${missingColumns.join(', ')}`);
  }

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 1;
    const section = getCell(row, 'Section_Type').toUpperCase();
    const title = getCell(row, 'Title');
    const description = getCell(row, 'Description');
    const priceRaw = getCell(row, 'Price');
    const imageUrl = sanitizeImageSrc(getCell(row, 'Image_URL'));
    const category = getCell(row, 'Category') || 'Featured';
    const stockStr = getCell(row, 'In_Stock').toLowerCase();
    const inStock = !['false', 'no', '0', 'out', 'out of stock', 'unavailable'].includes(stockStr);

    if (!title && !description) continue;

    if (section === 'INFO') {
      info.push({ title, description, imageUrl, sourceRow: rowNum });
    } else if (section === 'OFFER') {
      offers.push({ title, description, imageUrl, sourceRow: rowNum });
    } else if (section === 'PRODUCT' || section === '') {
      const parsedPrice = parsePriceNumeric(priceRaw);
      const slugPart = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32);
      products.push({
        item_id: `${sheetId.slice(0, 8)}-r${rowNum}-${slugPart || 'item'}`,
        title: title || `Item #${rowNum}`,
        description,
        priceDisplay: parsedPrice.display,
        priceNumeric: parsedPrice.numeric,
        currency: 'INR',
        imageUrl,
        category,
        inStock,
        sourceRow: rowNum,
      });
    }
  }

  return {
    ok: true,
    sheetId,
    tabName,
    sourceUrl,
    columnsFound: rawHeaders.filter(Boolean),
    missingColumns,
    counts: {
      totalRows: Math.max(0, rows.length - 1),
      info: info.length,
      products: products.length,
      offers: offers.length,
    },
    warnings,
    info,
    offers,
    products,
  };
}

export async function fetchBusinessSheet(
  sheetId: string,
  tabName?: string,
  refresh = false
): Promise<SheetFetchResponse> {
  const params = new URLSearchParams();
  params.set('sheetId', sheetId.trim());
  if (tabName && tabName.trim()) {
    params.set('tab', tabName.trim());
  }
  if (refresh) {
    params.set('refresh', 'true');
  }

  // Prefer Express /api/sheet proxy when running full-stack; fall back to direct CSV fetch on static hosts (GitHub Pages)
  try {
    const response = await fetch(`/api/sheet?${params.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = (await response.json()) as SheetFetchResponse;
      if (response.ok || data.error) {
        return data;
      }
    }
  } catch {
    // Static host fallback below
  }

  const cleanId = extractSheetIdClient(sheetId);
  if (!cleanId) {
    return {
      ok: false,
      error: 'Invalid Google Sheet ID. Paste a valid Sheet ID or docs.google.com spreadsheet URL.',
      sheetId,
      tabName: tabName?.trim() || null,
      columnsFound: [],
      missingColumns: EXPECTED_COLUMNS,
      counts: { totalRows: 0, info: 0, products: 0, offers: 0 },
      warnings: [],
      info: [],
      offers: [],
      products: [],
    };
  }

  const gvizUrl = new URL(`https://docs.google.com/spreadsheets/d/${cleanId}/gviz/tq`);
  gvizUrl.searchParams.set('tqx', 'out:csv');
  if (tabName && tabName.trim()) {
    gvizUrl.searchParams.set('sheet', tabName.trim());
  }

  const csvRes = await fetch(gvizUrl.toString());
  if (!csvRes.ok) {
    throw new Error(`Google Sheets returned HTTP ${csvRes.status}`);
  }
  const csvText = await csvRes.text();
  if (csvText.trimStart().startsWith('<!DOCTYPE html')) {
    throw new Error('Sheet is not publicly shared. Set sharing to "Anyone with the link can view".');
  }
  return parseClientCsvResponse(csvText, cleanId, tabName?.trim() || null, gvizUrl.toString());
}
