const saveButton = document.querySelector(".save-button");
const addButton = document.querySelector(".add-button");
const eventMenuTitle = document.querySelector("#event-menu-title");

let editingEventId = null;

const eventNameInput = document.querySelector("#event-name");
const eventDayInput = document.querySelector("#event-day");
const startTimeInput = document.querySelector("#start-time");
const endTimeInput = document.querySelector("#end-time");
const categoryInput = document.querySelector("#category");
const noteInput = document.querySelector("#note");


const eventMenuToggle = document.querySelector("#event-menu-toggle");
const dayBodies = document.querySelectorAll(".day-body");

const pdfButton = document.querySelector(".pdf-button");
pdfButton.addEventListener("click", exportPDF);

const calendarStartHour = 6;
const calendarEndHour = 22;
const pixelsPerHour = 60;
const pixelsPerMinute = pixelsPerHour / 60;

const days = [
    "Montag",
    "Dienstag",
    "Mittwoch",
    "Donnerstag",
    "Freitag",
    "Samstag",
    "Sonntag"
];

let events = [];

function saveEvents() {
    localStorage.setItem("weeklyPlannerEvents", JSON.stringify(events));
}

function loadEvents() {
    const savedEvents = localStorage.getItem("weeklyPlannerEvents");

    if (savedEvents) {
        events = JSON.parse(savedEvents);

        events.forEach(function (eventData) {
            createEventElement(eventData);
        });
    }
}

function deleteEvent(id) {
    events = events.filter(function (eventData) {
        return eventData.id !== id;
    });

    saveEvents();

    const eventElement = document.querySelector(`[data-id="${id}"]`);
    if (eventElement) {
        eventElement.remove();
    }
}




saveButton.addEventListener("click", saveEvent);

addButton.addEventListener("click", function () {
    openCreateMode();
});

function saveEvent() {
    const eventName = eventNameInput.value.trim();
    const eventDay = eventDayInput.value;
    const startTime = startTimeInput.value;
    const endTime = endTimeInput.value;
    const category = categoryInput.value;
    const note = noteInput.value.trim();

    if (eventName === "" || startTime === "" || endTime === "") {
        alert("Bitte Terminname, Startzeit und Endzeit ausfüllen.");
        return;
    }

    const startMinutes = timeToMinutes(startTime);
    const endMinutes = timeToMinutes(endTime);

    const calendarStartMinutes = calendarStartHour * 60;
    const calendarEndMinutes = calendarEndHour * 60;

    if (startMinutes < calendarStartMinutes || endMinutes > calendarEndMinutes) {
        alert("Bitte eine Zeit zwischen 06:00 und 22:00 wählen.");
        return;
    }

    if (endMinutes <= startMinutes) {
        alert("Die Endzeit muss nach der Startzeit liegen.");
        return;
    }

    if (editingEventId !== null) {
        const eventIndex = events.findIndex(function (eventData) {
            return eventData.id === editingEventId;
        });

        if (eventIndex !== -1) {
            events[eventIndex] = {
                id: editingEventId,
                name: eventName,
                day: eventDay,
                startTime: startTime,
                endTime: endTime,
                category: category,
                note: note
            };

            saveEvents();
            renderAllEvents();
        }
    } else {
        const eventData = {
            id: Date.now(),
            name: eventName,
            day: eventDay,
            startTime: startTime,
            endTime: endTime,
            category: category,
            note: note
        };

        events.push(eventData);
        saveEvents();
        createEventElement(eventData);
    }

    clearForm();
    openCreateMode();
    eventMenuToggle.checked = false;
}

function createEventElement(eventData) {
    const startMinutes = timeToMinutes(eventData.startTime);
    const endMinutes = timeToMinutes(eventData.endTime);

    const calendarStartMinutes = calendarStartHour * 60;

    const dayIndex = days.indexOf(eventData.day);
    const selectedDayBody = dayBodies[dayIndex];

    const eventTop = (startMinutes - calendarStartMinutes) * pixelsPerMinute;
    const eventHeight = (endMinutes - startMinutes) * pixelsPerMinute;

    const eventElement = document.createElement("div");
    eventElement.classList.add("calendar-event", eventData.category);
    eventElement.dataset.id = eventData.id;

    eventElement.style.top = eventTop + "px";
    eventElement.style.height = eventHeight + "px";

    if (eventHeight < 55) {
        eventElement.classList.add("short-event");
    }

    const deleteButton = document.createElement("button");
    deleteButton.classList.add("event-delete");
    deleteButton.textContent = "×";

    deleteButton.addEventListener("click", function (clickEvent) {
        clickEvent.stopPropagation();
        deleteEvent(eventData.id);

    });

    const editButton = document.createElement("button");
    editButton.classList.add("event-edit");
    editButton.textContent = "✎";

    editButton.addEventListener("click", function (clickEvent) {
        clickEvent.stopPropagation();
        openEditMode(eventData);
    });

    const titleElement = document.createElement("div");
    titleElement.classList.add("event-title");
    titleElement.textContent = eventData.name || "Ohne Titel";

    const timeElement = document.createElement("div");
    timeElement.classList.add("event-time");
    timeElement.textContent = eventData.startTime + " - " + eventData.endTime;

    eventElement.appendChild(deleteButton);
    eventElement.appendChild(editButton);
    eventElement.appendChild(titleElement);
    eventElement.appendChild(timeElement);

    if (eventData.note !== "") {
        const noteIcon = document.createElement("span");
        noteIcon.classList.add("note-icon");
        noteIcon.textContent = "📝";

        eventElement.appendChild(noteIcon);
    }

    const detailsPopup = document.createElement("div");
    detailsPopup.classList.add("event-details-popup");

    detailsPopup.innerHTML = `
    <strong>${eventData.name || "Ohne Titel"}</strong>
    <p><span class="detail-label">Tag:</span> ${eventData.day}</p>
    <p><span class="detail-label">Zeit:</span> ${eventData.startTime} - ${eventData.endTime}</p>
    <p><span class="detail-label">Kategorie:</span> ${getCategoryName(eventData.category)}</p>
    <p><span class="detail-label">Notiz:</span> ${eventData.note !== "" ? eventData.note : "Keine Notiz"}</p>
`;

    eventElement.appendChild(detailsPopup);

    selectedDayBody.appendChild(eventElement);
}

function renderAllEvents() {
    dayBodies.forEach(function (dayBody) {
        dayBody.innerHTML = "";
    });

    events.forEach(function (eventData) {
        createEventElement(eventData);
    });
}

function openCreateMode() {
    editingEventId = null;
    eventMenuTitle.textContent = "Neuen Termin erstellen";
    saveButton.textContent = "Termin speichern";
}

function openEditMode(eventData) {
    editingEventId = eventData.id;

    eventNameInput.value = eventData.name;
    eventDayInput.value = eventData.day;
    startTimeInput.value = eventData.startTime;
    endTimeInput.value = eventData.endTime;
    categoryInput.value = eventData.category;
    noteInput.value = eventData.note;

    eventMenuTitle.textContent = "Termin bearbeiten";
    saveButton.textContent = "Änderungen speichern";

    eventMenuToggle.checked = true;
}

function timeToMinutes(time) {
    const parts = time.split(":");
    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);

    return hours * 60 + minutes;
}
function getCategoryName(category) {
    const categoryNames = {
        study: "Lernen",
        university: "Uni",
        work: "Arbeit",
        sport: "Sport",
        private: "Privat",
        important: "Wichtig"
    };

    return categoryNames[category] || category;
}

function clearForm() {
    eventNameInput.value = "";
    eventDayInput.value = "Montag";
    startTimeInput.value = "";
    endTimeInput.value = "";
    categoryInput.value = "study";
    noteInput.value = "";
}

function exportPDF() {
    const planner = document.querySelector(".calendar");

    if (!planner) {
        alert("Fehler: Kalender wurde nicht gefunden.");
        return;
    }

    let plannerName = prompt("Wie soll dein Planer heißen?", "Mein Wochenplan");

    if (plannerName === null) {
        return;
    }

    plannerName = plannerName.trim();

    if (plannerName === "") {
        plannerName = "Mein Wochenplan";
    }

    const pdfArea = document.createElement("div");
    pdfArea.classList.add("pdf-export-area");

    pdfArea.innerHTML = `
        <div class="pdf-header">
            <h1>${plannerName}</h1>
        </div>

        <div class="pdf-planner-wrapper">
            ${planner.outerHTML}
        </div>
    `;

    document.body.appendChild(pdfArea);

    rebuildEventsForPDF(pdfArea);

    html2canvas(pdfArea, {
        scale: 2,
        backgroundColor: "#ffffff"
    }).then(function (canvas) {
        const imgData = canvas.toDataURL("image/png");

        const pdf = new jspdf.jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4"
        });

        const pageWidth = 297;
        const pageHeight = 210;
        const margin = 6;

        const availableWidth = pageWidth - margin * 2;
        const availableHeight = pageHeight - margin * 2;

        let imgWidth = availableWidth;
        let imgHeight = canvas.height * imgWidth / canvas.width;

        if (imgHeight > availableHeight) {
            imgHeight = availableHeight;
            imgWidth = canvas.width * imgHeight / canvas.height;
        }

        const x = (pageWidth - imgWidth) / 2;
        const y = (pageHeight - imgHeight) / 2;

        pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight);
        pdf.save(plannerName + ".pdf");

        document.body.removeChild(pdfArea);
    });
}

function rebuildEventsForPDF(pdfArea) {
    const pdfEvents = pdfArea.querySelectorAll(".calendar-event");

    pdfEvents.forEach(function (eventElement) {
        eventElement.remove();
    });

    const pdfDayBodies = pdfArea.querySelectorAll(".day-body");

    events.forEach(function (eventData) {
        const dayIndex = days.indexOf(eventData.day);
        const selectedDayBody = pdfDayBodies[dayIndex];

        if (!selectedDayBody) {
            return;
        }

        const startMinutes = timeToMinutes(eventData.startTime);
        const endMinutes = timeToMinutes(eventData.endTime);

        const calendarStartMinutes = calendarStartHour * 60;
        const calendarEndMinutes = calendarEndHour * 60;
        const calendarTotalMinutes = calendarEndMinutes - calendarStartMinutes;

        const eventTopPercent =
            ((startMinutes - calendarStartMinutes) / calendarTotalMinutes) * 100;

        const eventHeightPercent =
            ((endMinutes - startMinutes) / calendarTotalMinutes) * 100;

        const eventElement = document.createElement("div");
        eventElement.classList.add("calendar-event", eventData.category);

        eventElement.style.top = eventTopPercent + "%";
        eventElement.style.height = eventHeightPercent + "%";

        const eventDuration = endMinutes - startMinutes;

        if (eventDuration <= 75) {
            eventElement.classList.add("short-event");
        }

        const titleElement = document.createElement("div");
        titleElement.classList.add("event-title");
        titleElement.textContent = eventData.name || "Ohne Titel";

        const timeElement = document.createElement("div");
        timeElement.classList.add("event-time");
        timeElement.textContent = eventData.startTime + " - " + eventData.endTime;

        eventElement.appendChild(titleElement);
        eventElement.appendChild(timeElement);

        if (eventData.note !== "") {
            const noteIcon = document.createElement("span");
            noteIcon.classList.add("note-icon");
            noteIcon.textContent = "📝";
            eventElement.appendChild(noteIcon);
        }

        selectedDayBody.appendChild(eventElement);
    });
}
function rebuildEventsForPDF(pdfArea) {
    const pdfEvents = pdfArea.querySelectorAll(".calendar-event");

    pdfEvents.forEach(function (eventElement) {
        eventElement.remove();
    });

    const pdfDayBodies = pdfArea.querySelectorAll(".day-body");

    events.forEach(function (eventData) {
        const dayIndex = days.indexOf(eventData.day);
        const selectedDayBody = pdfDayBodies[dayIndex];

        if (!selectedDayBody) {
            return;
        }

        const startMinutes = timeToMinutes(eventData.startTime);
        const endMinutes = timeToMinutes(eventData.endTime);

        const calendarStartMinutes = calendarStartHour * 60;
        const calendarEndMinutes = calendarEndHour * 60;
        const calendarTotalMinutes = calendarEndMinutes - calendarStartMinutes;

        const eventTopPercent =
            ((startMinutes - calendarStartMinutes) / calendarTotalMinutes) * 100;

        const eventHeightPercent =
            ((endMinutes - startMinutes) / calendarTotalMinutes) * 100;

        const eventElement = document.createElement("div");
        eventElement.classList.add("calendar-event", eventData.category);

        eventElement.style.top = eventTopPercent + "%";
        eventElement.style.height = eventHeightPercent + "%";

        const eventDuration = endMinutes - startMinutes;

        if (eventDuration <= 75) {
            eventElement.classList.add("short-event");
        }

        const titleElement = document.createElement("div");
        titleElement.classList.add("event-title");
        titleElement.textContent = eventData.name || "Ohne Titel";

        const timeElement = document.createElement("div");
        timeElement.classList.add("event-time");
        timeElement.textContent = eventData.startTime + " - " + eventData.endTime;

        eventElement.appendChild(titleElement);
        eventElement.appendChild(timeElement);

        if (eventData.note !== "") {
            const noteIcon = document.createElement("span");
            noteIcon.classList.add("note-icon");
            noteIcon.textContent = "📝";
            eventElement.appendChild(noteIcon);
        }

        selectedDayBody.appendChild(eventElement);
    });
}

loadEvents();


