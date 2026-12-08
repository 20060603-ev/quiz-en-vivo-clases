// Datos de prueba para Quiz en Vivo (H10.3).
// Ejecutar con: npm run seed
// Genera exactamente 10.000 registros relacionados.

import pg from 'pg';

const url = process.env.DATABASE_URL;

if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });

await client.connect();

try {
  await client.query('BEGIN');

  await client.query(`
    TRUNCATE TABLE
      responses,
      participants,
      games,
      answer_options,
      quiz_questions,
      questions,
      quizzes,
      users
    RESTART IDENTITY CASCADE
  `);

  // 100 usuarios.
  await client.query(`
    INSERT INTO users (name, email, password_hash)
    SELECT
      'Usuario ' || n,
      'usuario' || n || '@prueba.local',
      'hash-demo-' || n
    FROM generate_series(1, 100) AS n
  `);

  // 100 quizzes.
  await client.query(`
    INSERT INTO quizzes (user_id, title, description)
    SELECT
      n,
      'Quiz de prueba ' || n,
      'Descripcion del quiz ' || n
    FROM generate_series(1, 100) AS n
  `);

  // 500 preguntas.
  await client.query(`
    INSERT INTO questions (content, time_limit)
    SELECT
      'Pregunta de prueba ' || n,
      20
    FROM generate_series(1, 500) AS n
  `);

  // 500 relaciones entre quizzes y preguntas.
  await client.query(`
    INSERT INTO quiz_questions (quiz_id, question_id, position)
    SELECT
      q,
      ((q - 1) * 5) + p,
      p
    FROM generate_series(1, 100) AS q
    CROSS JOIN generate_series(1, 5) AS p
  `);

  // 2.000 opciones de respuesta.
  await client.query(`
    INSERT INTO answer_options (question_id, content, is_correct)
    SELECT
      q,
      'Opcion ' || o || ' de pregunta ' || q,
      o = 1
    FROM generate_series(1, 500) AS q
    CROSS JOIN generate_series(1, 4) AS o
  `);

  // 100 partidas.
  await client.query(`
    INSERT INTO games (quiz_id, game_code, status)
    SELECT
      n,
      'GAME' || lpad(n::text, 6, '0'),
      CASE
        WHEN n % 3 = 0 THEN 'finished'
        WHEN n % 3 = 1 THEN 'waiting'
        ELSE 'active'
      END
    FROM generate_series(1, 100) AS n
  `);

  // 3.400 participantes.
  await client.query(`
    INSERT INTO participants (game_id, nickname, score)
    SELECT
      ((n - 1) / 34) + 1,
      'Jugador ' || n,
      (n % 500)
    FROM generate_series(1, 3400) AS n
  `);

  // 3.300 respuestas.
  // Cada respuesta selecciona una opción de su misma pregunta.
  await client.query(`
    INSERT INTO responses (
      participant_id,
      question_id,
      answer_option_id,
      is_correct
    )
    SELECT
      n,
      q.id,
      a.id,
      a.is_correct
    FROM generate_series(1, 3300) AS n
    JOIN questions AS q
      ON q.id = (((((n - 1) / 34) + 1) - 1) * 5) + 1
    JOIN answer_options AS a
      ON a.question_id = q.id
     AND a.is_correct = true
  `);

  await client.query('COMMIT');

  console.log('¡Datos de prueba cargados correctamente!');
  console.log('Total: 10.000 registros.');
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}

