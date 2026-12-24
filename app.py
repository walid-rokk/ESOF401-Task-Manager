from flask import Flask, request, jsonify, Response, g, render_template
import logging
import json
import time
from datetime import datetime, timezone
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST
app = Flask(__name__)
# Prometheus monitoring
REQUEST_COUNT = Counter(
    "http_requests_total",
    "Total HTTP requests",
    ["method", "endpoint", "status"]
)

REQUEST_DURATION = Histogram(
    "http_request_duration_seconds",
    "HTTP request duration in seconds",
    ["method", "endpoint"]
)

@app.before_request
def start_timer():
    g.start_time = time.perf_counter()

@app.after_request
def record_metrics(response):
    if request.path != "/metrics":
        endpoint = request.url_rule.rule if request.url_rule else "unknown"

        REQUEST_COUNT.labels(
            request.method,
            endpoint,
            str(response.status_code)
        ).inc()

        REQUEST_DURATION.labels(
            request.method,
            endpoint
        ).observe(time.perf_counter() - g.start_time)

    return response

@app.route("/metrics", methods=["GET"])
def metrics():
    return Response(
        generate_latest(),
        content_type=CONTENT_TYPE_LATEST
    )

# Configure application logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("task_manager")

def log_event(level, event, **details):
    log_data = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "level": logging.getLevelName(level),
        "event": event,
        **details
    }
    logger.log(level, json.dumps(log_data))


# Temporary task storage
tasks = []
next_id = 1


# Browser homepage: the same task API, with a graphical interface.
@app.route("/", methods=["GET"])
def home():
    return render_template("index.html")


# Endpoint 1: Check application health
@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "application": "Task Manager API"
    }), 200


# Endpoint 2: Get all tasks
@app.route("/tasks", methods=["GET"])
def get_tasks():
    log_event(logging.INFO, "Tasks requested", count=len(tasks))
    return jsonify(tasks), 200


# Endpoint 3: Add a new task
@app.route("/tasks", methods=["POST"])
def add_task():
    global next_id

    data = request.get_json(silent=True)

    if not isinstance(data, dict) or not isinstance(data.get("title"), str) or not data["title"].strip():
        log_event(logging.WARNING, "Invalid task submission")
        return jsonify({"error": "A valid task title is required"}), 400

    new_task = {
        "id": next_id,
        "title": data["title"].strip(),
        "completed": False
    }

    tasks.append(new_task)
    next_id += 1

    log_event(logging.INFO, "Task created", task_id=new_task["id"])

    return jsonify(new_task), 201


# Endpoint 4: Get one specific task
@app.route("/tasks/<int:task_id>", methods=["GET"])
def get_task(task_id):
    for task in tasks:
        if task["id"] == task_id:
            log_event(logging.INFO, "Task retrieved", task_id=task_id)
            return jsonify(task), 200

    log_event(logging.WARNING, "Task not found", task_id=task_id)
    return jsonify({"error": "Task not found"}), 404


# Handle unexpected server errors
@app.errorhandler(500)
def internal_error(error):
    log_event(logging.ERROR, "Internal server error")
    return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
