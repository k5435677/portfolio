const header = document.querySelector(".site-header");
const nav = document.querySelector("#primary-nav");
const menuBtn = document.querySelector(".menu-btn");
const yearEl = document.querySelector("#year");
const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const progress = document.querySelector("#scroll-progress");
const toTop = document.querySelector("#to-top");
const filterBtns = document.querySelectorAll(".filter-btn");
const searchInput = document.querySelector("#project-search");
const cards = [...document.querySelectorAll("#project-cards .card")];
const projectCount = document.querySelector("#project-count");
const emptyState = document.querySelector("#empty-state");
const modal = document.querySelector("#project-modal");
const modalTitle = document.querySelector("#modal-title");
const modalMeta = document.querySelector("#modal-meta");
const modalDetail = document.querySelector("#modal-detail");
const modalImage = document.querySelector("#modal-image");
const copyEmailBtn = document.querySelector("#copy-email");
const navLinks = nav ? [...nav.querySelectorAll("a")] : [];
const sections = ["about", "skills", "lab", "timeline", "projects", "faq", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

let activeFilter = "all";
let lastFocused = null;

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

const closeMenu = () => {
  if (!nav || !menuBtn) return;
  nav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "메뉴 열기");
};

if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));

  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) closeMenu();
  });
}

const updateScrollUI = () => {
  const scrolled = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = docHeight > 0 ? (scrolled / docHeight) * 100 : 0;

  if (header) header.classList.toggle("scrolled", scrolled > 8);
  if (progress) progress.style.width = `${ratio}%`;
  if (toTop) toTop.classList.toggle("is-visible", scrolled > 480);

  let currentId = "";
  sections.forEach((section) => {
    const top = section.offsetTop - 120;
    if (scrolled >= top) currentId = section.id;
  });

  navLinks.forEach((link) => {
    const href = link.getAttribute("href") || "";
    link.classList.toggle("is-active", href === `#${currentId}`);
  });
};

updateScrollUI();
window.addEventListener("scroll", updateScrollUI, { passive: true });

if (toTop) {
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

const updateProjects = () => {
  const query = (searchInput?.value || "").trim().toLowerCase();
  let visible = 0;

  cards.forEach((card) => {
    const category = card.dataset.category || "";
    const title = (card.dataset.title || "").toLowerCase();
    const text = card.textContent.toLowerCase();
    const matchFilter = activeFilter === "all" || category === activeFilter;
    const matchSearch = !query || title.includes(query) || text.includes(query);
    const show = matchFilter && matchSearch;
    card.classList.toggle("is-hidden", !show);
    if (show) visible += 1;
  });

  if (projectCount) {
    projectCount.textContent = `총 ${visible}개의 프로젝트`;
  }

  if (emptyState) {
    emptyState.hidden = visible !== 0;
  }
};

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter || "all";
    filterBtns.forEach((item) => item.classList.toggle("is-active", item === btn));
    updateProjects();
  });
});

if (searchInput) {
  searchInput.addEventListener("input", updateProjects);
}

updateProjects();

const closeModal = () => {
  if (!modal) return;
  modal.hidden = true;
  document.body.classList.remove("modal-open");
  if (lastFocused) lastFocused.focus();
};

const openModal = (card, trigger) => {
  if (!modal || !modalTitle || !modalMeta || !modalDetail || !modalImage) return;

  const img = card.querySelector("img");
  const meta = card.querySelector(".card-body span");

  lastFocused = trigger;
  modalTitle.textContent = card.dataset.title || "";
  modalMeta.textContent = meta ? meta.textContent : "";
  modalDetail.textContent = card.dataset.detail || "";
  modalImage.src = img ? img.src : "";
  modalImage.alt = img ? img.alt : "";
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modal.querySelector(".modal-close")?.focus();
};

cards.forEach((card) => {
  const trigger = card.querySelector(".card-open");
  if (!trigger) return;
  trigger.addEventListener("click", () => openModal(card, trigger));
});

if (modal) {
  modal.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal && !modal.hidden) closeModal();
});

if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", async () => {
    const email = "jueun.an@example.com";
    try {
      await navigator.clipboard.writeText(email);
      copyEmailBtn.textContent = "복사됨";
      setTimeout(() => {
        copyEmailBtn.textContent = "이메일 복사";
      }, 1600);
    } catch {
      copyEmailBtn.textContent = "복사 실패";
      setTimeout(() => {
        copyEmailBtn.textContent = "이메일 복사";
      }, 1600);
    }
  });
}

const reveals = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("show");

        entry.target.querySelectorAll(".skill[data-level]").forEach((skill) => {
          const bar = skill.querySelector("i");
          const level = skill.dataset.level || "0";
          if (bar) bar.style.width = `${level}%`;
        });

        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -36px 0px" }
  );

  reveals.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i, 6) * 60}ms`;
    observer.observe(el);
  });
} else {
  reveals.forEach((el) => {
    el.classList.add("show");
    el.querySelectorAll(".skill[data-level]").forEach((skill) => {
      const bar = skill.querySelector("i");
      if (bar) bar.style.width = `${skill.dataset.level || 0}%`;
    });
  });
}

if (form && formStatus) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.classList.remove("error");

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message) {
      formStatus.textContent = "모든 항목을 입력해 주세요.";
      formStatus.classList.add("error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formStatus.textContent = "올바른 이메일을 입력해 주세요.";
      formStatus.classList.add("error");
      return;
    }

    formStatus.textContent = "메시지를 확인했습니다. 감사합니다.";
    form.reset();
  });
}

const canvas = document.querySelector("#gear-canvas");
const teethDriveInput = document.querySelector("#teeth-drive");
const teethDrivenInput = document.querySelector("#teeth-driven");
const inputRpmInput = document.querySelector("#input-rpm");
const teethDriveVal = document.querySelector("#teeth-drive-val");
const teethDrivenVal = document.querySelector("#teeth-driven-val");
const inputRpmVal = document.querySelector("#input-rpm-val");
const gearRatioEl = document.querySelector("#gear-ratio");
const outputRpmEl = document.querySelector("#output-rpm");
const torqueGainEl = document.querySelector("#torque-gain");
const gearToggle = document.querySelector("#gear-toggle");

if (
  canvas &&
  teethDriveInput &&
  teethDrivenInput &&
  inputRpmInput &&
  teethDriveVal &&
  teethDrivenVal &&
  inputRpmVal &&
  gearRatioEl &&
  outputRpmEl &&
  torqueGainEl &&
  gearToggle
) {
  const ctx = canvas.getContext("2d");
  let angle = 0;
  let playing = true;
  let lastTime = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    playing = false;
    gearToggle.textContent = "재생";
  }

  const readValues = () => {
    const drive = Number(teethDriveInput.value);
    const driven = Number(teethDrivenInput.value);
    const inputRpm = Number(inputRpmInput.value);
    const ratio = driven / drive;
    const outputRpm = inputRpm / ratio;

    teethDriveVal.textContent = String(drive);
    teethDrivenVal.textContent = String(driven);
    inputRpmVal.textContent = String(inputRpm);
    gearRatioEl.textContent = ratio.toFixed(2);
    outputRpmEl.textContent = `${outputRpm.toFixed(1)} rpm`;
    torqueGainEl.textContent = `×${ratio.toFixed(2)}`;

    return { drive, driven, inputRpm, ratio };
  };

  const drawGear = (x, y, radius, teeth, rotation, fill) => {
    const tip = radius;
    const root = radius * 0.78;
    const step = (Math.PI * 2) / teeth;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.beginPath();

    for (let i = 0; i < teeth; i += 1) {
      const a0 = i * step;
      const a1 = a0 + step * 0.28;
      const a2 = a0 + step * 0.5;
      const a3 = a0 + step * 0.72;
      const a4 = a0 + step;

      if (i === 0) ctx.moveTo(Math.cos(a0) * root, Math.sin(a0) * root);
      ctx.lineTo(Math.cos(a1) * tip, Math.sin(a1) * tip);
      ctx.lineTo(Math.cos(a2) * tip, Math.sin(a2) * tip);
      ctx.lineTo(Math.cos(a3) * root, Math.sin(a3) * root);
      ctx.lineTo(Math.cos(a4) * root, Math.sin(a4) * root);
    }

    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "#16181d";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  const render = (time = 0) => {
    const { drive, driven, inputRpm, ratio } = readValues();
    const width = canvas.width;
    const height = canvas.height;

    if (playing) {
      const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      const driveOmega = ((inputRpm / 60) * Math.PI * 2) * 0.35;
      angle += driveOmega * delta;
    }
    lastTime = time;

    const pitch = 6.2;
    const r1 = (drive * pitch) / 2;
    const r2 = (driven * pitch) / 2;
    const gap = 8;
    const total = r1 + r2 + gap;
    const x1 = width / 2 - total / 2 + r1;
    const x2 = width / 2 + total / 2 - r2;
    const y = height / 2;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#f6f7f9";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(22, 24, 29, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    drawGear(x1, y, r1, drive, angle, "#dfe3e8");
    drawGear(x2, y, r2, driven, -angle * (drive / driven), "#cfd5dd");

    ctx.fillStyle = "#16181d";
    ctx.font = "600 14px Syne, sans-serif";
    ctx.fillText("Drive", x1 - 18, y + r1 + 28);
    ctx.fillText("Driven", x2 - 22, y + r2 + 28);
    ctx.fillStyle = "#6a707a";
    ctx.font = "500 12px Noto Sans KR, sans-serif";
    ctx.fillText(`i = ${ratio.toFixed(2)}`, width / 2 - 22, 28);

    requestAnimationFrame(render);
  };

  const sync = () => {
    readValues();
  };

  [teethDriveInput, teethDrivenInput, inputRpmInput].forEach((input) => {
    input.addEventListener("input", sync);
  });

  gearToggle.addEventListener("click", () => {
    playing = !playing;
    gearToggle.textContent = playing ? "일시정지" : "재생";
    if (playing) lastTime = 0;
  });

  sync();
  requestAnimationFrame(render);
}

const leverCanvas = document.querySelector("#lever-canvas");
const leftForceInput = document.querySelector("#left-force");
const leftDistInput = document.querySelector("#left-dist");
const rightForceInput = document.querySelector("#right-force");
const rightDistInput = document.querySelector("#right-dist");
const leftForceVal = document.querySelector("#left-force-val");
const leftDistVal = document.querySelector("#left-dist-val");
const rightForceVal = document.querySelector("#right-force-val");
const rightDistVal = document.querySelector("#right-dist-val");
const leftMomentEl = document.querySelector("#left-moment");
const rightMomentEl = document.querySelector("#right-moment");
const balanceStateEl = document.querySelector("#balance-state");

if (
  leverCanvas &&
  leftForceInput &&
  leftDistInput &&
  rightForceInput &&
  rightDistInput &&
  leftForceVal &&
  leftDistVal &&
  rightForceVal &&
  rightDistVal &&
  leftMomentEl &&
  rightMomentEl &&
  balanceStateEl
) {
  const lctx = leverCanvas.getContext("2d");
  let tilt = 0;

  const readLever = () => {
    const lf = Number(leftForceInput.value);
    const ld = Number(leftDistInput.value);
    const rf = Number(rightForceInput.value);
    const rd = Number(rightDistInput.value);
    const leftMoment = (lf * ld) / 100;
    const rightMoment = (rf * rd) / 100;
    const diff = rightMoment - leftMoment;
    const balanced = Math.abs(diff) < 0.35;

    leftForceVal.textContent = String(lf);
    leftDistVal.textContent = String(ld);
    rightForceVal.textContent = String(rf);
    rightDistVal.textContent = String(rd);
    leftMomentEl.textContent = `${leftMoment.toFixed(1)} N·m`;
    rightMomentEl.textContent = `${rightMoment.toFixed(1)} N·m`;
    balanceStateEl.textContent = balanced ? "평형" : diff > 0 ? "오른쪽↓" : "왼쪽↓";
    balanceStateEl.classList.toggle("is-balance", balanced);
    balanceStateEl.classList.toggle("is-unbalance", !balanced);

    return { lf, ld, rf, rd, leftMoment, rightMoment, diff, balanced };
  };

  const drawLever = () => {
    const { lf, ld, rf, rd, diff, balanced } = readLever();
    const width = leverCanvas.width;
    const height = leverCanvas.height;
    const cx = width / 2;
    const cy = height * 0.58;
    const targetTilt = balanced ? 0 : Math.max(-0.28, Math.min(0.28, diff * 0.02));
    tilt += (targetTilt - tilt) * 0.12;

    const maxDist = 80;
    const arm = width * 0.34;
    const leftX = -arm * (ld / maxDist);
    const rightX = arm * (rd / maxDist);

    lctx.clearRect(0, 0, width, height);
    lctx.fillStyle = "#f6f7f9";
    lctx.fillRect(0, 0, width, height);

    lctx.strokeStyle = "rgba(22, 24, 29, 0.08)";
    for (let x = 0; x < width; x += 24) {
      lctx.beginPath();
      lctx.moveTo(x, 0);
      lctx.lineTo(x, height);
      lctx.stroke();
    }

    lctx.fillStyle = "#16181d";
    lctx.beginPath();
    lctx.moveTo(cx, cy + 8);
    lctx.lineTo(cx - 26, cy + 70);
    lctx.lineTo(cx + 26, cy + 70);
    lctx.closePath();
    lctx.fill();

    lctx.save();
    lctx.translate(cx, cy);
    lctx.rotate(tilt);

    lctx.fillStyle = "#cfd5dd";
    lctx.fillRect(-arm - 10, -8, arm * 2 + 20, 16);
    lctx.strokeStyle = "#16181d";
    lctx.lineWidth = 2;
    lctx.strokeRect(-arm - 10, -8, arm * 2 + 20, 16);

    const drawWeight = (x, force, label) => {
      const size = 18 + force * 0.35;
      lctx.beginPath();
      lctx.moveTo(x, 8);
      lctx.lineTo(x, 28);
      lctx.stroke();
      lctx.fillStyle = "#16181d";
      lctx.fillRect(x - size / 2, 28, size, size * 0.75);
      lctx.fillStyle = "#ffffff";
      lctx.font = "600 12px Syne, sans-serif";
      lctx.textAlign = "center";
      lctx.fillText(`${force}N`, x, 28 + size * 0.5);
      lctx.fillStyle = "#6a707a";
      lctx.font = "500 12px Noto Sans KR, sans-serif";
      lctx.fillText(label, x, -18);
    };

    drawWeight(leftX, lf, "Left");
    drawWeight(rightX, rf, "Right");

    lctx.beginPath();
    lctx.arc(0, 0, 7, 0, Math.PI * 2);
    lctx.fillStyle = "#ffffff";
    lctx.fill();
    lctx.strokeStyle = "#16181d";
    lctx.stroke();
    lctx.restore();

    lctx.fillStyle = "#6a707a";
    lctx.font = "500 12px Noto Sans KR, sans-serif";
    lctx.textAlign = "left";
    lctx.fillText(`M = F × d`, 20, 28);

    requestAnimationFrame(drawLever);
  };

  [
    leftForceInput,
    leftDistInput,
    rightForceInput,
    rightDistInput,
  ].forEach((input) => input.addEventListener("input", readLever));

  readLever();
  requestAnimationFrame(drawLever);
}
