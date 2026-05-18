# Backend Problems Executer Service

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express)](https://expressjs.com/)
[![BullMQ](https://img.shields.io/badge/BullMQ-5-FE5A1E?logo=redis)](https://bullmq.io/)
[![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker)](https://www.docker.com/)

---

## 📋 Problem Statement

**Goal:** Build a backend microservice that accepts code submissions in multiple languages (C++, Java, Python), executes them safely in isolated environments, and returns results asynchronously — all while being production-ready, observable, and extensible.

---

## 🧠 Our Approach & Thinking

### 1. Why Docker for Code Isolation?

Running user-submitted code directly via `child_process` or `eval()` is dangerous. A simple `rm -rf /` or `while(true){}` could bring down the entire system.

**Decision:** Spawn each code submission inside a **lightweight, ephemeral Docker container**.

- Each container gets **limited memory (2GB)** and runs as a non-root process
- Containers are **auto-removed** after execution — no leftovers
- We pull **official language images** (`python:3.8-slim`, `gcc:latest`, `openjdk:27-ea-trixie`) ensuring consistent environments
- The host system remains fully protected behind Docker's isolation layer

### 2. Why BullMQ + Redis for Async Processing?

Synchronous execution would mean:

- API blocks until compilation + execution finishes (can take seconds)
- Concurrent submissions overwhelm the server
- No retry mechanism for transient failures

**Decision:** Use **BullMQ** (backed by **Redis**) as a job queue to process submissions **asynchronously**.

- Clients get an **immediate `202 Accepted`** response with a `submissionId`
- A **dedicated worker** picks up jobs from the queue and processes them in the background
- Jobs can be **retried** on failure, **monitored** via Bull Board dashboard, and **scaled horizontally** by adding more workers
- The API remains fast and non-blocking

### 3. Why the Strategy Pattern for Multi-Language Support?

Simply stacking `if-else` chains for each language would be brittle and hard to extend.

**Decision:** Implement the **Strategy Pattern** via `ExecutorFactory` and a `CodeExecutorStrategy` interface.

```typescript
interface CodeExecutorStrategy {
    execute(code: string, inputs: string): Promise<ExecutionResponse>;
}
```

- Each language (C++, Java, Python) implements the same interface with its own executor class
- Adding a new language = implement the interface + register it in the factory
- Clean **separation of concerns** — execution logic is decoupled from the job processing pipeline

### 4. Why Bull Board for Observability?

Without visibility into the queue, debugging production issues becomes guesswork.

**Decision:** Integrate **Bull Board** — a sleek UI dashboard that exposes real-time queue metrics:

- Number of jobs waiting, active, completed, failed
- Job details, retry attempts, error logs
- Manual job retriggering
- Available at `/ui` endpoint

### 5. Why TypeScript + Zod?

- **TypeScript** catches entire classes of bugs at compile time (null checks, type mismatches)
- **Zod** provides runtime validation for API payloads — ensuring malformed submission requests are rejected early with descriptive errors
- Strict TypeScript config (`noImplicitAny`, `strictNullChecks`, `noUnusedLocals`) enforces code quality

---

## 🏗️ Architecture Flow

```
Client (POST /api/v1/submissions)
        │
        ▼
  Express API ─── Zod validates payload ─── Queue Producer
        │                                          │
  Returns 202 Accepted                    Adds job to BullMQ Queue
  with submissionId                               │
                                                  ▼
                                        Redis (BullMQ Queue)
                                                  │
                                                  ▼
                                        SubmissionWorker
                                        (subscribes to queue)
                                                  │
                                                  ▼
                                        SubmissionJob.handle()
                                                  │
                                                  ▼
                                        ExecutorFactory
                                        (creates language-specific executor)
                                                  │
                                                  ▼
                                        Docker Container
                                        (isolated, ephemeral, memory-capped)
                                                  │
                                                  ▼
                                        Compile & Run
                                        (inside container)
                                                  │
                                                  ▼
                                        Capture stdout/stderr
                                                  │
                                                  ▼
                                        Return result → Queue completed
                                                  │
                                                  ▼
                                        Client (GET /api/v1/submissions/:id)
                                        polls for result
```

---

## 🛠️ Tech Stack

| Technology              | Purpose                                        |
| ----------------------- | ---------------------------------------------- |
| **TypeScript**          | Type-safe language, strict configuration       |
| **Node.js / Express 5** | HTTP server, routing, middleware               |
| **BullMQ**              | Job queue management, async processing         |
| **Redis**               | Queue backend, job state persistence           |
| **Docker (dockerode)**  | Container creation, management, code isolation |
| **Bull Board**          | Queue monitoring dashboard                     |
| **Zod**                 | Schema-based request validation                |
| **http-status-codes**   | Standardized HTTP status codes                 |

---

## 📁 Project Structure

```
src/
├── index.ts                          # Server entry point, starts Express + Worker
├── config/
│   ├── serverConfig.ts               # Environment variables (PORT, Redis config)
│   ├── redisConfig.ts                # Redis connection settings
│   └── bullBoardConfig.ts            # Bull Board UI dashboard setup
├── routes/
│   ├── index.ts                      # Router aggregation (/api/v1)
│   └── v1/                           # Versioned routes
├── controllers/
│   ├── pingController.ts             # Health check endpoint
│   └── submissionController.ts       # Submission create & poll handlers
├── validators/
│   └── createSubmissionValidator.ts  # Zod validation middleware
├── dtos/
│   └── CreateSubmissionDto.ts        # Request DTO + Zod schema
├── producers/
│   └── submissionQueueProducer.ts    # Enqueues submission jobs
├── queues/
│   └── submissionQueue.ts            # BullMQ queue definition
├── jobs/
│   └── SubmissionJob.ts              # Job handler — orchestrates execution
├── workers/
│   └── SubmissionWorker.ts           # BullMQ worker — consumes queue
├── containers/
│   ├── containerFactory.ts           # Generic Docker container creator
│   ├── dockerHelper.ts               # Docker stream decoder
│   ├── pullImage.ts                  # Ensures Docker image is present
│   ├── runCppDockerContainer.ts      # C++ code executor (g++ compile + run)
│   ├── runJavaDockerContainer.ts     # Java code executor (javac + run)
│   └── runPythonDockerContainer.ts   # Python code executor
├── types/
│   ├── CodeExecutorStrategy.ts       # Interface for all executors
│   ├── submissionPayload.ts          # Submission job payload type
│   ├── bullMqJobDefinition.ts        # BullMQ job interface
│   └── dockerStreamOutput.ts         # Docker output type
└── utils/
    ├── constants.ts                  # Docker images, queue names
    └── ExecutorFactory.ts            # Strategy pattern factory
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 20
- **Docker** installed and running
- **Redis** server running (default: `localhost:6379`)

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/codewithharshal/Problems-Executer-Services.git
cd Problems-Executer-Services

# 2. Install dependencies
npm install

# 3. Build TypeScript
npm run build

# 4. Configure environment
# Create a .env file in the root with:
# PORT=3000
# REDIS_PORT=6379
# REDIS_HOST=127.0.0.1

# 5. Start Redis (via Docker)
docker run -d -p 6379:6379 redis

# 6. Start the service (development mode with hot-reload)
npm run dev
```

The server will start at `http://localhost:3000`.

---

## 📡 API Endpoints

### `POST /api/v1/submissions`

Submit code for execution. Returns immediately with a `submissionId` that can be used to poll for results.

**Request Body:**

```json
{
    "userId": "user-123",
    "problem": "two-sum",
    "code": "print(input())",
    "language": "python",
    "inputCase": "5"
}
```

**Response (202 Accepted):**

```json
{
    "success": true,
    "message": "Submission queued successfully",
    "data": {
        "submissionId": "job-uuid-here"
    }
}
```

### `GET /api/v1/submissions/:submissionId`

Poll for the result of a previously submitted code.

**Response (200 OK) — Completed:**

```json
{
    "success": true,
    "message": "Submission result fetched successfully",
    "data": {
        "submissionId": "job-uuid-here",
        "state": "completed",
        "result": {
            "output": "5",
            "status": "COMPLETED"
        }
    }
}
```

**Response (200 OK) — Still Processing:**

```json
{
    "success": true,
    "message": "Submission is still processing",
    "data": {
        "submissionId": "job-uuid-here",
        "state": "active"
    }
}
```

### `GET /api/ping`

Health check endpoint.

```json
{
    "message": "Ping check ok"
}
```

### `GET /ui`

Bull Board dashboard — real-time monitoring of queues, jobs, and worker activity.

---

## 📊 Observability

The **Bull Board** dashboard (at `/ui`) provides:

- Real-time queue metrics (waiting, active, completed, failed counts)
- Individual job inspection (payload, result, error, duration)
- Manual job retriggering
- Queue management (pause, resume)

This makes production debugging straightforward — you can see exactly why a job failed and retry it with one click.

---

## 🔮 Future Improvements

- **Timeouts** — Kill containers that exceed a configurable execution time limit (already partially handled in Java executor with TLE detection)
- **Sandbox hardening** — Drop container capabilities, set CPU limits, use read-only root filesystems
- **Webhook callbacks** — Notify clients when execution completes instead of requiring polling
- **Result persistence** — Store submission results in a database (PostgreSQL / MongoDB)
- **Rate limiting** — Prevent abuse by limiting submissions per user/IP
- **Multi-version support** — Allow users to specify language version (Python 3.8 vs 3.12)

---

## 📝 License

ISC

---

_Built with ❤️ for scalable, secure code execution._
