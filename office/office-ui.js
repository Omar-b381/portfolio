/* Omar's Tiny Office 3D World — UI Controller */

import { getOfficeData } from "./office-data.js";
import { createOfficeScene } from "./office-scene.js";

(function () {
  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const { ui, stations, assetPrefix } = getOfficeData(lang);
  const byId = Object.fromEntries(stations.map((s) => [s.id, s]));

  const canvasWrap = document.getElementById("office-canvas-wrap");
  const loading = document.getElementById("office-loading");
  const pinsWrap = document.getElementById("office-pins");
  const dock = document.getElementById("office-dock");
  const drawer = document.getElementById("office-drawer");
  const dEyebrow = document.getElementById("drawer-eyebrow");
  const dTitle = document.getElementById("drawer-title");
  const dBody = document.getElementById("drawer-body");
  const dClose = document.getElementById("drawer-close");
  const liveText = document.getElementById("hud-live-text");

  pinsWrap.innerHTML = stations
    .map(
      (s) => `
      <button type="button" class="office-pin" data-station="${s.id}">
        <span class="office-pin-num">${s.key}</span>
        <span>${s.pinLabel}</span>
      </button>`
    )
    .join("");

  dock.innerHTML =
    stations
      .map((s) => `<button type="button" class="dock-btn" data-station="${s.id}">${s.shortLabel}</button>`)
      .join("") +
    `<button type="button" class="dock-btn dock-reset" id="office-reset">${ui.overview}</button>`;

  const pinEls = {};
  pinsWrap.querySelectorAll(".office-pin").forEach((el) => { pinEls[el.dataset.station] = el; });
  const dockBtns = Array.from(dock.querySelectorAll(".dock-btn[data-station]"));

  let sceneApi = null;

  function renderDrawer(s) {
    dEyebrow.textContent = s.eyebrow;
    dTitle.textContent = s.title;
    let html = `<p class="drawer-summary">${s.summary}</p>`;

    if (s.projects) {
      html += `<div class="drawer-projects">${s.projects
        .map((p) => {
          const thumb = p.img ? `<span class="drawer-thumb"><img src="${p.img}" alt="${p.title}" loading="lazy"></span>` : "";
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

    html += `<div class="drawer-actions">
      <a class="drawer-cta" href="${s.ctaHref}">${ui.request}</a>
      ${s.blogUrl ? `<a class="drawer-cta-ghost" href="${s.blogUrl}">${ui.openBlog}</a>` : ""}
    </div>`;

    dBody.innerHTML = html;
  }

  function selectStation(id) {
    if (!id || !byId[id]) {
      closeDrawer(true);
      return;
    }
    renderDrawer(byId[id]);
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    Object.keys(pinEls).forEach((k) => pinEls[k].classList.toggle("is-active", k === id));
    dockBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.station === id));
    if (sceneApi) sceneApi.focusStation(id);
  }

  function closeDrawer(resetCam) {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    Object.keys(pinEls).forEach((k) => pinEls[k].classList.remove("is-active"));
    dockBtns.forEach((b) => b.classList.remove("is-active"));
    if (resetCam && sceneApi) sceneApi.focusStation(null);
  }

  const tourBtn = document.getElementById("office-tour-btn");
  let tourTimer = null;
  let tourIdx = 0;

  function stopTour() {
    if (tourTimer) {
      clearInterval(tourTimer);
      tourTimer = null;
    }
    if (tourBtn) {
      tourBtn.setAttribute("aria-pressed", "false");
      tourBtn.textContent = ui.tourStart;
    }
  }

  function startTour() {
    stopTour();
    tourIdx = 0;
    selectStation(stations[0].id);
    if (tourBtn) {
      tourBtn.setAttribute("aria-pressed", "true");
      tourBtn.textContent = ui.tourStop;
    }
    tourTimer = setInterval(() => {
      tourIdx = (tourIdx + 1) % stations.length;
      selectStation(stations[tourIdx].id);
    }, 5500);
  }

  if (tourBtn) {
    tourBtn.addEventListener("click", () => {
      if (tourTimer) stopTour();
      else startTour();
    });
  }

  Object.keys(pinEls).forEach((id) => pinEls[id].addEventListener("click", () => { stopTour(); selectStation(id); }));
  dockBtns.forEach((b) => b.addEventListener("click", () => { stopTour(); selectStation(b.dataset.station); }));
  dClose.addEventListener("click", () => { stopTour(); closeDrawer(true); });
  document.getElementById("office-reset").addEventListener("click", () => { stopTour(); closeDrawer(true); });
  canvasWrap.addEventListener("pointerdown", stopTour);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer(true);
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= stations.length && !e.ctrlKey && !e.metaKey && !e.altKey) {
      selectStation(stations[n - 1].id);
    }
  });

  if (liveText) {
    let idx = 0;
    liveText.textContent = ui.activities[0];
    setInterval(() => {
      idx = (idx + 1) % ui.activities.length;
      liveText.textContent = ui.activities[idx];
    }, 5200);
  }

  sceneApi = createOfficeScene({
    container: canvasWrap,
    assetPrefix,
    onSelectStation: selectStation,
    onPinPositions: (pos) => {
      Object.keys(pos).forEach((id) => {
        const el = pinEls[id];
        const p = pos[id];
        if (!el) return;
        el.style.opacity = p.visible ? "1" : "0";
        el.style.pointerEvents = p.visible ? "auto" : "none";
        el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
      });
    }
  });

  requestAnimationFrame(() => loading.classList.add("is-hidden"));
})();
