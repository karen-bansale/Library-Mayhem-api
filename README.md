# Library Mayhem API

Backend API for **Library Mayhem**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Karen Bansale (karen-bansale), BSCS 3-2
- Group and game concept: Group 12 

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone [repository-url]
cd [folder-name]
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |

## Endpoints (Hub Contract v1.2)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |
| POST | /sessions | Create a new game session (Lobby) | Host | 201 |
| GET | /sessions/:code | Read session details by code | Authenticated User | 200 |
| PATCH | /sessions/:code | Update session status (e.g., `RUNNING`) | Host | 200 |
| POST | /sessions/:code/players | Join a game session / re-join | Player | 201 (or 200 on re-join) |
| GET | /sessions/:code/players | List all players in a session | Authenticated User | 200 |

## What "completed" means in my game

A player completed the game when they answered every question in the question set, regardless of whether their answers were correct or incorrect.

## Tables

users
question_sets
questions
choices
game_sessions
players
answers

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |

## How to run the tests

Start PostgreSQL and make sure the database settings in `.env` are correct. Jest uses a separate database named `${DB_NAME}_test`; its global setup rebuilds that database and reloads the seed data before running tests. Do not use production data in this test database.

```sh
npm test
npm run test:coverage
```

`npm test` runs the unit and HTTP tests in one process. `npm run test:coverage` runs the same tests and prints the coverage report for `src/**/*.js`, excluding `src/server.js`. The latest run passed 41 tests, with 63.41% line coverage.

Live API: https://library-mayhem-api.onrender.com/api/v1

## Demo accounts
- Password: LibraryPass123!
