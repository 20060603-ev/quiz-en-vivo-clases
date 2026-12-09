import { Router } from 'express';
import { z } from 'zod';
import { QuizInput } from './quiz.model.ts';
import type { QuizRepository } from './quiz.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createQuizRouter(quizzes: QuizRepository): Router {
    const router = Router();

    // Listar todos los quizzes.
    router.get('/', async (_req, res) => {
        res.json(await quizzes.list());
    });

    // Obtener un quiz por ID.
    router.get('/:id', async (req, res) => {
        const quiz = await quizzes.findById(IdParam.parse(req.params.id));

        if (!quiz) {
            res.status(404).json({ error: 'Quiz no encontrado' });
            return;
        }

        res.json(quiz);
    });

    // Crear un quiz.
    router.post('/', async (req, res) => {
        const input = QuizInput.parse(req.body);
        res.status(201).json(await quizzes.create(input));
    });

    // Editar un quiz.
    router.put('/:id', async (req, res) => {
        const quiz = await quizzes.update(
            IdParam.parse(req.params.id),
            QuizInput.parse(req.body),
        );

        if (!quiz) {
            res.status(404).json({ error: 'Quiz no encontrado' });
            return;
        }

        res.json(quiz);
    });

    // Eliminar un quiz.
    router.delete('/:id', async (req, res) => {
        const removed = await quizzes.remove(IdParam.parse(req.params.id));
        res.status(removed ? 204 : 404).end();
    });

    return router;
}
