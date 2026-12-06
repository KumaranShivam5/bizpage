import { SheetFetchResponse } from '../types/directory';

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

  const response = await fetch(`/api/sheet?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  const data = (await response.json()) as SheetFetchResponse;
  if (!response.ok && !data.error) {
    throw new Error(`Failed to fetch Google Sheet (${response.status})`);
  }
  return data;
}
