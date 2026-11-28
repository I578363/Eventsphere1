# EventSphere

An AI-powered event discovery and community platform built with React, FastAPI, and PostgreSQL.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Docker](https://img.shields.io/badge/docker-compose-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green)
![React](https://img.shields.io/badge/React-18+-blue)

## Features

- **Discover Events** — Browse and filter hackathons, workshops, meetups, and more
- **AI Search** — Semantic search powered by local Ollama LLM + Google Events via SerpAPI
- **My Events** — Track upcoming, attended, waitlisted, and cancelled registrations
- **Calendar** — Monthly view of your registered events
- **Messages / Q&A** — Ask and answer questions for each event
- **Organizer Dashboard** — Manage your events and view attendees
- **Community** — Posts and discussions

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite + TailwindCSS |
| Backend | FastAPI + SQLAlchemy + PostgreSQL |
| AI Service | FastAPI + Ollama (local LLM) |
| Auth | JWT tokens |
| Container | Docker Compose |

## Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### 1. Clone the repo
```bash
git clone https://github.com/I578363/Eventsphere1.git
cd Eventsphere1
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Edit `.env` and fill in your values:
- `SERPAPI_KEY` — Get a free key at [serpapi.com](https://serpapi.com/users/sign_up) (100 searches/month free)

### 3. Start the application
```bash
docker compose up -d
```

### 4. Seed the database
```bash
docker exec eventsphere-backend-1 python seed.py
docker exec eventsphere-backend-1 python seed_qa.py
docker exec eventsphere-backend-1 python seed_upcoming.py
```

### 5. Open the app
Visit **http://localhost:3001**

### Demo Credentials
All seed users share the password: `Password@123`

| Username | Email |
|---|---|
| christa_ts | christa@eventsphere.io |
| arjun_dev | arjun@eventsphere.io |
| priya_singh | priya@eventsphere.io |
| ravi_kumar | ravi@eventsphere.io |
| neha_gupta | neha@eventsphere.io |

## Services

| Service | URL |
|---|---|
| Frontend | http://localhost:3001 |
| Backend API | http://localhost:8100 |
| API Docs | http://localhost:8100/docs |
| AI Service | http://localhost:8101 |
| PostgreSQL | localhost:5433 |

## Project Structure

```
eventsphere/
├── frontend/          # React + Vite app
├── backend/           # FastAPI backend
│   ├── app/
│   │   ├── routers/   # API routes
│   │   ├── models/    # SQLAlchemy models
│   │   └── core/      # Config, database
│   ├── seed.py        # Main seed data
│   ├── seed_qa.py     # Q&A seed data
│   └── seed_upcoming.py # Upcoming events seed
├── ai-service/        # AI semantic search service
├── docker-compose.yml
└── .env.example
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

## License

This project is licensed under the [MIT License](LICENSE).
