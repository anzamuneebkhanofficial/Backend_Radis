# 🚀 Backend_Radis — Express + MongoDB + Redis API

A production-ready REST API built with **Node.js / Express 5**, **MongoDB**, and **Redis** for caching. Supports Todos, Products, and Users resources. Deployed live on Render.

---

## 📡 Live API (No Setup Required)

The API is **already live** — you can start making requests right now without running anything locally.

### Base URL

```
https://backend-radis.onrender.com
```

> **Note:** If the Render instance is on a free tier, it may spin down after inactivity. The first request might take ~30 seconds to wake up.

### Health Check

Open your browser or use curl to verify the API is alive:

```bash
curl https://backend-radis.onrender.com/api/health
```

Expected response:

```json
{
  "status": "UP",
  "time": "2026-06-19T...",
  "uptime": 123.45,
  "services": {
    "database": "CONNECTED",
    "cache": "CONNECTED"
  }
}
```

---

## 📖 API Documentation (Postman)

The complete, interactive API documentation is hosted publicly on Postman Documenter.

### 🔗 Live Docs URL

**[https://documenter.getpostman.com/view/30919463/2sBXwvJ8uz](https://documenter.getpostman.com/view/30919463/2sBXwvJ8uz)**

Open this URL in your browser to see every endpoint with:
- Request method & URL
- Example request bodies (JSON)
- Example responses
- Code snippets in cURL, JavaScript, Python, and more

### Import Collection into Postman

You can also import the collection directly into your local Postman app:

1. Open **Postman** (download from [postman.com](https://www.postman.com/downloads/) if needed)
2. Click **Import** (top-left)
3. Choose **File** and select:
   ```
   API_DOCS/Express_Api_Redis.postman_collection.json
   ```
   *(This file is included in the repository)*
4. All endpoints will appear in your Postman sidebar, ready to use.

---

## 🛣️ API Endpoints Summary

### Root

| Method | Endpoint  | Description              |
|--------|-----------|--------------------------|
| GET    | `/`       | API status check         |
| GET    | `/api/health` | Detailed health (DB + Redis status) |

### Todos — `/api/todos`

| Method | Endpoint           | Description         |
|--------|--------------------|---------------------|
| GET    | `/api/todos`       | Get all todos       |
| POST   | `/api/todos`       | Create a new todo   |
| GET    | `/api/todos/:id`   | Get a single todo   |
| PUT    | `/api/todos/:id`   | Update a todo       |
| DELETE | `/api/todos/:id`   | Delete a todo       |

### Products — `/api/products`

| Method | Endpoint              | Description            |
|--------|-----------------------|------------------------|
| GET    | `/api/products`       | Get all products       |
| POST   | `/api/products`       | Create a new product   |
| GET    | `/api/products/:id`   | Get a single product   |
| PUT    | `/api/products/:id`   | Update a product       |
| DELETE | `/api/products/:id`   | Delete a product       |

### Users — `/api/users`

| Method | Endpoint            | Description          |
|--------|---------------------|----------------------|
| GET    | `/api/users`        | Get all users        |
| POST   | `/api/users`        | Create a new user    |
| GET    | `/api/users/:id`    | Get a single user    |
| PUT    | `/api/users/:id`    | Update a user        |
| DELETE | `/api/users/:id`    | Delete a user        |

---

## 🏃 Run Locally (Two Ways)

### Option 1: Docker (Recommended — Easiest)

> **Requirement:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) must be installed and running.

Everything (Node app + MongoDB) starts with a single command:

```bash
# Build images and start all services in the background
docker compose up -d --build
```

The API will be available at: **http://localhost:5000**

Other useful Docker commands:

```bash
# View live logs from the backend container
docker compose logs -f backend

# Stop all containers (keeps your data)
docker compose down

# Stop and delete all data volumes (clean slate)
docker compose down -v

# Check running containers
docker ps
```

---

### Option 2: Manual (Node + local services)

> **Requirements:** Node.js ≥ 20, MongoDB running locally, Redis running locally

**Step 1 — Clone the repository**

```bash
git clone https://github.com/anzamuneebkhanofficial/Backend_Radis.git
cd Backend_Radis
```

**Step 2 — Install dependencies**

```bash
npm install
```

**Step 3 — Create your environment file**

Copy the example file and fill in your values:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Then open `.env` and update the values (see the [Environment Variables](#-environment-variables) section below).

**Step 4 — Start the development server**

```bash
npm run dev
```

The server starts at: **http://localhost:5000**

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and set these values:

| Variable           | Description                                         | Example Value                          |
|--------------------|-----------------------------------------------------|----------------------------------------|
| `PORT`             | Port the server listens on                          | `5000`                                 |
| `NODE_ENV`         | Runtime environment                                 | `development` or `production`          |
| `MONGO_URI`        | MongoDB connection string                           | `mongodb://127.0.0.1:27017/todo_app`   |
| `REDIS_URL`        | Redis connection string                             | `redis://127.0.0.1:6379`              |
| `CACHE_TTL_SECONDS`| How long (seconds) data is cached in Redis          | `3600` (1 hour)                        |
| `IS_VERCEL`        | Set `true` only when deploying to Vercel            | `false`                                |
| `IS_RENDER`        | Set `true` when deploying to Render                 | `true`                                 |

> ⚠️ **Never commit your `.env` file.** It is listed in `.gitignore` and will not be pushed to GitHub.
>
> If you are using **Redis Cloud**, your `REDIS_URL` will look like:
> `redis://default:<password>@<host>:<port>`

---

## 🏗️ Project Structure

```
Backend_Radis/
├── src/
│   ├── server.js           # Entry point — starts the HTTP server
│   ├── app.js              # Express setup, middleware, routes registration
│   ├── config/
│   │   ├── db.js           # MongoDB connection
│   │   └── redis.js        # Redis client & connection helpers
│   ├── routes/
│   │   ├── todo_routes.js
│   │   ├── product_routes.js
│   │   └── user_routes.js
│   ├── controller/         # Business logic for each resource
│   ├── models/             # Mongoose schemas
│   └── utils/              # Shared helpers (e.g., cache utilities)
├── API_DOCS/
│   └── Express_Api_Redis.postman_collection.json  # Import into Postman
├── Dockerfile              # Multi-stage Docker build (dev + production)
├── docker-compose.yml      # Starts the app + MongoDB together
├── .env.example            # Template for environment variables
├── .dockerignore           # Files excluded from Docker builds
├── .gitignore              # Files excluded from Git commits
├── vercel.json             # Vercel deployment config
└── package.json            # Dependencies and npm scripts
```

---

## 🛠️ Tech Stack

| Layer       | Technology                |
|-------------|---------------------------|
| Runtime     | Node.js 24 (ESM modules)  |
| Framework   | Express.js 5              |
| Database    | MongoDB (via Mongoose 9)  |
| Cache       | Redis 4 (Redis Cloud)     |
| HTTP Logger | Morgan                    |
| CORS        | cors                      |
| Config      | dotenv                    |
| Container   | Docker + Docker Compose   |
| Deployment  | Render (live), Vercel-ready |

---

## 🚢 Deployment

### Render (current live deployment)

The app is configured for Render via environment variables. Set all the variables from the table above in your Render dashboard **Environment** tab.

Start command for Render:
```bash
node src/server.js
```

### Vercel (optional)

A `vercel.json` is included. Set `IS_VERCEL=true` in Vercel's environment variables. The app exports the Express instance as a serverless function handler.

---

## 📬 Quick Test with cURL

```bash
# Check the API is alive
curl https://backend-radis.onrender.com/

# Get all todos
curl https://backend-radis.onrender.com/api/todos

# Create a todo
curl -X POST https://backend-radis.onrender.com/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "My first todo", "completed": false}'
```

---

## 🤝 Contributing / Using this Project

1. Fork the repository on GitHub
2. Clone your fork locally
3. Create a `.env` file from `.env.example`
4. Run with Docker or locally as described above
5. For API reference, see the [Postman docs](https://documenter.getpostman.com/view/30919463/2sBXwvJ8uz)

---

## 📝 License

ISC — see `package.json` for details.
