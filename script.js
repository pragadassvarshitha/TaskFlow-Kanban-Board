
// ==========================================
// WEEK 3 - TASKFLOW KANBAN BOARD
// ==========================================

// 1. Load tasks from localStorage
let tasks;

try {
    const savedTasks = localStorage.getItem("taskflowTasks");

    tasks = savedTasks ? JSON.parse(savedTasks) : null;

    if (!Array.isArray(tasks)) {
        tasks = null;
    }

} catch (error) {
    console.error("Error loading tasks:", error);
    tasks = null;
}

// 2. Default tasks for first-time users
if (!tasks) {
    tasks = [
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
}

// 3. Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const board = document.getElementById("board");

// Week 3 elements
const taskSearch = document.getElementById("taskSearch");
const importTasksBtn = document.getElementById("importTasksBtn");
const importStatus = document.getElementById("importStatus");

// 4. Define column order
const statuses = ["todo", "doing", "done"];

// 5. Save tasks to localStorage
function saveTasks() {
    try {
        localStorage.setItem(
            "taskflowTasks",
            JSON.stringify(tasks)
        );
    } catch (error) {
        console.error("Unable to save tasks:", error);
    }
}

// 6. Prevent HTML injection
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// 7. Render tasks on the board
function render() {

    // Clear all task lists
    document.querySelectorAll(".task-list").forEach(list => {
        list.innerHTML = "";
    });

    // Get search text
    const searchText = taskSearch
        ? taskSearch.value.toLowerCase().trim()
        : "";

    // Filter tasks without changing saved data
    const visibleTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    // Display matching tasks
    visibleTasks.forEach(task => {

        const column = document.getElementById(task.status);

        if (!column) return;

        const taskList = column.querySelector(".task-list");

        const card = document.createElement("div");
        card.className = "task-card";

        card.innerHTML = `
            <h3>${escapeHTML(task.title)}</h3>

            <span class="priority-${escapeHTML(task.priority)}">
                ${escapeHTML(task.priority).toUpperCase()}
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

        if (!column) return;

        const count = tasks.filter(
            task => task.status === status
        ).length;

        column.querySelector(".count").textContent = count;
    });
}

// 8. Add new task
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const priority = taskPriority.value;

    if (title === "") {
        alert("Please enter a task title!");
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        priority: priority,
        status: "todo"
    };

    tasks.push(newTask);

    // Save tasks
    saveTasks();

    // Clear form
    taskForm.reset();

    // Update board
    render();
});

// 9. Handle Move and Delete buttons
board.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button || !board.contains(button)) {
        return;
    }

    const taskId = Number(button.dataset.id);
    const action = button.dataset.action;

    const task = tasks.find(task => task.id === taskId);

    if (!task) return;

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

        const currentIndex = statuses.indexOf(task.status);

        if (action === "left" && currentIndex > 0) {
            task.status = statuses[currentIndex - 1];
        }

        if (action === "right" && currentIndex < statuses.length - 1) {
            task.status = statuses[currentIndex + 1];
        }
    }

    // Save and refresh
    saveTasks();
    render();
});

// 10. Import sample tasks from API
async function importSampleTasks() {

    if (!importTasksBtn) return;

    importTasksBtn.disabled = true;

    if (importStatus) {
        importStatus.textContent = "Importing...";
        importStatus.style.color = "blue";
    }

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch sample tasks.");
        }

        const data = await response.json();

        // Convert API tasks into our task format
        const importedTasks = data.map((item, index) => ({
            id: Date.now() + index,
            title: item.title,
            priority: "medium",
            status: item.completed ? "done" : "todo"
        }));

        // Add imported tasks
        tasks.push(...importedTasks);

        // Save imported tasks
        saveTasks();

        // Refresh board
        render();

        if (importStatus) {
            importStatus.textContent =
                "Successfully imported " + importedTasks.length + " tasks!";
            importStatus.style.color = "green";
        }

    } catch (error) {

        console.error("Import error:", error);

        if (importStatus) {
            importStatus.textContent =
                "Unable to import tasks. Please check your internet connection and try again.";
            importStatus.style.color = "red";
        }

    } finally {

        importTasksBtn.disabled = false;
    }
}

// 11. Import button click event
if (importTasksBtn) {
    importTasksBtn.addEventListener("click", importSampleTasks);
}

// 12. Live search
if (taskSearch) {
    taskSearch.addEventListener("input", function() {
        render();
    });
}

// 13. Display initial tasks
render();
