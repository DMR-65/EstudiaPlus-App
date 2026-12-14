import { describe, expect, it } from 'vitest';
import type { Evaluation, Task, WeeklyAvailability } from '@/types';
import { planificarHoy } from '@/features/planner/planner';

const availability: WeeklyAvailability = [120, 120, 120, 120, 120, 90, 30];

function task(overrides: Partial<Task>): Task {
  return {
    id: 'task-1',
    title: 'Tarea',
    description: 'Descripción',
    subjectId: 'sub-matematica',
    assignedDate: '2026-10-20',
    dueDate: '2026-10-26',
    priority: 'media',
    status: 'pendiente',
    estimatedMinutes: 45,
    ...overrides,
  };
}

function evaluation(overrides: Partial<Evaluation>): Evaluation {
  return {
    id: 'evaluation-1',
    title: 'Evaluación',
    description: 'Descripción',
    subjectId: 'sub-matematica',
    type: 'prueba',
    date: '2026-11-02',
    status: 'programada',
    estimatedMinutes: 60,
    ...overrides,
  };
}

describe('planificarHoy', () => {
  it('reparte los minutos según vencimiento y prioridad sin superar la disponibilidad', () => {
    const plan = planificarHoy({
      date: '2026-10-26',
      availability,
      tasks: [
        task({ id: 'task-vencida', dueDate: '2026-10-24', estimatedMinutes: 60 }),
      ],
      evaluations: [
        evaluation({ id: 'eval-futura', date: '2026-11-02', estimatedMinutes: 90 }),
      ],
    });

    expect(plan.items).toHaveLength(2);
    expect(plan.items[0].id).toBe('task-vencida');
    expect(plan.items[0].allocatedMinutes).toBe(60);
    expect(plan.items[1].allocatedMinutes).toBe(60);
    expect(plan.assignedMinutes).toBe(120);
    expect(plan.freeMinutes).toBe(0);
    expect(plan.overflowMinutes).toBe(30);
  });

  it('sin disponibilidad no asigna tiempo y deja todo como excedente', () => {
    const plan = planificarHoy({
      date: '2026-10-26',
      availability: [0, 120, 120, 120, 120, 90, 30],
      tasks: [task({ estimatedMinutes: 60 }), task({ id: 'task-2', estimatedMinutes: 30 })],
      evaluations: [],
    });

    expect(plan.availableMinutes).toBe(0);
    expect(plan.items).toEqual([]);
    expect(plan.assignedMinutes).toBe(0);
    expect(plan.overflowMinutes).toBe(90);
  });

  it('prioriza una actividad vencida y le asigna sus minutos completos', () => {
    const plan = planificarHoy({
      date: '2026-10-26',
      availability: [60, 120, 120, 120, 120, 90, 30],
      tasks: [
        task({ id: 'futura', dueDate: '2026-11-02', estimatedMinutes: 45 }),
        task({ id: 'vencida', dueDate: '2026-10-22', estimatedMinutes: 45 }),
      ],
      evaluations: [],
    });

    expect(plan.items[0].id).toBe('vencida');
    expect(plan.items[0].allocatedMinutes).toBe(45);
    expect(plan.items[1].id).toBe('futura');
    expect(plan.items[1].allocatedMinutes).toBe(15);
    expect(plan.overflowMinutes).toBe(30);
  });

  it('hace visible el excedente cuando hay más trabajo que minutos', () => {
    const plan = planificarHoy({
      date: '2026-10-26',
      availability: [30, 120, 120, 120, 120, 90, 30],
      tasks: [
        task({ id: 'task-1', estimatedMinutes: 100 }),
        task({ id: 'task-2', estimatedMinutes: 80 }),
      ],
      evaluations: [],
    });

    expect(plan.assignedMinutes).toBe(30);
    expect(plan.overflowMinutes).toBe(150);
    expect(plan.freeMinutes).toBe(0);
  });

  it('en feriado no asigna estudio aunque haya disponibilidad', () => {
    const plan = planificarHoy({
      date: '2026-10-26',
      availability,
      holidays: [
        { date: '2026-10-26', name: 'Feriado de prueba', localName: 'Feriado' },
      ],
      tasks: [task({ estimatedMinutes: 60 })],
      evaluations: [],
    });

    expect(plan.isHoliday).toBe(true);
    expect(plan.holidayName).toBe('Feriado de prueba');
    expect(plan.availableMinutes).toBe(0);
    expect(plan.items).toEqual([]);
    expect(plan.overflowMinutes).toBe(60);
  });

  it('ignora tareas completadas y evaluaciones revisadas', () => {
    const plan = planificarHoy({
      date: '2026-10-26',
      availability,
      tasks: [task({ status: 'completada', estimatedMinutes: 120 })],
      evaluations: [evaluation({ status: 'revisada', estimatedMinutes: 120 })],
    });

    expect(plan.items).toEqual([]);
    expect(plan.overflowMinutes).toBe(0);
    expect(plan.freeMinutes).toBe(120);
  });
});
