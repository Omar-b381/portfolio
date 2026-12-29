/* Omar's Tiny Data Studio — UI Controller (Dual-Mode Toggle, HUD, 3D Pins, Drawer). */

import { getStudioData } from "./studio-data.js";
import { createStudioScene } from "./studio-scene.js";

(function initStudio() {
  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const data = getStudioData(lang);
  const { ui, stations, assetPrefix } = data;
  const stationMap = Object.fromEntries(stations.map((s) => [s.id, s]));

  const shell = document.getElementById("studio-shell");
  const modeBtn = document.getElementById("mode-toggle");
  if (!shell || !modeBtn) return;

  // Allow direct link to classic view via ?view=classic or saved preference
  const params = new URLSearchParams(window.location.search);
  let studioActive = params.get("view") !== "classic";
  try {
    const saved = sessionStorage.getItem("omar-view-mode");
    if (!params.has("view") && saved === "classic") studioActive = false;
  } catch (e) {}

  /* ---------- Build Studio DOM inside #studio-shell ---------- */
  shell.innerHTML = `
    <div id="studio-canvas-wrap" aria-label="${ui.studioBadge}"></div>
    <div class="studio-loading" id="studio-loading">
      <div class="studio-spinner" aria-hidden="true"></div>
      <span>${ui.loading}</span>
    </div>

    <div class="studio-hud-top">
      <div class="studio-live-pill" role="status" aria-live="polite">
        <span class="studio-live-dot" aria-hidden="true"></span>
        <span class="studio-live-label">${ui.activityPrefix}</span>
        <span class="studio-live-text" id="studio-activity-text">${ui.activities[0]}</span>
      </div>
      <span class="studio-hint">${ui.hint}</span>
    </div>

    <div class="studio-pins" id="studio-pins">
      ${stations
        .map(
          (s) => `
        <button type="button" class="studio-pin" data-station="${s.id}">
          <span class="studio-pin-num">${s.key}</span>
          <span>${s.pinLabel}</span>
        </button>`
        )
        .join("")}
    </div>

    <nav class="studio-dock" aria-label="${ui.studioBadge}">
      ${stations
        .map(
          (s) => `
        <button type="button" class="dock-btn" data-station="${s.id}">${s.shortLabel}</button>`
        )
        .join("")}
      <button type="button" class="dock-btn dock-reset" id="studio-reset-btn">${ui.resetCamera}</button>
    </nav>

    <aside class="studio-drawer" id="studio-drawer" aria-hidden="true">
      <div class="drawer-head">
        <div>
          <p class="drawer-eyebrow" id="drawer-eyebrow"></p>
          <h2 class="drawer-title" id="drawer-title"></h2>
        </div>
        <button type="button" class="drawer-close" id="drawer-close" aria-label="${ui.closeDrawer}">&times;</button>
      </div>
      <div class="drawer-body" id="drawer-body"></div>
    </aside>
  `;

  const canvasWrap = document.getElementById("studio-canvas-wrap");
  const loadingEl = document.getElementById("studio-loading");
  const activityEl = document.getElementById("studio-activity-text");
  const drawer = document.getElementById("studio-drawer");
  const drawerEyebrow = document.getElementById("drawer-eyebrow");
  const drawerTitle = document.getElementById("drawer-title");
  const drawerBody = document.getElementById("drawer-body");
  const drawerClose = document.getElementById("drawer-close");
  const resetBtn = document.getElementById("studio-reset-btn");

  const pinEls = {};
  shell.querySelectorAll(".studio-pin").forEach((el) => {
    pinEls[el.dataset.station] = el;
  });
  const dockBtns = Array.from(shell.querySelectorAll(".dock-btn[data-station]"));

  let sceneApi = null;
  let activeId = null;

  /* ---------- Render Drawer Content ---------- */
  function renderDrawer(s) {
    drawerEyebrow.textContent = s.eyebrow;
    drawerTitle.textContent = s.title;

    let html = `<p class="drawer-summary">${s.summary}</p>`;

    if (s.deliverables) {
      html += `<ul class="drawer-chips">${s.deliverables.map((d) => `<li>${d}</li>`).join("")}</ul>`;
    }

    if (s.projects) {
      html += `<div class="drawer-projects">${s.projects
        .map((p) => {
          const thumb = p.img
            ? `<span class="drawer-thumb"><img src="${p.img}" alt="${p.title}" loading="lazy"></span>`
            : "";
          return `
            <a class="drawer-card ${p.img ? "" : "drawer-card-noimg"}" href="${p.href}">
              ${thumb}
              <span>
                <span class="drawer-card-title">${p.title}</span>
                <span class="drawer-card-tags">${p.tags}</span>
              </span>
            </a>`;
        })
        .join("")}</div>`;
    }

    if (s.facts) {
      html += `<ul class="drawer-facts">${s.facts
        .map((f) => `<li><strong>${f.k}</strong><span>${f.v}</span></li>`)
        .join("")}</ul>`;
    }

    if (s.pipeline) {
      html += `<ol class="drawer-pipeline">${s.pipeline
        .map((st) => `<li><b>${st.step}</b><span>${st.desc}</span></li>`)
        .join("")}</ol>`;
    }

    if (s.stats) {
      html += `<div class="drawer-stats">${s.stats
        .map(
          (st) => `
          <div class="drawer-stat">
            <span class="drawer-stat-val">${st.value}</span>
            <span class="drawer-stat-lbl">${st.label}</span>
          </div>`
        )
        .join("")}</div>`;
    }

    if (s.reviews) {
      html += s.reviews
        .map(
          (r) => `
          <blockquote class="drawer-review">
            <p>${r.quote}</p>
            <footer>${r.who}</footer>
          </blockquote>`
        )
        .join("");
    }

    if (s.ctaHref) {
      html += `<div class="drawer-actions"><a class="btn" href="${s.ctaHref}">${ui.requestService}</a></div>`;
    }

    if (s.email) {
      html += `
        <div class="drawer-actions">
          <a class="btn" href="mailto:${s.email}">${s.email}</a>
          <a class="btn ghost" href="${s.blogUrl}">${ui.openBlog}</a>
        </div>
        <div class="drawer-links">
          ${s.links.map((l) => `<a href="${l.href}" target="_blank" rel="noopener">${l.label}</a>`).join("")}
        </div>`;
    }

    drawerBody.innerHTML = html;
  }

  function selectStation(id) {
    if (!id || !stationMap[id]) {
      closeDrawer();
      return;
    }
    activeId = id;
    renderDrawer(stationMap[id]);
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    Object.keys(pinEls).forEach((k) => pinEls[k].classList.toggle("is-active", k === id));
    dockBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.station === id));
    if (sceneApi) sceneApi.focusStation(id);
  }

  function closeDrawer(resetView = false) {
    activeId = null;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    Object.keys(pinEls).forEach((k) => pinEls[k].classList.remove("is-active"));
    dockBtns.forEach((b) => b.classList.remove("is-active"));
    if (resetView && sceneApi) sceneApi.focusStation(null);
  }

  /* ---------- Event Listeners ---------- */
  Object.keys(pinEls).forEach((id) => {
    pinEls[id].addEventListener("click", () => selectStation(id));
  });
  dockBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectStation(btn.dataset.station));
  });
  drawerClose.addEventListener("click", () => closeDrawer(true));
  resetBtn.addEventListener("click", () => closeDrawer(true));

  window.addEventListener("keydown", (e) => {
    if (!studioActive) return;
    if (e.key === "Escape") closeDrawer(true);
    const num = parseInt(e.key, 10);
    if (num >= 1 && num <= stations.length && !e.metaKey && !e.ctrlKey && !e.altKey) {
      selectStation(stations[num - 1].id);
    }
  });

  // Header "Start a project" CTA opens Contact station directly when in Studio mode
  const headerCta = document.querySelector(".header-cta");
  if (headerCta) {
    headerCta.addEventListener("click", (e) => {
      if (studioActive) {
        e.preventDefault();
        selectStation("proof");
      }
    });
  }

  // Rotate live studio activity ticker
  let actIdx = 0;
  setInterval(() => {
    if (!studioActive) return;
    actIdx = (actIdx + 1) % ui.activities.length;
    activityEl.textContent = ui.activities[actIdx];
  }, 5200);

  /* ---------- Mode Switching (3D Studio <-> Classic Report) ---------- */
  function syncModeUI() {
    document.body.classList.toggle("studio-active", studioActive);
    modeBtn.innerHTML = `<span class="mode-dot" aria-hidden="true"></span><span>${
      studioActive ? ui.viewClassic : ui.viewStudio
    }</span>`;
    modeBtn.setAttribute("aria-pressed", String(studioActive));
    try {
      sessionStorage.setItem("omar-view-mode", studioActive ? "studio" : "classic");
    } catch (e) {}

    if (studioActive) {
      if (!sceneApi) {
        bootScene();
      } else {
        sceneApi.setPaused(false);
      }
    } else if (sceneApi) {
      sceneApi.setPaused(true);
    }
  }

  function bootScene() {
    sceneApi = createStudioScene({
      container: canvasWrap,
      assetPrefix,
      onSelectStation: (id) => selectStation(id),
      onPinPositions: (positions) => {
        Object.keys(positions).forEach((id) => {
          const el = pinEls[id];
          const p = positions[id];
          if (!el) return;
          if (!p.visible) {
            el.style.opacity = "0";
            el.style.pointerEvents = "none";
          } else {
            const clampedY = Math.max(46, Math.min(canvasWrap.clientHeight - 72, p.y));
            const clampedX = Math.max(76, Math.min(canvasWrap.clientWidth - 76, p.x));
            el.style.opacity = "1";
            el.style.pointerEvents = "auto";
            el.style.transform = `translate(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px) translate(-50%, -100%)`;
          }
        });
      }
    });

    if (!sceneApi) {
      // WebGL unavailable -> graceful fallback to Classic Report
      studioActive = false;
      syncModeUI();
      return;
    }

    requestAnimationFrame(() => {
      loadingEl.classList.add("is-hidden");
    });
  }

  modeBtn.addEventListener("click", () => {
    studioActive = !studioActive;
    syncModeUI();
  });

  syncModeUI();
})();
