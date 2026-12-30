/* Omar Badr — Single-Screen Theater & Color-Shifting Showcase Controller */

(function () {
  "use strict";

  const isAr = document.documentElement.lang === "ar";
  const assetPrefix = isAr ? "../assets/" : "assets/";
  const projectPrefix = isAr ? "projects/" : "projects/";
  const officeUrl = isAr ? "office/index.html" : "office/index.html";
  const blogUrl = isAr ? "blog/index.html" : "en/blog/index.html";

  const ITEMS = [
    {
      slug: "rfm",
      track: "data",
      bg: "#D7E7EE",
      ink: "#0F2A33",
      border: "rgba(15,42,51,0.22)",
      img: "rfm.jpg",
      href: projectPrefix + "rfm-segmentation.html",
      en: {
        trackLabel: "Data & BI",
        title: "RFM Customer Segmentation",
        desc: "Turned an e-commerce customer spreadsheet into an 11-segment Power BI model with DAX scoring and a Python twin so marketing spots loyal and at-risk buyers instantly.",
        tags: ["Power BI", "Python", "DAX"]
      },
      ar: {
        trackLabel: "البيانات وBI",
        title: "تقسيم العملاء بنموذج RFM",
        desc: "تحويل بيانات عملاء متجر إلكتروني إلى نموذج Power BI من 11 شريحة بمقاييس DAX ونسخة بايثون لتمييز العملاء الأكثر ولاءً عن المعرّضين للفقدان.",
        tags: ["Power BI", "Python", "DAX"]
      }
    },
    {
      slug: "ai-sales-agent",
      track: "automation",
      bg: "#10292B",
      ink: "#F3F8F7",
      border: "rgba(243,248,247,0.22)",
      img: "ai-sales-agent.jpg",
      href: projectPrefix + "ai-sales-agent.html",
      en: {
        trackLabel: "AI Automation",
        title: "AI Sales Agent (n8n)",
        desc: "An automated n8n sales agent on Messenger that answers product inquiries, checks context, and guides customers toward completing orders around the clock.",
        tags: ["n8n", "AI Agent", "Messenger"]
      },
      ar: {
        trackLabel: "الأتمتة وAI",
        title: "وكيل مبيعات بالذكاء الاصطناعي",
        desc: "سير عمل n8n متكامل على Messenger يرد على استفسارات المنتجات ويراجع السياق ويوجه العميل حتى إتمام الطلب على مدار الساعة.",
        tags: ["n8n", "وكيل AI", "Messenger"]
      }
    },
    {
      slug: "saudi",
      track: "data",
      bg: "#113A2F",
      ink: "#F4FAF7",
      border: "rgba(244,250,247,0.22)",
      img: "saudi.jpg",
      href: projectPrefix + "saudi-commercial-records.html",
      en: {
        trackLabel: "Data & BI",
        title: "Saudi Commercial Records",
        desc: "An Arabic-first Power BI report mapping commercial registrations across regions and sectors with treemaps, trends, and executive KPIs.",
        tags: ["Power BI", "KPIs", "Maps"]
      },
      ar: {
        trackLabel: "البيانات وBI",
        title: "تحليل السجلات التجارية السعودية",
        desc: "تقرير Power BI عربي بالكامل يوضح توزيع السجلات التجارية حسب المناطق والقطاعات بخرائط شجرية واتجاهات زمنية ومؤشرات تنفيذية.",
        tags: ["Power BI", "مؤشرات", "خرائط"]
      }
    },
    {
      slug: "mawasem-invoicing",
      track: "vibe",
      bg: "#F3E6CE",
      ink: "#26180A",
      border: "rgba(38,24,10,0.22)",
      img: null,
      href: projectPrefix + "mawasem-invoicing-system.html",
      en: {
        trackLabel: "Vibe Coding",
        title: "Invoicing System Built Under Surge",
        eyebrow: "SHIPPED UNDER LIVE DEMAND · OCT 2025",
        cardHeadline: "From spreadsheet chaos to a live Python + Supabase + Telegram invoicing app in days.",
        desc: "Built for Mawasem El Khairat right in the middle of an October order surge using Python, Supabase, and Telegram so the team never lost an invoice.",
        tags: ["Vibe Coding", "Python", "Supabase", "Telegram"]
      },
      ar: {
        trackLabel: "Vibe Coding",
        title: "نظام فوترة بُني في موجة طلب مفاجئة",
        eyebrow: "أُطلق تحت ضغط طلب حقيقي · أكتوبر 2025",
        cardHeadline: "من فوضى الجداول إلى نظام فوترة فعلي بـ Python وSupabase وTelegram في أيام.",
        desc: "صُمم وأُطلق لعلامة مواسم الخيرات في قلب موجة طلب أكتوبر باستخدام Python وSupabase وTelegram دون ضياع أي فاتورة.",
        tags: ["Vibe Coding", "Python", "Supabase", "Telegram"]
      }
    },
    {
      slug: "mawasem-bot",
      track: "automation",
      bg: "#1A2639",
      ink: "#F2F6FC",
      border: "rgba(242,246,252,0.22)",
      img: "mawasem-bot.jpg",
      href: projectPrefix + "mawasem-sales-bot.html",
      en: {
        trackLabel: "AI Automation",
        title: "Mawasem Sales Bot",
        desc: "A real production n8n canvas running inside a food brand's sales operations to reduce manual chat bottlenecks during peak order hours.",
        tags: ["n8n", "Sales Bot", "Operations"]
      },
      ar: {
        trackLabel: "الأتمتة وAI",
        title: "بوت مبيعات مواسم الخيرات",
        desc: "سير عمل n8n فعلي داخل التشغيل اليومي لعلامة غذائية لتقليل ضغط المحادثات اليدوية والحفاظ على سرعة الرد في أوقات الذروة.",
        tags: ["n8n", "بوت مبيعات", "مواسم الخيرات"]
      }
    },
    {
      slug: "adidas",
      track: "data",
      bg: "#1C1F26",
      ink: "#F7F7F8",
      border: "rgba(247,247,248,0.22)",
      img: "adidas.jpg",
      href: projectPrefix + "adidas-sales.html",
      en: {
        trackLabel: "Data & BI",
        title: "Adidas Sales Analysis",
        desc: "Retail performance dashboard tracking revenue, operating profit, monthly trends, and product breakdown by retailer and region.",
        tags: ["Power BI", "Retail Analytics"]
      },
      ar: {
        trackLabel: "البيانات وBI",
        title: "تحليل مبيعات أديداس",
        desc: "لوحة أداء مبيعات تجزئة تتابع الإيرادات والربح التشغيلي والاتجاه الشهري وتوزيع المنتجات حسب الموزع والمنطقة.",
        tags: ["Power BI", "تحليل مبيعات"]
      }
    },
    {
      slug: "heart",
      track: "ml",
      bg: "#2F1523",
      ink: "#FDF2F6",
      border: "rgba(253,242,246,0.22)",
      img: "heart.jpg",
      href: projectPrefix + "heart-disease-prediction.html",
      en: {
        trackLabel: "Machine Learning",
        title: "Heart Disease Prediction",
        desc: "Supervised classification pipeline in Python and scikit-learn evaluating clinical risk factors with transparent validation metrics.",
        tags: ["Python", "scikit-learn", "Classification"]
      },
      ar: {
        trackLabel: "تعلّم الآلة",
        title: "التنبؤ بأمراض القلب",
        desc: "نموذج تصنيف ببايثون وscikit-learn لتحليل المؤشرات الطبية وتقييم احتمالية الخطر مع قراءة صادقة لدقة النموذج.",
        tags: ["Python", "scikit-learn", "تصنيف"]
      }
    },
    {
      slug: "auto-publisher",
      track: "automation",
      bg: "#13343A",
      ink: "#F2FAFB",
      border: "rgba(242,250,251,0.22)",
      img: "auto-publisher.jpg",
      href: projectPrefix + "auto-publisher.html",
      en: {
        trackLabel: "AI Automation",
        title: "Auto Publisher Workflow",
        desc: "End-to-end n8n content publishing pipeline reading scheduled posts from Google Sheets and publishing automatically to Facebook and Instagram.",
        tags: ["n8n", "Google Sheets", "Social APIs"]
      },
      ar: {
        trackLabel: "الأتمتة وAI",
        title: "الناشر التلقائي للمحتوى",
        desc: "سير عمل n8n يقرأ جدول المحتوى من Google Sheets وينشره تلقائياً على فيسبوك وإنستغرام دون تدخل يدوي.",
        tags: ["n8n", "Sheets", "Facebook & IG"]
      }
    },
    {
      slug: "hindawi",
      track: "vibe",
      bg: "#EFE6D5",
      ink: "#261B10",
      border: "rgba(38,27,16,0.22)",
      img: "hindawi.jpg",
      href: projectPrefix + "hindawi-library.html",
      en: {
        trackLabel: "Data & Systems",
        title: "Hindawi Library Scraper & BI",
        desc: "Scraped the Arabic Hindawi library catalog with Python and BeautifulSoup, then visualized books, authors, and publication trends in Power BI.",
        tags: ["Python", "BeautifulSoup", "Power BI"]
      },
      ar: {
        trackLabel: "بيانات وأنظمة",
        title: "استخراج وتحليل مكتبة هنداوي",
        desc: "جمع بيانات مكتبة هنداوي بـ Python وBeautifulSoup ثم تحويلها إلى لوحة Power BI تفاعلية للكتب والمؤلفين والصفحات.",
        tags: ["Python", "BeautifulSoup", "Power BI"]
      }
    }
  ];

  const ABOUT = {
    slug: "about",
    bg: "#9AD2C1",
    ink: "#152B25",
    border: "rgba(21,43,37,0.22)",
    en: {
      kicker: "About Omar Badr",
      title: "Data Analyst, ML Engineer, Automation & Vibe Coding Builder",
      desc: "Based in Egypt and working remotely in Arabic and English since 2020. My journey ran through real sales operations at Mawasem El Khairat and freelance delivery on Mostaql: first reading messy spreadsheets, then predicting outcomes with ML, automating workflows in n8n, and shipping custom systems fast with vibe coding.",
      stats: ["47 DataCamp Certs", "12 Case Studies", "12 Blog Articles", "Freelance Since 2020"],
      ctaPrimary: "Enter the 3D Office",
      ctaSecondary: "Read the Blog (12)"
    },
    ar: {
      kicker: "عن عمر بدر",
      title: "محلل بيانات، تعلّم آلة، أتمتة وبناء أنظمة عبر Vibe Coding",
      desc: "مقيم في مصر وأعمل عن بُعد بالعربية والإنجليزية منذ 2020. بدأت مسيرتي من قلب التشغيل الحقيقي في مواسم الخيرات ومشاريع مستقل: من تحليل الجداول وبناء لوحات Power BI، إلى نماذج تعلّم الآلة، وأتمتة n8n، ثم بناء وشحن أنظمة داخلية بسرعة عبر Vibe Coding.",
      stats: ["47 شهادة DataCamp", "12 دراسة حالة", "12 مقال تقني", "عمل حر منذ 2020"],
      ctaPrimary: "ادخل المكتب 3D",
      ctaSecondary: "تصفّح المدونة (12)"
    }
  };

  const HIRE_STR = isAr
    ? {
        step1Title: "عاوز نبني إيه سوا؟",
        step1Opts: [
          "لوحة مؤشرات Power BI",
          "تحليل بيانات وتقرير عملي",
          "نموذج تعلّم آلة وتنبؤ",
          "أتمتة n8n أو وكيل ذكاء اصطناعي",
          "نظام أو أداة مخصصة (Vibe Coding)"
        ],
        step2Title: "محتاجه إمتى تقريباً؟",
        step2Opts: ["في أقرب وقت ممكن", "خلال شهر", "لسه في مرحلة التخطيط"],
        step3Title: "ملخص طلبك جاهز للإرسال",
        sendEmail: "أرسل عبر البريد الإلكتروني",
        copySummary: "نسخ الملخص",
        copied: "تم النسخ",
        back: "رجوع",
        close: "إغلاق",
        summaryTemplate: (a, b) => `المشروع المطلوب: ${a}\nالتوقيت المتوقع: ${b}`,
        mailSubject: (a) => `طلب مشروع: ${a}`
      }
    : {
        step1Title: "What would you like to build?",
        step1Opts: [
          "Power BI Dashboard",
          "Data Analysis & Reporting",
          "Machine Learning Model",
          "AI Automation / n8n Agent",
          "Custom Internal Tool (Vibe Coding)"
        ],
        step2Title: "When do you need it?",
        step2Opts: ["As soon as possible", "Within a month", "Just planning"],
        step3Title: "Your project brief is ready",
        sendEmail: "Send via Email",
        copySummary: "Copy summary",
        copied: "Copied",
        back: "Back",
        close: "Close",
        summaryTemplate: (a, b) => `Project type: ${a}\nTimeline: ${b}`,
        mailSubject: (a) => `Project inquiry: ${a}`
      };

  const theater = document.getElementById("theater");
  const workDock = document.getElementById("work-dock");
  const stageMain = document.getElementById("showcase-main");
  const thumbRail = document.getElementById("thumb-rail");
  const catTabs = Array.from(document.querySelectorAll(".cat-tab"));
  const omarPill = document.getElementById("omar-pill");
  const backBtn = document.getElementById("back-to-start");

  let activeTrack = "all";
  let currentSlug = null;
  let expandedIdx = 0;
  let autoCycleTimer = null;
  let userHoveredDock = false;

  /* ---------- Build Bottom Accordion Work Dock ---------- */
  function buildDock() {
    workDock.innerHTML = ITEMS.map((item, idx) => {
      const t = isAr ? item.ar : item.en;
      const media = item.img
        ? `<img src="${assetPrefix}${item.img}" alt="${t.title}" loading="lazy">`
        : `<div class="dock-card-text-bg">${t.title}</div>`;
      return `
        <li class="dock-card" data-idx="${idx}" data-expanded="${idx === 0 ? "true" : "false"}">
          <button type="button" class="dock-card-btn" data-slug="${item.slug}" aria-label="${t.title}">
            ${media}
            <div class="dock-card-overlay">
              <span class="dock-card-track">${t.trackLabel}</span>
              <span class="dock-card-title">${t.title}</span>
            </div>
          </button>
        </li>`;
    }).join("");

    const cards = Array.from(workDock.querySelectorAll(".dock-card"));
    function setExpanded(idx) {
      expandedIdx = idx;
      cards.forEach((c, i) => c.setAttribute("data-expanded", String(i === idx)));
    }

    cards.forEach((card, idx) => {
      card.addEventListener("mouseenter", () => {
        userHoveredDock = true;
        setExpanded(idx);
      });
      card.querySelector("button").addEventListener("focus", () => {
        userHoveredDock = true;
        setExpanded(idx);
      });
      card.querySelector("button").addEventListener("click", () => {
        openShowcase(ITEMS[idx].slug);
      });
    });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducedMotion) {
      autoCycleTimer = setInterval(() => {
        if (theater.dataset.view === "landing" && !userHoveredDock) {
          setExpanded((expandedIdx + 1) % ITEMS.length);
        }
      }, 4200);
    }
  }

  /* ---------- Theme Shifting ---------- */
  function applyStageTheme(bg, ink, border) {
    document.documentElement.style.setProperty("--stage-bg", bg);
    document.documentElement.style.setProperty("--stage-ink", ink);
    document.documentElement.style.setProperty("--stage-border", border || "rgba(255,255,255,0.22)");
  }

  /* ---------- Build Thumbnail Rail in Showcase Mode ---------- */
  function renderRail() {
    const filtered = activeTrack === "all" ? ITEMS : ITEMS.filter((x) => x.track === activeTrack);
    const gateLabel = isAr ? "ادخل المكتب 3D" : "Enter the Office";

    thumbRail.innerHTML =
      filtered
        .map((item) => {
          const t = isAr ? item.ar : item.en;
          const inner = item.img
            ? `<img src="${assetPrefix}${item.img}" alt="${t.title}" loading="lazy">`
            : `<span class="rail-text-thumb">${t.title}</span>`;
          return `
            <li class="rail-item">
              <button type="button" class="rail-btn" data-slug="${item.slug}" aria-label="${t.title}" aria-current="${
                item.slug === currentSlug ? "true" : "false"
              }">${inner}</button>
            </li>`;
        })
        .join("") +
      `<li class="rail-item"><a class="rail-office-gate" href="${officeUrl}">${gateLabel}</a></li>`;

    thumbRail.querySelectorAll(".rail-btn").forEach((btn) => {
      btn.addEventListener("click", () => openShowcase(btn.dataset.slug));
    });
  }

  /* ---------- Render Showcase Stage ---------- */
  function openShowcase(slug) {
    theater.dataset.view = "showcase";
    currentSlug = slug;
    if (window.location.hash !== "#" + slug) {
      history.replaceState(null, "", "#" + slug);
    }

    if (slug === "about") {
      const a = isAr ? ABOUT.ar : ABOUT.en;
      applyStageTheme(ABOUT.bg, ABOUT.ink, ABOUT.border);
      omarPill.setAttribute("aria-pressed", "true");
      stageMain.innerHTML = `
        <div class="stage-copy">
          <p class="stage-kicker">${a.kicker}</p>
          <h1 class="stage-title">${a.title}</h1>
          <p class="stage-desc">${a.desc}</p>
          <div class="stage-actions">
            <a class="stage-btn-primary" href="${officeUrl}">${a.ctaPrimary}</a>
            <a class="stage-btn-ghost" href="${blogUrl}">${a.ctaSecondary}</a>
          </div>
        </div>
        <div class="stage-visual">
          <div class="stage-about-portrait">
            <div class="about-circle">
              <img src="${assetPrefix}omar.jpg" alt="Omar Badr" width="900" height="900">
            </div>
            <div class="about-stats-row">
              ${a.stats.map((s) => `<span class="about-stat-chip">${s}</span>`).join("")}
            </div>
          </div>
        </div>`;
      renderRail();
      return;
    }

    omarPill.setAttribute("aria-pressed", "false");
    const item = ITEMS.find((x) => x.slug === slug) || ITEMS[0];
    currentSlug = item.slug;
    const t = isAr ? item.ar : item.en;
    applyStageTheme(item.bg, item.ink, item.border);

    const openLabel = isAr ? "اقرأ دراسة الحالة كاملة" : "Read full case study";
    const officeLabel = isAr ? "شاهدها داخل المكتب 3D" : "Explore in 3D Office";

    const visualHtml = item.img
      ? `<div class="stage-frame"><img src="${assetPrefix}${item.img}" alt="${t.title}"></div>`
      : `<div class="stage-card-visual">
           <span class="cv-eyebrow">${t.eyebrow || t.trackLabel}</span>
           <p class="cv-big">${t.cardHeadline || t.title}</p>
         </div>`;

    stageMain.innerHTML = `
      <div class="stage-copy">
        <p class="stage-kicker">${t.trackLabel}</p>
        <h1 class="stage-title">${t.title}</h1>
        <p class="stage-desc">${t.desc}</p>
        <ul class="stage-tags">${t.tags.map((tg) => `<li>${tg}</li>`).join("")}</ul>
        <div class="stage-actions">
          <a class="stage-btn-primary" href="${item.href}">${openLabel}</a>
          <a class="stage-btn-ghost" href="${officeUrl}">${officeLabel}</a>
        </div>
      </div>
      <div class="stage-visual">${visualHtml}</div>`;

    renderRail();
  }

  function backToLanding() {
    theater.dataset.view = "landing";
    currentSlug = null;
    omarPill.setAttribute("aria-pressed", "false");
    applyStageTheme("#205D58", "#FAF7F0", "rgba(250,247,240,0.24)");
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname);
    }
  }

  /* ---------- Category Filters ---------- */
  catTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeTrack = tab.dataset.track;
      catTabs.forEach((b) => b.setAttribute("aria-pressed", String(b === tab)));
      const filtered = activeTrack === "all" ? ITEMS : ITEMS.filter((x) => x.track === activeTrack);
      if (filtered.length && !filtered.some((x) => x.slug === currentSlug)) {
        openShowcase(filtered[0].slug);
      } else {
        renderRail();
      }
    });
  });

  backBtn.addEventListener("click", backToLanding);
  omarPill.addEventListener("click", () => openShowcase("about"));
  document.getElementById("landing-about-btn").addEventListener("click", () => openShowcase("about"));

  /* ---------- 3-Step Interactive Hire Me Modal ---------- */
  const hireBackdrop = document.getElementById("hire-backdrop");
  const hireBody = document.getElementById("hire-body");
  let hireStep = 1;
  let hireNeed = "";
  let hireWhen = "";

  function renderHireStep() {
    const dots = [1, 2, 3]
      .map((n) => `<span class="hire-dot ${n <= hireStep ? "is-on" : ""}"></span>`)
      .join("");

    let content = "";
    if (hireStep === 1) {
      content = `
        <h2>${HIRE_STR.step1Title}</h2>
        <div class="hire-options">
          ${HIRE_STR.step1Opts
            .map((opt) => `<button type="button" class="hire-choice" data-val="${opt}">${opt}</button>`)
            .join("")}
        </div>`;
    } else if (hireStep === 2) {
      content = `
        <h2>${HIRE_STR.step2Title}</h2>
        <div class="hire-options">
          ${HIRE_STR.step2Opts
            .map((opt) => `<button type="button" class="hire-choice" data-val="${opt}">${opt}</button>`)
            .join("")}
        </div>`;
    } else {
      const summary = HIRE_STR.summaryTemplate(hireNeed, hireWhen);
      const mailto =
        "mailto:omar.work381@gmail.com?subject=" +
        encodeURIComponent(HIRE_STR.mailSubject(hireNeed)) +
        "&body=" +
        encodeURIComponent(summary + "\n\n");
      content = `
        <h2>${HIRE_STR.step3Title}</h2>
        <div class="hire-summary-box">${summary.replace(/\n/g, "<br>")}</div>
        <div class="hire-final-actions">
          <a class="hire-send-btn" href="${mailto}">${HIRE_STR.sendEmail}</a>
          <button type="button" class="hire-choice" id="hire-copy-btn" style="width:auto">${HIRE_STR.copySummary}</button>
        </div>`;
    }

    hireBody.innerHTML = `
      <div class="hire-top">
        <span class="hire-step-label">${hireStep} / 3</span>
        <div class="hire-dots" aria-hidden="true">${dots}</div>
      </div>
      ${content}
      <div class="hire-foot">
        ${hireStep > 1 ? `<button type="button" class="hire-foot-btn" id="hire-back">${HIRE_STR.back}</button>` : "<span></span>"}
        <button type="button" class="hire-foot-btn" id="hire-close">${HIRE_STR.close}</button>
      </div>`;

    hireBody.querySelectorAll(".hire-choice[data-val]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (hireStep === 1) {
          hireNeed = btn.dataset.val;
          hireStep = 2;
          renderHireStep();
        } else if (hireStep === 2) {
          hireWhen = btn.dataset.val;
          hireStep = 3;
          renderHireStep();
        }
      });
    });

    const back = document.getElementById("hire-back");
    if (back) {
      back.addEventListener("click", () => {
        hireStep = Math.max(1, hireStep - 1);
        renderHireStep();
      });
    }
    const close = document.getElementById("hire-close");
    if (close) close.addEventListener("click", closeHireModal);

    const copyBtn = document.getElementById("hire-copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const text = HIRE_STR.summaryTemplate(hireNeed, hireWhen) + "\nEmail: omar.work381@gmail.com";
        const done = () => {
          copyBtn.textContent = HIRE_STR.copied;
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          done();
        }
      });
    }
  }

  function openHireModal() {
    hireStep = 1;
    hireNeed = "";
    hireWhen = "";
    hireBackdrop.hidden = false;
    renderHireStep();
  }

  function closeHireModal() {
    hireBackdrop.hidden = true;
  }

  document.querySelectorAll("[data-open-hire]").forEach((b) => {
    b.addEventListener("click", openHireModal);
  });

  hireBackdrop.addEventListener("click", (e) => {
    if (e.target === hireBackdrop) closeHireModal();
  });

  /* ---------- Keyboard Navigation ---------- */
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!hireBackdrop.hidden) {
        closeHireModal();
      } else if (theater.dataset.view === "showcase") {
        backToLanding();
      }
      return;
    }
    if (theater.dataset.view === "showcase" && hireBackdrop.hidden && currentSlug && currentSlug !== "about") {
      const filtered = activeTrack === "all" ? ITEMS : ITEMS.filter((x) => x.track === activeTrack);
      const idx = filtered.findIndex((x) => x.slug === currentSlug);
      if (idx === -1) return;
      if (e.key === "ArrowRight") {
        const next = isAr ? (idx - 1 + filtered.length) % filtered.length : (idx + 1) % filtered.length;
        openShowcase(filtered[next].slug);
      } else if (e.key === "ArrowLeft") {
        const prev = isAr ? (idx + 1) % filtered.length : (idx - 1 + filtered.length) % filtered.length;
        openShowcase(filtered[prev].slug);
      }
    }
  });

  /* ---------- Init ---------- */
  buildDock();

  const initialHash = window.location.hash.replace("#", "");
  if (initialHash === "about" || ITEMS.some((x) => x.slug === initialHash)) {
    openShowcase(initialHash);
  } else if (initialHash === "contact") {
    openHireModal();
  } else if (initialHash === "work") {
    openShowcase(ITEMS[0].slug);
  }
})();
