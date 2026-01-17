# Syncrup Orchestration Server (`syncrup_server`)

This Node.js service acts as the central coordinator for the Syncrup platform. It manages project metadata, repository details, and interfaces between the [Web Dashboard](../syncrup_web) and the [Intelligence Engine](../ai_server/sample).

## 🚀 Role in Ecosystem
- **Orchestration**: Manages the lifecycle of a "Project" (multiple repositories).
- **External Proxy**: Forwards indexing and analysis requests to the Python-based Intelligence Engine.
- **Relational Storage**: Uses MySQL/Prisma to store projects, repos, scan history, and user data.
- **Real-time Communication**: Uses Socket.io to stream analysis status and results to the frontend.
- **Webhooks**: Receives GitHub webhooks to trigger automatic impact analysis.

## 🛠️ Tech Stack
- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: MySQL
- **Real-time**: Socket.io

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configuration
Copy `.env.example` to `.env` and fill in your details:
```bash
cp .env.example .env
```
Key variables:
- `DATABASE_URL`: Connection string for your MySQL instance.
- `EXTERNAL_AI_API_URL`: URL of the `ai_server` (default: `http://localhost:8000`).
- `PORT`: Port for this server (default: `3001`).

### 3. Database Setup
Ensure MySQL is running, then push the schema:
```bash
npx prisma db push
```

### 4. Running the Server
```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

## 📂 Project Structure
- **`src/controllers/`**: API endpoint handlers for projects, repos, and scans.
- **`src/services/`**: Core business logic.
    - `ExternalAIService.ts`: Handles communication with the Python engine.
    - `SocketService.ts`: Manages real-time data streaming.
    - `GitService.ts`: Logic for cloning and interacting with Git repositories.
- **`prisma/`**: Prisma schema definition and migrations.
- **`src/index.ts`**: Server entry point and middleware configuration.

## 📡 Key Endpoints
- `GET /api/projects`: List all projects.
- `POST /api/repos/:repoId/index`: Trigger a new indexing scan for a repository.
- `POST /api/webhooks/github`: Endpoint for GitHub webhook integration.
