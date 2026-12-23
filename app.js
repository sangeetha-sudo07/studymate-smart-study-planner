// STUDYMATE - SMART STUDY PLANNER

// Store project information in the browser
let subjects = JSON.parse(localStorage.getItem("sm_subjects") || "[]");
let tasks = JSON.parse(localStorage.getItem("sm_tasks") || "[]");

// Save information
function saveData() {
    localStorage.setItem("sm_subjects", JSON.stringify(subjects));
    localStorage.setItem("sm_tasks", JSON.stringify(tasks));
}

// Safe display of user-entered text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

// Today's date
const today = new Date();

document.getElementById("dateToday").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Navigation
function showView(viewName) {
    document.querySelectorAll(".view").forEach(view => {
        view.classList.remove("active");
    });

    document.getElementById(viewName + "View").classList.add("active");

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.view === viewName
        );
    });
}

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        showView(button.dataset.view);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showView(button.dataset.go);
    });
});

// Toast message
let toastTimer;

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Open and close forms
function openModal(id) {
    document.getElementById(id).classList.add("show");
}

function closeModal(id) {
    document.getElementById(id).classList.remove("show");
}

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        closeModal(button.dataset.close);
    });
});

document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", event => {
        if (event.target === backdrop) {
            backdrop.classList.remove("show");
        }
    });
});

// Add subject buttons
document.getElementById("addSubjectBtn").addEventListener("click", () => {
    openModal("subjectModal");
});

function addSubject() {
    openModal("subjectModal");
}

// Subject form
document.getElementById("subjectForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("subjectName").value.trim();
    const color = document.getElementById("subjectColor").value;

    if (!name) return;

    const exists = subjects.some(
        subject => subject.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        showToast("This subject already exists.");
        return;
    }

    subjects.push({
        id: Date.now().toString(),
        name: name,
        color: color
    });

    saveData();

    event.target.reset();
    closeModal("subjectModal");

    renderAll();
    showToast("Subject added successfully!");
});

// Subject icons
function getSubjectIcon(name) {
    const value = name.toLowerCase();

    if (value.includes("java") || value.includes("program")) return "💻";
    if (value.includes("artificial") || value.includes("ai")) return "🤖";
    if (value.includes("database")) return "🗄️";
    if (value.includes("math")) return "📐";
    if (value.includes("english")) return "📖";
    if (value.includes("science")) return "🔬";

    return "📚";
}

// Render subjects
function renderSubjects() {
    const dashboard = document.getElementById("dashboardSubjects");
    const allSubjects = document.getElementById("allSubjects");

    if (subjects.length === 0) {
        dashboard.innerHTML =
            '<div class="empty">No subjects yet. Add your first subject!</div>';

        allSubjects.innerHTML =
            '<div class="empty">Your subjects will appear here.</div>';

        return;
    }

    const subjectHTML = subjects.map(subject => {
        const total = tasks.filter(
            task => task.subjectId === subject.id
        ).length;

        const completed = tasks.filter(
            task => task.subjectId === subject.id && task.completed
        ).length;

        const percent = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        return `
            <article class="subject-card ${escapeHTML(subject.color)}">
                <button class="delete-btn subject-delete"
                    data-delete-subject="${escapeHTML(subject.id)}"
                    title="Delete subject">×</button>

                <div class="subject-icon">
                    ${getSubjectIcon(subject.name)}
                </div>

                <h3>${escapeHTML(subject.name)}</h3>

                <p>Personal learning subject</p>

                <div class="progress">
                    <span style="width:${percent}%"></span>
                </div>

                <small>${percent}% completed · ${completed}/${total} tasks</small>
            </article>
        `;
    }).join("");

    dashboard.innerHTML = subjectHTML;
    allSubjects.innerHTML = subjectHTML;
}

// Delete subject
document.addEventListener("click", event => {
    const button = event.target.closest("[data-delete-subject]");

    if (!button) return;

    const id = button.dataset.deleteSubject;

    if (!confirm("Delete this subject and its study tasks?")) return;

    subjects = subjects.filter(subject => subject.id !== id);
    tasks = tasks.filter(task => task.subjectId !== id);

    saveData();
    renderAll();
    showToast("Subject deleted.");
});

// Update task subject dropdown
function updateSubjectDropdown() {
    const select = document.getElementById("taskSubject");

    select.innerHTML = '<option value="">Choose a subject</option>';

    subjects.forEach(subject => {
        const option = document.createElement("option");

        option.value = subject.id;
        option.textContent = subject.name;

        select.appendChild(option);
    });
}

// Add task buttons
document.getElementById("headerAdd").addEventListener("click", addTask);
document.getElementById("plannerAdd").addEventListener("click", addTask);

function addTask() {
    if (subjects.length === 0) {
        showToast("Please add a subject first.");
        showView("subjects");
        return;
    }

    updateSubjectDropdown();

    document.getElementById("taskDue").value =
        today.toISOString().split("T")[0];

    openModal("taskModal");
}

// Task form
document.getElementById("taskForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("taskName").value.trim();
    const subjectId = document.getElementById("taskSubject").value;
    const priority = document.getElementById("taskPriority").value;
    const dueDate = document.getElementById("taskDue").value;
    const duration = Number(document.getElementById("taskDuration").value);

    if (!name || !subjectId || !dueDate || !Number.isFinite(duration) ||
        duration < 5 || duration > 600) {
        showToast("Please enter valid task details.");
        return;
    }

    if (!subjects.some(subject => subject.id === subjectId)) {
        showToast("Please choose a valid subject.");
        return;
    }

    tasks.push({
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        name: name,
        subjectId: subjectId,
        priority: priority,
        dueDate: dueDate,
        duration: duration,
        completed: false
    });

    saveData();

    event.target.reset();
    closeModal("taskModal");

    renderAll();
    showToast("Study task added successfully!");
});

// Get subject name
function getSubjectName(id) {
    const subject = subjects.find(item => item.id === id);
    return subject ? subject.name : "Unknown subject";
}

// Format date
function formatDate(date) {
    if (!date) return "";

    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}

// Render tasks
function renderTasks() {
    const todayString = today.toISOString().split("T")[0];

    const todayTasks = document.getElementById("todayTasks");
    const allTasks = document.getElementById("allTasks");

    const filter = document.getElementById("taskFilter").value;

    const sortedTasks = [...tasks].sort((a, b) => {
        return a.dueDate.localeCompare(b.dueDate);
    });

    // Today's tasks and overdue pending tasks
    const focusTasks = sortedTasks.filter(task =>
        !task.completed && task.dueDate <= todayString
    );

    const displayFocus = focusTasks.length
        ? focusTasks
        : sortedTasks.filter(task => !task.completed).slice(0, 4);

    if (displayFocus.length === 0) {
        todayTasks.innerHTML =
            '<div class="empty">No pending tasks. Great work!</div>';
    } else {
        todayTasks.innerHTML = displayFocus.slice(0, 5)
            .map(task => taskHTML(task))
            .join("");
    }

    // Planner filter
    let filteredTasks = sortedTasks;

    if (filter === "pending") {
        filteredTasks = sortedTasks.filter(task => !task.completed);
    }

    if (filter === "completed") {
        filteredTasks = sortedTasks.filter(task => task.completed);
    }

    if (filteredTasks.length === 0) {
        allTasks.innerHTML =
            '<div class="empty">No tasks found. Add a study task!</div>';
    } else {
        allTasks.innerHTML = filteredTasks.map(task => taskHTML(task)).join("");
    }
}

// Task HTML
function taskHTML(task) {
    return `
        <div class="task-row ${task.completed ? "done" : ""}">
            <input
                type="checkbox"
                class="task-check"
                data-task-check="${escapeHTML(task.id)}"
                ${task.completed ? "checked" : ""}
                aria-label="Mark task as completed">

            <div class="task-info">
                <b>${escapeHTML(task.name)}</b>
                <small>
                    ${escapeHTML(getSubjectName(task.subjectId))}
                    · ${formatDate(task.dueDate)}
                    · ${task.duration} min
                </small>
            </div>

            <span class="priority ${escapeHTML(task.priority)}">
                ${escapeHTML(task.priority)}
            </span>

            <button class="delete-btn"
                data-delete-task="${escapeHTML(task.id)}"
                title="Delete task">×</button>
        </div>
    `;
}

// Task completion and deletion
document.addEventListener("change", event => {
    const checkbox = event.target.closest("[data-task-check]");

    if (!checkbox) return;

    const task = tasks.find(item => item.id === checkbox.dataset.taskCheck);

    if (!task) return;

    task.completed = checkbox.checked;

    saveData();
    renderAll();

    showToast(task.completed ? "Task completed! Well done." : "Task marked pending.");
});

document.addEventListener("click", event => {
    const button = event.target.closest("[data-delete-task]");

    if (!button) return;

    const id = button.dataset.deleteTask;

    tasks = tasks.filter(task => task.id !== id);

    saveData();
    renderAll();

    showToast("Task deleted.");
});

// Task filter
document.getElementById("taskFilter").addEventListener("change", renderTasks);

// Dashboard statistics
function renderStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("statSubjects").textContent = subjects.length;
    document.getElementById("statPending").textContent = pending;
    document.getElementById("statCompleted").textContent = completed;
    document.getElementById("statProgress").textContent = progress + "%";

    document.getElementById("ringValue").textContent = progress + "%";

    document.getElementById("progressRing").style.background =
        `conic-gradient(var(--primary) ${progress * 3.6}deg, #eeebf7 0deg)`;

    document.getElementById("progressMessage").textContent =
        total === 0
            ? "Your progress journey starts with one task."
            : `${completed} out of ${total} tasks completed. Keep going!`;

    document.getElementById("barCompletedText").textContent = completed;
    document.getElementById("barPendingText").textContent = pending;
    document.getElementById("barSubjectsText").textContent = subjects.length;

    const taskPercent = total === 0 ? 0 : completed / total * 100;
    const pendingPercent = total === 0 ? 0 : pending / total * 100;
    const subjectPercent = Math.min(subjects.length / 10 * 100, 100);

    document.getElementById("barCompleted").style.width = taskPercent + "%";
    document.getElementById("barPending").style.width = pendingPercent + "%";
    document.getElementById("barSubjects").style.width = subjectPercent + "%";

    // Smart suggestion
    const nextTask = [...tasks]
        .filter(task => !task.completed)
        .sort((a, b) => {
            if (a.priority === "High" && b.priority !== "High") return -1;
            if (b.priority === "High" && a.priority !== "High") return 1;
            return a.dueDate.localeCompare(b.dueDate);
        })[0];

    const suggestion = document.getElementById("smartSuggestion");

    if (nextTask) {
        suggestion.textContent =
            `Focus next on "${nextTask.name}" in ${getSubjectName(nextTask.subjectId)}. Its priority is ${nextTask.priority}.`;
    } else {
        suggestion.textContent = total === 0
            ? "Add a study task and StudyMate will recommend your next focus."
            : "Amazing! All your study tasks are completed.";
    }
}

// Render everything
function renderAll() {
    updateSubjectDropdown();
    renderSubjects();
    renderTasks();
    renderStatistics();
}

// Filter initial state
renderAll();