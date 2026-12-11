# Study Rabbit Backend!!

REST API for Study Rabbit (ICSI 418Y, Team 15). Node.js + Express + MongoDB Atlas (Mongoose).

## 1. Install
Requirements = Node.js 18+ and the main demo uses the free tier, but with slightly more secure infrastructure, this project could expand far beyond a free tier.

```bash
cd study-rabbit-backend
npm install
```

## 2. Config/General

need .env, for this project, it's never committed though as for good practice, the example for it can be assumed from the below table though:

| Var | How to interpret |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGODB_URI` | Atlas connection string, e.g. `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/studyrabbit?retryWrites=true&w=majority` |
| `JWT_SECRET` | any long rand string (dm for it this just placeholder) |
| `JWT_EXPIRES_IN` | token lifetime, we used `30d`, some use `7d` |
| `CLIENT_ORIGIN` | frontend URLs allowed by CORS, depends on proj but default to `http://localhost:5173,http://localhost:3000` |


## 3. HOW START
```bash
npm run dev
npm start
```
Please check http://localhost:5000/api/health before starting should return `{"status":"ok"}`

Although when you run the project and check localhost:5000 it might show invalid, but that can be ignored, only health is important.
We used basic Vite for frontend
just run `npm install` then `npm run dev` in respective folder will go (http://localhost:5173)

## 4. How we sample data
```bash
npm run seed
```
Creates a demo "student" account with 3 habits
also has logged time and timer session
looks like this: `demo@studyrabbit.com` / `password123`

There is one user role, Student. Each student will only be able to see and change their OWN habits + time entries and timer sessions
Also the system role we did earlier = server here

To try, log in as the demo student, add habit, record time on it, view the list with totals, start a study timer.

## 5. Tests
With the server running in another terminal run this (also make sure to cd into backend and frontend respectively when doing npm run dev)
```bash
npm run test:api
```
This will run the 5 critical use cases (also validation/failure cases),
It also checks NFR-01, NFR-02, NFR-05. (this was security/performance/reliability) 
Prints a pass/fail table and saves `test-results.md`. 
It just uses temp accounts so it'll delete them afterwards.

## Auth
Everything except `/api/auth/*`, `/api/tips/*` and `/api/health` needs the header
`Authorization: Bearer <token>` (the token is returned by register/login).

## Exhaustive list of endpoints, the health has been tested of each
| Method | Path | Body | Story |
|---|---|---|---|
| POST | /api/auth/register | `{email, password, confirmPassword?}` | US-01 |
| POST | /api/auth/login | `{email, password}` | US-02 |
| GET | /api/auth/me | | |
| GET | /api/habits | | US-03, US-07 (each habit has `totalMins`) |
| POST | /api/habits | `{name, description?, startMonth?, endMonth?, color?}` | US-04 |
| PUT | /api/habits/:id | `{name?, description?, startMonth?, endMonth?, color?}` | US-05 |
| DELETE | /api/habits/:id | | extra |
| POST | /api/habits/:id/logs | `{durationMins}` or `{hours, minutes}`, `note?`, `loggedAt?` | US-06 |
| GET | /api/habits/:id/logs | | US-07 |
| GET | /api/timer/preferences | | US-08 (modes + default minutes) |
| PUT | /api/timer/preferences | `{focusMins?, shortBreakMins?, longBreakMins?}` | US-08 |
| POST | /api/timer/sessions | `{mode?, plannedMins?}` | US-08 (press Start) |
| PATCH | /api/timer/sessions/:id/end | `{status?: completed\|cancelled, actualMins?}` | US-08 (timer done/stopped) |
| GET | /api/timer/sessions | | past sessions |
| GET | /api/tips?category= | | US-09 |
| GET | /api/tips/random | | US-09 |

Please note countdown just runs in the browser, and the api will record the sessions, but not the timer
Enjoy!