export const schema=`
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE users ADD COLUMN IF NOT EXISTS active_at timestamptz NOT NULL DEFAULT now(), ADD COLUMN IF NOT EXISTS ai_day date, ADD COLUMN IF NOT EXISTS ai_used int NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS scores (
  user_id text PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  rank text NOT NULL DEFAULT '', stars int, wins int NOT NULL DEFAULT 0, losses int NOT NULL DEFAULT 0,
  revision int NOT NULL DEFAULT 0, last_event timestamptz);
ALTER TABLE scores ADD COLUMN IF NOT EXISTS division int, ADD COLUMN IF NOT EXISTS goal text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS start text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS goal_stars int,
  ADD COLUMN IF NOT EXISTS start_division int, ADD COLUMN IF NOT EXISTS start_stars int;
-- The row holds the game on screen now. What belongs to the other game waits in shelf, under its own name.
ALTER TABLE scores ADD COLUMN IF NOT EXISTS game text NOT NULL DEFAULT 'mlbb', ADD COLUMN IF NOT EXISTS firsts int NOT NULL DEFAULT 0, ADD COLUMN IF NOT EXISTS shelf jsonb NOT NULL DEFAULT '{}';
CREATE TABLE IF NOT EXISTS overlay_links (
  user_id text PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE overlay_links ADD COLUMN IF NOT EXISTS look jsonb, ADD COLUMN IF NOT EXISTS seen_at timestamptz, ADD COLUMN IF NOT EXISTS open_at timestamptz;
CREATE TABLE IF NOT EXISTS sessions (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at timestamptz NOT NULL DEFAULT now(), rank text NOT NULL DEFAULT '', division int, stars int);
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS gap int NOT NULL DEFAULT 0, ADD COLUMN IF NOT EXISTS game text NOT NULL DEFAULT 'mlbb';
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id,id);
CREATE TABLE IF NOT EXISTS matches (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, session_id int NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  won boolean NOT NULL, automatic boolean NOT NULL, played_at timestamptz NOT NULL DEFAULT now(),
  rank text NOT NULL, division int, stars int);
ALTER TABLE matches ADD COLUMN IF NOT EXISTS place int;
CREATE INDEX IF NOT EXISTS matches_session ON matches(session_id,id);
CREATE TABLE IF NOT EXISTS reports (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(), kind text NOT NULL, note text NOT NULL DEFAULT '', detector text NOT NULL DEFAULT '',
  score jsonb NOT NULL, match jsonb, pictures jsonb NOT NULL DEFAULT '[]');
CREATE INDEX IF NOT EXISTS reports_user ON reports(user_id,created_at);
CREATE INDEX IF NOT EXISTS reports_age ON reports(created_at);
CREATE TABLE IF NOT EXISTS faults (
  id text PRIMARY KEY, place text NOT NULL, path text NOT NULL, message text NOT NULL, stack text NOT NULL, agent text NOT NULL, version text NOT NULL,
  count int NOT NULL DEFAULT 1, first_at timestamptz NOT NULL DEFAULT now(), last_at timestamptz NOT NULL DEFAULT now());
`;
