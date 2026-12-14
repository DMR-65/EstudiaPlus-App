export class HttpError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export interface FetchJsonOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

function messageForStatus(status: number): string {
  if (status === 401) {
    return 'El servicio de feriados rechazó la solicitud (401). Inténtalo más tarde.';
  }
  if (status === 403) {
    return 'El servicio de feriados no autoriza esta consulta (403).';
  }
  if (status === 404) {
    return 'No encontramos feriados para ese año (404).';
  }
  if (status >= 500) {
    return 'El servicio de feriados no está disponible en este momento. Inténtalo de nuevo.';
  }
  return `El servicio de feriados respondió con un error (${status}).`;
}

/**
 * Fetch con tiempo máximo de espera y mensajes en español.
 * Se mantiene separado de la vista para poder probar los estados de error.
 */
export async function fetchJson<T>(
  url: string,
  options: FetchJsonOptions = {},
): Promise<T> {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 8000;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const signal = options.signal
    ? AbortSignal.any([options.signal, controller.signal])
    : controller.signal;

  try {
    const response = await fetch(url, {
      signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new HttpError(messageForStatus(response.status), response.status);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new HttpError(
        'La consulta de feriados tardó demasiado. Revisa tu conexión e inténtalo de nuevo.',
      );
    }
    throw new HttpError(
      'No pudimos conectar con el servicio de feriados. Revisa tu conexión e inténtalo de nuevo.',
    );
  } finally {
    clearTimeout(timeout);
  }
}
