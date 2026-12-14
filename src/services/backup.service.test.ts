import { describe, expect, it } from 'vitest';
import { createInitialData } from '@/services/app-data.repository';
import {
  BackupError,
  parseBackup,
  serializeBackup,
} from '@/services/backup.service';

describe('respaldo de datos', () => {
  it('serializa y restaura un respaldo válido conservando la disponibilidad', () => {
    const data = createInitialData();
    data.availability = [30, 45, 60, 75, 90, 105, 0];

    const restored = parseBackup(serializeBackup(data));

    expect(restored.student.name).toBe(data.student.name);
    expect(restored.tasks).toHaveLength(data.tasks.length);
    expect(restored.availability).toEqual([30, 45, 60, 75, 90, 105, 0]);
  });

  it('migra un respaldo de la versión 1 agregando minutos y disponibilidad', () => {
    const legacy = {
      version: 1,
      student: createInitialData().student,
      subjects: createInitialData().subjects,
      tasks: [
        {
          id: 'legacy-task',
          title: 'Tarea antigua',
          description: 'Sin minutos estimados.',
          subjectId: 'sub-matematica',
          assignedDate: '2026-10-20',
          dueDate: '2026-10-25',
          priority: 'alta',
          status: 'pendiente',
        },
      ],
      evaluations: [],
    };

    const restored = parseBackup(JSON.stringify(legacy));

    expect(restored.version).toBe(2);
    expect(restored.tasks[0].estimatedMinutes).toBe(60);
    expect(restored.availability).toHaveLength(7);
  });

  it('rechaza un archivo corrupto sin devolver datos parciales', () => {
    expect(() => parseBackup('{ no es json')).toThrow(BackupError);
    expect(() => parseBackup('{"version": 2}')).toThrow(BackupError);
  });
});
