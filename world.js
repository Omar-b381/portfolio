/* Omar Badr — Scroll-Driven Tiny Office Story World Controller
   Handles: 10x10 Interactive AI Waffle Chart, 4-Milestone Experience Timeline,
   4-Step Craft Strip, Scroll-Spy Nav Dock + Tiny Office Companion Speech Bubbles,
   and Copy Email action. */

(function () {
  "use strict";

  const isAr = document.documentElement.lang === "ar";

  /* ---------- 1. 10x10 Interactive AI Waffle Chart ---------- */
  const waffleGrid = document.getElementById("waffle-grid");
  const aiTabs = Array.from(document.querySelectorAll(".ai-tab"));
  const aiBig = document.getElementById("ai-readout-big");
  const aiCopy = document.getElementById("ai-readout-copy");

  const AI_MODES = {
    bi: {
      aiPct: 25,
      enTitle: "25% AI · 75% Omar",
      enCopy: "AI speeds up boilerplate DAX and SQL syntax, but understanding the business question, modeling the star schema, and verifying every KPI is 100% human craft.",
      arTitle: "25% ذكاء اصطناعي · 75% عمر",
      arCopy: "الـ AI يسرّع كتابة أجزاء من DAX و SQL، لكن فهم سؤال البزنس وبناء نموذج البيانات ومراجعة دقة كل رقم مسؤوليتي بالكامل."
    },
    automation: {
      aiPct: 60,
      enTitle: "60% AI · 40% Omar",
      enCopy: "AI agents handle 24/7 customer replies and routing inside n8n. I design the guardrails, webhooks, fallback branches, and test them on real messages.",
      arTitle: "60% ذكاء اصطناعي · 40% عمر",
      arCopy: "وكلاء الـ AI يتعاملون مع الرسائل على مدار الساعة داخل n8n، وأنا أصمم المنطق، الـ Webhooks، مسارات معالجة الأخطاء، وأختبرها على حالات حقيقية."
    },
    vibe: {
      aiPct: 85,
      enTitle: "85% AI · 15% Omar",
      enCopy: "Vibe coding lets me describe the architecture, iterate fast, and push back until the real app works cleanly under live demand — like the Mawasem invoicing system.",
      arTitle: "85% ذكاء اصطناعي · 15% عمر",
      arCopy: "في الـ Vibe Coding أوصف البنية وأختبر وأراجع بسرعة حتى يخرج نظام حقيقي يتحمّل ضغط الشغل الفعلي — مثل نظام فوترة مواسم الخيرات."
    },
    thinking: {
      aiPct: 0,
      enTitle: "100% Mine",
      enCopy: "A number nobody acts on is decoration. Knowing what to measure, what to cut, and what decision a manager actually needs stays human.",
      arTitle: "100% تفكير بشري",
      arCopy: "الرقم الذي لا يقود لقرار مجرد ديكور. معرفة ما يجب قياسه، وما يجب حذفه، وأي قرار يحتاجه المدير تبقى مهارة بشرية خالصة."
    }
  };

  if (waffleGrid && aiTabs.length) {
    const cells = [];
    for (let i = 0; i < 100; i++) {
      const c = document.createElement("span");
      c.className = "waffle-cell";
      waffleGrid.appendChild(c);
      cells.push(c);
    }

    function setAiMode(key) {
      const m = AI_MODES[key] || AI_MODES.bi;
      aiTabs.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ai === key)));
      if (aiBig) aiBig.textContent = isAr ? m.arTitle : m.enTitle;
      if (aiCopy) aiCopy.textContent = isAr ? m.arCopy : m.enCopy;
      const omarCount = 100 - m.aiPct;
      cells.forEach((cell, idx) => {
        cell.classList.toggle("is-ai", idx >= omarCount);
      });
    }

    aiTabs.forEach((b) => b.addEventListener("click", () => setAiMode(b.dataset.ai)));
    setAiMode("vibe");
  }

  /* ---------- 2. 4-Step Craft Strip ---------- */
  const craftTabs = Array.from(document.querySelectorAll(".craft-tab"));
  const craftDesc = document.getElementById("craft-desc");
  const CRAFT_COPY = {
    audit: {
      en: "1. Audit the real data first: check missing fields, messy exports, and what your records can honestly answer before opening any chart or tool.",
      ar: "1. فحص البيانات الحقيقية أولاً: اكتشاف النواقص والملفات المبعثرة وما تستطيع بياناتك الإجابة عنه بصدق قبل رسم أي مؤشر."
    },
    model: {
      en: "2. Model & validate: build clean star schemas, clear DAX definitions, or scikit-learn models tested on unseen data.",
      ar: "2. النمذجة والتحقق: بناء نموذج بيانات نظيف ومقاييس DAX واضحة أو نماذج تعلّم آلة مُختبرة على بيانات جديدة."
    },
    automate: {
      en: "3. Automate the bottleneck: wire n8n agents, Messenger/Telegram bots, and Google Sheets pipelines so repetitive work runs 24/7.",
      ar: "3. أتمتة عنق الزجاجة: ربط سير عمل n8n وبوتات Messenger و Telegram عشان الشغل المتكرر يمشي 24/7."
    },
    ship: {
      en: "4. Ship working tools fast: use Vibe Coding + Supabase + Python when off-the-shelf software does not fit your team's daily rhythm.",
      ar: "4. شحن أنظمة حقيقية بسرعة: استخدام Vibe Coding مع Python و Supabase لبناء أدوات على مقاس فريقك في أيام لا شهور."
    }
  };
  if (craftTabs.length && craftDesc) {
    craftTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.craft;
        craftTabs.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        if (CRAFT_COPY[k]) craftDesc.textContent = isAr ? CRAFT_COPY[k].ar : CRAFT_COPY[k].en;
      });
    });
  }

  /* ---------- 3. Interactive 4-Milestone Experience Timeline ---------- */
  const tlNodes = Array.from(document.querySelectorAll(".tl-node"));
  const tlDetail = document.getElementById("tl-detail");
  const TIMELINE = {
    mostaql: {
      enTitle: "Freelance Data Analyst & ML Engineer (Mostaql & Remote · 2020 to Present)",
      enBody: "Started delivering Power BI dashboards, SQL/Python reports, web scraping pipelines, and ML models (churn, recommendation, sentiment) for e-commerce, marketing, and education clients.",
      arTitle: "محلل بيانات ومهندس تعلّم آلة مستقل (مستقل والعمل عن بُعد · منذ 2020)",
      arBody: "تسليم لوحات Power BI وتقارير SQL و Python وأنظمة استخراج بيانات ونماذج تعلّم آلة لعملاء التجارة الإلكترونية والتسويق والتعليم بتقييمات موثّقة.",
      tags: ["Power BI", "SQL", "Python", "scikit-learn", "Mostaql"]
    },
    mawasem1: {
      enTitle: "Mawasem El Khairat: Phase 1, Sales & Customer Analytics (2024)",
      enBody: "Joined real food-brand operations to clean raw sales and invoice records, building customer and geographical analysis that showed management where revenue actually stood.",
      arTitle: "مواسم الخيرات: المرحلة الأولى، تحليل المبيعات والعملاء (2024)",
      arBody: "الانضمام لتشغيل حقيقي لعلامة غذائية لقراءة سجلات المبيعات والفواتير وتحليل العملاء والتوزيع الجغرافي لإظهار الصورة الحقيقية للإدارة.",
      tags: ["Sales Analytics", "Invoice Audits", "Python", "Power BI"]
    },
    mawasem2: {
      enTitle: "Mawasem El Khairat: Phase 2, Invoicing System Under Surge (Oct 2025)",
      enBody: "When an unexpected order surge hit, moved from analyzing data to shipping the system around it: a live invoicing app built with Python, Supabase, and Telegram.",
      arTitle: "مواسم الخيرات: المرحلة الثانية، نظام فوترة في ذروة الطلب (أكتوبر 2025)",
      arBody: "مع موجة طلب مفاجئة، انتقلت من تحليل البيانات إلى بناء النظام نفسه: تطبيق فوترة فعلي بـ Python و Supabase و Telegram أنقذ التشغيل اليومي.",
      tags: ["Vibe Coding", "Python", "Supabase", "Telegram"]
    },
    automation: {
      enTitle: "AI Automation, n8n Agents & Vibe Coding Studio (2025 to Present)",
      enBody: "Combined 47 DataCamp certificates (4 full tracks) with production n8n AI sales bots, auto-publishing pipelines, and rapid AI-assisted product building.",
      arTitle: "الأتمتة بـ n8n ووكلاء AI و Vibe Coding (2025 حتى الآن)",
      arBody: "الجمع بين 47 شهادة DataCamp (4 مسارات كاملة) وبناء بوتات مبيعات فعلية بـ n8n وأنظمة نشر تلقائي وتطوير تطبيقات مخصصة بسرعة عالية.",
      tags: ["n8n", "AI Agents", "Vibe Coding", "47 DataCamp Certs"]
    }
  };

  if (tlNodes.length && tlDetail) {
    function selectMilestone(key) {
      const m = TIMELINE[key] || TIMELINE.mostaql;
      tlNodes.forEach((n) => n.setAttribute("aria-pressed", String(n.dataset.tl === key)));
      tlDetail.innerHTML = `
        <h3>${isAr ? m.arTitle : m.enTitle}</h3>
        <p>${isAr ? m.arBody : m.enBody}</p>
        <ul class="tl-tags">${m.tags.map((t) => `<li>${t}</li>`).join("")}</ul>
      `;
    }
    tlNodes.forEach((n) => n.addEventListener("click", () => selectMilestone(n.dataset.tl)));
    selectMilestone("automation");
  }

  /* ---------- 4. Scroll-Spy Floating Nav + Tiny-Office Companion Bubble ---------- */
  const bubble = document.getElementById("companion-bubble");
  const dockLinks = Array.from(document.querySelectorAll(".dock-link[data-sec]"));
  const COMPANION_LINES = {
    home: isAr ? "أهلاً بيك في مكتبي الصغير! انزل تحت نشوف الشغل." : "Welcome to my Tiny Office. Scroll down to see the work.",
    work: isAr ? "كل فولدر هنا مشروع حقيقي بلقطاته وقصته." : "Every folder here is a real shipped project.",
    ai: isAr ? "قد إيه AI؟ جرّب تدوس على التبويبات وشوف النسبة." : "How much AI? Click a tab to see the real split.",
    experience: isAr ? "من 2020 لحد النهارده: بيانات، نماذج، وأنظمة حقيقية." : "Since 2020: operations, 47 certs, and real client reviews.",
    contact: isAr ? "دورك دلوقتي — ابعتلي مشكلتك ونبدأ النسخة الأولى." : "Your turn! Send me your data or workflow challenge."
  };

  if ("IntersectionObserver" in window && dockLinks.length) {
    const sections = ["home", "work", "ai", "experience", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          dockLinks.forEach((l) => l.classList.toggle("is-active", l.dataset.sec === id));
          if (bubble && COMPANION_LINES[id] && bubble.textContent !== COMPANION_LINES[id]) {
            bubble.textContent = COMPANION_LINES[id];
            bubble.classList.add("is-pop");
            setTimeout(() => bubble.classList.remove("is-pop"), 220);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px" }
    );
    sections.forEach((s) => io.observe(s));
  }

  /* ---------- 5. Copy Email Button ---------- */
  const copyBtn = document.getElementById("world-copy-email");
  if (copyBtn) {
    const defaultLabel = copyBtn.textContent.trim();
    copyBtn.addEventListener("click", () => {
      const done = () => {
        copyBtn.textContent = isAr ? "تم النسخ" : "Copied";
        setTimeout(() => { copyBtn.textContent = defaultLabel; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText("omar.work381@gmail.com").then(done).catch(done);
      } else {
        done();
      }
    });
  }
})();
