import { z } from 'zod';
import { MAX_DAILY_MINUTES } from '@/utils/constants';

const minutesMessage = 'Usa un número entero de minutos entre 1 y 1440.';

export const minutesSchema = z
  .number({ error: 'Ingresa los minutos disponibles.' })
  .int(minutesMessage)
  .min(1, minutesMessage)
  .max(MAX_DAILY_MINUTES, minutesMessage);

export const availabilityDaySchema = z
  .number({ error: 'Ingresa los minutos disponibles.' })
  .int('Usa un número entero de minutos.')
  .min(0, 'Los minutos no pueden ser negativos.')
  .max(MAX_DAILY_MINUTES, `Máximo ${MAX_DAILY_MINUTES} minutos por día.`);

export const availabilitySchema = z
  .array(availabilityDaySchema)
  .length(7, 'La disponibilidad debe cubrir los siete días de la semana.');

export type AvailabilityValues = z.infer<typeof availabilitySchema>;

export function isValidAvailability(value: unknown): value is number[] {
  return availabilitySchema.safeParse(value).success;
}
