"use strict";

const byId = (id) => document.getElementById(id);
let tasks = [];
let hasLoaded = false;
const search = byId("search");
const form = byId("task-form");
const titleInput = byId("task-title");
const dialog = byId("detail-dialog");
const formMessage = byId("form-message");

for (const [id, port] of [["grafana-link", 3000], ["grafana-card", 3000], ["prometheus-link", 9090], ["prometheus-card", 9090]]) {
    const url = new URL(window.location.href);
    url.protocol = "http:";
    url.port = port;
    url.pathname = "/";
    url.search = "";
    url.hash = "";
    byId(id).href = url.href;
}

async function api(path, options) {
    const response = await fetch(path, options);
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || ("Request failed (" + response.status + ")"));
    }
    return data;
}

function showMessage(element, message, error = false) {
    element.textContent = message;
    element.classList.toggle("error", error);
    element.hidden = !message;
}

function renderTasks() {
    const body = byId("task-list");
    body.replaceChildren();
    const query = search.value.trim().toLowerCase();
    const filtered = tasks.filter((task) => String(task.title).toLowerCase().includes(query) || String(task.id) === query);
    byId("total-count").textContent = tasks.length;
    byId("pending-count").textContent = tasks.filter((task) => !task.completed).length;
    byId("list-summary").textContent = query ? filtered.length + " of " + tasks.length + " tasks" : tasks.length + (tasks.length === 1 ? " task" : " tasks");
    for (const task of [...filtered].reverse()) {
        const row = document.createElement("tr");
        const name = document.createElement("td");
        name.textContent = task.title;
        const status = document.createElement("td");
        const pill = document.createElement("span");
        pill.className = "task-status" + (task.completed ? " complete" : "");
        pill.textContent = task.completed ? "Completed" : "Pending";
        status.append(pill);
        const id = document.createElement("td");
        id.textContent = "#" + task.id;
        const action = document.createElement("td");
        const details = document.createElement("button");
        details.type = "button";
        details.className = "detail-button";
        details.textContent = "View";
        details.setAttribute("aria-label", "View task " + task.id);
        details.addEventListener("click", () => showDetails(task.id));
        action.append(details);
        row.append(name, status, id, action);
        body.append(row);
    }
    byId("empty-state").hidden = filtered.length !== 0;
    byId("empty-title").textContent = query ? "No matching tasks" : "No tasks yet";
    byId("empty-description").textContent = query ? "Try a different search." : "Create your first task to get started.";
}

async function loadTasks() {
    try {
        tasks = await api("/tasks", { cache: "no-store" });
        hasLoaded = true;
        showMessage(byId("list-error"), "");
        renderTasks();
    } catch (error) {
        showMessage(byId("list-error"), "Unable to load tasks. " + error.message, true);
        if (!hasLoaded) byId("list-summary").textContent = "Tasks unavailable";
    }
}

async function loadHealth() {
    const dot = byId("health-dot");
    try {
        const data = await api("/health", { cache: "no-store" });
        const healthy = data.status === "healthy";
        dot.className = "dot " + (healthy ? "online" : "offline");
        byId("health-label").textContent = healthy ? "Healthy" : "Unavailable";
        byId("health-note").textContent = healthy ? "API is responding" : "Check the application";
    } catch (_) {
        dot.className = "dot offline";
        byId("health-label").textContent = "Offline";
        byId("health-note").textContent = "Start or check Docker Compose";
    }
}

async function refresh() {
    const button = byId("refresh-button");
    button.disabled = true;
    try { await Promise.all([loadTasks(), loadHealth()]); }
    finally { button.disabled = false; }
}

async function showDetails(id) {
    const content = byId("detail-content");
    content.textContent = "Loading task details…";
    dialog.showModal();
    try {
        const task = await api("/tasks/" + encodeURIComponent(id), { cache: "no-store" });
        const list = document.createElement("dl");
        for (const [key, value] of [["Title", task.title], ["Task ID", "#" + task.id], ["Status", task.completed ? "Completed" : "Pending"]]) {
            const label = document.createElement("dt");
            label.textContent = key;
            const field = document.createElement("dd");
            field.textContent = value;
            list.append(label, field);
        }
        content.replaceChildren(list);
    } catch (error) {
        content.textContent = "Unable to load task. " + error.message;
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (!title) {
        showMessage(formMessage, "Please enter a task title.", true);
        titleInput.focus();
        return;
    }
    const button = byId("create-button");
    button.disabled = true;
    showMessage(formMessage, "");
    try {
        await api("/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title })
        });
        titleInput.value = "";
        search.value = "";
        showMessage(formMessage, "Task created successfully.");
        await refresh();
    } catch (error) {
        showMessage(formMessage, "Could not create task. " + error.message, true);
    } finally {
        button.disabled = false;
        titleInput.focus();
    }
});

search.addEventListener("input", () => { if (hasLoaded) renderTasks(); });
byId("refresh-button").addEventListener("click", refresh);
byId("close-dialog").addEventListener("click", () => dialog.close());
refresh();
