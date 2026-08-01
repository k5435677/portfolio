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
const sections = [
  "about",
  "skills",
  "lab",
  "laws",
  "timeline",
  "projects",
  "research",
  "reading",
  "faq",
  "contact",
]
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
    const email = "juejue0619@gmail.com";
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

const brakeCanvas = document.querySelector("#brake-canvas");
const brakeSpeedInput = document.querySelector("#brake-speed");
const brakeDecelInput = document.querySelector("#brake-decel");
const brakeReactionInput = document.querySelector("#brake-reaction");
const brakeSpeedVal = document.querySelector("#brake-speed-val");
const brakeDecelVal = document.querySelector("#brake-decel-val");
const brakeReactionVal = document.querySelector("#brake-reaction-val");
const brakeDistanceEl = document.querySelector("#brake-distance");
const brakeTimeEl = document.querySelector("#brake-time");

if (
  brakeCanvas &&
  brakeSpeedInput &&
  brakeDecelInput &&
  brakeReactionInput &&
  brakeSpeedVal &&
  brakeDecelVal &&
  brakeReactionVal &&
  brakeDistanceEl &&
  brakeTimeEl
) {
  const bctx = brakeCanvas.getContext("2d");
  let carX = 40;
  let animProgress = 0;

  const calcBrake = () => {
    const kmh = Number(brakeSpeedInput.value);
    const decel = Number(brakeDecelInput.value);
    const reaction = Number(brakeReactionInput.value);
    const v = kmh / 3.6;
    const reactionDist = v * reaction;
    const brakingDist = (v * v) / (2 * decel);
    const total = reactionDist + brakingDist;
    const stopTime = reaction + v / decel;

    brakeSpeedVal.textContent = String(kmh);
    brakeDecelVal.textContent = decel.toFixed(1);
    brakeReactionVal.textContent = reaction.toFixed(1);
    brakeDistanceEl.textContent = `${total.toFixed(1)} m`;
    brakeTimeEl.textContent = `${stopTime.toFixed(1)} s`;

    return { kmh, v, reactionDist, brakingDist, total, stopTime, decel, reaction };
  };

  const drawBrake = () => {
    const data = calcBrake();
    const width = brakeCanvas.width;
    const height = brakeCanvas.height;
    const roadY = height * 0.72;
    const maxDist = 120;
    const scale = (width - 100) / maxDist;
    const stopX = 50 + Math.min(data.total, maxDist) * scale;
    const reactX = 50 + Math.min(data.reactionDist, maxDist) * scale;

    animProgress = (animProgress + 0.008) % 1;
    carX = 50 + (stopX - 50) * Math.min(animProgress * 1.15, 1);

    bctx.clearRect(0, 0, width, height);
    bctx.fillStyle = "#f6f7f9";
    bctx.fillRect(0, 0, width, height);

    bctx.fillStyle = "#e8eaed";
    bctx.fillRect(0, roadY, width, height - roadY);
    bctx.strokeStyle = "#16181d";
    bctx.lineWidth = 2;
    bctx.beginPath();
    bctx.moveTo(0, roadY);
    bctx.lineTo(width, roadY);
    bctx.stroke();

    bctx.fillStyle = "rgba(34, 38, 46, 0.12)";
    bctx.fillRect(50, roadY - 18, reactX - 50, 10);
    bctx.fillStyle = "rgba(34, 38, 46, 0.28)";
    bctx.fillRect(reactX, roadY - 18, Math.max(stopX - reactX, 0), 10);

    bctx.fillStyle = "#16181d";
    bctx.fillRect(carX - 22, roadY - 34, 44, 20);
    bctx.beginPath();
    bctx.arc(carX - 12, roadY - 12, 6, 0, Math.PI * 2);
    bctx.arc(carX + 12, roadY - 12, 6, 0, Math.PI * 2);
    bctx.fill();

    bctx.fillStyle = "#6a707a";
    bctx.font = "500 12px Noto Sans KR, sans-serif";
    bctx.fillText("반응거리", 50, roadY - 28);
    bctx.fillText("제동거리", reactX + 4, roadY - 28);
    bctx.fillText(`v = ${data.kmh} km/h`, 20, 28);
    bctx.fillText("d ≈ v² / (2a)", width - 120, 28);

    requestAnimationFrame(drawBrake);
  };

  [brakeSpeedInput, brakeDecelInput, brakeReactionInput].forEach((input) => {
    input.addEventListener("input", calcBrake);
  });

  calcBrake();
  requestAnimationFrame(drawBrake);
}

const solarCanvas = document.querySelector("#solar-canvas");
const solarAngleInput = document.querySelector("#solar-angle");
const sunAltitudeInput = document.querySelector("#sun-altitude");
const solarBaseInput = document.querySelector("#solar-base");
const solarAngleVal = document.querySelector("#solar-angle-val");
const sunAltitudeVal = document.querySelector("#sun-altitude-val");
const solarBaseVal = document.querySelector("#solar-base-val");
const solarEfficiencyEl = document.querySelector("#solar-efficiency");
const solarPowerEl = document.querySelector("#solar-power");
const solarBestEl = document.querySelector("#solar-best");

if (
  solarCanvas &&
  solarAngleInput &&
  sunAltitudeInput &&
  solarBaseInput &&
  solarAngleVal &&
  sunAltitudeVal &&
  solarBaseVal &&
  solarEfficiencyEl &&
  solarPowerEl &&
  solarBestEl
) {
  const sctx = solarCanvas.getContext("2d");

  const calcSolar = () => {
    const panel = Number(solarAngleInput.value);
    const sun = Number(sunAltitudeInput.value);
    const base = Number(solarBaseInput.value);
    const incidence = Math.abs(90 - sun - panel);
    const efficiency = Math.max(0, Math.cos((incidence * Math.PI) / 180));
    const power = base * efficiency;
    const best = Math.max(0, Math.min(90, 90 - sun));

    solarAngleVal.textContent = String(panel);
    sunAltitudeVal.textContent = String(sun);
    solarBaseVal.textContent = String(base);
    solarEfficiencyEl.textContent = `${(efficiency * 100).toFixed(0)}%`;
    solarPowerEl.textContent = `${power.toFixed(0)} W`;
    solarBestEl.textContent = `${best.toFixed(0)}°`;

    return { panel, sun, efficiency, power, best };
  };

  const drawSolar = () => {
    const data = calcSolar();
    const width = solarCanvas.width;
    const height = solarCanvas.height;
    const ground = height * 0.78;
    const baseX = width * 0.42;
    const panelLen = 120;
    const panelRad = (data.panel * Math.PI) / 180;
    const sunRad = (data.sun * Math.PI) / 180;
    const sunX = width * 0.78 - Math.cos(sunRad) * 90;
    const sunY = ground - Math.sin(sunRad) * 160;

    sctx.clearRect(0, 0, width, height);
    sctx.fillStyle = "#f6f7f9";
    sctx.fillRect(0, 0, width, height);

    sctx.fillStyle = "#e8eaed";
    sctx.fillRect(0, ground, width, height - ground);

    sctx.fillStyle = "#f0c24b";
    sctx.beginPath();
    sctx.arc(sunX, sunY, 18, 0, Math.PI * 2);
    sctx.fill();

    sctx.strokeStyle = "rgba(240, 194, 75, 0.55)";
    sctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const t = i / 4;
      const x = sunX + (baseX + Math.cos(panelRad) * 40 - sunX) * t;
      const y = sunY + (ground - Math.sin(panelRad) * 40 - sunY) * t;
      sctx.beginPath();
      sctx.moveTo(sunX, sunY);
      sctx.lineTo(x, y);
      sctx.stroke();
    }

    sctx.save();
    sctx.translate(baseX, ground);
    sctx.rotate(-panelRad);
    sctx.fillStyle = "#22262e";
    sctx.fillRect(0, -8, panelLen, 16);
    sctx.fillStyle = "#4a90c2";
    sctx.fillRect(4, -5, panelLen - 8, 10);
    sctx.restore();

    sctx.strokeStyle = "#16181d";
    sctx.beginPath();
    sctx.moveTo(baseX, ground);
    sctx.lineTo(baseX, ground - 8);
    sctx.stroke();

    sctx.fillStyle = "#6a707a";
    sctx.font = "500 12px Noto Sans KR, sans-serif";
    sctx.fillText(`패널 ${data.panel}°`, 20, 28);
    sctx.fillText(`효율 ${(data.efficiency * 100).toFixed(0)}%`, 20, 48);

    requestAnimationFrame(drawSolar);
  };

  [solarAngleInput, sunAltitudeInput, solarBaseInput].forEach((input) => {
    input.addEventListener("input", calcSolar);
  });

  calcSolar();
  requestAnimationFrame(drawSolar);
}

const bungeeCanvas = document.querySelector("#bungee-canvas");
const bungeeMassInput = document.querySelector("#bungee-mass");
const bungeeKInput = document.querySelector("#bungee-k");
const bungeeLengthInput = document.querySelector("#bungee-length");
const bungeeHeightInput = document.querySelector("#bungee-height");
const bungeeMassVal = document.querySelector("#bungee-mass-val");
const bungeeKVal = document.querySelector("#bungee-k-val");
const bungeeLengthVal = document.querySelector("#bungee-length-val");
const bungeeHeightVal = document.querySelector("#bungee-height-val");
const bungeeStretchEl = document.querySelector("#bungee-stretch");
const bungeeDepthEl = document.querySelector("#bungee-depth");
const bungeeSafetyEl = document.querySelector("#bungee-safety");

if (
  bungeeCanvas &&
  bungeeMassInput &&
  bungeeKInput &&
  bungeeLengthInput &&
  bungeeHeightInput &&
  bungeeMassVal &&
  bungeeKVal &&
  bungeeLengthVal &&
  bungeeHeightVal &&
  bungeeStretchEl &&
  bungeeDepthEl &&
  bungeeSafetyEl
) {
  const ctx = bungeeCanvas.getContext("2d");
  const g = 9.8;
  let bobY = 0;
  let phase = 0;

  const calcBungee = () => {
    const m = Number(bungeeMassInput.value);
    const k = Number(bungeeKInput.value);
    const L = Number(bungeeLengthInput.value);
    const H = Number(bungeeHeightInput.value);
    const disc = (m * g) ** 2 + 2 * k * m * g * L;
    const x = (m * g + Math.sqrt(disc)) / k;
    const depth = L + x;
    const margin = H - depth;

    bungeeMassVal.textContent = String(m);
    bungeeKVal.textContent = String(k);
    bungeeLengthVal.textContent = String(L);
    bungeeHeightVal.textContent = String(H);
    bungeeStretchEl.textContent = `${x.toFixed(1)} m`;
    bungeeDepthEl.textContent = `${depth.toFixed(1)} m`;
    bungeeSafetyEl.textContent =
      margin >= 0 ? `+${margin.toFixed(1)} m` : `${margin.toFixed(1)} m`;
    bungeeSafetyEl.classList.toggle("is-balance", margin >= 2);
    bungeeSafetyEl.classList.toggle("is-unbalance", margin < 2);

    return { m, k, L, H, x, depth, margin };
  };

  const drawBungee = () => {
    const data = calcBungee();
    const width = bungeeCanvas.width;
    const height = bungeeCanvas.height;
    const top = 40;
    const ground = height - 30;
    const scale = (ground - top) / Math.max(data.H, 1);
    const unstretched = top + data.L * scale;
    const lowest = top + data.depth * scale;
    phase += 0.03;
    const t = (Math.sin(phase) + 1) / 2;
    bobY = top + (lowest - top) * t;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#f6f7f9";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#e8eaed";
    ctx.fillRect(0, ground, width, height - ground);

    ctx.strokeStyle = "rgba(22,24,29,0.2)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(40, unstretched);
    ctx.lineTo(width - 40, unstretched);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(40, lowest);
    ctx.lineTo(width - 40, lowest);
    ctx.stroke();
    ctx.setLineDash([]);

    const cx = width / 2;
    ctx.strokeStyle = "#16181d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.lineTo(cx, Math.max(bobY, top + 8));
    ctx.stroke();

    ctx.fillStyle = "#16181d";
    ctx.fillRect(cx - 18, top - 8, 36, 10);
    ctx.beginPath();
    ctx.arc(cx, bobY, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#6a707a";
    ctx.font = "500 12px Noto Sans KR, sans-serif";
    ctx.fillText("플랫폼", 20, top + 4);
    ctx.fillText("줄 길이 L", 20, unstretched - 6);
    ctx.fillText("최저점", 20, lowest - 6);
    ctx.fillText(data.margin >= 0 ? "안전" : "위험", width - 60, 28);

    requestAnimationFrame(drawBungee);
  };

  [bungeeMassInput, bungeeKInput, bungeeLengthInput, bungeeHeightInput].forEach(
    (input) => input.addEventListener("input", calcBungee)
  );
  calcBungee();
  requestAnimationFrame(drawBungee);
}

const bernoulliCanvas = document.querySelector("#bernoulli-canvas");
const bernV1Input = document.querySelector("#bern-v1");
const bernAreaInput = document.querySelector("#bern-area");
const bernRhoInput = document.querySelector("#bern-rho");
const bernV1Val = document.querySelector("#bern-v1-val");
const bernAreaVal = document.querySelector("#bern-area-val");
const bernRhoVal = document.querySelector("#bern-rho-val");
const bernV2El = document.querySelector("#bern-v2");
const bernDpEl = document.querySelector("#bern-dp");

if (
  bernoulliCanvas &&
  bernV1Input &&
  bernAreaInput &&
  bernRhoInput &&
  bernV1Val &&
  bernAreaVal &&
  bernRhoVal &&
  bernV2El &&
  bernDpEl
) {
  const ctx = bernoulliCanvas.getContext("2d");
  let particleT = 0;

  const calcBern = () => {
    const v1 = Number(bernV1Input.value);
    const ratio = Number(bernAreaInput.value);
    const rho = Number(bernRhoInput.value);
    const v2 = v1 * ratio;
    const dp = 0.5 * rho * (v2 * v2 - v1 * v1);

    bernV1Val.textContent = String(v1);
    bernAreaVal.textContent = ratio.toFixed(1);
    bernRhoVal.textContent = String(rho);
    bernV2El.textContent = `${v2.toFixed(1)} m/s`;
    bernDpEl.textContent = `${dp.toFixed(1)} Pa`;

    return { v1, v2, ratio, rho, dp };
  };

  const drawBern = () => {
    const data = calcBern();
    const width = bernoulliCanvas.width;
    const height = bernoulliCanvas.height;
    const midY = height / 2;
    const leftH = 110;
    const rightH = leftH / data.ratio;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#f6f7f9";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#d7dde5";
    ctx.beginPath();
    ctx.moveTo(40, midY - leftH);
    ctx.lineTo(width * 0.38, midY - leftH);
    ctx.lineTo(width * 0.55, midY - rightH);
    ctx.lineTo(width - 40, midY - rightH);
    ctx.lineTo(width - 40, midY + rightH);
    ctx.lineTo(width * 0.55, midY + rightH);
    ctx.lineTo(width * 0.38, midY + leftH);
    ctx.lineTo(40, midY + leftH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#16181d";
    ctx.lineWidth = 2;
    ctx.stroke();

    particleT = (particleT + 0.01 + data.v1 * 0.002) % 1;
    for (let i = 0; i < 8; i += 1) {
      const t = (particleT + i / 8) % 1;
      let x;
      let amp;
      if (t < 0.4) {
        x = 50 + t * (width * 0.7);
        amp = leftH * 0.45;
      } else {
        x = 50 + t * (width * 0.7);
        amp = rightH * 0.45;
      }
      const y = midY + Math.sin(t * 20) * amp * 0.35;
      ctx.fillStyle = "#22262e";
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#6a707a";
    ctx.font = "500 12px Noto Sans KR, sans-serif";
    ctx.fillText(`v₁ ${data.v1} m/s`, 50, midY - leftH - 12);
    ctx.fillText(`v₂ ${data.v2.toFixed(1)} m/s`, width - 140, midY - rightH - 12);
    ctx.fillText("A₁", 70, midY + 6);
    ctx.fillText("A₂", width - 90, midY + 6);

    requestAnimationFrame(drawBern);
  };

  [bernV1Input, bernAreaInput, bernRhoInput].forEach((input) =>
    input.addEventListener("input", calcBern)
  );
  calcBern();
  requestAnimationFrame(drawBern);
}

const magnetCanvas = document.querySelector("#magnet-canvas");
const magnetTurnsInput = document.querySelector("#magnet-turns");
const magnetCurrentInput = document.querySelector("#magnet-current");
const magnetCoreInput = document.querySelector("#magnet-core");
const magnetTurnsVal = document.querySelector("#magnet-turns-val");
const magnetCurrentVal = document.querySelector("#magnet-current-val");
const magnetCoreVal = document.querySelector("#magnet-core-val");
const magnetForceEl = document.querySelector("#magnet-force");

if (
  magnetCanvas &&
  magnetTurnsInput &&
  magnetCurrentInput &&
  magnetCoreInput &&
  magnetTurnsVal &&
  magnetCurrentVal &&
  magnetCoreVal &&
  magnetForceEl
) {
  const ctx = magnetCanvas.getContext("2d");
  let pulse = 0;

  const calcMagnet = () => {
    const n = Number(magnetTurnsInput.value);
    const i = Number(magnetCurrentInput.value);
    const core = Number(magnetCoreInput.value);
    const force = n * i * core * 0.05;

    magnetTurnsVal.textContent = String(n);
    magnetCurrentVal.textContent = i.toFixed(1);
    magnetCoreVal.textContent = String(core);
    magnetForceEl.textContent = `${force.toFixed(1)}`;

    return { n, i, core, force };
  };

  const drawMagnet = () => {
    const data = calcMagnet();
    const width = magnetCanvas.width;
    const height = magnetCanvas.height;
    pulse += 0.05;
    const strength = Math.min(data.force / 40, 1);

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#f6f7f9";
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.42;
    const cy = height / 2;

    ctx.fillStyle = "#9aa3ad";
    ctx.fillRect(cx - 18, cy - 70, 36, 140);

    const coils = Math.min(Math.round(data.n / 10), 18);
    for (let i = 0; i < coils; i += 1) {
      const y = cy - 60 + i * (120 / Math.max(coils - 1, 1));
      ctx.strokeStyle = "#16181d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, y, 34, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = 0; i < 5; i += 1) {
      const r = 50 + i * 18 + Math.sin(pulse + i) * 2;
      ctx.strokeStyle = `rgba(22,24,29,${0.15 + strength * 0.2})`;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -0.8, 0.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI - 0.8, Math.PI + 0.8);
      ctx.stroke();
    }

    const clipX = width * 0.72;
    const lift = strength * 50;
    ctx.fillStyle = "#22262e";
    ctx.fillRect(clipX - 16, cy + 40 - lift, 32, 28);
    ctx.strokeStyle = "#16181d";
    ctx.beginPath();
    ctx.moveTo(cx + 40, cy);
    ctx.lineTo(clipX, cy + 40 - lift);
    ctx.stroke();

    ctx.fillStyle = "#6a707a";
    ctx.font = "500 12px Noto Sans KR, sans-serif";
    ctx.fillText(`N=${data.n}, I=${data.i.toFixed(1)}A`, 20, 28);
    ctx.fillText("상대 자기력 ↑", 20, 48);

    requestAnimationFrame(drawMagnet);
  };

  [magnetTurnsInput, magnetCurrentInput, magnetCoreInput].forEach((input) =>
    input.addEventListener("input", calcMagnet)
  );
  calcMagnet();
  requestAnimationFrame(drawMagnet);
}

const gyroCanvas = document.querySelector("#gyro-canvas");
const gyroOmegaInput = document.querySelector("#gyro-omega");
const gyroInertiaInput = document.querySelector("#gyro-inertia");
const gyroTiltInput = document.querySelector("#gyro-tilt");
const gyroOmegaVal = document.querySelector("#gyro-omega-val");
const gyroInertiaVal = document.querySelector("#gyro-inertia-val");
const gyroTiltVal = document.querySelector("#gyro-tilt-val");
const gyroLEl = document.querySelector("#gyro-L");
const gyroStabilityEl = document.querySelector("#gyro-stability");
const gyroToggle = document.querySelector("#gyro-toggle");

if (
  gyroCanvas &&
  gyroOmegaInput &&
  gyroInertiaInput &&
  gyroTiltInput &&
  gyroOmegaVal &&
  gyroInertiaVal &&
  gyroTiltVal &&
  gyroLEl &&
  gyroStabilityEl &&
  gyroToggle
) {
  const ctx = gyroCanvas.getContext("2d");
  let angle = 0;
  let playing = true;
  let last = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    playing = false;
    gyroToggle.textContent = "재생";
  }

  const calcGyro = () => {
    const omegaRpm = Number(gyroOmegaInput.value);
    const inertia = Number(gyroInertiaInput.value);
    const tilt = Number(gyroTiltInput.value);
    const omega = (omegaRpm * Math.PI * 2) / 60;
    const L = inertia * omega;
    const stability = L / 50;

    gyroOmegaVal.textContent = String(omegaRpm);
    gyroInertiaVal.textContent = String(inertia);
    gyroTiltVal.textContent = String(tilt);
    gyroLEl.textContent = `${L.toFixed(0)}`;
    gyroStabilityEl.textContent =
      stability > 8 ? "높음" : stability > 3 ? "보통" : "낮음";

    return { omegaRpm, inertia, tilt, omega, L, stability };
  };

  const drawGyro = (time = 0) => {
    const data = calcGyro();
    const width = gyroCanvas.width;
    const height = gyroCanvas.height;

    if (playing) {
      const dt = last ? Math.min((time - last) / 1000, 0.05) : 0;
      angle += data.omega * dt * 0.2;
    }
    last = time;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#f6f7f9";
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const tiltRad = (data.tilt * Math.PI) / 180;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tiltRad);

    ctx.strokeStyle = "#16181d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.lineTo(0, 90);
    ctx.stroke();

    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = "#22262e";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 70, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#9aa3ad";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 60, Math.sin(a) * 18);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = "#4a90c2";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -110);
    ctx.stroke();
    ctx.fillStyle = "#4a90c2";
    ctx.beginPath();
    ctx.moveTo(-6, -100);
    ctx.lineTo(0, -112);
    ctx.lineTo(6, -100);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#6a707a";
    ctx.font = "500 12px Noto Sans KR, sans-serif";
    ctx.fillText("L = Iω", 20, 28);
    ctx.fillText(`ω ${data.omegaRpm} rpm`, 20, 48);

    requestAnimationFrame(drawGyro);
  };

  [gyroOmegaInput, gyroInertiaInput, gyroTiltInput].forEach((input) =>
    input.addEventListener("input", calcGyro)
  );
  gyroToggle.addEventListener("click", () => {
    playing = !playing;
    gyroToggle.textContent = playing ? "일시정지" : "재생";
    if (playing) last = 0;
  });

  calcGyro();
  requestAnimationFrame(drawGyro);
}
