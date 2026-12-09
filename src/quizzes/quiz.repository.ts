import type { Pool } from '../shared/db.ts';
import type { Quiz, QuizInput } from './quiz.model.ts';

type QuizRow = {
    id: number;
    user_id: number;
    title: string;
    description: string | null;
};

const COLUMNS = 'id, user_id, title, description';

export function createQuizRepository(pool: Pool) {
    return {
        // Obtener todos los quizzes.
        async list(): Promise<Quiz[]> {
            const { rows } = await pool.query<QuizRow>(
                `SELECT ${COLUMNS}
         FROM quizzes
         ORDER BY id DESC
         LIMIT 500`,
            );

            return rows;
        },

        // Buscar un quiz por su ID.
        async findById(id: number): Promise<Quiz | null> {
            const { rows } = await pool.query<QuizRow>(
                `SELECT ${COLUMNS}
         FROM quizzes
         WHERE id = $1`,
                [id],
            );

            return rows[0] ?? null;
        },

        // Crear un quiz.
        async create(input: QuizInput): Promise<Quiz> {
            const { rows } = await pool.query<QuizRow>(
                `INSERT INTO quizzes (user_id, title, description)
         VALUES ($1, $2, $3)
         RETURNING ${COLUMNS}`,
                [input.user_id, input.title, input.description ?? null],
            );

            return rows[0]!;
        },

        // Actualizar un quiz.
        async update(id: number, input: QuizInput): Promise<Quiz | null> {
            const { rows } = await pool.query<QuizRow>(
                `UPDATE quizzes
         SET user_id = $2, title = $3, description = $4
         WHERE id = $1
         RETURNING ${COLUMNS}`,
                [id, input.user_id, input.title, input.description ?? null],
            );

            return rows[0] ?? null;
        },

        // Eliminar un quiz.
        async remove(id: number): Promise<boolean> {
            const result = await pool.query(
                'DELETE FROM quizzes WHERE id = $1',
                [id],
            );

            return (result.rowCount ?? 0) > 0;
        },
    };
}

export type QuizRepository = ReturnType<typeof createQuizRepository>;
