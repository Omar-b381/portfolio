/* Omar Badr — "THE SIGNAL BENCH" Interactive Engine
   1. Live HTML5 Canvas Noise -> Signal Particle Instrument (4 precision detents)
   2. Specimen Wall Filter + Global & Per-Card X-Ray Blueprint Toggle
   3. Interactive Decision Diagnostic Engine (Symptom -> Omar's Prescription)
   4. Live Cairo Time + Copy Email Action */

(function () {
  "use strict";

  const isAr = document.documentElement.lang === "ar";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Live Cairo Clock ---------- */
  const cairoEl = document.getElementById("cairo-clock");
  if (cairoEl) {
    function tick() {
      try {
        const fmt = new Intl.DateTimeFormat(isAr ? "ar-EG" : "en-US", {
          timeZone: "Africa/Cairo",
          hour: "2-digit",
          minute: "2-digit"
        });
        cairoEl.textContent = (isAr ? "القاهرة " : "Cairo ") + fmt.format(new Date());
      } catch (e) {}
    }
    tick();
    setInterval(tick, 30000);
  }

  /* ---------- 2. Live Noise-to-Signal Canvas Instrument ---------- */
  const canvas = document.getElementById("signal-canvas");
  const slider = document.getElementById("signal-slider");
  const badge = document.getElementById("instrument-badge");
  const caption = document.getElementById("canvas-caption-text");
  const detents = Array.from(document.querySelectorAll(".detent-btn"));

  const STAGES = [
    {
      val: 0,
      enBadge: "00% · RAW NOISE",
      arBadge: "00% · فوضى بيانات",
      enCap: "<strong>Raw exports:</strong> scattered spreadsheets, unjoined invoices, manual chats.",
      arCap: "<strong>بيانات خام:</strong> جداول مبعثرة، فواتير غير مربوطة، وردود يدوية."
    },
    {
      val: 35,
      enBadge: "35% · BI CLARITY",
      arBadge: "35% · وضوح Power BI",
      enCap: "<strong>Power BI & SQL:</strong> clean star schema + DAX KPIs a manager reads in seconds.",
      arCap: "<strong>Power BI و SQL:</strong> نموذج بيانات نظيف ومؤشرات DAX تُقرأ في ثوانٍ."
    },
    {
      val: 70,
      enBadge: "70% · ML FORESIGHT",
      arBadge: "70% · تنبؤ تعلّم الآلة",
      enCap: "<strong>Machine Learning:</strong> customer clusters, churn risk, and validated predictions.",
      arCap: "<strong>تعلّم الآلة:</strong> تقسيم الشرائح والتنبؤ بالمخاطر والفرص بدقة مُختبرة."
    },
    {
      val: 100,
      enBadge: "100% · LIVE SYSTEM",
      arBadge: "100% · نظام وأتمتة",
      enCap: "<strong>n8n & Vibe Coding:</strong> autonomous bots and custom internal apps running 24/7.",
      arCap: "<strong>n8n و Vibe Coding:</strong> بوتات ذكية وأنظمة داخلية تعمل 24/7."
    }
  ];

  if (canvas && slider) {
    const ctx = canvas.getContext("2d");
    const COUNT = 64;
    let cw = 560;
    let ch = 330;

    // Generate deterministic particle targets for each of the 4 stages
    const particles = [];
    for (let i = 0; i < COUNT; i++) {
      const col = i % 8;
      const row = Math.floor(i / 8);
      // Stage 0: chaotic scatter
      const r0x = ((i * 73 + 19) % 86) / 100 + 0.07;
      const r0y = ((i * 41 + 11) % 72) / 100 + 0.08;
      // Stage 1: clean 8-column bar chart
      const barH = 0.22 + ((col * 29 + 17) % 52) / 100;
      const r1x = 0.14 + col * 0.102;
      const r1y = 0.78 - (row / 8) * barH;
      // Stage 2: 3 clean ML clusters
      const cl = i % 3;
      const cx = cl === 0 ? 0.25 : cl === 1 ? 0.52 : 0.78;
      const cy = cl === 0 ? 0.48 : cl === 1 ? 0.34 : 0.52;
      const ang = (i / COUNT) * Math.PI * 12;
      const rad = 0.04 + ((i * 17) % 10) * 0.008;
      const r2x = cx + Math.cos(ang) * rad;
      const r2y = cy + Math.sin(ang) * rad * 1.3;
      // Stage 3: structured 4-node automation pipeline
      const nodeIdx = i % 4;
      const r3x = 0.16 + nodeIdx * 0.225 + (((i * 13) % 7) - 3) * 0.006;
      const r3y = (nodeIdx % 2 === 0 ? 0.36 : 0.54) + (((i * 11) % 7) - 3) * 0.008;

      particles.push({
        x: r0x,
        y: r0y,
        p0: [r0x, r0y],
        p1: [r1x, r1y],
        p2: [r2x, r2y],
        p3: [r3x, r3y],
        accent: i % 4 === 0
      });
    }

    let currentVal = 100;
    let targetVal = 100;

    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = Math.max(260, rect.width);
      ch = Math.max(220, rect.height);
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function syncReadout(val) {
      let stageIdx = 0;
      if (val >= 85) stageIdx = 3;
      else if (val >= 52) stageIdx = 2;
      else if (val >= 18) stageIdx = 1;
      const st = STAGES[stageIdx];
      if (badge) badge.textContent = isAr ? st.arBadge : st.enBadge;
      if (caption) caption.innerHTML = isAr ? st.arCap : st.enCap;
      detents.forEach((b, idx) => b.setAttribute("aria-pressed", String(idx === stageIdx)));
    }

    function setSlider(val) {
      targetVal = Math.max(0, Math.min(100, val));
      slider.value = String(Math.round(targetVal));
      syncReadout(targetVal);
    }

    slider.addEventListener("input", () => {
      targetVal = Number(slider.value);
      syncReadout(targetVal);
    });

    detents.forEach((btn, idx) => {
      btn.addEventListener("click", () => setSlider(STAGES[idx].val));
    });

    // Smoothly auto-tune from 0 (Noise) -> 100 (Live System) on load
    if (!reducedMotion) {
      currentVal = 0;
      targetVal = 0;
      slider.value = "0";
      syncReadout(0);
      setTimeout(() => setSlider(35), 450);
      setTimeout(() => setSlider(100), 1350);
    } else {
      setSlider(100);
    }

    let t = 0;
    function draw() {
      requestAnimationFrame(draw);
      t += 0.02;
      currentVal += (targetVal - currentVal) * (reducedMotion ? 1 : 0.09);

      ctx.clearRect(0, 0, cw, ch);

      // Subtle precision grid
      ctx.strokeStyle = "rgba(56, 181, 166, 0.07)";
      ctx.lineWidth = 1;
      for (let gx = 32; gx < cw; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, ch); ctx.stroke();
      }
      for (let gy = 32; gy < ch; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(cw, gy); ctx.stroke();
      }

      // Draw pipeline connecting edges when near Stage 3 (Automation/System)
      if (currentVal > 72) {
        const alpha = Math.min(1, (currentVal - 72) / 24);
        ctx.strokeStyle = `rgba(56, 181, 166, ${(alpha * 0.55).toFixed(2)})`;
        ctx.lineWidth = 2;
        const nodes = [
          [0.16 * cw, 0.36 * ch],
          [0.385 * cw, 0.54 * ch],
          [0.61 * cw, 0.36 * ch],
          [0.835 * cw, 0.54 * ch]
        ];
        ctx.beginPath();
        nodes.forEach(([nx, ny], i) => (i === 0 ? ctx.moveTo(nx, ny) : ctx.lineTo(nx, ny)));
        ctx.stroke();

        // Moving signal pulse along pipeline
        const seg = (t * 0.5) % 3;
        const idx = Math.floor(seg);
        const frac = seg - idx;
        const px = nodes[idx][0] + (nodes[idx + 1][0] - nodes[idx][0]) * frac;
        const py = nodes[idx][1] + (nodes[idx + 1][1] - nodes[idx][1]) * frac;
        ctx.fillStyle = `rgba(224, 109, 59, ${alpha.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
      }

      // Interpolate each particle smoothly across stages 0 -> 1 -> 2 -> 3
      const norm = (currentVal / 100) * 3;
      const sA = Math.min(2, Math.floor(norm));
      const f = norm - sA;
      const ease = f * f * (3 - 2 * f);

      particles.forEach((p, idx) => {
        const pts = [p.p0, p.p1, p.p2, p.p3];
        const a = pts[sA];
        const b = pts[sA + 1];
        const jitter = (1 - currentVal / 100) * Math.sin(t * 2 + idx) * 4;
        const x = (a[0] + (b[0] - a[0]) * ease) * cw + jitter;
        const y = (a[1] + (b[1] - a[1]) * ease) * ch + jitter * 0.6;

        ctx.fillStyle = p.accent ? "#E06D3B" : "#38B5A6";
        const r = p.accent ? 4.2 : 3.2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    draw();
  }

  /* ---------- 3. Specimen Wall Filters & X-Ray Blueprint Toggle ---------- */
  const trackBtns = Array.from(document.querySelectorAll(".track-btn"));
  const cards = Array.from(document.querySelectorAll(".specimen-card"));
  const masterXray = document.getElementById("xray-master");

  trackBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tr = btn.dataset.track;
      trackBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      cards.forEach((c) => {
        const list = (c.dataset.tracks || "").split(/\s+/);
        c.hidden = tr !== "all" && list.indexOf(tr) === -1;
      });
    });
  });

  cards.forEach((card) => {
    const btn = card.querySelector(".card-xray-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const on = !card.classList.contains("is-xray");
      card.classList.toggle("is-xray", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.textContent = on ? (isAr ? "النتيجة" : "Surface") : (isAr ? "تشريح X-Ray" : "X-Ray");
    });
  });

  if (masterXray) {
    masterXray.addEventListener("click", () => {
      const on = masterXray.getAttribute("aria-pressed") !== "true";
      masterXray.setAttribute("aria-pressed", String(on));
      cards.forEach((card) => {
        card.classList.toggle("is-xray", on);
        const btn = card.querySelector(".card-xray-btn");
        if (btn) {
          btn.setAttribute("aria-pressed", String(on));
          btn.textContent = on ? (isAr ? "النتيجة" : "Surface") : (isAr ? "تشريح X-Ray" : "X-Ray");
        }
      });
    });
  }

  /* ---------- 4. Interactive Decision Diagnostic Engine ---------- */
  const symptomBtns = Array.from(document.querySelectorAll(".symptom-btn"));
  const rxBox = document.getElementById("diag-prescription");
  const projectPrefix = "projects/";

  const RX = {
    bi: {
      enTag: "Track 01 · Data Analysis & Power BI",
      arTag: "المسار 01 · تحليل البيانات و Power BI",
      enTitle: "Star-Schema Data Model + Executive Power BI Dashboard",
      arTitle: "نموذج بيانات نظيف + لوحة Power BI تنفيذية",
      enBody: "I audit your messy spreadsheets, join and clean them in SQL/Python, write explicit DAX definitions, and deliver a morning-ready dashboard your team actually trusts.",
      arBody: "أفحص ملفاتك المبعثرة وأنظّفها وأربطها بـ SQL و Python، ثم أبني نموذج بيانات سليم ومقاييس DAX واضحة وتقريراً يفتحه فريقك كل صباح بثقة.",
      stack: ["Power BI", "DAX", "Power Query", "SQL", "Python"],
      proofHref: projectPrefix + "rfm-segmentation.html",
      enProof: "See RFM Case Study",
      arProof: "شاهد دراسة حالة RFM",
      mail: "mailto:omar.work381@gmail.com?subject=Power%20BI%20%26%20Data%20Analysis"
    },
    ml: {
      enTag: "Track 02 · Machine Learning",
      arTag: "المسار 02 · تعلّم الآلة",
      enTitle: "Validated Predictive Model on Your Historical Data",
      arTitle: "نموذج تنبؤي مُختبر على بياناتك التاريخية",
      enBody: "When history is clean enough, I train and validate classification, churn, or segmentation models in scikit-learn and XGBoost, reporting accuracy and limits honestly.",
      arBody: "حين تنضج البيانات، أدرّب وأختبر نماذج تصنيف وتقسيم عملاء وتنبؤ باستخدام scikit-learn و XGBoost مع قراءة صادقة للدقة والحدود.",
      stack: ["Python", "scikit-learn", "XGBoost", "SVM", "Pandas"],
      proofHref: projectPrefix + "heart-disease-prediction.html",
      enProof: "See Heart ML Case Study",
      arProof: "شاهد دراسة حالة تعلّم الآلة",
      mail: "mailto:omar.work381@gmail.com?subject=Machine%20Learning%20Project"
    },
    auto: {
      enTag: "Track 03 · AI Automation & n8n",
      arTag: "المسار 03 · الأتمتة ووكلاء AI",
      enTitle: "24/7 n8n Workflows & AI Sales Agents",
      arTitle: "سير عمل n8n ووكلاء مبيعات يعملون 24/7",
      enBody: "I map the repetitive manual bottleneck and replace it with a documented n8n workflow wired to Messenger, Telegram, Google Sheets, and your social channels.",
      arBody: "أحدد الاختناق اليدوي المتكرر وأستبدله بسير عمل n8n موثّق مربوط بـ Messenger و Telegram و Google Sheets وقنوات النشر.",
      stack: ["n8n", "AI Agents", "Messenger", "Telegram", "Webhooks"],
      proofHref: projectPrefix + "ai-sales-agent.html",
      enProof: "See AI Sales Agent",
      arProof: "شاهد وكيل المبيعات",
      mail: "mailto:omar.work381@gmail.com?subject=AI%20Automation%20%26%20n8n"
    },
    vibe: {
      enTag: "Track 04 · Vibe Coding & Custom Systems",
      arTag: "المسار 04 · Vibe Coding والأنظمة السريعة",
      enTitle: "Custom Internal Tool Shipped in Days, Not Months",
      arTitle: "أداة أو نظام داخلي مخصص يُشحن في أيام لا شهور",
      enBody: "When off-the-shelf software slows you down, I combine clean database design (Supabase/Postgres) with AI-assisted engineering to ship a working tool tailored to your exact workflow.",
      arBody: "حين لا تناسب الأدوات الجاهزة طبيعة شغلك، أجمع بين قاعدة بيانات سليمة (Supabase/Postgres) والـ Vibe Coding لبناء أداة عملية على مقاس فريقك بسرعة.",
      stack: ["Vibe Coding", "Python", "Supabase", "Telegram", "Web UI"],
      proofHref: projectPrefix + "mawasem-invoicing-system.html",
      enProof: "See Surge Invoicing System",
      arProof: "شاهد نظام الفوترة السريع",
      mail: "mailto:omar.work381@gmail.com?subject=Custom%20Tool%20%2F%20Vibe%20Coding"
    }
  };

  if (symptomBtns.length && rxBox) {
    function renderRx(key) {
      const r = RX[key] || RX.bi;
      symptomBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.rx === key)));
      rxBox.innerHTML = `
        <div>
          <span class="rx-tag">${isAr ? r.arTag : r.enTag}</span>
          <h3 class="rx-title">${isAr ? r.arTitle : r.enTitle}</h3>
          <p class="rx-body">${isAr ? r.arBody : r.enBody}</p>
          <ul class="rx-list">${r.stack.map((s) => `<li>${s}</li>`).join("")}</ul>
        </div>
        <div class="rx-actions">
          <a class="cta-copper" href="${r.mail}">${isAr ? "ناقش هذا الحل مع عمر" : "Discuss this with Omar"}</a>
          <a class="cta-outline" href="${r.proofHref}">${isAr ? r.arProof : r.enProof}</a>
        </div>
      `;
    }
    symptomBtns.forEach((b) => b.addEventListener("click", () => renderRx(b.dataset.rx)));
    renderRx("bi");
  }

  /* ---------- 5. Copy Email Button ---------- */
  const copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    const def = copyBtn.textContent.trim();
    copyBtn.addEventListener("click", () => {
      const done = () => {
        copyBtn.textContent = isAr ? "تم نسخ البريد" : "Email copied";
        setTimeout(() => { copyBtn.textContent = def; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText("omar.work381@gmail.com").then(done).catch(done);
      } else {
        done();
      }
    });
  }
})();
