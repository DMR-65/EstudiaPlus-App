import { describe, expect, it } from 'vitest';
import {
  availabilitySchema,
  minutesSchema,
} from '@/features/planner/plannerSchema';

describe('plannerSchema', () => {
  it('acepta minutos enteros entre 1 y 1440', () => {
    expect(minutesSchema.safeParse(1).success).toBe(true);
    expect(minutesSchema.safeParse(45).success).toBe(true);
    expect(minutesSchema.safeParse(1440).success).toBe(true);
  });

  it('rechaza cero, negativos, texto, decimales y valores sobre 1440', () => {
    for (const value of [0, -5, '45', 10.5, 1441]) {
      const result = minutesSchema.safeParse(value);
      expect(result.success).toBe(false);
    }
  });

  it('exige siete días de disponibilidad con minutos válidos', () => {
    expect(availabilitySchema.safeParse([0, 30, 60, 90, 120, 45, 0]).success).toBe(true);
    expect(availabilitySchema.safeParse([0, 30, 60]).success).toBe(false);
    expect(availabilitySchema.safeParse([0, 30, 60, 90, 120, 45, -1]).success).toBe(false);
  });
});
