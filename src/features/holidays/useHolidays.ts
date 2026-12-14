import { useCallback, useEffect, useState } from 'react';
import type { Holiday } from '@/types';
import { HttpError } from '@/services/http.service';
import { fetchHolidays } from '@/services/holidays.service';

export type HolidaysStatus = 'loading' | 'success' | 'error';

export interface HolidaysState {
  status: HolidaysStatus;
  holidays: Holiday[];
  error: string | null;
  retry: () => void;
}

const cache = new Map<string, Holiday[]>();

export function clearHolidaysCache(): void {
  cache.clear();
}

export function useHolidays(year: string): HolidaysState {
  const [status, setStatus] = useState<HolidaysStatus>(() =>
    cache.has(year) ? 'success' : 'loading',
  );
  const [holidays, setHolidays] = useState<Holiday[]>(() => cache.get(year) ?? []);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    cache.delete(year);
    setReloadKey((value) => value + 1);
  }, [year]);

  useEffect(() => {
    const cached = cache.get(year);
    if (cached) {
      setHolidays(cached);
      setStatus('success');
      setError(null);
      return;
    }

    const controller = new AbortController();
    let active = true;

    setStatus('loading');
    setError(null);

    fetchHolidays(year, controller.signal)
      .then((result) => {
        if (!active) {
          return;
        }
        cache.set(year, result);
        setHolidays(result);
        setStatus('success');
      })
      .catch((caught: unknown) => {
        if (!active) {
          return;
        }
        setStatus('error');
        setError(
          caught instanceof HttpError
            ? caught.message
            : 'No pudimos cargar los feriados. Inténtalo de nuevo.',
        );
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [year, reloadKey]);

  return { status, holidays, error, retry };
}
