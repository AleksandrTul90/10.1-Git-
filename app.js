const STORAGE_KEY = "taskflow.tasks";

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const template = document.querySelector("#task-template");
const emptyState = document.querySelector("#empty-state");
const clearCompletedButton = document.querySelector("#clear-completed");
const filterButtons = [...document.querySelectorAll("[data-filter]")];

const counters = {
  total: document.querySelector("#total-count"),
  active: document.querySelector("#active-count"),
  completed: document.querySelector("#completed-count"),
  progress: document.querySelector("#progress-count"),
};

let tasks = loadTasks();
let currentFilter = "all";

render();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = input.value.trim();
  if (!title) {
    return;
  }

  tasks = [
    {
      id: crypto.randomUUID(),
      title,
      completed: false,
      createdAt: Date.now(),
    },
    ...tasks,
  ];

  input.value = "";
  saveAndRender();
});

taskList.addEventListener("change", (event) => {
  if (!event.target.matches(".task-toggle")) {
    return;
  }

  const id = event.target.closest(".task-item").dataset.id;
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: event.target.checked } : task,
  );
  saveAndRender();
});

taskList.addEventListener("click", (event) => {
  if (!event.target.matches(".delete-task")) {
    return;
  }

  const id = event.target.closest(".task-item").dataset.id;
  tasks = tasks.filter((task) => task.id !== id);
  saveAndRender();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      filterButton.classList.toggle("is-active", filterButton === button);
    });
    render();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveAndRender();
});

function loadTasks() {
  try {
    const parsedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsedTasks) ? parsedTasks : [];
  } catch {
    return [];
  }
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  render();
}

function render() {
  const visibleTasks = getVisibleTasks();
  taskList.replaceChildren(...visibleTasks.map(createTaskElement));
  emptyState.classList.toggle("is-hidden", visibleTasks.length > 0);
  updateCounters();
}

function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }

  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

function createTaskElement(task) {
  const item = template.content.firstElementChild.cloneNode(true);
  const checkbox = item.querySelector(".task-toggle");
  const title = item.querySelector(".task-title");

  item.dataset.id = task.id;
  item.classList.toggle("is-completed", task.completed);
  checkbox.checked = task.completed;
  title.textContent = task.title;

  return item;
}

function updateCounters() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = total - completed;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  counters.total.textContent = total;
  counters.active.textContent = active;
  counters.completed.textContent = completed;
  counters.progress.textContent = `${progress}%`;
}
