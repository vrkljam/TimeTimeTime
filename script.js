const STORAGE_KEY = "timetimetime_locations_v1";

const DEFAULT_LOCATIONS = [
  { id: "boulder", label: "Boulder", timeZone: "America/Denver" },
  { id: "sydney", label: "Sydney", timeZone: "Australia/Sydney" },
  { id: "hyderabad", label: "Hyderabad", timeZone: "Asia/Kolkata" },
];

const FALLBACK_TIMEZONES = [
  "America/Denver",
  "America/Los_Angeles",
  "America/Chicago",
  "America/New_York",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
  "UTC",
];

const PERIOD_CLASSES = [
  "period-morning",
  "period-afternoon",
  "period-evening",
  "period-night",
];

const clockListEl = document.getElementById("clockList");
const locationForm = document.getElementById("locationForm");
const editingIdInput = document.getElementById("editingId");
const formTitleEl = document.getElementById("formTitle");
const labelInput = document.getElementById("locationLabel");
const tzSearchInput = document.getElementById("tzSearch");
const tzSelect = document.getElementById("timeZoneSelect");
const saveBtn = document.getElementById("saveBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

const allTimeZones =
  typeof Intl.supportedValuesOf === "function"
    ? Intl.supportedValuesOf("timeZone")
    : FALLBACK_TIMEZONES;

let locations = loadLocations();
let formatters = new Map();

function loadLocations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...DEFAULT_LOCATIONS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : [...DEFAULT_LOCATIONS];
  } catch {
    return [...DEFAULT_LOCATIONS];
  }
}

function saveLocations() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
}

function getPeriodClass(hour) {
  if (hour >= 5 && hour < 12) return "period-morning";
  if (hour >= 12 && hour < 17) return "period-afternoon";
  if (hour >= 17 && hour < 21) return "period-evening";
  return "period-night";
}

function populateTimeZoneOptions(filterText = "", selectedZone = "") {
  const query = filterText.trim().toLowerCase();
  const matches = query
    ? allTimeZones.filter((tz) => tz.toLowerCase().includes(query))
    : allTimeZones;

  tzSelect.innerHTML = "";

  if (matches.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No matching time zones";
    tzSelect.appendChild(opt);
    return;
  }

  for (const tz of matches) {
    const opt = document.createElement("option");
    opt.value = tz;
    opt.textContent = tz;
    if (tz === selectedZone) {
      opt.selected = true;
    }
    tzSelect.appendChild(opt);
  }
}

function rebuildFormatters() {
  formatters.clear();
  for (const loc of locations) {
    formatters.set(loc.id, {
      display: new Intl.DateTimeFormat("en-US", {
        timeZone: loc.timeZone,
        dateStyle: "full",
        timeStyle: "medium",
      }),
      hour: new Intl.DateTimeFormat("en-US", {
        timeZone: loc.timeZone,
        hour: "numeric",
        hour12: false,
      }),
    });
  }
}

function renderClockRows() {
  clockListEl.innerHTML = "";

  for (const loc of locations) {
    const row = document.createElement("div");
    row.className = "clock-row";
    row.dataset.id = loc.id;

    const textSpan = document.createElement("span");
    textSpan.className = "clock-line glow period-night";

    const labelPart = document.createElement("span");
    labelPart.textContent = `${loc.label}==>`;

    const timePart = document.createElement("span");
    timePart.className = "clock-time";

    textSpan.append(labelPart, timePart);

    const actions = document.createElement("span");
    actions.className = "clock-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-small #4d6bff edit-loc";
    editBtn.textContent = "Edit";

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-small #ff4d6d delete-loc";
    delBtn.textContent = "Delete";

    actions.append(editBtn, delBtn);
    row.append(textSpan, actions);
    clockListEl.appendChild(row);
  }
}

function extractHour(hourFormatter, date) {
  const parts = hourFormatter.formatToParts(date);
  const hourPart = parts.find((part) => part.type === "hour");
  const parsed = hourPart ? Number.parseInt(hourPart.value, 10) : 0;
  return parsed === 24 ? 0 : parsed;
}

function tickClocks() {
  const now = new Date();
  for (const loc of locations) {
    const pair = formatters.get(loc.id);
    const row = clockListEl.querySelector(
      `.clock-row[data-id="${CSS.escape(loc.id)}"]`,
    );
    if (!pair || !row) continue;

    const lineEl = row.querySelector(".clock-line");
    const timeEl = row.querySelector(".clock-time");
    if (!lineEl || !timeEl) continue;

    timeEl.textContent = pair.display.format(now);

    const localHour = extractHour(pair.hour, now);
    const nextPeriod = getPeriodClass(localHour);
    lineEl.classList.remove(...PERIOD_CLASSES);
    lineEl.classList.add(nextPeriod);
  }
}

function resetForm() {
  editingIdInput.value = "";
  formTitleEl.textContent = "Add Location";
  saveBtn.textContent = "Save Location";
  cancelEditBtn.classList.add("hide");
  locationForm.reset();
  populateTimeZoneOptions("", "America/New_York");
}

function startEdit(id) {
  const target = locations.find((loc) => loc.id === id);
  if (!target) return;

  editingIdInput.value = target.id;
  formTitleEl.textContent = `Edit ${target.label}`;
  saveBtn.textContent = "Update Location";
  cancelEditBtn.classList.remove("hide");

  labelInput.value = target.label;
  tzSearchInput.value = "";
  populateTimeZoneOptions("", target.timeZone);
  M.updateTextFields();
}

function deleteLocation(id) {
  locations = locations.filter((loc) => loc.id !== id);
  if (editingIdInput.value === id) {
    resetForm();
  }
  saveLocations();
  rebuildFormatters();
  renderClockRows();
  tickClocks();
}

tzSearchInput.addEventListener("input", () => {
  populateTimeZoneOptions(tzSearchInput.value, tzSelect.value);
});

cancelEditBtn.addEventListener("click", resetForm);

clockListEl.addEventListener("click", (event) => {
  const row = event.target.closest(".clock-row");
  if (!row) return;
  const id = row.dataset.id;

  if (event.target.closest(".edit-loc")) {
    startEdit(id);
  } else if (event.target.closest(".delete-loc")) {
    deleteLocation(id);
  }
});

locationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const label = labelInput.value.trim();
  const timeZone = tzSelect.value;
  if (!label || !timeZone) return;

  const existingId = editingIdInput.value;
  if (existingId) {
    locations = locations.map((loc) =>
      loc.id === existingId ? { ...loc, label, timeZone } : loc,
    );
  } else {
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    locations.push({ id, label, timeZone });
  }

  saveLocations();
  rebuildFormatters();
  renderClockRows();
  tickClocks();
  resetForm();
});

// Initialize
populateTimeZoneOptions("", "America/New_York");
rebuildFormatters();
renderClockRows();
tickClocks();
setInterval(tickClocks, 1000);

const calendarInput = document.getElementById("calendarInput");
if (calendarInput && typeof M !== "undefined" && M.Datepicker) {
  M.Datepicker.init(calendarInput);
}
