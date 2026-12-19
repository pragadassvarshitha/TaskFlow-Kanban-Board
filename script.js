
// 1. Store all tasks in an array
let tasks = [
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

// 2. Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const board = document.getElementById("board");

// 3. Define column order
const statuses = ["todo", "doing", "done"];

// 4. Render tasks on the board
function render() {

    // Clear all task lists
    document.querySelectorAll(".task-list").forEach(list => {
        list.innerHTML = "";
    });

    // Display tasks in their correct columns
    tasks.forEach(task => {

        const column = document.getElementById(task.status);
        const taskList = column.querySelector(".task-list");

        const card = document.createElement("div");
        card.className = "task-card";

        card.innerHTML = `
            <h3>${escapeHTML(task.title)}</h3>

            <span class="priority-${task.priority}">
                ${task.priority.toUpperCase()}
            </span>

            <div class="task-actions">
                <button data-action="left" data-id="${task.id}"
                    ${task.status === "todo" ? "disabled" : ""}>
                    ← Move Left
                </button>

                <button data-action="right" data-id="${task.id}"
                    ${task.status === "done" ? "disabled" : ""}>
                    Move Right →
                </button>

                <button data-action="delete" data-id="${task.id}">
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(card);
    });

    // Update column counts
    statuses.forEach(status => {
        const column = document.getElementById(status);
        const count = tasks.filter(task => task.status === status).length;

        column.querySelector(".count").textContent = count;
    });
}

// 5. Prevent HTML injection in task titles
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// 6. Add new task
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const priority = taskPriority.value;

    // Reject empty titles
    if (title === "") {
        alert("Please enter a task title!");
        return;
    }

    // Create new task
    const newTask = {
        id: Date.now(),
        title: title,
        priority: priority,
        status: "todo"
    };

    tasks.push(newTask);

    // Clear form
    taskForm.reset();

    // Update board
    render();
});

// 7. Handle Move and Delete buttons
board.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button || !board.contains(button)) {
        return;
    }

    const taskId = Number(button.dataset.id);
    const action = button.dataset.action;

    const task = tasks.find(task => task.id === taskId);

    if (!task) {
        return;
    }

    // Delete task
    if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (confirmDelete) {
            tasks = tasks.filter(task => task.id !== taskId);
        }
    }

    // Move task left or right
    else if (action === "left" || action === "right") {

        let currentIndex = statuses.indexOf(task.status);

        if (action === "left" && currentIndex > 0) {
            task.status = statuses[currentIndex - 1];
        }

        if (action === "right" && currentIndex < statuses.length - 1) {
            task.status = statuses[currentIndex + 1];
        }
    }

    // Refresh the board
    render();
});

// 8. Display initial tasks
render();
