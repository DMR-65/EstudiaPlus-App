import type { AppData } from '@/types';
import { normalizeAppData, DATA_VERSION } from '@/services/app-data.repository';

export class BackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BackupError';
  }
}

export interface BackupEnvelope extends AppData {
  exportedAt: string;
}

export function serializeBackup(data: AppData): string {
  const envelope: BackupEnvelope = {
    ...data,
    version: DATA_VERSION,
    exportedAt: new Date().toISOString(),
  };
  return JSON.stringify(envelope, null, 2);
}

export function parseBackup(raw: string): AppData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new BackupError('El archivo no contiene un respaldo JSON válido.');
  }

  const normalized = normalizeAppData(parsed);
  if (!normalized) {
    throw new BackupError(
      'El respaldo no tiene el formato esperado de Estudia+. No se modificaron tus datos.',
    );
  }

  return normalized;
}

export function downloadBackup(data: AppData): void {
  const blob = new Blob([serializeBackup(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `estudia-plus-respaldo-${data.student.academicYear}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function readBackupFile(file: File): Promise<AppData> {
  return parseBackup(await file.text());
}
