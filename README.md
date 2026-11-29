# ITPE3200-HMJTSub2
Application: Subapp 2
Course: ITPE3200 - Web applications
Architecture: ASP.NET Core 10 Web API + SPA
Group name: HMJT

**Code Pursuit** is a gamified coding and trivia web application built with ASP.NET Core 10 Web API and React with TypeScript. The application combines local multiplayer gameplay with question management, user accounts, custom games, personal notes and learning resources.

Main features include:

- Interactive local multiplayer gameplay for 2–6 players
- Dice-based board movement
- Six coding and game-related categories (Java, JavaScript, HTML/CSS, Python, Game History, C#)
- Standard and Custom Game modes
- Difficulty selection
- Wedge collection and final-question gameplay
- Preset questions stored in JSON
- User registration, login and logout
- User-owned custom games with CRUD functionality
- Question management for custom games with CRUD functionality
- Explore Questions with multi-parameter search and content filtering
- Personal Notes with CRUD functionality
- Category learning resources
- SQLite databases with Entity Framework Core
- Ownership-based access control
- Registration, login (JWT), protected routes, ownership checks
- Server-side validation (DTO data annotations), client-side input constraints,
  error handling and `ILogger` logging

---

## Technology Stack

- Backend: ASP.NET Core 10 Web API, C#, Entity Framework Core, SQLite
- Frontend: React, TypeScript, Vite, React Router, Bootstrap
- Authentication: ASP.NET Core Identity with JWT Bearer tokens
- Patterns: Repository pattern, dependency injection, DTOs, frontend service layer
- API documentation: OpenAPI / Scalar

---

## Requirements

- .NET SDK 10.0 (developed with 10.0.400) – https://dotnet.microsoft.com/download
- Node.js 24.x with npm (developed with 24.13.1) – https://nodejs.org
- No external services or API keys are needed. The databases are SQLite files.

---

## How to run

Open two terminals.

**1. Start the API**

```bash
cd api
dotnet run --launch-profile http
```

The launch profile sets `ASPNETCORE_ENVIRONMENT=Development`. This is required:
the database migration and the preset-question seeding only run in Development.
The first start applies the migrations and loads the preset questions from
`api/Data/preset-questions.json`. The API runs on http://localhost:5234 and its
documentation (Scalar) opens at http://localhost:5234/scalar/v1.

**2. Start the frontend**

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown in the terminal (normally http://localhost:5173). Vite
forwards requests to `/api` to the API on port 5234, so the API must be running
first and must use that port. Note that npm install requires internet access.

## Backend unit tests

From the project root directory, run:

```bash
dotnet test tests/HMJT.Api.Tests/HMJT.Api.Tests.csproj 
```

## Logging in

There are no pre-made accounts. Click **Register** and create one. Password
rules: at least 10 characters, with an uppercase letter, a lowercase letter,
a digit and a special character. Then log in.

Standard games can be played without an account. Custom games, questions,
game management and notes require login. A login lasts 2 hours.

---

## Build and check

```bash
cd api
dotnet build

cd ../frontend
npm run typecheck
npm run build
```

## Configuration

`api/appsettings.json` contains the SQLite connection strings
(`GameDatabase.db`, `auth.db`) and the JWT settings. The JWT key in this file is
a **development key only** and must be replaced (for example through an
environment variable or user secrets) before any real deployment.

---

## Known limitations

- Active gameplay sessions are stored in the API's memory and are lost when the
  API restarts.
- The login token is stored in `localStorage` and there is no refresh token. After
  2 hours the user has to log in again.
- No role-based authorization (all registered users have the same rights).
- The API is intended to run on `localhost:5234` in Development.

