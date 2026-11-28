
// ========================================
// CENTRUM OPERACYJNE NASA
// GŁÓWNY SYSTEM APLIKACJI
// ========================================

// ZAPIS I ODCZYT DANYCH

function loadData(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error("Błąd odczytu danych:", error);
        return fallback;
    }
}

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error("Błąd zapisu danych:", error);
        notify("Nie udało się zapisać danych.");
    }
}

// POWIADOMIENIA

let notificationTimeout;

function notify(message) {
    const box = document.getElementById("notification");
    const text = document.getElementById("notificationText");

    if (!box || !text) return;

    text.textContent = message;
    box.classList.add("show");

    clearTimeout(notificationTimeout);

    notificationTimeout = setTimeout(() => {
        box.classList.remove("show");
    }, 2800);
}

// NAWIGACJA

const moduleTitles = {
    home: "Panel główny",
    notes: "Notatnik",
    tasks: "Zadania szkolne",
    games: "Strefa gier",
    tools: "Narzędzia",
    settings: "Ustawienia"
};

function openModule(name, button) {
    document.querySelectorAll(".module").forEach(module => {
        module.classList.remove("active");
    });

    document.querySelectorAll(".nav-button").forEach(item => {
        item.classList.remove("active");
    });

    const selected = document.getElementById(name);
    if (!selected) return;

    selected.classList.add("active");

    if (button) {
        button.classList.add("active");
    } else {
        document.querySelectorAll(".nav-button").forEach(item => {
            const action = item.getAttribute("onclick") || "";
            if (action.includes("'" + name + "'")) {
                item.classList.add("active");
            }
        });
    }

    const pageTitle = document.getElementById("pageTitle");
    if (pageTitle) {
        pageTitle.textContent = moduleTitles[name] || "CENTRUM OPERACYJNE NASA";
    }
}

// DANE APLIKACJI

let notes = loadData("notes", []);
let tasks = loadData("tasks", []);
let editingIndex = null;

// ========================================
// ZEGAR I DATA
// ========================================

function updateTime() {
    const now = new Date();

    const time = now.toLocaleTimeString("pl-PL");
    const date = now.toLocaleDateString("pl-PL", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const topClock = document.getElementById("topClock");
    const clock = document.getElementById("clock");
    const fullDate = document.getElementById("fullDate");

    if (topClock) topClock.textContent = time;
    if (clock) clock.textContent = time;
    if (fullDate) fullDate.textContent = date;
}

// ========================================
// NOTATNIK
// ========================================

function saveNote() {
    const title = document.getElementById("noteTitle").value.trim();
    const text = document.getElementById("noteText").value.trim();

    if (!title || !text) {
        notify("Uzupełnij tytuł i treść notatki!");
        return;
    }

    if (editingIndex !== null) {
        notes[editingIndex] = { ...notes[editingIndex], title, text };
        editingIndex = null;
        notify("Notatka została zaktualizowana!");
    } else {
        notes.unshift({
            title,
            text,
            created: new Date().toISOString()
        });
        notify("Notatka została zapisana!");
    }

    saveData("notes", notes);

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteText").value = "";
    document.getElementById("noteFormTitle").textContent = "Nowa notatka";

    displayNotes();
    updateDashboard();
}

function editNote(index) {
    const note = notes[index];
    if (!note) return;

    document.getElementById("noteTitle").value = note.title;
    document.getElementById("noteText").value = note.text;
    document.getElementById("noteFormTitle").textContent = "Edytujesz notatkę";

    editingIndex = index;
    openModule("notes");

    notify("Możesz teraz edytować notatkę.");
}

function cancelNoteEdit() {
    editingIndex = null;

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteText").value = "";
    document.getElementById("noteFormTitle").textContent = "Nowa notatka";

    notify("Anulowano edycję.");
}

function deleteNote(index) {
    if (!confirm("Czy na pewno chcesz usunąć tę notatkę?")) return;

    notes.splice(index, 1);
    editingIndex = null;

    saveData("notes", notes);
    displayNotes();
    updateDashboard();

    notify("Notatka została usunięta.");
}

function displayNotes() {
    const list = document.getElementById("noteList");
    if (!list) return;

    list.innerHTML = "";

    if (notes.length === 0) {
        list.innerHTML = '<p class="empty-message">Nie masz jeszcze żadnych notatek.</p>';
        return;
    }

    notes.forEach((note, index) => {
        const item = document.createElement("article");
        item.className = "note-item";

        const title = document.createElement("h3");
        title.textContent = note.title;

        const content = document.createElement("p");
        content.textContent = note.text;

        const actions = document.createElement("div");
        actions.className = "form-actions";

        const edit = document.createElement("button");
        edit.className = "secondary-button";
        edit.textContent = "Edytuj";
        edit.onclick = () => editNote(index);

        const remove = document.createElement("button");
        remove.className = "secondary-button";
        remove.textContent = "Usuń";
        remove.onclick = () => deleteNote(index);

        actions.append(edit, remove);
        item.append(title, content, actions);
        list.appendChild(item);
    });
}

// ========================================
// ZADANIA SZKOLNE
// ========================================

function addTask() {
    const title = document.getElementById("taskTitle").value.trim();
    const subject = document.getElementById("taskSubject").value;
    const date = document.getElementById("taskDate").value;

    if (!title) {
        notify("Wpisz nazwę zadania!");
        return;
    }

    tasks.unshift({
        id: Date.now() + Math.random(),
        title,
        subject,
        date,
        done: false
    });

    saveData("tasks", tasks);

    document.getElementById("taskTitle").value = "";
    document.getElementById("taskDate").value = "";

    displayTasks();
    updateDashboard();

    notify("Dodano nowe zadanie!");
}

function toggleTask(id) {
    const task = tasks.find(item => item.id === id);
    if (!task) return;

    task.done = !task.done;

    saveData("tasks", tasks);
    displayTasks();
    updateDashboard();
}

function deleteTask(id) {
    if (!confirm("Usunąć to zadanie?")) return;

    tasks = tasks.filter(item => item.id !== id);

    saveData("tasks", tasks);
    displayTasks();
    updateDashboard();

    notify("Zadanie zostało usunięte.");
}

function displayTasks() {
    const list = document.getElementById("taskList");
    if (!list) return;

    list.innerHTML = "";

    const remaining = tasks.filter(task => !task.done).length;

    document.getElementById("taskSummary").textContent =
        remaining + " zadań do wykonania";

    if (tasks.length === 0) {
        list.innerHTML = '<p class="empty-message">Nie masz jeszcze żadnych zadań.</p>';
        return;
    }

    tasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item" + (task.done ? " completed" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.onchange = () => toggleTask(task.id);

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("strong");
        title.textContent = task.title;

        const details = document.createElement("small");
        details.textContent =
            task.subject + (task.date ? " • Termin: " + task.date : "");

        info.append(title, details);

        const remove = document.createElement("button");
        remove.className = "delete-task";
        remove.textContent = "Usuń";
        remove.onclick = () => deleteTask(task.id);

        item.append(checkbox, info, remove);
        list.appendChild(item);
    });
}

// ========================================
// GRA – ZGADNIJ LICZBĘ
// ========================================

let secretNumber = Math.floor(Math.random() * 100) + 1;
let attempts = 0;
let gameWon = false;

function checkGuess() {
    const input = document.getElementById("guessInput");
    const message = document.getElementById("gameMessage");
    const attemptsDisplay = document.getElementById("attempts");

    const guess = Number(input.value);

    if (gameWon) {
        notify("Rozpocznij nową grę!");
        return;
    }

    if (!input.value || !Number.isInteger(guess) || guess < 1 || guess > 100) {
        message.textContent = "Podaj liczbę od 1 do 100!";
        return;
    }

    attempts++;

    if (guess === secretNumber) {
        message.textContent = "Brawo! Udało Ci się!";
        gameWon = true;
        notify("Wygrana! Gratulacje!");
    } else if (guess < secretNumber) {
        message.textContent = "Za mało! Spróbuj większej liczby.";
    } else {
        message.textContent = "Za dużo! Spróbuj mniejszej liczby.";
    }

    attemptsDisplay.textContent = "Liczba prób: " + attempts;
}

function newGame() {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    attempts = 0;
    gameWon = false;

    document.getElementById("guessInput").value = "";
    document.getElementById("gameMessage").textContent = "Nowa gra rozpoczęta!";
    document.getElementById("attempts").textContent = "Liczba prób: 0";

    notify("Powodzenia w nowej grze!");
}

// ========================================
// STOPER
// ========================================

let stopwatchSeconds = 0;
let stopwatchInterval = null;

function updateStopwatch() {
    const minutes = Math.floor(stopwatchSeconds / 60);
    const seconds = stopwatchSeconds % 60;

    document.getElementById("stopwatch").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function startStopwatch() {
    if (stopwatchInterval !== null) return;

    stopwatchInterval = setInterval(() => {
        stopwatchSeconds++;
        updateStopwatch();
    }, 1000);
}

function stopStopwatch() {
    clearInterval(stopwatchInterval);
    stopwatchInterval = null;
}

function resetStopwatch() {
    stopStopwatch();
    stopwatchSeconds = 0;
    updateStopwatch();
}

// ========================================
// USTAWIENIA
// ========================================

function changeAccent(color) {
    document.documentElement.style.setProperty("--accent", color);
    localStorage.setItem("accent", color);
    notify("Zmieniono kolor aplikacji!");
}

function changeTextSize(size) {
    document.querySelector(".app").style.fontSize = size;
    localStorage.setItem("textSize", size);
    notify("Zmieniono wielkość tekstu!");
}

function resetSettings() {
    document.documentElement.style.setProperty("--accent", "#3987f6");
    document.querySelector(".app").style.fontSize = "16px";

    localStorage.removeItem("accent");
    localStorage.removeItem("textSize");

    document.getElementById("textSizeSelect").value = "16px";

    notify("Przywrócono domyślny wygląd.");
}

function loadSettings() {
    const accent = localStorage.getItem("accent");
    const textSize = localStorage.getItem("textSize");

    if (accent) {
        document.documentElement.style.setProperty("--accent", accent);
    }

    if (textSize) {
        document.querySelector(".app").style.fontSize = textSize;
        document.getElementById("textSizeSelect").value = textSize;
    }
}

// ========================================
// PANEL GŁÓWNY
// ========================================

function updateDashboard() {
    const unfinished = tasks.filter(task => !task.done).length;
    const completed = tasks.filter(task => task.done).length;

    document.getElementById("noteCount").textContent = notes.length;
    document.getElementById("taskCount").textContent = unfinished;
    document.getElementById("doneCount").textContent = completed;

    const homeTasks = document.getElementById("homeTasks");
    homeTasks.innerHTML = "";

    const nextTasks = tasks.filter(task => !task.done).slice(0, 4);

    if (nextTasks.length === 0) {
        homeTasks.innerHTML =
            '<p class="empty-message">Brak zadań. Masz chwilę spokoju!</p>';
        return;
    }

    nextTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "home-task";

        const title = document.createElement("strong");
        title.textContent = task.title;

        const details = document.createElement("small");
        details.textContent =
            task.subject + (task.date ? " • " + task.date : "");

        item.append(title, details);
        homeTasks.appendChild(item);
    });
}

// ========================================
// START APLIKACJI
// ========================================

function startApplication() {
    updateTime();
    setInterval(updateTime, 1000);

    loadSettings();
    displayNotes();
    displayTasks();
    updateDashboard();
    updateStopwatch();

    console.log("CENTRUM OPERACYJNE NASA: SYSTEM ONLINE");
}

// ========================================
// PWA – SERVICE WORKER
// ========================================

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => {
                console.log("Service Worker aktywny.");
            })
            .catch(error => {
                console.error("Błąd Service Workera:", error);
            });
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startApplication);
} else {
    startApplication();
}

