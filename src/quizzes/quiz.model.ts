import { z } from 'zod';

// Datos que se reciben para crear o editar un quiz.
export const QuizInput = z.object({
  user_id: z.number().int().positive(),
  title: z.string().trim().min(1, 'El título es obligatorio').max(120),
  description: z.string().trim().max(2000).nullable().optional(),
});

export type QuizInput = z.infer<typeof QuizInput>;

// Datos que devuelve la API.
export interface Quiz {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
}
