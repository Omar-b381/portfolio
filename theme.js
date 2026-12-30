/* Shared theme toggle + inner-page enhancements (reading progress, copy code, blog topic filters). */
(function () {
  "use strict";

  var isAr = document.documentElement.lang === "ar";
  var btn = document.querySelector(".theme-toggle");

  function current() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function syncThemeBtn() {
    if (!btn) return;
    var dark = current() === "dark";
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
    btn.textContent = dark ? (isAr ? "فاتح" : "Light") : (isAr ? "داكن" : "Dark");
    btn.setAttribute(
      "aria-label",
      dark
        ? (isAr ? "التبديل إلى الوضع الفاتح" : "Switch to light mode")
        : (isAr ? "التبديل إلى الوضع الداكن" : "Switch to dark mode")
    );
  }

  if (btn) {
    btn.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("omar-theme", next);
      } catch (e) {}
      syncThemeBtn();
    });
  }
  syncThemeBtn();

  /* ---------- Inner Article: Reading Progress Bar + Copy Code Buttons ---------- */
  var articleBody = document.querySelector(".article-body");
  if (articleBody) {
    var bar = document.createElement("div");
    bar.className = "read-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    function updateProgress() {
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - window.innerHeight;
      var pct = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + "%";
    }
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();

    var pres = Array.prototype.slice.call(articleBody.querySelectorAll("pre"));
    pres.forEach(function (pre) {
      var wrap = document.createElement("div");
      wrap.className = "code-block-wrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "code-copy-btn";
      copyBtn.textContent = isAr ? "نسخ الكود" : "Copy";
      wrap.appendChild(copyBtn);

      var timer = null;
      copyBtn.addEventListener("click", function () {
        var codeText = pre.textContent || "";
        var done = function () {
          copyBtn.textContent = isAr ? "تم النسخ" : "Copied";
          clearTimeout(timer);
          timer = setTimeout(function () {
            copyBtn.textContent = isAr ? "نسخ الكود" : "Copy";
          }, 2000);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(codeText).then(done).catch(done);
        } else {
          done();
        }
      });
    });
  }

  /* ---------- Blog Index: Topic Filter Bar built from existing .chip tags ---------- */
  var blogGrid = document.querySelector(".blog-grid");
  if (blogGrid) {
    var cards = Array.prototype.slice.call(blogGrid.querySelectorAll(".blog-card"));
    var tagCounts = {};
    cards.forEach(function (card) {
      var chips = Array.prototype.slice.call(card.querySelectorAll(".chip"));
      var tags = chips.map(function (c) {
        return c.textContent.trim();
      });
      card.dataset.tags = JSON.stringify(tags);
      tags.forEach(function (t) {
        tagCounts[t] = (tagCounts[t] || 0) + 1;
      });
    });

    // Keep top topics that appear on >= 2 articles so the filter bar stays clean
    var topTags = Object.keys(tagCounts)
      .filter(function (t) {
        return tagCounts[t] >= 2;
      })
      .sort(function (a, b) {
        return tagCounts[b] - tagCounts[a];
      })
      .slice(0, 6);

    if (topTags.length >= 2) {
      var barWrap = document.createElement("div");
      barWrap.className = "blog-filters";

      var btnList = document.createElement("div");
      btnList.className = "blog-filter-list";
      btnList.setAttribute("role", "group");
      btnList.setAttribute("aria-label", isAr ? "تصفية المقالات حسب الموضوع" : "Filter articles by topic");

      var countEl = document.createElement("p");
      countEl.className = "blog-filter-count";
      countEl.setAttribute("aria-live", "polite");

      var allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "blog-filter-btn";
      allBtn.dataset.topic = "all";
      allBtn.textContent = (isAr ? "الكل" : "All") + " (" + cards.length + ")";
      btnList.appendChild(allBtn);

      var filterBtns = [allBtn];
      topTags.forEach(function (tag) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "blog-filter-btn";
        b.dataset.topic = tag;
        b.textContent = tag;
        btnList.appendChild(b);
        filterBtns.push(b);
      });

      function applyTopic(topic) {
        var shown = 0;
        cards.forEach(function (card) {
          var tags = JSON.parse(card.dataset.tags || "[]");
          var match = topic === "all" || tags.indexOf(topic) !== -1;
          card.hidden = !match;
          if (match) shown++;
        });
        filterBtns.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b.dataset.topic === topic));
        });
        countEl.textContent = isAr
          ? "يعرض " + shown + " من " + cards.length + " مقال"
          : "Showing " + shown + " of " + cards.length + " articles";
      }

      filterBtns.forEach(function (b) {
        b.addEventListener("click", function () {
          applyTopic(b.dataset.topic);
        });
      });

      barWrap.appendChild(btnList);
      barWrap.appendChild(countEl);
      blogGrid.parentNode.insertBefore(barWrap, blogGrid);
      applyTopic("all");
    }
  }
})();
