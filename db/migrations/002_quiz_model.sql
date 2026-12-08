-- Migracion 002: modelo de datos de Quiz en Vivo.

CREATE TABLE users (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(100) NOT NULL CHECK (char_length(trim(name)) > 0),
  email varchar(255) NOT NULL UNIQUE CHECK (char_length(trim(email)) > 0),
  password_hash text NOT NULL
);

CREATE TABLE quizzes (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title varchar(120) NOT NULL CHECK (char_length(trim(title)) > 0),
  description text
);

CREATE TABLE questions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  content text NOT NULL CHECK (char_length(trim(content)) > 0),
  time_limit integer NOT NULL CHECK (time_limit > 0)
);

CREATE TABLE quiz_questions (
  quiz_id integer NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question_id integer NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  position integer NOT NULL CHECK (position > 0),
  PRIMARY KEY (quiz_id, question_id),
  UNIQUE (quiz_id, position)
);

CREATE TABLE answer_options (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  question_id integer NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  content text NOT NULL CHECK (char_length(trim(content)) > 0),
  is_correct boolean NOT NULL,
  UNIQUE (id, question_id)
);

CREATE TABLE games (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  quiz_id integer NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  game_code varchar(10) NOT NULL UNIQUE,
  status varchar(15) NOT NULL
    CHECK (status IN ('waiting', 'active', 'finished'))
);

CREATE TABLE participants (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  game_id integer NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  nickname varchar(40) NOT NULL CHECK (char_length(trim(nickname)) > 0),
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0),
  UNIQUE (game_id, nickname)
);

CREATE TABLE responses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  participant_id integer NOT NULL
    REFERENCES participants(id) ON DELETE CASCADE,
  question_id integer NOT NULL
    REFERENCES questions(id) ON DELETE CASCADE,
  answer_option_id integer NOT NULL,
  is_correct boolean NOT NULL,
  UNIQUE (participant_id, question_id),
  FOREIGN KEY (answer_option_id, question_id)
    REFERENCES answer_options(id, question_id) ON DELETE CASCADE
);
