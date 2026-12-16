
// ==========================================
// SCHÜLER APP – STUNDENPLAN
// ==========================================

// Vorgegebene Schulfächer
const subjects = [
    "Mathematik",
    "Deutsch",
    "Englisch",
    "Biologie",
    "Chemie",
    "Physik",
    "Sport",
    "Kunst",
    "Musik",
    "Religion",
    "Philosophie",
    "Informatik",
    "Politik",
    "Geschichte",
    "Erdkunde",
    "Gesellschaftslehre",
    "Wp",
    "Naturwissenschaften",
    "Alw",
    "Hauswirtschaft",
    "Technik"
];

// Schultage
const days = [
    "Montag",
    "Dienstag",
    "Mittwoch",
    "Donnerstag",
    "Freitag"
];

// Speicher-Schlüssel
const STORAGE_KEY = "schuelerAppTimetableV1";
const SUBJECTS_KEY = "schuelerAppSubjectsV1";

// Daten
let timetable = {};
let allSubjects = [...subjects];

// HTML-Elemente
const grid = document.getElementById("timetableGrid");
const saveStatus = document.getElementById("saveStatus");

// ==========================================
// GESPEICHERTE DATEN LADEN
// ==========================================

try {
    const savedTimetable = localStorage.getItem(STORAGE_KEY);
    const savedSubjects = localStorage.getItem(SUBJECTS_KEY);

    if (savedTimetable) {
        timetable = JSON.parse(savedTimetable);
    }

    if (savedSubjects) {
        const customSubjects = JSON.parse(savedSubjects);

        if (Array.isArray(customSubjects)) {
            allSubjects = [
                ...new Set([...subjects, ...customSubjects])
            ];
        }
    }
} catch (error) {
    console.warn("Daten konnten nicht geladen werden.", error);
}

// ==========================================
// STUNDENPLAN ERSTELLEN
// ==========================================

function createTimetable() {

    days.forEach(day => {

        const column = document.querySelector(
            `.day-column[data-day="${day}"]`
        );

        if (!column) return;

        for (let hour = 1; hour <= 8; hour++) {

            const slot = document.createElement("div");
            slot.className = "lesson-slot";

            const label = document.createElement("label");
            label.className = "lesson-number";
            label.textContent = `${hour}. Stunde`;

            const select = document.createElement("select");

            select.dataset.day = day;
            select.dataset.hour = hour;

            // Leere Auswahl
            const emptyOption = document.createElement("option");
            emptyOption.value = "";
            emptyOption.textContent = "Fach auswählen";

            select.appendChild(emptyOption);

            // Fächer hinzufügen
            allSubjects.forEach(subject => {

                const option = document.createElement("option");

                option.value = subject;
                option.textContent = subject;

                select.appendChild(option);
            });

            // Gespeichertes Fach auswählen
            select.value = timetable[day]?.[hour] || "";

            // Änderung speichern
            select.addEventListener("change", () => {
                saveLesson(day, hour, select.value);
            });

            slot.appendChild(label);
            slot.appendChild(select);

            column.appendChild(slot);
        }
    });

    renderCustomSubjects();
}

// ==========================================
// STUNDE SPEICHERN
// ==========================================

function saveLesson(day, hour, subject) {

    if (!timetable[day]) {
        timetable[day] = {};
    }

    timetable[day][hour] = subject;

    saveData();
}

// ==========================================
// DATEN SPEICHERN
// ==========================================

function saveData() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(timetable)
        );

        localStorage.setItem(
            SUBJECTS_KEY,
            JSON.stringify(
                allSubjects.filter(subject => !subjects.includes(subject))
            )
        );

        saveStatus.textContent =
            "✓ Stundenplan automatisch gespeichert";

    } catch (error) {

        saveStatus.textContent =
            "Speichern nicht möglich. Prüfe deinen Browser.";

    }
}

// ==========================================
// EIGENES FACH HINZUFÜGEN
// ==========================================

document.getElementById("addSubject").addEventListener(
    "click",
    addNewSubject
);

document.getElementById("newSubject").addEventListener(
    "keydown",
    event => {
        if (event.key === "Enter") {
            addNewSubject();
        }
    }
);

function addNewSubject() {

    const input = document.getElementById("newSubject");
    const newSubject = input.value.trim();

    if (!newSubject) {
        alert("Bitte gib einen Fachnamen ein.");
        return;
    }

    const alreadyExists = allSubjects.some(
        subject => subject.toLowerCase() === newSubject.toLowerCase()
    );

    if (alreadyExists) {
        alert("Dieses Fach gibt es bereits.");
        return;
    }

    // Fach hinzufügen
    allSubjects.push(newSubject);

    // Alle Auswahlfelder aktualisieren
    document.querySelectorAll(".lesson-slot select").forEach(select => {

        const option = document.createElement("option");

        option.value = newSubject;
        option.textContent = newSubject;

        select.appendChild(option);
    });

    input.value = "";

    saveData();
    renderCustomSubjects();
}

// ==========================================
// EIGENE FÄCHER ANZEIGEN
// ==========================================

function renderCustomSubjects() {

    const container = document.getElementById("customSubjectsList");

    if (!container) return;

    container.innerHTML = "";

    const customSubjects = allSubjects.filter(
        subject => !subjects.includes(subject)
    );

    customSubjects.forEach(subject => {

        const item = document.createElement("div");
        item.className = "custom-subject-item";

        const name = document.createElement("span");
        name.textContent = subject;

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Löschen";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {

            const confirmed = confirm(
                `Möchtest du "${subject}" wirklich löschen?`
            );

            if (!confirmed) return;

            // Fach aus der Fächerliste entfernen
            allSubjects = allSubjects.filter(
                item => item !== subject
            );

            // Fach aus allen Stunden entfernen
            days.forEach(day => {

                if (timetable[day]) {

                    Object.keys(timetable[day]).forEach(hour => {

                        if (timetable[day][hour] === subject) {
                            timetable[day][hour] = "";
                        }

                    });

                }

            });

            // Fach aus allen Auswahlfeldern entfernen
            document.querySelectorAll(".lesson-slot select").forEach(select => {

                const option = [...select.options].find(
                    option => option.value === subject
                );

                if (option) {
                    option.remove();
                }

                if (select.value === subject) {
                    select.value = "";
                }

            });

            saveData();
            renderCustomSubjects();

        });

        item.appendChild(name);
        item.appendChild(deleteButton);

        container.appendChild(item);

    });
}

// ==========================================
// STUNDENPLAN ZURÜCKSETZEN
// ==========================================

document.getElementById("resetTimetable").addEventListener(
    "click",
    () => {

        const confirmed = confirm(
            "Möchtest du wirklich alle Fächer aus deinem Stundenplan entfernen?"
        );

        if (!confirmed) return;

        timetable = {};

        document.querySelectorAll(".lesson-slot select").forEach(select => {
            select.value = "";
        });

        saveData();

    }
);

// ==========================================
// START
// ==========================================

createTimetable();
