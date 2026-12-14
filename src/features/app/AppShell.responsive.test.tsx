import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/renderApp';

function setViewport(width: number) {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  window.matchMedia = vi.fn().mockImplementation((query: string) => {
    const minWidth = /min-width:\s*([\d.]+)px/.exec(query);
    const maxWidth = /max-width:\s*([\d.]+)px/.exec(query);
    const matches = minWidth
      ? width >= Number(minWidth[1])
      : maxWidth
        ? width <= Number(maxWidth[1])
        : false;
    return {
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    };
  });
  window.dispatchEvent(new Event('resize'));
}

const originalWidth = window.innerWidth;

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  setViewport(originalWidth);
  vi.unstubAllGlobals();
});

describe('navegación responsiva', () => {
  it('a 360 px muestra la barra inferior y el calendario abre en agenda', async () => {
    setViewport(360);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('[]', { status: 200 })),
    );

    renderApp('/calendario');

    const mobileNav = await screen.findByRole('navigation', {
      name: 'Navegación móvil',
    });
    expect(within(mobileNav).getByRole('button', { name: 'Hoy' })).toBeInTheDocument();
    expect(within(mobileNav).getByRole('button', { name: 'Calendario' })).toBeInTheDocument();

    const agenda = await screen.findByRole('button', { name: 'Vista de agenda' });
    expect(agenda).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Agenda académica')).toBeInTheDocument();
  });
});
