# ChitkaraRound1-API

REST API for the Chitkara Full Stack Engineering Challenge (Round 1).

Processes parent-child edge strings like `A->B` and returns tree hierarchies, cycle detection, and a summary.

## Author

- **Name:** Aditi Saini
- **Roll No:** 2310991510
- **Email:** aditi1510.be23@chitkara.edu.in

## Endpoint

`POST /bfhl`

### Request

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

### Response

Returns `user_id`, `email_id`, `college_roll_number`, `hierarchies`, `invalid_entries`, `duplicate_edges`, and `summary`.

## Local setup

```bash
npm install
npm start
```

Server runs on `http://localhost:3000`.

Quick test:

```bash
node test/run-example.js
```

## Deploy on Render

1. Push this repo to GitHub.
2. Create a new **Web Service** on Render and connect the repo.
3. Build command: `npm install`
4. Start command: `npm start`
5. CORS is already enabled for cross-origin frontend calls.

You can also import `render.yaml` if using Render Blueprints.

## Notes

- Valid edges use single uppercase letters: `A->B`
- Duplicate edges are tracked separately
- Cycles return `has_cycle: true` with an empty `tree` object
