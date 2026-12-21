
/* =========================================
   TASKFLOW KANBAN BOARD - WEEK 4
   Week 3 Features + Drag and Drop
========================================= */

// 1. DOM ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const board = document.getElementById("board");
const taskSearch = document.getElementById("taskSearch");

const importTasksBtn = document.getElementById("importTasksBtn");
const importStatus = document.getElementById("importStatus");


// 2. TASK STATUSES

const statuses = ["todo", "doing", "done"];


// 3. DEFAULT TASKS

const defaultTasks = [
    {
        id: 1,
        title: "Design homepage",
        priority: "high",
        status: "todo"
    },
    {
        id: 2,
        title: "Create login page",
        priority: "medium",
        status: "todo"
    },
    {
        id: 3,
        title: "Build dashboard",
        priority: "high",
        status: "doing"
    },
    {
        id: 4,
        title: "Setup project",
        priority: "low",
        status: "done"
    }
];


// 4. LOAD TASKS FROM LOCAL STORAGE

let tasks = [];

try {
    const savedTasks = localStorage.getItem("taskflowTasks");

    tasks = savedTasks ? JSON.parse(savedTasks) : defaultTasks;

    if (!Array.isArray(tasks)) {
        tasks = defaultTasks;
    }
} catch (error) {
    console.error("Error loading tasks:", error);
    tasks = defaultTasks;
}


// 5. SAVE TASKS

function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}


// 6. ESCAPE HTML

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}


// 7. FIND TASK LIST FOR EACH COLUMN

function getTaskList(status) {

    const lists = document.querySelectorAll(".task-list");

    for (const list of lists) {

        const column = list.closest("[data-status]");

        const listStatus = list.dataset.status ||
            (column && column.dataset.status);

        if (listStatus === status) {
            return list;
        }
    }

    return null;
}


// 8. RENDER TASKS

function render() {

    const searchText = taskSearch
        ? taskSearch.value.toLowerCase().trim()
        : "";

    // Clear all task lists
    statuses.forEach(status => {

        const list = getTaskList(status);

        if (list) {
            list.innerHTML = "";
        }

    });


    // Display tasks
    tasks.forEach(task => {

        if (!statuses.includes(task.status)) {
            return;
        }

        if (!task.title.toLowerCase().includes(searchText)) {
            return;
        }

        const taskList = getTaskList(task.status);

        if (!taskList) {
            console.error(
                "Task list not found for status:",
                task.status
            );
            return;
        }

        const card = document.createElement("div");

        card.className = "task-card";

        card.draggable = true;
        card.tabIndex = 0;

        card.dataset.id = task.id;
        card.dataset.taskId = task.id;

        card.innerHTML = `
            <div class="task-content">

                <h3>${escapeHTML(task.title)}</h3>

                <span class="priority ${escapeHTML(task.priority)}">
                    ${escapeHTML(task.priority.toUpperCase())}
                </span>

            </div>

            <div class="task-actions">

                <button
                    type="button"
                    data-action="left"
                    data-id="${escapeHTML(task.id)}"
                    ${statuses.indexOf(task.status) === 0 ? "disabled" : ""}
                    aria-label="Move ${escapeHTML(task.title)} to previous column">
                    ←
                </button>

                <button
                    type="button"
                    data-action="right"
                    data-id="${escapeHTML(task.id)}"
                    ${statuses.indexOf(task.status) === 2 ? "disabled" : ""}
                    aria-label="Move ${escapeHTML(task.title)} to next column">
                    →
                </button>

                <button
                    type="button"
                    data-action="delete"
                    data-id="${escapeHTML(task.id)}"
                    aria-label="Delete ${escapeHTML(task.title)}">
                    Delete
                </button>

            </div>
        `;

        taskList.appendChild(card);

    });


    // Update column counts
    statuses.forEach(status => {

        const countElement = document.querySelector(
            `[data-status="${status}"] .count`
        );

        if (countElement) {

            const count = tasks.filter(
                task => task.status === status
            ).length;

            countElement.textContent = count;
        }

    });

}


// 9. ADD NEW TASK

if (taskForm) {

    taskForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const title = taskTitle.value.trim();

        const priority = taskPriority.value;

        if (!title) {
            alert("Please enter a task name.");
            return;
        }

        const newTask = {

            id: Date.now(),

            title: title,

            priority: priority,

            status: "todo"

        };

        tasks.push(newTask);

        saveTasks();

        render();

        taskForm.reset();

        taskTitle.focus();

    });

}


// 10. MOVE AND DELETE TASKS USING BUTTONS

if (board) {

    board.addEventListener("click", function (event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const taskId = button.dataset.id;

        const action = button.dataset.action;

        const task = tasks.find(
            task => String(task.id) === String(taskId)
        );

        if (!task) return;


        if (action === "delete") {

            if (confirm("Are you sure you want to delete this task?")) {

                tasks = tasks.filter(
                    item => String(item.id) !== String(taskId)
                );

            }

        }


        if (action === "left") {

            const currentIndex = statuses.indexOf(task.status);

            if (currentIndex > 0) {

                task.status = statuses[currentIndex - 1];

            }

        }


        if (action === "right") {

            const currentIndex = statuses.indexOf(task.status);

            if (currentIndex < statuses.length - 1) {

                task.status = statuses[currentIndex + 1];

            }

        }


        saveTasks();

        render();

    });

}


// 11. SEARCH TASKS

if (taskSearch) {

    taskSearch.addEventListener("input", function () {

        render();

    });

}


// =========================================
// WEEK 4 - DRAG AND DROP FUNCTIONALITY
// =========================================


// 12. DRAG START

if (board) {

    board.addEventListener("dragstart", function (event) {

        const card = event.target.closest(".task-card");

        if (!card) return;

        const taskId = card.dataset.taskId;

        event.dataTransfer.setData(
            "text/plain",
            taskId
        );

        event.dataTransfer.effectAllowed = "move";

        card.classList.add("dragging");

    });


    // 13. DRAG END

    board.addEventListener("dragend", function (event) {

        const card = event.target.closest(".task-card");

        if (card) {
            card.classList.remove("dragging");
        }

        document.querySelectorAll(".drag-over").forEach(column => {

            column.classList.remove("drag-over");

        });

    });


    // 14. DRAG OVER

    board.addEventListener("dragover", function (event) {

        const column = event.target.closest("[data-status]");

        if (!column || !statuses.includes(column.dataset.status)) {
            return;
        }

        event.preventDefault();

        event.dataTransfer.dropEffect = "move";

        column.classList.add("drag-over");

    });


    // 15. DRAG LEAVE

    board.addEventListener("dragleave", function (event) {

        const column = event.target.closest("[data-status]");

        if (!column) return;

        if (!column.contains(event.relatedTarget)) {

            column.classList.remove("drag-over");

        }

    });


    // 16. DROP TASK INTO ANOTHER COLUMN

    board.addEventListener("drop", function (event) {

        const column = event.target.closest("[data-status]");

        if (!column || !statuses.includes(column.dataset.status)) {
            return;
        }

        event.preventDefault();

        const taskId = event.dataTransfer.getData("text/plain");

        const newStatus = column.dataset.status;

        const task = tasks.find(
            item => String(item.id) === String(taskId)
        );

        if (task && task.status !== newStatus) {

            task.status = newStatus;

            saveTasks();

            render();

        }

        // Remove column highlight
        document.querySelectorAll(".drag-over").forEach(item => {

            item.classList.remove("drag-over");

        });

    });

}


// =========================================
// WEEK 3 - IMPORT TASKS FROM API
// =========================================


// 17. IMPORT SAMPLE TASKS

async function importSampleTasks() {

    if (!importTasksBtn) return;

    importTasksBtn.disabled = true;

    if (importStatus) {
        importStatus.textContent = "Loading tasks...";
    }

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        const data = await response.json();

        const importedTasks = data.map(item => ({

            id: Date.now() + item.id,

            title: item.title,

            priority: "medium",

            status: item.completed ? "done" : "todo"

        }));

        tasks.push(...importedTasks);

        saveTasks();

        render();

        if (importStatus) {
            importStatus.textContent =
                "Successfully imported " +
                importedTasks.length +
                " tasks!";
        }

    } catch (error) {

        console.error("API Import Error:", error);

        if (importStatus) {
            importStatus.textContent =
                "Unable to import tasks. Please check your internet connection.";
        }

    } finally {

        importTasksBtn.disabled = false;

    }

}


// 18. IMPORT BUTTON EVENT

if (importTasksBtn) {

    importTasksBtn.addEventListener("click", importSampleTasks);

}


// 19. INITIAL RENDER

render();


// =========================================
// END OF TASKFLOW WEEK 4 SCRIPT
// =========================================
