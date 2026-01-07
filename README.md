```md
# Local Development Setup

This project uses Docker Compose to run all required services locally with a single command.

## Tech Stack
- Backend: NestJS
- Frontend: React (Vite)
- Database: PostgreSQL
- Cache: Redis
- Containerization: Docker & Docker Compose

## Prerequisites
- Docker Desktop (running)
- Node.js (LTS)

## Project Structure
```

.
├── backend/
│   └── Dockerfile
├── frontend/
│   └── Dockerfile
├── docker-compose.yml
└── README.md

````

## Run the Project

Build and start all services:
```bash
docker-compose up --build
````

## Access the Application

* Backend API: [http://localhost:3000](http://localhost:3000)
* Frontend UI: [http://localhost:5173](http://localhost:5173)

## Stop the Project

```bash
docker-compose down
```

## Restart

```bash
docker-compose up
```

## Notes

* PostgreSQL runs on port 5432
* Redis runs on port 6379
* No local installation of PostgreSQL or Redis is required
* Services communicate using Docker service names

```
```
