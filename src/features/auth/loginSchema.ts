import { z } from 'zod';

export const loginSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(3, 'Escribe tu nombre o apodo.')
    .max(40, 'Usa como máximo 40 caracteres.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
