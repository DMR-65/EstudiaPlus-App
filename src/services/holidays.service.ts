import type { Holiday } from '@/types';
import { fetchJson } from '@/services/http.service';

interface NagerHoliday {
  date?: unknown;
  name?: unknown;
  localName?: unknown;
}

export const DEFAULT_HOLIDAYS_API_URL =
  'https://date.nager.at/api/v3/PublicHolidays';

function getBaseUrl(): string {
  const configured = import.meta.env.VITE_HOLIDAYS_API_URL;
  return (configured && configured.trim() !== ''
    ? configured
    : DEFAULT_HOLIDAYS_API_URL
  ).replace(/\/+$/, '');
}

export function buildHolidaysUrl(year: number | string): string {
  return `${getBaseUrl()}/${year}/CL`;
}

function toHoliday(value: NagerHoliday): Holiday | null {
  if (typeof value.date !== 'string' || typeof value.name !== 'string') {
    return null;
  }
  return {
    date: value.date,
    name: value.name,
    localName: typeof value.localName === 'string' ? value.localName : undefined,
  };
}

export async function fetchHolidays(
  year: number | string,
  signal?: AbortSignal,
): Promise<Holiday[]> {
  const payload = await fetchJson<NagerHoliday[]>(buildHolidaysUrl(year), { signal });
  if (!Array.isArray(payload)) {
    return [];
  }
  return payload
    .map(toHoliday)
    .filter((holiday): holiday is Holiday => holiday !== null);
}
