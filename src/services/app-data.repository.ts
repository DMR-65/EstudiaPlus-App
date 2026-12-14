import { createMockEvaluations } from '@/data/mock-evaluations';
import { mockStudent } from '@/data/mock-student';
import { mockSubjects } from '@/data/mock-subjects';
import { createMockTasks } from '@/data/mock-tasks';
import {
  EVALUATION_STATUSES,
  EVALUATION_TYPES,
  SHIFTS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '@/types';
import type { AppData, Evaluation, Task, WeeklyAvailability } from '@/types';
import {
  readFromStorage,
  STORAGE_KEYS,
  writeToStorage,
} from '@/services/local-storage.service';
import { DEFAULT_AVAILABILITY } from '@/utils/constants';

export interface AcademicRepository {
  load(): AppData;
  save(data: AppData): void;
  reset(): AppData;
}

export const DATA_VERSION = 2;

function cloneInitialData(): AppData {
  return {
    version: DATA_VERSION,
    student: { ...mockStudent },
    subjects: mockSubjects.map((subject) => ({ ...subject })),
    tasks: createMockTasks(),
    evaluations: createMockEvaluations(),
    availability: [...DEFAULT_AVAILABILITY],
  };
}

export function createInitialData(): AppData {
  return cloneInitialData();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object';
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function includes<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && values.includes(value as T);
}

function isStudent(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.course) &&
    isNonEmptyString(value.school) &&
    isNonEmptyString(value.email) &&
    isNonEmptyString(value.guardianName) &&
    typeof value.academicYear === 'number' &&
    Number.isFinite(value.academicYear) &&
    includes(SHIFTS, value.shift)
  );
}

function isSubject(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.description) &&
    isNonEmptyString(value.teacher) &&
    isNonEmptyString(value.color) &&
    typeof value.isActive === 'boolean'
  );
}

function isTask(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isNonEmptyString(value.description) &&
    isNonEmptyString(value.subjectId) &&
    isNonEmptyString(value.assignedDate) &&
    isNonEmptyString(value.dueDate) &&
    includes(TASK_PRIORITIES, value.priority) &&
    includes(TASK_STATUSES, value.status)
  );
}

function isEvaluation(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }
  const optionalNumbers = [value.weighting, value.grade, value.maxScore].every(
    (number) => number === undefined || (typeof number === 'number' && Number.isFinite(number)),
  );
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isNonEmptyString(value.description) &&
    isNonEmptyString(value.subjectId) &&
    includes(EVALUATION_TYPES, value.type) &&
    isNonEmptyString(value.date) &&
    includes(EVALUATION_STATUSES, value.status) &&
    optionalNumbers
  );
}

function isAvailability(value: unknown): value is WeeklyAvailability {
  return (
    Array.isArray(value) &&
    value.length === 7 &&
    value.every(
      (minutes) => typeof minutes === 'number' && Number.isFinite(minutes) && minutes >= 0,
    )
  );
}

function defaultTaskMinutes(priority: unknown): number {
  if (priority === 'alta') {
    return 60;
  }
  if (priority === 'baja') {
    return 30;
  }
  return 45;
}

function defaultEvaluationMinutes(type: unknown): number {
  if (type === 'trabajo' || type === 'exposicion') {
    return 75;
  }
  return 45;
}

function withEstimatedMinutes(value: unknown, fallback: number): number {
  return isRecord(value) &&
    typeof value.estimatedMinutes === 'number' &&
    Number.isFinite(value.estimatedMinutes) &&
    value.estimatedMinutes > 0
    ? value.estimatedMinutes
    : fallback;
}

/**
 * Acepta datos de la versión actual y migra los de la versión 1 de la E2.
 * Devuelve null cuando el contenido no tiene la forma mínima esperada.
 */
export function normalizeAppData(value: unknown): AppData | null {
  if (!isRecord(value)) {
    return null;
  }

  if (
    !isStudent(value.student) ||
    !Array.isArray(value.subjects) ||
    !Array.isArray(value.tasks) ||
    !Array.isArray(value.evaluations) ||
    !value.subjects.every(isSubject) ||
    !value.tasks.every(isTask) ||
    !value.evaluations.every(isEvaluation)
  ) {
    return null;
  }

  const candidate = value as Partial<AppData> & Record<string, unknown>;
  const version = typeof candidate.version === 'number' ? candidate.version : 0;

  if (version !== 1 && version !== DATA_VERSION) {
    return null;
  }

  const tasks = (candidate.tasks as unknown[]).map((task) => {
    const record = isRecord(task) ? task : {};
    return {
      ...(record as unknown as Task),
      estimatedMinutes: withEstimatedMinutes(task, defaultTaskMinutes(record.priority)),
    } as unknown as Task;
  });

  const evaluations = (candidate.evaluations as unknown[]).map((evaluation) => {
    const record = isRecord(evaluation) ? evaluation : {};
    return {
      ...(record as unknown as Evaluation),
      estimatedMinutes: withEstimatedMinutes(
        evaluation,
        defaultEvaluationMinutes(record.type),
      ),
    } as unknown as Evaluation;
  });

  return {
    version: DATA_VERSION,
    student: candidate.student,
    subjects: candidate.subjects,
    tasks,
    evaluations,
    availability: isAvailability(candidate.availability)
      ? [...candidate.availability]
      : [...DEFAULT_AVAILABILITY],
  } as AppData;
}

export const localAcademicRepository: AcademicRepository = {
  load() {
    const storedData = readFromStorage<unknown>(STORAGE_KEYS.data);
    const normalized = normalizeAppData(storedData);
    if (normalized) {
      if (isRecord(storedData) && storedData.version !== DATA_VERSION) {
        try {
          localAcademicRepository.save(normalized);
        } catch {
          // La migración queda en memoria aunque el almacenamiento no esté disponible.
        }
      }
      return normalized;
    }

    const initialData = createInitialData();
    try {
      localAcademicRepository.save(initialData);
    } catch {
      // La aplicación puede funcionar en memoria aunque el almacenamiento no esté disponible.
    }
    return initialData;
  },

  save(data) {
    writeToStorage(STORAGE_KEYS.data, data);
  },

  reset() {
    const initialData = createInitialData();
    localAcademicRepository.save(initialData);
    return initialData;
  },
};
