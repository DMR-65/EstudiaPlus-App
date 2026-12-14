import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpError } from '@/services/http.service';
import { buildHolidaysUrl, fetchHolidays } from '@/services/holidays.service';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('servicio de feriados', () => {
  it('construye la URL del año y normaliza la respuesta', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse([
        { date: '2026-01-01', name: "New Year's Day", localName: 'Año Nuevo' },
        { date: '2026-05-01', name: 'Labour Day', localName: 'Día del Trabajo' },
        { invalid: true },
      ]),
    );
    vi.stubGlobal('fetch', fetchMock);

    const holidays = await fetchHolidays(2026);

    expect(fetchMock).toHaveBeenCalledWith(
      buildHolidaysUrl(2026),
      expect.objectContaining({ signal: expect.anything() }),
    );
    expect(holidays).toEqual([
      { date: '2026-01-01', name: "New Year's Day", localName: 'Año Nuevo' },
      { date: '2026-05-01', name: 'Labour Day', localName: 'Día del Trabajo' },
    ]);
  });

  it('traduce un 401 en un mensaje comprensible', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 401)));

    await expect(fetchHolidays(2026)).rejects.toMatchObject({
      name: 'HttpError',
      status: 401,
    });
    await expect(fetchHolidays(2026)).rejects.toThrowError(
      /rechazó la solicitud \(401\)/,
    );
  });

  it('traduce un 500 en un mensaje de servicio no disponible', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 500)));

    await expect(fetchHolidays(2026)).rejects.toBeInstanceOf(HttpError);
    await expect(fetchHolidays(2026)).rejects.toThrowError(/no está disponible/);
  });

  it('traduce un fallo de red en un mensaje de conexión', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(fetchHolidays(2026)).rejects.toThrowError(/No pudimos conectar/);
  });
});
