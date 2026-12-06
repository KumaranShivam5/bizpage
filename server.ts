import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

interface ParsedProductRow {
  item_id: string;
  title: string;
  description: string;
  priceDisplay: string;
  priceNumeric: number;
  currency: 'INR';
  imageUrl: string;
  category: string;
  inStock: boolean;
  sourceRow: number;
}

interface ParsedInfoRow {
  title: string;
  description: string;
  imageUrl: string;
  sourceRow: number;
}

interface ParsedOfferRow {
  title: string;
  description: string;
  imageUrl: string;
  sourceRow: number;
}

interface SheetCacheEntry {
  expiresAt: number;
  payload: unknown;
}

const sheetCache = new Map<string, SheetCacheEntry>();
const SHEET_CACHE_TTL_MS = 60_000;
const EXPECTED_COLUMNS = [
  'Section_Type',
  'Title',
  'Description',
  'Price',
  'Image_URL',
  'Category',
  'In_Stock',
];

function extractGoogleSheetId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{15,120}$/.test(trimmed)) {
    return trimmed;
  }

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

function sanitizeTabName(rawTab: string): string {
  return rawTab.replace(/[\r\n\t]/g, '').trim().slice(0, 80);
}

function sanitizeImageUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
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

function parsePriceValue(rawPrice: string): { display: string; numeric: number } {
  const cleaned = rawPrice.trim();
  if (!cleaned) {
    return { display: 'Price on inquiry', numeric: 0 };
  }
  const numericText = cleaned.replace(/[^0-9.]/g, '');
  const numeric = Number.parseFloat(numericText);
  if (!Number.isFinite(numeric) || numeric < 0) {
    return { display: cleaned, numeric: 0 };
  }
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(numeric) ? 0 : 2,
  }).format(numeric);
  return {
    display: cleaned.includes('₹') ? cleaned : formatted,
    numeric,
  };
}

function parseCsvRows(csvText: string): string[][] {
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

function normalizeHeaderKey(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseBooleanStock(rawStock: string): boolean {
  const normalized = rawStock.trim().toLowerCase();
  if (!normalized) return true;
  if (['false', 'no', '0', 'out', 'out of stock', 'unavailable'].includes(normalized)) {
    return false;
  }
  return true;
}

function buildSheetPayload(
  csvText: string,
  sheetId: string,
  tabName: string | null,
  sourceUrl: string
) {
  const rows = parseCsvRows(csvText);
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
      info: [] as ParsedInfoRow[],
      offers: [] as ParsedOfferRow[],
      products: [] as ParsedProductRow[],
    };
  }

  const rawHeaders = rows[0];
  const headerIndexMap = new Map<string, number>();
  rawHeaders.forEach((header, idx) => {
    headerIndexMap.set(normalizeHeaderKey(header), idx);
  });

  const missingColumns = EXPECTED_COLUMNS.filter(
    (col) => !headerIndexMap.has(normalizeHeaderKey(col))
  );

  const getCell = (row: string[], colName: string): string => {
    const idx = headerIndexMap.get(normalizeHeaderKey(colName));
    if (idx === undefined) return '';
    return (row[idx] ?? '').trim();
  };

  const info: ParsedInfoRow[] = [];
  const offers: ParsedOfferRow[] = [];
  const products: ParsedProductRow[] = [];
  const warnings: string[] = [];

  if (missingColumns.length > 0) {
    warnings.push(`Missing recommended columns: ${missingColumns.join(', ')}`);
  }

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 1;
    const sectionRaw = getCell(row, 'Section_Type').toUpperCase();
    const title = getCell(row, 'Title');
    const description = getCell(row, 'Description');
    const priceRaw = getCell(row, 'Price');
    const imageUrl = sanitizeImageUrl(getCell(row, 'Image_URL'));
    const category = getCell(row, 'Category') || 'Featured';
    const inStock = parseBooleanStock(getCell(row, 'In_Stock'));

    if (!title && !description) continue;

    if (sectionRaw === 'INFO') {
      info.push({ title, description, imageUrl, sourceRow: rowNum });
    } else if (sectionRaw === 'OFFER') {
      offers.push({ title, description, imageUrl, sourceRow: rowNum });
    } else if (sectionRaw === 'PRODUCT' || sectionRaw === '') {
      const parsedPrice = parsePriceValue(priceRaw);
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
    } else {
      warnings.push(`Row ${rowNum}: Unrecognized Section_Type "${sectionRaw}" skipped.`);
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

async function fetchCsvFromGoogleSheets(sheetId: string, tabName: string | null) {
  const gvizUrl = new URL(`https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq`);
  gvizUrl.searchParams.set('tqx', 'out:csv');
  if (tabName) {
    gvizUrl.searchParams.set('sheet', tabName);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(gvizUrl.toString(), {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'text/csv,text/plain;q=0.9,*/*;q=0.8',
      },
    });

    if (!response.ok) {
      throw new Error(`Google Sheets returned HTTP ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();
    if (text.length > 2 * 1024 * 1024) {
      throw new Error('Sheet CSV exceeds 2 MB limit');
    }

    if (contentType.includes('text/html') || text.trimStart().startsWith('<!DOCTYPE html')) {
      throw new Error(
        'Sheet is not publicly accessible. Share the sheet as "Anyone with the link can view" or Publish to web.'
      );
    }

    return { csvText: text, sourceUrl: gvizUrl.toString() };
  } finally {
    clearTimeout(timeout);
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.get('/api/sheet', async (req, res) => {
    const rawSheetId = typeof req.query.sheetId === 'string' ? req.query.sheetId : '';
    const rawTab = typeof req.query.tab === 'string' ? req.query.tab : '';
    const bypassCache = req.query.refresh === 'true';

    const cleanSheetId = extractGoogleSheetId(rawSheetId);
    if (!cleanSheetId) {
      res.status(400).json({
        ok: false,
        error: 'Invalid Google Sheet ID. Paste a valid Sheet ID or docs.google.com spreadsheet URL.',
      });
      return;
    }

    const cleanTab = sanitizeTabName(rawTab);
    const cacheKey = `${cleanSheetId}::${cleanTab}`;

    if (!bypassCache) {
      const cached = sheetCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        res.json(cached.payload);
        return;
      }
    }

    try {
      const { csvText, sourceUrl } = await fetchCsvFromGoogleSheets(
        cleanSheetId,
        cleanTab || null
      );
      const payload = buildSheetPayload(csvText, cleanSheetId, cleanTab || null, sourceUrl);
      sheetCache.set(cacheKey, {
        expiresAt: Date.now() + SHEET_CACHE_TTL_MS,
        payload,
      });
      res.json(payload);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to fetch Google Sheet right now.';
      res.status(502).json({
        ok: false,
        sheetId: cleanSheetId,
        tabName: cleanTab || null,
        error: message,
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AgarwalDial server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
