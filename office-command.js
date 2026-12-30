/* Global ⌘K Ask-Omar Office Bot + Live Cairo Status + 3D Quick Shipped-Work Sheet
   Inspired by bestportfolio.in Top 10 (Dec 2026): Rohith R Dual-Mode List + Bishoy Ehab Ask-Bot. */

(function () {
  "use strict";

  const isAr = document.documentElement.lang === "ar";
  const inOffice = window.location.pathname.indexOf("/office") !== -1;

  function resolveUrl(enPath, arPath) {
    if (isAr) {
      return (inOffice ? "../" : "") + arPath;
    }
    return (inOffice ? "../" : "") + enPath;
  }

  /* ---------- 1. Live Cairo Time & Availability Pill ---------- */
  const statusTimeEl = document.getElementById("cairo-time");
  if (statusTimeEl) {
    function tickCairo() {
      try {
        const fmt = new Intl.DateTimeFormat(isAr ? "ar-EG" : "en-US", {
          timeZone: "Africa/Cairo",
          hour: "2-digit",
          minute: "2-digit"
        });
        const label = isAr ? "متاح لمشاريع · القاهرة " : "Available · Cairo ";
        statusTimeEl.textContent = label + fmt.format(new Date());
      } catch (e) {
        statusTimeEl.textContent = isAr ? "متاح لمشاريع جديدة" : "Available for projects";
      }
    }
    tickCairo();
    setInterval(tickCairo, 30000);
  }

  /* ---------- 2. Knowledge Index (12 Real Projects + Blog + 3D Office + Q&A) ---------- */
  const CATALOG = [
    {
      title: isAr ? "تقسيم العملاء بنموذج RFM" : "RFM Customer Segmentation",
      sub: "Power BI · Python · DAX",
      tag: isAr ? "البيانات و BI" : "Data & BI",
      keys: "rfm power bi dax python segmentation retail dashboard",
      href: resolveUrl("projects/rfm-segmentation.html", "projects/rfm-segmentation.html")
    },
    {
      title: isAr ? "وكيل مبيعات بالذكاء الاصطناعي (n8n)" : "AI Sales Agent (n8n)",
      sub: "n8n · AI Agent · Messenger",
      tag: isAr ? "الأتمتة" : "Automation",
      keys: "ai sales agent n8n messenger bot automation",
      href: resolveUrl("projects/ai-sales-agent.html", "projects/ai-sales-agent.html")
    },
    {
      title: isAr ? "نظام فوترة بُني في موجة طلب مفاجئة" : "Invoicing System Built Under Surge",
      sub: "Vibe Coding · Python · Supabase · Telegram",
      tag: "Vibe Coding",
      keys: "vibe coding invoicing python supabase telegram mawasem app system",
      href: resolveUrl("projects/mawasem-invoicing-system.html", "projects/mawasem-invoicing-system.html")
    },
    {
      title: isAr ? "تحليل السجلات التجارية السعودية" : "Saudi Commercial Records Analysis",
      sub: "Power BI · KPIs · Maps",
      tag: isAr ? "البيانات و BI" : "Data & BI",
      keys: "saudi commercial records power bi arabic public data maps",
      href: resolveUrl("projects/saudi-commercial-records.html", "projects/saudi-commercial-records.html")
    },
    {
      title: isAr ? "بوت مبيعات مواسم الخيرات" : "Mawasem Sales Bot (n8n)",
      sub: "n8n · Sales Bot · Operations",
      tag: isAr ? "الأتمتة" : "Automation",
      keys: "mawasem bot n8n sales automation food brand",
      href: resolveUrl("projects/mawasem-sales-bot.html", "projects/mawasem-sales-bot.html")
    },
    {
      title: isAr ? "تحليل مبيعات أديداس" : "Adidas Sales Analysis",
      sub: "Power BI · Retail KPIs",
      tag: isAr ? "البيانات و BI" : "Data & BI",
      keys: "adidas sales power bi retail dashboard",
      href: resolveUrl("projects/adidas-sales.html", "projects/adidas-sales.html")
    },
    {
      title: isAr ? "التنبؤ بأمراض القلب" : "Heart Disease Prediction",
      sub: "Python · scikit-learn · ML",
      tag: isAr ? "تعلّم الآلة" : "ML",
      keys: "heart disease prediction machine learning ml python scikit-learn healthcare",
      href: resolveUrl("projects/heart-disease-prediction.html", "projects/heart-disease-prediction.html")
    },
    {
      title: isAr ? "التنبؤ بسرطان الثدي" : "Breast Cancer Prediction",
      sub: "Python · SVM · ML",
      tag: isAr ? "تعلّم الآلة" : "ML",
      keys: "breast cancer prediction machine learning ml svm python healthcare",
      href: resolveUrl("projects/breast-cancer-prediction.html", "projects/breast-cancer-prediction.html")
    },
    {
      title: isAr ? "الناشر التلقائي للمحتوى (n8n)" : "Auto Publisher Workflow (n8n)",
      sub: "n8n · Google Sheets · Facebook · Instagram",
      tag: isAr ? "الأتمتة" : "Automation",
      keys: "auto publisher n8n sheets facebook instagram automation",
      href: resolveUrl("projects/auto-publisher.html", "projects/auto-publisher.html")
    },
    {
      title: isAr ? "استخراج وتحليل مكتبة هنداوي" : "Hindawi Library Scraper & BI",
      sub: "Python · BeautifulSoup · Power BI",
      tag: "Vibe Coding",
      keys: "hindawi library scraping beautifulsoup python power bi",
      href: resolveUrl("projects/hindawi-library.html", "projects/hindawi-library.html")
    },
    {
      title: isAr ? "تحليل المبيعات والفواتير (مواسم الخيرات)" : "Food Brand Sales & Invoice Analysis",
      sub: "Mawasem El Khairat · SQL · Python",
      tag: isAr ? "البيانات و BI" : "Data & BI",
      keys: "mawasem sales invoice analysis food brand sql python",
      href: resolveUrl("projects/mawasem-sales-analysis.html", "projects/mawasem-sales-analysis.html")
    },
    {
      title: isAr ? "لوحات ونماذج لعملاء العمل الحر" : "Freelance Dashboards & Models (Since 2020)",
      sub: "Mostaql · E-commerce & Education",
      tag: isAr ? "أعمال عملاء" : "Client Work",
      keys: "freelance mostaql clients dashboards models since 2020",
      href: resolveUrl("projects/freelance-dashboards-models.html", "projects/freelance-dashboards-models.html")
    },
    {
      title: isAr ? "ادخل مكتب عمر 3D التفاعلي" : "Enter Omar's Interactive 3D Tiny Office",
      sub: isAr ? "5 محطات حية · جولة تلقائية" : "5 live stations · Auto Tour",
      tag: "3D Office",
      keys: "3d tiny office interactive world tour",
      href: resolveUrl("office/index.html", "office/index.html")
    },
    {
      title: isAr ? "المدونة التقنية (12 مقالاً)" : "Technical Blog (12 bilingual articles)",
      sub: "PostgreSQL · SQL CTEs · Python · Data Analysis",
      tag: isAr ? "المدونة" : "Blog",
      keys: "blog articles writing sql postgresql window functions cte python",
      href: resolveUrl("en/blog/index.html", "blog/index.html")
    }
  ];

  const QA_RULES = [
    {
      match: /power|bi|dax|dashboard|لوح|بيانات|مؤشر/i,
      en: "Omar builds decision-first Power BI dashboards on clean star-schema models and DAX measures. Top examples: RFM Customer Segmentation, Saudi Commercial Records, and Adidas Sales.",
      ar: "عمر يبني لوحات Power BI تبدأ من القرار المطلوب على نماذج بيانات نظيفة ومقاييس DAX. أبرز الأمثلة: تقسيم العملاء RFM، السجلات التجارية السعودية، وتحليل مبيعات أديداس."
    },
    {
      match: /n8n|bot|auto|agent|أتمت|بوت|وكيل/i,
      en: "Omar designs production n8n workflows and AI agents wired to Messenger, Telegram, Google Sheets, and social APIs — including the AI Sales Agent, Mawasem Sales Bot, and Auto Publisher.",
      ar: "عمر يصمم سير عمل n8n ووكلاء ذكاء اصطناعي مربوطين بـ Messenger و Telegram و Google Sheets — منها وكيل المبيعات، بوت مواسم الخيرات، والناشر التلقائي."
    },
    {
      match: /vibe|supabase|invoic|app|tool|نظام|فوترة|تطبيق/i,
      en: "Through Vibe Coding (AI-assisted engineering + solid data architecture), Omar ships working internal apps fast — like the Mawasem Invoicing System built with Python, Supabase, and Telegram during an October order surge.",
      ar: "عبر Vibe Coding (الهندسة بمساعدة AI + بنية بيانات سليمة)، يبني عمر أنظمة داخلية حقيقية بسرعة — مثل نظام فوترة مواسم الخيرات بـ Python و Supabase و Telegram في ذروة الطلب."
    },
    {
      match: /ml|machine|heart|cancer|predict|تعل|آلة|قلب|سرطان/i,
      en: "Omar builds validated machine learning models in Python (scikit-learn, XGBoost, SVM) for classification, churn, and segmentation — always stating accuracy and limits plainly.",
      ar: "يبني عمر نماذج تعلّم آلة بـ Python و scikit-learn و XGBoost للتصنيف وتقسيم العملاء والتنبؤ، مع تقييم صريح لدقة النموذج وحدوده."
    },
    {
      match: /hire|contact|email|price|تواصل|مشروع|وظف|بريد/i,
      en: "Reach Omar directly at omar.work381@gmail.com (or via LinkedIn). Send the data question or manual workflow slowing your team down — he replies plainly before any commitment.",
      ar: "تواصل مع عمر مباشرة على omar.work381@gmail.com أو عبر LinkedIn. أرسل المشكلة أو العملية اليدوية التي تريد حلها وسيرد عليك بوضوح قبل أي التزام."
    },
    {
      match: /cert|47|datacamp|exp|about|mostaql|خبر|شهاد|مستقل|عمر/i,
      en: "Omar Badr has freelanced since 2020 (verified Mostaql reviews), works on sales analytics & data systems at Mawasem El Khairat (2024–present), and completed 47 DataCamp certificates across 4 full tracks.",
      ar: "عمر بدر يعمل مستقلاً منذ 2020 (بتقييمات موثّقة على مستقل)، ويعمل على تحليل المبيعات وبناء أنظمة البيانات في مواسم الخيرات (2024 حتى الآن)، وأتمّ 47 شهادة DataCamp في 4 مسارات كاملة."
    }
  ];

  const CHIPS = isAr
    ? ["لوحات Power BI", "أتمتة n8n والبوتات", "أنظمة Vibe Coding", "الخبرة والـ 47 شهادة", "كيف أبدأ مشروعاً؟"]
    : ["Power BI dashboards", "n8n & AI bots", "Vibe Coding systems", "Experience & 47 certs", "How to hire Omar"];

  /* ---------- 3. Inject Global ⌘K Modal ---------- */
  const backdrop = document.createElement("div");
  backdrop.className = "cmd-backdrop";
  backdrop.hidden = true;
  backdrop.innerHTML = `
    <div class="cmd-dialog" role="dialog" aria-modal="true" aria-label="${isAr ? "اسأل مساعد مكتب عمر" : "Ask Omar's Office Bot"}">
      <div class="cmd-input-row">
        <span class="cmd-bot-badge">${isAr ? "مساعد المكتب" : "Office Bot"}</span>
        <input type="text" class="cmd-input" id="cmd-input" placeholder="${
          isAr ? "اسأل عن عمر أو ابحث في 12 مشروعاً والمدونة..." : "Ask about Omar or search 12 projects & blog..."
        }" autocomplete="off">
        <button type="button" class="cmd-esc" id="cmd-close">ESC</button>
      </div>
      <div class="cmd-chips">
        ${CHIPS.map((c) => `<button type="button" class="cmd-chip" data-q="${c}">${c}</button>`).join("")}
      </div>
      <div class="cmd-body">
        <div class="cmd-answer" id="cmd-answer" hidden></div>
        <div class="cmd-results" id="cmd-results"></div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const input = document.getElementById("cmd-input");
  const answerEl = document.getElementById("cmd-answer");
  const resultsEl = document.getElementById("cmd-results");

  function renderResults(q) {
    const clean = (q || "").trim();
    const matchedQA = clean ? QA_RULES.find((r) => r.match.test(clean)) : null;
    if (matchedQA) {
      answerEl.hidden = false;
      answerEl.innerHTML = `<strong>${isAr ? "إجابة سريعة من المكتب:" : "Instant Office Answer:"}</strong>${
        isAr ? matchedQA.ar : matchedQA.en
      }`;
    } else {
      answerEl.hidden = true;
    }

    const terms = clean.toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = !terms.length
      ? CATALOG.slice(0, 6)
      : CATALOG.filter((item) => {
          const hay = (item.title + " " + item.sub + " " + item.tag + " " + item.keys).toLowerCase();
          return terms.some((t) => hay.indexOf(t) !== -1);
        }).slice(0, 7);

    if (!filtered.length) {
      resultsEl.innerHTML = `<a class="cmd-item" href="mailto:omar.work381@gmail.com"><span><span class="cmd-item-title">${
        isAr ? "لم أجد مطابقة مباشرة — راسل عمر مباشرة" : "No direct match — email Omar directly"
      }</span><span class="cmd-item-sub">omar.work381@gmail.com</span></span><span class="cmd-item-tag">${
        isAr ? "تواصل" : "Email"
      }</span></a>`;
      return;
    }

    resultsEl.innerHTML = filtered
      .map(
        (item) => `
        <a class="cmd-item" href="${item.href}">
          <span>
            <span class="cmd-item-title">${item.title}</span>
            <span class="cmd-item-sub">${item.sub}</span>
          </span>
          <span class="cmd-item-tag">${item.tag}</span>
        </a>`
      )
      .join("");
  }

  function openCmd(prefill) {
    backdrop.hidden = false;
    input.value = prefill || "";
    renderResults(input.value);
    setTimeout(() => input.focus(), 20);
  }

  function closeCmd() {
    backdrop.hidden = true;
  }

  input.addEventListener("input", () => renderResults(input.value));
  document.getElementById("cmd-close").addEventListener("click", closeCmd);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeCmd();
  });
  backdrop.querySelectorAll(".cmd-chip").forEach((ch) => {
    ch.addEventListener("click", () => {
      input.value = ch.dataset.q;
      renderResults(input.value);
      input.focus();
    });
  });

  document.querySelectorAll("[data-open-cmd]").forEach((btn) => {
    btn.addEventListener("click", () => openCmd(""));
  });

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (backdrop.hidden) openCmd("");
      else closeCmd();
    } else if (e.key === "Escape" && !backdrop.hidden) {
      closeCmd();
    }
  });

  /* ---------- 4. 1-Click Quick Shipped-Work Sheet (inside 3D Tiny Office) ---------- */
  const qlTrigger = document.getElementById("office-quicklist-btn");
  if (qlTrigger) {
    const qlBackdrop = document.createElement("div");
    qlBackdrop.className = "quicklist-backdrop";
    qlBackdrop.hidden = true;
    const projectsOnly = CATALOG.slice(0, 12);

    qlBackdrop.innerHTML = `
      <div class="quicklist-sheet" role="dialog" aria-modal="true" aria-label="${
        isAr ? "قائمة الأعمال السريعة" : "Quick Shipped-Work List"
      }">
        <div class="ql-head">
          <div>
            <h2>${isAr ? "كل أعمال عمر (12 مشروعاً)" : "All Shipped Work (12 Projects)"}</h2>
            <p>${
              isAr
                ? "عرض سريع للمشغولين · 47 شهادة DataCamp · مواسم الخيرات · مستقل منذ 2020"
                : "Fast scannable index · 47 DataCamp certs · Mawasem El Khairat · Freelance since 2020"
            }</p>
          </div>
          <button type="button" class="ql-close" id="ql-close" aria-label="${isAr ? "إغلاق" : "Close"}">&times;</button>
        </div>
        <div class="ql-body">
          ${projectsOnly
            .map(
              (p) => `
            <a class="ql-card" href="${p.href}">
              <span>
                <span class="ql-card-title">${p.title}</span>
                <span class="ql-card-tags">${p.sub}</span>
              </span>
              <span class="cmd-item-tag">${p.tag}</span>
            </a>`
            )
            .join("")}
        </div>
        <div class="ql-foot">
          <span>omar.work381@gmail.com</span>
          <a href="${resolveUrl("en/blog/index.html", "blog/index.html")}">${
            isAr ? "تصفّح المدونة (12 مقالاً)" : "Browse Blog (12 articles)"
          }</a>
        </div>
      </div>
    `;
    document.body.appendChild(qlBackdrop);

    function closeQl() {
      qlBackdrop.hidden = true;
    }
    qlTrigger.addEventListener("click", () => {
      qlBackdrop.hidden = false;
    });
    document.getElementById("ql-close").addEventListener("click", closeQl);
    qlBackdrop.addEventListener("click", (e) => {
      if (e.target === qlBackdrop) closeQl();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !qlBackdrop.hidden) closeQl();
    });
  }
})();
