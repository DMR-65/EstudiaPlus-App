import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearHolidaysCache } from '@/features/holidays/useHolidays';
import { localAcademicRepository } from '@/services/app-data.repository';
import { renderApp } from '@/test/renderApp';
import { getTodayInSantiago } from '@/utils/dates';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function pendingFetch(): ReturnType<typeof vi.fn> {
  return vi.fn(
    (_url: string, options?: RequestInit) =>
      new Promise((_resolve, reject) => {
        options?.signal?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'));
        });
      }),
  );
}

beforeEach(() => {
  clearHolidaysCache();
});

afterEach(() => {
  vi.unstubAllGlobals();
  clearHolidaysCache();
});

describe('pantalla Hoy', () => {
  it('muestra el plan y el feriado cuando el fetch responde', async () => {
    const today = getTodayInSantiago();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse([{ date: today, name: 'Feriado de prueba', localName: 'Feriado' }]),
      ),
    );

    renderApp('/hoy');

    expect(
      await screen.findByText(/Hoy es feriado en Chile: Feriado de prueba/),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Hola, Martina/ })).toBeInTheDocument();
    expect(screen.getByText('Hoy es feriado')).toBeInTheDocument();
  });

  it('muestra un estado de carga mientras consulta los feriados', async () => {
    vi.stubGlobal('fetch', pendingFetch());

    renderApp('/hoy');

    expect(await screen.findByTestId('holidays-loading')).toBeInTheDocument();
    expect(screen.getByText(/Consultando los feriados/)).toBeInTheDocument();
  });

  it('informa un error 500 y permite reintentar', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 500)));

    renderApp('/hoy');

    expect(await screen.findByText(/no está disponible/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
    expect(
      screen.getByText(/el plan usa los datos guardados en tu dispositivo/),
    ).toBeInTheDocument();
  });

  it('guarda la disponibilidad semanal y la usa en el plan', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([])));
    const user = userEvent.setup();

    renderApp('/hoy');
    await screen.findByRole('heading', { name: /Hola, Martina/ });

    await user.click(screen.getByRole('button', { name: 'Editar disponibilidad' }));
    const dialog = await screen.findByRole('dialog');
    const monday = within(dialog).getByLabelText(/Minutos del lun/i);
    await user.clear(monday);
    await user.type(monday, '90');
    await user.click(screen.getByRole('button', { name: 'Guardar disponibilidad' }));

    await waitFor(() => {
      expect(localAcademicRepository.load()?.availability[0]).toBe(90);
    });
    expect(await screen.findByText('Disponibilidad semanal actualizada.')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
