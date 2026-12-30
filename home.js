/* Interactive behaviors for Omar Badr's personal website:
   1. 4-Chapter Interactive Journey Rail (click + Left/Right keyboard arrows)
   2. Work Archive Track Filter (live count + empty-state handling)
   3. Copy Email button with live clipboard feedback
   4. Mobile Navigation Menu (Escape + link close)
   5. Subtle scroll reveal (respects prefers-reduced-motion) */

(function () {
  "use strict";

  const isAr = document.documentElement.lang === "ar";

  /* ---------- 1. 4-Chapter Journey Tabs ---------- */
  const tabList = document.querySelector(".arc-tabs");
  if (tabList) {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));

    function activate(idx, moveFocus) {
      tabs.forEach((tab, i) => {
        const active = i === idx;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.setAttribute("tabindex", active ? "0" : "-1");
        if (panels[i]) panels[i].hidden = !active;
      });
      if (moveFocus && tabs[idx]) tabs[idx].focus();
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activate(i, false));
      tab.addEventListener("keydown", (e) => {
        let next = null;
        if (e.key === "ArrowRight") next = isAr ? (i - 1 + tabs.length) % tabs.length : (i + 1) % tabs.length;
        if (e.key === "ArrowLeft") next = isAr ? (i + 1) % tabs.length : (i - 1 + tabs.length) % tabs.length;
        if (e.key === "Home") next = 0;
        if (e.key === "End") next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          activate(next, true);
        }
      });
    });
  }

  /* ---------- 2. Work Archive Filter ---------- */
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const archiveItems = Array.from(document.querySelectorAll(".archive-item"));
  const countEl = document.getElementById("archive-count");
  const emptyEl = document.getElementById("archive-empty");

  if (filterBtns.length && archiveItems.length) {
    function applyFilter(track) {
      let visible = 0;
      archiveItems.forEach((item) => {
        const tracks = (item.dataset.tracks || "").split(/\s+/);
        const match = track === "all" || tracks.indexOf(track) !== -1;
        item.hidden = !match;
        if (match) visible++;
      });

      filterBtns.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.filter === track));
      });

      if (countEl) {
        countEl.textContent = isAr
          ? `يعرض ${visible} من ${archiveItems.length} مشروع`
          : `Showing ${visible} of ${archiveItems.length} projects`;
      }
      if (emptyEl) {
        emptyEl.hidden = visible > 0;
      }
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
    });
    applyFilter("all");
  }

  /* ---------- 3. Copy Email Action ---------- */
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    const email = copyBtn.dataset.email || "omar.work381@gmail.com";
    const defaultText = copyBtn.textContent.trim();
    const copiedText = isAr ? "تم نسخ البريد" : "Email copied";
    let timer = null;

    copyBtn.addEventListener("click", () => {
      const done = () => {
        copyBtn.textContent = copiedText;
        clearTimeout(timer);
        timer = setTimeout(() => {
          copyBtn.textContent = defaultText;
        }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(done);
      } else {
        done();
      }
    });
  }

  /* ---------- 4. Mobile Navigation Menu ---------- */
  const menuBtn = document.getElementById("menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    function setMenu(open) {
      mobileNav.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.textContent = open ? "×" : "☰";
    }

    menuBtn.addEventListener("click", () => {
      setMenu(!mobileNav.classList.contains("is-open"));
    });

    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setMenu(false));
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileNav.classList.contains("is-open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* ---------- 5. Subtle Scroll Reveal ---------- */
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reveals.length && !reducedMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
