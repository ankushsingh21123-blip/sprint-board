# Sprint Board

A small full stack task board built as a proof project for a full stack internship application (OpalCode, Full Stack Development). Built with AI assistance. The data is synthetic.

- Front end: React 18 and Vite. Three columns, add, move, delete, search, loading and error states.
- Back end: Node serverless function `api/tasks.js` (GET, POST, PATCH, DELETE) on top of `lib/store.js`, with validation and JSON error responses (400, 404, 405, 422).
- Tests: 9 tests with `node --test` covering the store and the HTTP handler.

## Run
    npm install
    npm test
    npm run dev      # front end only; the API runs on Vercel

## Known limits
The task store is in memory per serverless instance, so data is not durable and can differ between instances. No auth, no database.
