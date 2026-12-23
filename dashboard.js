/* Portfolio report interactions: cross-filtering slicers + bottom page tabs. */
/* Cross-filtering: the whole page behaves like a Power BI report.
   Slicer selection highlights related items in amber and dims the rest.
   Second click on the same value clears it. Service + sector combine (AND). */
(function () {
  "use strict";
  var lang = document.documentElement.lang === "ar" ? "ar" : "en";
  var STR = {
    en: {
      none: "No filter selected — showing everything.",
      summary: function (parts, n) {
        return "Filtered by " + parts.join(" + ") + " — " + n + " item" + (n === 1 ? "" : "s") + " highlighted.";
      }
    },
    ar: {
      none: "لا عامل تصفية محدد — يظهر كل شيء.",
      summary: function (parts, n) {
        return "التصفية بحسب " + parts.join(" + ") + " — " + n + " عنصرًا مضاءً.";
      }
    }
  }[lang];

  var buttons = Array.prototype.slice.call(document.querySelectorAll(".slicer-btn"));
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-service]"));
  var readout = document.getElementById("selection-readout");
  var clearBtn = document.getElementById("clear-filters");
  var live = document.getElementById("xf-live");
  if (!buttons.length || !items.length) return;

  var state = { service: null, sector: null };

  function labelOf(group, value) {
    var b = buttons.filter(function (x) {
      return x.dataset.slicerGroup === group && x.dataset.slicerValue === value;
    })[0];
    return b ? b.textContent.trim() : value;
  }

  function apply() {
    var active = state.service || state.sector;
    var matched = 0;
    items.forEach(function (item) {
      if (!active) {
        item.classList.remove("xf-match", "xf-dim");
        item.inert = false;
        return;
      }
      var svc = (item.dataset.service || "").split(/\s+/);
      var sec = (item.dataset.sector || "").split(/\s+/);
      var ok = (!state.service || svc.indexOf(state.service) !== -1) &&
               (!state.sector || sec.indexOf(state.sector) !== -1);
      item.classList.toggle("xf-match", ok);
      item.classList.toggle("xf-dim", !ok);
      item.inert = !ok;
      if (ok) matched++;
    });

    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed",
        String(state[b.dataset.slicerGroup] === b.dataset.slicerValue));
    });

    if (!active) {
      readout.textContent = STR.none;
      live.textContent = STR.none;
      clearBtn.hidden = true;
      return;
    }
    var parts = [];
    var chips = "";
    ["service", "sector"].forEach(function (g) {
      if (state[g]) {
        parts.push(labelOf(g, state[g]));
        chips += '<span class="sel-chip">' + labelOf(g, state[g]) + "</span>";
      }
    });
    readout.innerHTML = chips;
    live.textContent = STR.summary(parts, matched);
    clearBtn.hidden = false;
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      var g = b.dataset.slicerGroup, v = b.dataset.slicerValue;
      state[g] = state[g] === v ? null : v; /* second click clears */
      apply();
    });
  });
  clearBtn.addEventListener("click", function () {
    state.service = null;
    state.sector = null;
    apply();
  });
  apply();
})();

/* Bottom page tabs: active state follows scroll; anchors work without JS. */
(function () {
  "use strict";
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".page-tab"));
  if (!tabs.length) return;
  var byId = {};
  tabs.forEach(function (t) { byId[t.dataset.tab] = t; });
  function setActive(id) {
    tabs.forEach(function (t) {
      var on = t.dataset.tab === id;
      t.classList.toggle("active", on);
      if (on) t.setAttribute("aria-current", "true");
      else t.removeAttribute("aria-current");
    });
  }
  setActive("overview");
  tabs.forEach(function (t) {
    t.addEventListener("click", function () { setActive(t.dataset.tab); });
  });
  if ("IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && byId[e.target.id]) setActive(e.target.id);
      });
    }, { rootMargin: "-30% 0px -55% 0px" });
    ["overview", "work", "services", "proof", "contact"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) seen.observe(el);
    });
  }
})();
