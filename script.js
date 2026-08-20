const DEFAULT_TASKS = [
  { id: 1, title: "수학 문제집 3단원 풀기", subject: "수학", duration: "40분", time: "오후 6:00", completed: true },
  { id: 2, title: "영어 단어 30개 암기", subject: "영어", duration: "30분", time: "오후 7:00", completed: true },
  { id: 3, title: "화학 실험 보고서 정리", subject: "과학", duration: "1시간", time: "오후 8:00", completed: true },
  { id: 4, title: "현대시 작품 분석 노트", subject: "국어", duration: "30분", time: "오후 9:00", completed: false },
  { id: 5, title: "수학 오답 노트 복습", subject: "수학", duration: "20분", time: "오후 9:40", completed: false }
];

const storageKey = "studyflow-tasks";
let tasks = loadTasks();
let showAll = false;
let timerSeconds = 25 * 60;
let timerId = null;

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved : DEFAULT_TASKS;
  } catch {
    return DEFAULT_TASKS;
  }
}

function saveTasks() {
  localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function createIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function formatKoreanTime(value) {
  if (!value) return "시간 미정";
  const [hourString, minute] = value.split(":");
  const hour = Number(hourString);
  const period = hour < 12 ? "오전" : "오후";
  const displayHour = hour % 12 || 12;
  return `${period} ${displayHour}:${minute}`;
}

function renderTasks() {
  const list = $("#task-list");
  const visibleTasks = showAll ? tasks : tasks.slice(0, 5);

  if (!visibleTasks.length) {
    list.innerHTML = '<div class="empty-tasks">아직 등록된 할 일이 없어요.<br>첫 번째 계획을 추가해 보세요!</div>';
  } else {
    list.innerHTML = visibleTasks.map((task) => `
      <article class="task-item ${task.completed ? "is-complete" : ""}" data-id="${task.id}">
        <button class="task-check" type="button" aria-label="${task.completed ? "완료 취소" : "완료로 표시"}">
          <i data-lucide="check"></i>
        </button>
        <div class="task-main">
          <span class="task-title">${escapeHtml(task.title)}</span>
          <div class="task-meta">
            <span><i data-lucide="clock-3"></i>${task.duration}</span>
            <span>·</span>
            <span>${task.time}</span>
          </div>
        </div>
        <span class="subject-pill ${task.subject}">${task.subject}</span>
        <button class="task-delete" type="button" aria-label="${escapeHtml(task.title)} 삭제">
          <i data-lucide="trash-2"></i>
        </button>
      </article>
    `).join("");
  }

  const completed = tasks.filter((task) => task.completed).length;
  const total = tasks.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  $("#completed-count").textContent = completed;
  $("#total-count").textContent = total;
  $("#progress-percent").textContent = `${percent}%`;
  $("#progress-bar").style.width = `${percent}%`;
  $("#progress-message").textContent =
    percent === 100 ? "오늘의 계획을 모두 달성했어요! 멋져요." :
    percent >= 60 ? "아주 좋아요! 조금만 더 힘내요." :
    percent > 0 ? "좋은 시작이에요. 차근차근 해봐요." :
    "첫 번째 할 일부터 가볍게 시작해 봐요.";

  createIcons();
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 1800);
}

function setDate() {
  const now = new Date();
  const formatted = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric", month: "long", day: "numeric", weekday: "long"
  }).format(now);
  $("#today-date").textContent = formatted;
}

function buildWeekStrip() {
  const container = $("#week-strip");
  const now = new Date();
  const day = now.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const weekdays = ["월", "화", "수", "목", "금", "토", "일"];
  const counts = [2, 3, 2, 3, 1, 2, 1];
  const dates = weekdays.map((label, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() + mondayOffset + index);
    const isToday = date.toDateString() === now.toDateString();
    const dots = Array.from({ length: counts[index] }, () => "<i></i>").join("");
    return `<div class="day-cell ${isToday ? "is-today" : ""}"><span>${label}</span><strong>${date.getDate()}</strong><div>${dots}</div></div>`;
  });
  container.innerHTML = dates.join("");
}

function buildWeeklyBoard() {
  const board = $("#weekly-board");
  const now = new Date();
  const day = now.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const weekdays = ["월요일", "화요일", "수요일", "목요일", "금요일", "토요일", "일요일"];
  const samples = [
    [["수학 개념 복습", "18:00", ""], ["영어 단어 암기", "19:30", "yellow"]],
    [["과학 문제 풀이", "17:00", "lavender"], ["국어 독서", "20:00", "orange"]],
    [["수학 오답 노트", "18:30", ""], ["영어 듣기", "21:00", "yellow"]],
    [["화학 보고서", "20:00", "lavender"], ["현대시 분석", "21:00", "orange"]],
    [["주간 복습", "19:00", ""]],
    [["모의고사 풀이", "10:00", "yellow"], ["자유 독서", "16:00", "orange"]],
    [["다음 주 계획", "19:00", "lavender"]]
  ];

  board.innerHTML = weekdays.map((label, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() + mondayOffset + index);
    const isToday = date.toDateString() === now.toDateString();
    const cards = samples[index].map(([title, time, color]) =>
      `<div class="week-task ${color}">${title}<small>${time}</small></div>`
    ).join("");
    return `<section class="weekly-column ${isToday ? "today-column" : ""}"><header><span>${label}</span><strong>${date.getDate()}</strong></header>${cards}</section>`;
  }).join("");
}

function switchView(name) {
  $$(".view").forEach((view) => view.classList.toggle("is-visible", view.id === `${name}-view`));
  $$(".nav-item").forEach((item) => item.classList.toggle("is-active", item.dataset.view === name));
  $(".sidebar").classList.remove("is-open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal() {
  const modal = $("#task-modal");
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  window.setTimeout(() => $("#task-title").focus(), 50);
}

function closeModal() {
  $("#task-modal").hidden = true;
  document.body.style.overflow = "";
  $("#task-form").reset();
}

function renderTimer() {
  const minutes = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const seconds = String(timerSeconds % 60).padStart(2, "0");
  $("#timer-display").textContent = `${minutes}:${seconds}`;
}

function toggleTimer() {
  const button = $("#timer-toggle");
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
    button.innerHTML = '<i data-lucide="play"></i><span>계속</span>';
  } else {
    timerId = window.setInterval(() => {
      timerSeconds -= 1;
      renderTimer();
      if (timerSeconds <= 0) {
        window.clearInterval(timerId);
        timerId = null;
        timerSeconds = 25 * 60;
        renderTimer();
        button.innerHTML = '<i data-lucide="play"></i><span>다시 시작</span>';
        showToast("집중 세션을 완료했어요! 🎉");
        createIcons();
      }
    }, 1000);
    button.innerHTML = '<i data-lucide="pause"></i><span>잠시 멈춤</span>';
  }
  createIcons();
}

document.addEventListener("click", (event) => {
  const check = event.target.closest(".task-check");
  const deleteButton = event.target.closest(".task-delete");
  const taskItem = event.target.closest(".task-item");

  if (check && taskItem) {
    const task = tasks.find((item) => item.id === Number(taskItem.dataset.id));
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
      showToast(task.completed ? "할 일을 완료했어요!" : "완료를 취소했어요.");
    }
  }

  if (deleteButton && taskItem) {
    tasks = tasks.filter((item) => item.id !== Number(taskItem.dataset.id));
    saveTasks();
    renderTasks();
    showToast("할 일을 삭제했어요.");
  }
});

$("#task-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const title = $("#task-title").value.trim();
  if (!title) return;
  tasks.push({
    id: Date.now(),
    title,
    subject: $("#task-subject").value,
    duration: $("#task-duration").value,
    time: formatKoreanTime($("#task-time").value),
    completed: false
  });
  saveTasks();
  showAll = true;
  renderTasks();
  closeModal();
  showToast("새로운 할 일을 추가했어요.");
});

$("#open-task-modal").addEventListener("click", openModal);
$("#add-inline").addEventListener("click", openModal);
$$("[data-close]").forEach((button) => button.addEventListener("click", closeModal));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("#task-modal").hidden) closeModal();
});

$("#view-all").addEventListener("click", () => {
  showAll = !showAll;
  $("#view-all").innerHTML = showAll
    ? '간단히 보기 <i data-lucide="arrow-up"></i>'
    : '전체 보기 <i data-lucide="arrow-right"></i>';
  renderTasks();
});

$$(".nav-item").forEach((item) => item.addEventListener("click", () => switchView(item.dataset.view)));
$$("[data-back]").forEach((button) => button.addEventListener("click", () => switchView("today")));
$$("[data-go-week]").forEach((button) => button.addEventListener("click", () => switchView("week")));
$("#mobile-menu").addEventListener("click", () => $(".sidebar").classList.toggle("is-open"));

$("#timer-toggle").addEventListener("click", toggleTimer);
$("#timer-reset").addEventListener("click", () => {
  window.clearInterval(timerId);
  timerId = null;
  timerSeconds = 25 * 60;
  renderTimer();
  $("#timer-toggle").innerHTML = '<i data-lucide="play"></i><span>시작</span>';
  createIcons();
});

setDate();
buildWeekStrip();
buildWeeklyBoard();
renderTasks();
renderTimer();
window.addEventListener("load", createIcons);
