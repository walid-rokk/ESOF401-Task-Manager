# ESOF401 - Task Manager API

## Project Overview

This project was developed for the ESOF401 final assignment:
"From Code to Production: Package, Deploy and Observe a Small Application."

The application is a REST API built with Python and Flask, with a browser-based task management homepage.
It demonstrates containerization, continuous integration,
automated testing, and application monitoring.

## Technologies Used

- Python and Flask - Application development
- Pytest - Automated testing
- Docker - Application containerization
- Docker Compose - Multi-container deployment
- GitHub Actions - Continuous integration
- Prometheus - Metrics collection
- Grafana - Monitoring and visualization

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Open the task manager homepage |
| GET | /health | Check application health |
| GET | /tasks | Retrieve all tasks |
| POST | /tasks | Create a new task |
| GET | /tasks/{id} | Retrieve a specific task |
| GET | /metrics | Expose Prometheus metrics |

## Installation and Deployment

### Prerequisites

- Git
- Docker Desktop
- Python (for local development)

### Clone the Repository

```bash
git clone https://github.com/walid-rokk/ESOF401-Task-Manager.git
cd ESOF401-Task-Manager
```

### Start the Application

```bash
docker compose up -d --build
```

### Check Running Containers

```bash
docker compose ps
```

## Service URLs

| Service | URL |
|---------|-----|
| Task Manager homepage | http://localhost:5000 |
| Task list (JSON API) | http://localhost:5000/tasks |
| Health Check | http://localhost:5000/health |
| Metrics | http://localhost:5000/metrics |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |

## Using the Browser Interface

Open http://localhost:5000 after Docker Compose starts. Type a task title and click
**Add task** to create a task, use the search field to find tasks and select a task
to view its details. The homepage uses the existing GET and POST endpoints and
shows the service health. Use the monitoring links to open Grafana and Prometheus.
Tasks are held in memory and disappear when the API container restarts.
The API supports creating and retrieving tasks; completion and deletion are outside its scope.

## Automated Testing

Install the dependencies and run the tests:

```bash
python -m pip install -r requirements.txt
python -m pytest -v
```

## Continuous Integration

GitHub Actions automatically runs the configured CI workflow
when changes are pushed to the repository.

The workflow helps verify application quality and detect
problems before deployment.

## Monitoring and Observability

Prometheus collects application metrics through the
/metrics endpoint.

Grafana connects to Prometheus using:

http://prometheus:9090

The monitoring dashboard contains three panels:

1. Total HTTP Requests
2. Average HTTP Response Time
3. Total HTTP Errors

The exported dashboard is available in grafana-dashboard.json
and can be imported into Grafana.

## Traffic and Error Testing

Successful requests can be generated using:

```bash
curl http://localhost:5000/health
```

HTTP 404 errors can be generated using:

```bash
curl http://localhost:5000/tasks/999
```

These requests demonstrate how application activity
and errors are reflected in the Grafana dashboard.

## Logging

The application generates structured logs for application
events, task operations, warnings, and errors.

Container logs can be viewed using:

```bash
docker compose logs task-manager
```

## Project Architecture

```mermaid
flowchart LR
    A[Client] --> B[Flask API]
    B --> C[In-memory Tasks]
    B --> D[Metrics Endpoint]
    E[Prometheus] --> D
    F[Grafana] --> E
    G[GitHub Repository] --> H[GitHub Actions]
    H --> I[Automated Tests]
```

Docker Compose manages the Flask, Prometheus,
and Grafana containers.

## Project Files

- app.py - Flask application
- templates/index.html - Browser homepage
- static/styles.css - Responsive page styling
- static/app.js - Browser interactions
- test_app.py - Automated tests
- requirements.txt - Python dependencies
- Dockerfile - Docker image configuration
- docker-compose.yml - Service configuration
- prometheus.yml - Prometheus configuration
- grafana-dashboard.json - Grafana dashboard
- .github/workflows/ - GitHub Actions configuration
- README.md - Project documentation

## Limitations

The application stores tasks in memory.
Task data is lost when the application restarts.

The deployment is intended for local educational
and demonstration purposes.

## Conclusion

This project demonstrates the integration of application
development, automated testing, containerization,
continuous integration, and monitoring within a
practical DevOps workflow.

