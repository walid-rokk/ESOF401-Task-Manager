
import pytest
import app as task_app


@pytest.fixture
def client():
    task_app.tasks.clear()
    task_app.next_id = 1

    task_app.app.config["TESTING"] = True

    with task_app.app.test_client() as client:
        yield client


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json["status"] == "healthy"


def test_create_task(client):
    response = client.post(
        "/tasks",
        json={"title": "Learn Python"}
    )
    assert response.status_code == 201
    assert response.json["title"] == "Learn Python"


def test_get_all_tasks(client):
    client.post("/tasks", json={"title": "Learn Python"})
    response = client.get("/tasks")
    assert response.status_code == 200
    assert len(response.json) == 1


def test_get_one_task(client):
    client.post("/tasks", json={"title": "Learn Python"})
    response = client.get("/tasks/1")
    assert response.status_code == 200
    assert response.json["id"] == 1


def test_invalid_task(client):
    response = client.post("/tasks", json={"title": ""})
    assert response.status_code == 400



def test_homepage(client):
    response = client.get("/")
    assert response.status_code == 200
    assert b"Task Manager" in response.data
    assert b' id="task-form"' in response.data
    assert client.get("/static/styles.css").status_code == 200
    assert client.get("/static/app.js").status_code == 200


def test_non_object_json(client):
    response = client.post("/tasks", json=["invalid"])
    assert response.status_code == 400
