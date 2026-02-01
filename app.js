/*---------------------------
    LOCAL STORAGE HELPERS
---------------------------*/
function getData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function setData(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

/*----------------------
    DARK MODE TOGGLE
----------------------*/
const darkModeToggle = document.createElement("span");
darkModeToggle.id = "themeBtn";

function loadTheme() {
  let theme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", theme);
  darkModeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
}

darkModeToggle.onclick = () => {
  let current = localStorage.getItem("theme") || "light";
  let next = current === "light" ? "dark" : "light";
  localStorage.setItem("theme", next);
  loadTheme();
};

window.addEventListener("DOMContentLoaded", () => {
  loadTheme();

  const nav = document.querySelector(".navbar");
  if (nav && !document.getElementById("themeBtn")) {
    nav.appendChild(darkModeToggle);
  }
});

/*---------------------------------------
    RANDOM MOTIVATIONAL QUOTES LOADER
---------------------------------------*/
function loadAdvice() {

  const quoteText = document.getElementById("quoteText");
  if (!quoteText) return;

  quoteText.textContent = "Getting advice...";

  fetch("https://api.adviceslip.com/advice?timestamp=" + Date.now())
    .then(res => res.json())
    .then(data => {
      quoteText.textContent = data.slip.advice;
    })
    .catch(() => {
      quoteText.textContent =
        "Stay consistent. Small progress still counts.";
    });
}

  if (document.getElementById("quoteText")) {
    loadAdvice();
  }

/*---------------------------------------
    HABIT CRUD + WEEKLY CHECKBOX CRUD
---------------------------------------*/
let habitEditIndex = null;

function renderHabits() {
  const table = document.getElementById("habitTable");
  if (!table) return;

  const habits = getData("habits");
  table.innerHTML = `
  <tr>
    <th>Habit</th>
    <th>S</th><th>M</th><th>T</th><th>W</th><th>T</th><th>F</th><th>S</th>
    <th>Actions</th>
  </tr>`;

  habits.forEach((h, i) => {
    const days = h.days || {S:false,M:false,T:false,W:false,Th:false,F:false,Sa:false};

    table.innerHTML += `
    <tr>
      <td>${h.name}</td>
      ${renderDay("S", i)}
      ${renderDay("M", i)}
      ${renderDay("T", i)}
      ${renderDay("W", i)}
      ${renderDay("Th", i)}
      ${renderDay("F", i)}
      ${renderDay("Sa", i)}
      <td>
        <button class="btn" onclick="editHabit(${i})">Edit</button>
        <button class="btn-secondary" onclick="deleteHabit(${i})">Delete</button>
      </td>
    </tr>`;
  });

  function renderDay(day, i) {
    const habits = getData("habits");
    const checked = habits[i].days?.[day] ? "checked" : "";
    return `<td><input type="checkbox" ${checked} onclick="toggleDay(${i},'${day}')"></td>`;
  }
}

function toggleDay(i, day) {
  let habits = getData("habits");
  habits[i].days[day] = !habits[i].days[day];
  setData("habits", habits);
}

function openHabitModal() {
  habitEditIndex = null;
  document.getElementById("habitNameInput").value = "";
  document.getElementById("habitModalTitle").textContent = "Add Habit";
  document.getElementById("habitModal").style.display = "flex";
}

function editHabit(i) {
  habitEditIndex = i;
  const habits = getData("habits");
  document.getElementById("habitNameInput").value = habits[i].name;
  document.getElementById("habitModalTitle").textContent = "Edit Habit";
  document.getElementById("habitModal").style.display = "flex";
}

function saveHabit() {
  let habits = getData("habits");
  let name = document.getElementById("habitNameInput").value;

  if (!name.trim()) return;

  if (habitEditIndex == null) {
    habits.push({
      name,
      days: {S:false,M:false,T:false,W:false,Th:false,F:false,Sa:false}
    });
  } else {
    habits[habitEditIndex].name = name;
  }

  setData("habits", habits);
  closeHabitModal();
  renderHabits();
}

function deleteHabit(i) {
  if (!confirm("Delete this habit?")) return;
  let habits = getData("habits");
  habits.splice(i,1);
  setData("habits", habits);
  renderHabits();
}

function closeHabitModal() {
  document.getElementById("habitModal").style.display = "none";
}

/*--------------------
    EXERCISES CRUD
--------------------*/
let exerciseEditIndex = null;

function renderExercises() {
  const table = document.getElementById("exerciseTable");
  if (!table) return;

  const ex = getData("exercises");
  table.innerHTML = `
  <tr>
    <th>Exercise</th>
    <th>Duration</th>
    <th>Actions</th>
  </tr>`;

  ex.forEach((e,i)=>{
    table.innerHTML += `
    <tr>
      <td>${e.name}</td>
      <td>${e.duration} min</td>
      <td>
        <button class="btn" onclick="editExercise(${i})">Edit</button>
        <button class="btn-secondary" onclick="deleteExercise(${i})">Delete</button>
      </td>
    </tr>`;
  });
}

function openExerciseModal() {
  exerciseEditIndex = null;
  exNameInput.value = "";
  exDurationInput.value = "";
  document.getElementById("exerciseModalTitle").textContent = "Log Exercise";
  exerciseModal.style.display = "flex";
}

function editExercise(i) {
  exerciseEditIndex = i;
  const ex = getData("exercises");
  exNameInput.value = ex[i].name;
  exDurationInput.value = ex[i].duration;
  document.getElementById("exerciseModalTitle").textContent = "Edit Exercise";
  exerciseModal.style.display = "flex";
}

function saveExercise() {
  let ex = getData("exercises");
  if (!exNameInput.value.trim()) return;

  if (exerciseEditIndex == null) {
    ex.push({ name: exNameInput.value, duration: exDurationInput.value });
  } else {
    ex[exerciseEditIndex].name = exNameInput.value;
    ex[exerciseEditIndex].duration = exDurationInput.value;
  }

  setData("exercises", ex);
  closeExerciseModal();
  renderExercises();
}

function deleteExercise(i) {
  if (!confirm("Delete this entry?")) return;
  let ex = getData("exercises");
  ex.splice(i,1);
  setData("exercises", ex);
  renderExercises();
}

function closeExerciseModal() {
  exerciseModal.style.display = "none";
}

/*----------------
    SLEEP CRUD
----------------*/
let sleepEditIndex = null;

function formatTime12h(time24) {
  if (!time24) return '';
  const [hh, mm] = time24.split(':');
  const h = parseInt(hh);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h > 12 ? h - 12 : (h === 0 ? 12 : h);
  return `${h12}:${mm} ${ampm}`;
}

function renderSleep() {
  const table = document.getElementById("sleepTable");
  if (!table) return;

  const s = getData("sleep");
  table.innerHTML = `
  <tr>
    <th>Date</th>
    <th>Bedtime</th>
    <th>Wake Up Time</th>
    <th>Hours Slept</th>
    <th>Actions</th>
  </tr>`;

  s.forEach((sl,i)=>{
    table.innerHTML += `
    <tr>
      <td>${sl.date}</td>
      <td>${formatTime12h(sl.bed)}</td>
      <td>${formatTime12h(sl.wake)}</td>
      <td>${sl.hours}</td>
      <td>
        <button class="btn" onclick="editSleep(${i})">Edit</button>
        <button class="btn-secondary" onclick="deleteSleep(${i})">Delete</button>
      </td>
    </tr>`;
  });
}

function openSleepModal() {
  sleepEditIndex = null;
  const today = new Date().toISOString().split('T')[0];
  sleepDateInput.max = today;
  sleepDateInput.value = "";
  sleepBedInput.value = "";
  sleepWakeInput.value = "";
  sleepModalTitle.textContent = "Log Sleep";
  sleepModal.style.display = "flex";
}

function editSleep(i) {
  sleepEditIndex = i;
  const s = getData("sleep");
  const today = new Date().toISOString().split('T')[0];
  sleepDateInput.max = today;
  sleepDateInput.value = s[i].date;
  sleepBedInput.value = s[i].bed;
  sleepWakeInput.value = s[i].wake;
  sleepModalTitle.textContent = "Edit Sleep";
  sleepModal.style.display = "flex";
}

function saveSleep() {
  let s = getData("sleep");

  let entry = {
    date: sleepDateInput.value,
    bed: sleepBedInput.value,
    wake: sleepWakeInput.value,
  };

  if (!entry.date) return;

  // Validate bed time is not later than wake time
  if (entry.bed && entry.wake && entry.bed >= entry.wake) {
    alert("Bed time must be earlier than wake time.");
    return;
  }

  // Auto-calculate hours slept
  if (entry.bed && entry.wake) {
    const [bedH, bedM] = entry.bed.split(':').map(Number);
    const [wakeH, wakeM] = entry.wake.split(':').map(Number);
    const bedMinutes = bedH * 60 + bedM;
    const wakeMinutes = wakeH * 60 + wakeM;
    const diffMinutes = wakeMinutes - bedMinutes;
    const hours = (diffMinutes / 60).toFixed(1);
    entry.hours = hours;
  }

  if (sleepEditIndex == null) {
    s.push(entry);
  } else {
    s[sleepEditIndex] = entry;
  }

  setData("sleep", s);
  closeSleepModal();
  renderSleep();
}

function deleteSleep(i) {
  if (!confirm("Delete this entry?")) return;
  let s = getData("sleep");
  s.splice(i,1);
  setData("sleep", s);
  renderSleep();
}

function closeSleepModal() {
  sleepModal.style.display = "none";
}

/*------------------
    ON PAGE LOAD
------------------*/
window.onload = () => {
  renderHabits();
  renderExercises();
  renderSleep();
};