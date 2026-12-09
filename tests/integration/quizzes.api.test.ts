import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
    process.loadEnvFile('.env');
} catch {
    // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

beforeEach(async () => {
    await pool.query('TRUNCATE quizzes, users RESTART IDENTITY CASCADE');

    await pool.query(
        `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)`,
        ['Usuario de prueba', 'prueba@test.local', 'hash-demo'],
    );
});

afterAll(async () => {
    await pool.end();
});

describe('API /api/quizzes', () => {
    it('crea un quiz y lo devuelve en la lista', async () => {
        const created = await request(app)
            .post('/api/quizzes')
            .send({
                user_id: 1,
                title: 'Quiz de programación',
                description: 'Preguntas de programación',
            });

        expect(created.status).toBe(201);
        expect(created.body).toMatchObject({
            id: 1,
            user_id: 1,
            title: 'Quiz de programación',
        });

        const list = await request(app).get('/api/quizzes');

        expect(list.status).toBe(200);
        expect(list.body).toHaveLength(1);
    });

    it('obtiene un quiz por su ID', async () => {
        await request(app).post('/api/quizzes').send({
            user_id: 1,
            title: 'Quiz de prueba',
        });

        const res = await request(app).get('/api/quizzes/1');

        expect(res.status).toBe(200);
        expect(res.body.title).toBe('Quiz de prueba');
    });

    it('rechaza un título vacío con 400', async () => {
        const res = await request(app).post('/api/quizzes').send({
            user_id: 1,
            title: ' ',
        });

        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Datos no válidos');
    });

    it('edita un quiz existente', async () => {
        await request(app).post('/api/quizzes').send({
            user_id: 1,
            title: 'Original',
        });

        const res = await request(app).put('/api/quizzes/1').send({
            user_id: 1,
            title: 'Quiz editado',
            description: 'Descripción nueva',
        });

        expect(res.status).toBe(200);
        expect(res.body.title).toBe('Quiz editado');
    });

    it('elimina un quiz y luego responde 404', async () => {
        await request(app).post('/api/quizzes').send({
            user_id: 1,
            title: 'Temporal',
        });

        expect((await request(app).delete('/api/quizzes/1')).status).toBe(204);
        expect((await request(app).get('/api/quizzes/1')).status).toBe(404);
    });

    it('no permite inyección SQL en el título', async () => {
        const malicious = "x'); DROP TABLE quizzes; --";

        const res = await request(app).post('/api/quizzes').send({
            user_id: 1,
            title: malicious,
        });

        expect(res.status).toBe(201);
        expect(res.body.title).toBe(malicious);
        expect((await request(app).get('/api/quizzes')).body).toHaveLength(1);
    });
});
