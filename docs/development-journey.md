# Development journey: [your game title] API

Student: [your name] · Section: [3-1 or 3-2] · Group: [group name]

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: [e.g. Nov 4 to Nov 7, 2026] · Time spent: [hours]
- Goal: [one sentence]
- What I built: [files and endpoints]
- Evidence: [pull request link] · [two or three commit hashes]
- Problem I hit: [the error or wrong behaviour]
- How I solved it: [what you tried, what worked, where you found the answer]
- Decision I made and why: [a rule, a limit or a name, and its cost]
- Changes to my design set: [ERD, data dictionary or endpoint table changes, or "none"]
- What I would explain to a classmate: [one idea, in your own words]

## M2 · The question bank

## M3 · Gameplay

## M4 · Automated tests and server preparation

### Week 14 · Automated tests and CORS

- **What I built:** Added Jest unit tests for scoring boundaries, unseated answer rejection, consistent login errors, and questions with multiple correct choices. Added Supertest HTTP coverage for auth, users, question sets, sessions, results, game information, health, API docs, and CORS.
- **Test data and safety:** The test setup uses a separate `${DB_NAME}_test` database and reloads seed data. HTTP tests create records with unique test values.
- **How I checked it:** `npm test` passed 41 tests. `npm run test:coverage` also passed all 41 tests and reported 63.41% line coverage. The CORS HTTP cases check that listed origins are allowed and unlisted origins do not receive `access-control-allow-origin`.
- **What I learned:** A response status alone is not enough to show that an API error is handled consistently; tests should also check `res.body.error.code`.
- **Branch and PR:** PR [#12](https://github.com/karen-bansale/Library-Mayhem-api/pull/12) is open from `feature/tests` into `feature/deploy-prep`. Its CI stops at G because the inherited history includes three commits created with GitHub's web editor/upload. K and L do not run in that scorecard job; the local Jest/coverage and CORS HTTP checks pass.

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
