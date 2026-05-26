const days = [
  ["Your Story", "Week 1: Understand the Storm", "What happened? What hurts most? What am I grieving?"],
  ["Trigger Map", "Week 1: Understand the Storm", "What story does my brain tell me?"],
  ["Body Signals", "Week 1: Understand the Storm", "What does anxiety feel like in my body?"],
  ["Pause Practice", "Week 1: Understand the Storm", "Did I pause even once?"],
  ["No Urgent Texting", "Week 1: Understand the Storm", "Am I reassurance seeking, anxious, or trying to soothe a spike?"],
  ["Nervous System Care", "Week 1: Understand the Storm", "Choose three calming actions: walk, music, food, water, fresh air, early night."],
  ["Weekly Reflection", "Week 1: Understand the Storm", "What helped this week? What hurt? What am I proud of?"],
  ["Old Roles", "Week 2: Understand Yourself", "What role did I play growing up: strong one, pleaser, peacemaker, invisible one, fixer?"],
  ["Fear Inventory", "Week 2: Understand Yourself", "What fear is loudest today: abandonment, rejection, loneliness, not enough, forgotten?"],
  ["Relationship Patterns", "Week 2: Understand Yourself", "What repeated in this relationship or in me?"],
  ["Self Compassion", "Week 2: Understand Yourself", "I made mistakes and I am still worthy of growth. How can I practise that today?"],
  ["Let Them / Let Me", "Week 2: Understand Yourself", "Let them ____. Let me ____."],
  ["Boundaries", "Week 2: Understand Yourself", "Where did I abandon myself, and what boundary would protect me now?"],
  ["Weekly Reflection", "Week 2: Understand Yourself", "What am I learning about me?"],
  ["Name the Feeling", "Week 3: Practice New Responses", "Instead of the story, what is the actual feeling underneath?"],
  ["Healthy Communication", "Week 3: Practice New Responses", "Practise: I feel ___ when ___ because ___."],
  ["Jealousy Reflection", "Week 3: Practice New Responses", "What fear sits underneath jealousy?"],
  ["Rebuild Identity", "Week 3: Practice New Responses", "Who was I before, who did I become, and who do I want to become?"],
  ["Reach Out", "Week 3: Practice New Responses", "Connect with one person. No deep talk required."],
  ["Joy List", "Week 3: Practice New Responses", "What feels like me? List three things."],
  ["Weekly Reflection", "Week 3: Practice New Responses", "What am I handling differently?"],
  ["Love Standards", "Week 4: Build Emotional Stability", "What do I need in future love: safety, consistency, kindness, accountability?"],
  ["Green Flags / Red Flags", "Week 4: Build Emotional Stability", "What will I watch for in others and in myself?"],
  ["Proof I’m Growing", "Week 4: Build Emotional Stability", "List three signs that I am growing."],
  ["Emotional Emergency Plan", "Week 4: Build Emotional Stability", "What helps when I’m overwhelmed?"],
  ["Control Audit", "Week 4: Build Emotional Stability", "What can I control? What can’t I control?"],
  ["Future Me", "Week 4: Build Emotional Stability", "Describe emotionally healthy me in 12 months."],
  ["Closure Letter", "Week 4: Build Emotional Stability", "What I survived. What I learned. Who I’m becoming."],
];

const habits = [
  "10 minute walk or movement",
  "No impulsive texting when emotional",
  "5 mins reflection or journaling",
  "Ate properly and hydrated",
  "One act of kindness toward myself",
  "Paused before reacting today",
  "Connected with someone"
];

const $ = (id) => document.getElementById(id);
const key = (day) => `rebuild-day-${day}`;
let currentDay = Number(localStorage.getItem("currentDay") || 1);

function defaultLog() {
  return { mood: 5, anxiety: 5, feeling: "", notes: "", habits: Array(habits.length).fill(false), savedAt: null };
}

function getLog(day) {
  return JSON.parse(localStorage.getItem(key(day)) || JSON.stringify(defaultLog()));
}

function setLog(day, data) {
  localStorage.setItem(key(day), JSON.stringify(data));
}

function populateDays() {
  days.forEach((d, i) => {
    const opt = document.createElement("option");
    opt.value = i + 1;
    opt.textContent = `Day ${i + 1} — ${d[0]}`;
    $("daySelect").appendChild(opt);
  });
}

function renderHabits(log) {
  $("habits").innerHTML = "";
  habits.forEach((h, i) => {
    const label = document.createElement("label");
    label.className = "habit";
    label.innerHTML = `<input type="checkbox" ${log.habits[i] ? "checked" : ""} data-index="${i}" /> <span>${h}</span>`;
    $("habits").appendChild(label);
  });
}

function renderProgress() {
  $("progressGrid").innerHTML = "";
  for (let i = 1; i <= 28; i++) {
    const log = getLog(i);
    const done = log.savedAt || log.notes || log.habits.some(Boolean);
    const div = document.createElement("button");
    div.className = `day-dot ${done ? "done" : ""}`;
    div.textContent = i;
    div.addEventListener("click", () => loadDay(i));
    $("progressGrid").appendChild(div);
  }
}

function loadDay(day) {
  currentDay = day;
  localStorage.setItem("currentDay", day);
  const [title, theme, prompt] = days[day - 1];
  const log = getLog(day);
  $("weekLabel").textContent = theme.split(":")[0];
  $("dayTitle").textContent = `Day ${day}: ${title}`;
  $("theme").textContent = theme;
  $("prompt").textContent = prompt;
  $("daySelect").value = day;
  $("mood").value = log.mood;
  $("anxiety").value = log.anxiety;
  $("moodValue").textContent = log.mood;
  $("anxietyValue").textContent = log.anxiety;
  $("feeling").value = log.feeling;
  $("notes").value = log.notes;
  renderHabits(log);
  renderProgress();
}

function collectLog() {
  const checked = [...document.querySelectorAll(".habit input")].map(cb => cb.checked);
  return {
    mood: Number($("mood").value),
    anxiety: Number($("anxiety").value),
    feeling: $("feeling").value.trim(),
    notes: $("notes").value.trim(),
    habits: checked,
    savedAt: new Date().toISOString()
  };
}

function save() {
  setLog(currentDay, collectLog());
  $("saveStatus").textContent = "Saved. Tiny step logged 🌱";
  setTimeout(() => $("saveStatus").textContent = "", 2200);
  renderProgress();
}

function clearDay() {
  if (!confirm("Clear this day’s log?")) return;
  localStorage.removeItem(key(currentDay));
  loadDay(currentDay);
}

function exportLogs() {
  const all = days.map((d, i) => ({ day: i + 1, title: d[0], theme: d[1], prompt: d[2], ...getLog(i + 1) }));
  const blob = new Blob([JSON.stringify(all, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "lees-28-day-rebuild-logs.json";
  a.click();
  URL.revokeObjectURL(url);
}

let deferredPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  $("installBtn").classList.remove("hidden");
});

$("installBtn").addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $("installBtn").classList.add("hidden");
});

$("mood").addEventListener("input", e => $("moodValue").textContent = e.target.value);
$("anxiety").addEventListener("input", e => $("anxietyValue").textContent = e.target.value);
$("saveBtn").addEventListener("click", save);
$("clearBtn").addEventListener("click", clearDay);
$("exportBtn").addEventListener("click", exportLogs);
$("daySelect").addEventListener("change", e => loadDay(Number(e.target.value)));
$("panicBtn").addEventListener("click", () => $("panicBox").classList.toggle("hidden"));

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}

populateDays();
loadDay(currentDay);
