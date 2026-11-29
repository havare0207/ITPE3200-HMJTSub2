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
-Entity Framework Core CLI version 10.0.14

---

## How to run our project

The backend API and frontend must be started separately. Keep both running while using the application.

### 1. Start the backend

Open a terminal in the root folder of our project (`ITPE3200-HMJTSub2`).

**Restore the backend dependencies:**

```bash
dotnet restore .\api\api.csproj
```
**Start the backend:**

```bash
dotnet run --project .\api\api.csproj --launch-profile http
```

The API will be available at:

- **API:** [http://localhost:5234](http://localhost:5234)
- **API documentation (Scalar):** [http://localhost:5234/scalar/v1](http://localhost:5234/scalar/v1)

The `http` launch profile starts the application in the Development environment.

### Database Initialization

Our project uses two SQLite databases:

- **`auth.db`** stores user and authentication information. It is automatically created and updated through Entity Framework Core migrations when the backend starts.
- **`GameDatabase.db`** stores game-related information. It is automatically created or updated through Entity Framework Core migrations when the backend starts in the Development environment.

Both database contexts are initialized automatically when the backend starts. No manual database migration is required when setting up a fresh copy of the project.

Preset questions are loaded from `api/Data/preset-questions.json` when the game database does not already contain preset questions.

### 2. Start the frontend

Open a second terminal in the root folder of our project.

**Navigate to the frontend folder:**

```bash
cd frontend
```

**Install the frontend dependencies:**

```bash
npm ci
```

**Start the development server:**

```bash
npm run dev
```

The frontend will be available at:

- **Frontend:** [http://localhost:5173](http://localhost:5173)

The frontend uses Vite to communicate with the backend API through its development proxy.

## Build and check

```bash
cd api
dotnet build

cd ../frontend
npm run typecheck
npm run build
```

## Configuration

The backend configuration is located in `api/appsettings.json`, with additional Development settings in `api/appsettings.Development.json`.

The SQLite database files are created locally and are excluded from Git. When setting up a fresh copy of the project, start the backend to initialize both database contexts automatically.

The JWT configuration currently included in the project is intended for development and should not be used as production credentials.


---

## Known limitations

- Active gameplay sessions are stored in the API's memory and are lost when the
  API restarts.
- The login token is stored in `localStorage` and there is no refresh token. After
  2 hours the user has to log in again.
- No role-based authorization (all registered users have the same rights).
- The API is intended to run on `localhost:5234` in Development.

