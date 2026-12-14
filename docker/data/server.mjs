import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, normalize } from 'node:path';

const PORT = Number(process.env.PORT ?? 8090);
const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), 'feriados');
const YEAR_PATTERN = /^\/(\d{4})(?:\/CL)?\/?$/;

function sendJson(response, status, body) {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Access-Control-Allow-Origin': '*',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': status === 200 ? 'public, max-age=86400' : 'no-store',
  });
  response.end(payload);
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    sendJson(response, 405, { error: 'Método no permitido.' });
    return;
  }

  if (url.pathname === '/health') {
    sendJson(response, 200, { status: 'ok' });
    return;
  }

  const match = YEAR_PATTERN.exec(url.pathname);
  if (!match) {
    sendJson(response, 404, {
      error: 'Ruta no encontrada. Usa /AAAA/CL, por ejemplo /2026/CL.',
    });
    return;
  }

  const fileName = normalize(`${match[1]}.json`);
  if (!/^\d{4}\.json$/.test(fileName)) {
    sendJson(response, 400, { error: 'Año inválido.' });
    return;
  }

  try {
    const payload = await readFile(join(DATA_DIR, fileName), 'utf8');
    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(payload),
      'Access-Control-Allow-Origin': '*',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=86400',
    });
    response.end(request.method === 'HEAD' ? undefined : payload);
  } catch {
    sendJson(response, 404, {
      error: `No hay feriados cargados para ${match[1]}.`,
    });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Servicio de feriados escuchando en el puerto ${PORT}.`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
