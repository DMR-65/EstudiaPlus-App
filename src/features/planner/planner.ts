import type {
  ActivityKind,
  Evaluation,
  Holiday,
  PlannedActivity,
  Task,
  TaskPriority,
  TodayPlan,
  WeeklyAvailability,
} from '@/types';
import { parseDateOnly } from '@/utils/dates';

export interface PlannerInput {
  date: string;
  tasks: Task[];
  evaluations: Evaluation[];
  availability: WeeklyAvailability;
  holidays?: Holiday[];
}

function weekdayIndex(date: string): number {
  const parsed = parseDateOnly(date);
  return Number.isNaN(parsed.getTime()) ? 0 : (parsed.getDay() + 6) % 7;
}

function evaluationPriority(evaluation: Evaluation, date: string): TaskPriority {
  if (evaluation.date <= date || (evaluation.weighting ?? 0) >= 30) {
    return 'alta';
  }
  return 'media';
}

function isOverdue(dueDate: string, date: string): boolean {
  return dueDate < date;
}

interface Candidate {
  id: string;
  kind: ActivityKind;
  title: string;
  subjectId: string;
  priority: TaskPriority;
  dueDate: string;
  estimatedMinutes: number;
  overdue: boolean;
}

function buildCandidates(input: PlannerInput): Candidate[] {
  const tasks: Candidate[] = input.tasks
    .filter((task) => task.status !== 'completada')
    .map((task) => ({
      id: task.id,
      kind: 'task',
      title: task.title,
      subjectId: task.subjectId,
      priority: task.priority,
      dueDate: task.dueDate,
      estimatedMinutes: task.estimatedMinutes,
      overdue: isOverdue(task.dueDate, input.date),
    }));

  const evaluations: Candidate[] = input.evaluations
    .filter((evaluation) => evaluation.status !== 'revisada')
    .map((evaluation) => ({
      id: evaluation.id,
      kind: 'evaluation',
      title: evaluation.title,
      subjectId: evaluation.subjectId,
      priority: evaluationPriority(evaluation, input.date),
      dueDate: evaluation.date,
      estimatedMinutes: evaluation.estimatedMinutes,
      overdue: isOverdue(evaluation.date, input.date),
    }));

  return [...tasks, ...evaluations].sort((left, right) => {
    if (left.overdue !== right.overdue) {
      return left.overdue ? -1 : 1;
    }
    if (left.dueDate !== right.dueDate) {
      return left.dueDate < right.dueDate ? -1 : 1;
    }
    const weightDifference =
      priorityWeight(right.priority) - priorityWeight(left.priority);
    if (weightDifference !== 0) {
      return weightDifference;
    }
    return left.id.localeCompare(right.id);
  });
}

function priorityWeight(priority: TaskPriority): number {
  if (priority === 'alta') {
    return 3;
  }
  if (priority === 'media') {
    return 2;
  }
  return 1;
}

function findHoliday(date: string, holidays: Holiday[]): Holiday | undefined {
  return holidays.find((holiday) => holiday.date === date);
}

/**
 * Reparte los minutos disponibles del día entre las actividades pendientes.
 * Primero lo vencido, luego lo que vence antes y, a igualdad de fecha, la prioridad.
 * Es una función pura para poder probarla sin navegador ni almacenamiento.
 */
export function planificarHoy(input: PlannerInput): TodayPlan {
  const holiday = findHoliday(input.date, input.holidays ?? []);
  const isHoliday = Boolean(holiday);
  const availableMinutes = isHoliday
    ? 0
    : Math.max(0, input.availability[weekdayIndex(input.date)] ?? 0);

  const candidates = buildCandidates(input);
  const pendingMinutes = candidates.reduce(
    (total, candidate) => total + candidate.estimatedMinutes,
    0,
  );

  let remaining = availableMinutes;
  const items: PlannedActivity[] = [];

  for (const candidate of candidates) {
    if (remaining <= 0) {
      break;
    }
    const allocatedMinutes = Math.min(remaining, candidate.estimatedMinutes);
    if (allocatedMinutes <= 0) {
      continue;
    }
    remaining -= allocatedMinutes;
    items.push({
      id: candidate.id,
      kind: candidate.kind,
      title: candidate.title,
      subjectId: candidate.subjectId,
      priority: candidate.priority,
      dueDate: candidate.dueDate,
      estimatedMinutes: candidate.estimatedMinutes,
      allocatedMinutes,
      overdue: candidate.overdue,
    });
  }

  const assignedMinutes = items.reduce(
    (total, item) => total + item.allocatedMinutes,
    0,
  );

  return {
    date: input.date,
    availableMinutes,
    assignedMinutes,
    overflowMinutes: Math.max(0, pendingMinutes - assignedMinutes),
    freeMinutes: Math.max(0, availableMinutes - assignedMinutes),
    isHoliday,
    holidayName: holiday?.name,
    items,
  };
}
