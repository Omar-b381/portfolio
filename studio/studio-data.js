/* Bilingual data for Omar's Tiny Data Studio (EN / AR).
   Paths are resolved relative to the current page (root `/` vs `/ar/`). */

export function getStudioData(lang) {
  const isAr = lang === "ar";
  const assetPrefix = isAr ? "../assets/" : "assets/";
  const projectPrefix = isAr ? "projects/" : "projects/";
  const blogUrl = isAr ? "blog/index.html" : "en/blog/index.html";

  const ui = isAr
    ? {
        studioBadge: "مكتب عمر الافتراضي · 3D",
        viewClassic: "عرض التقرير الكلاسيكي",
        viewStudio: "العودة للمكتب 3D",
        resetCamera: "نظرة شاملة",
        hint: "اسحب لتدوير المكتب · اضغط على أي محطة لاستكشافها",
        hintMobile: "اسحب للتدوير · اختر محطة من الأسفل",
        closeDrawer: "إغلاق",
        openProject: "افتح قصة المشروع ←",
        requestService: "اطلب هذه الخدمة",
        openBlog: "تصفح المدونة (12 مقالاً)",
        startProject: "ابدأ مشروعاً معي",
        activityPrefix: "الآن في المكتب:",
        activities: [
          "عمر يراجع مؤشرات Power BI على مكتبه",
          "بوت البيانات ينقل حزمة بيانات من المعمل إلى شاشات BI",
          "بوت الأتمتة يختبر تدفّق n8n لوكيل المبيعات",
          "استراحة قهوة سريعة قبل تسليم لوحة جديدة ☕"
        ],
        loading: "جارٍ تجهيز مكتب عمر الافتراضي..."
      }
    : {
        studioBadge: "Omar's Tiny Data Studio · 3D",
        viewClassic: "Classic Report",
        viewStudio: "3D Studio",
        resetCamera: "Overview",
        hint: "Drag to orbit · Click any station to explore",
        hintMobile: "Drag to orbit · Pick a station below",
        closeDrawer: "Close",
        openProject: "Open case study →",
        requestService: "Request this service",
        openBlog: "Read the blog (12 articles)",
        startProject: "Start a project",
        activityPrefix: "Live in studio:",
        activities: [
          "Omar is reviewing Power BI KPIs at the main desk",
          "BI Bot is carrying a fresh data cube to the BI Wall",
          "Auto Bot is testing an n8n AI sales workflow",
          "Quick espresso break before the next dashboard release ☕"
        ],
        loading: "Building Omar's 3D studio..."
      };

  const stations = [
    {
      id: "powerbi",
      key: "1",
      shortLabel: isAr ? "Power BI" : "Power BI",
      pinLabel: isAr ? "ركن Power BI" : "BI & Dashboards",
      eyebrow: isAr ? "المحطة 01 · لوحات المؤشرات" : "Station 01 · Dashboards & BI",
      title: isAr
        ? "لوحات يقرأها المدير من نظرة واحدة"
        : "Dashboards a manager reads at a glance",
      summary: isAr
        ? "أحوّل الجداول المبعثرة إلى نماذج بيانات نظيفة ومقاييس DAX وتقارير تفاعلية يفتحها فريقك كل صباح."
        : "I turn scattered spreadsheets into clean star-schema models, DAX measures, and interactive Power BI reports your team opens every morning.",
      deliverables: isAr
        ? ["نموذج بيانات نظيف", "مقاييس DAX للأرقام المهمة", "تقرير تفاعلي بمرشّحات واضحة"]
        : ["Clean data model", "DAX measures for key KPIs", "Interactive report with slicers"],
      ctaHref: isAr
        ? "mailto:omar.work381@gmail.com?subject=%D8%B7%D9%84%D8%A8%20%D8%AE%D8%AF%D9%85%D8%A9%3A%20%D9%84%D9%88%D8%AD%D8%A7%D8%AA%20Power%20BI"
        : "mailto:omar.work381@gmail.com?subject=Request%3A%20Power%20BI%20dashboards",
      projects: [
        {
          title: isAr ? "تقسيم العملاء بنموذج RFM" : "RFM Customer Segmentation",
          tags: "Power BI · Python · DAX",
          img: assetPrefix + "rfm.jpg",
          href: projectPrefix + "rfm-segmentation.html"
        },
        {
          title: isAr ? "تحليل مبيعات أديداس" : "Adidas Sales Analysis",
          tags: isAr ? "Power BI · تحليل مبيعات" : "Power BI · Sales analysis",
          img: assetPrefix + "adidas.jpg",
          href: projectPrefix + "adidas-sales.html"
        },
        {
          title: isAr ? "تحليل السجلات التجارية السعودية" : "Saudi Commercial Records",
          tags: isAr ? "Power BI · مؤشرات · خرائط" : "Power BI · KPI · Maps",
          img: assetPrefix + "saudi.jpg",
          href: projectPrefix + "saudi-commercial-records.html"
        },
        {
          title: isAr ? "تحليل بيانات مكتبة هنداوي" : "Hindawi Library Analysis",
          tags: "Python · BeautifulSoup · Power BI",
          img: assetPrefix + "hindawi.jpg",
          href: projectPrefix + "hindawi-library.html"
        }
      ]
    },
    {
      id: "automation",
      key: "2",
      shortLabel: isAr ? "الأتمتة والذكاء" : "AI & Automation",
      pinLabel: isAr ? "ركن الأتمتة وAI" : "AI & Automation",
      eyebrow: isAr ? "المحطة 02 · الأتمتة ووكلاء AI" : "Station 02 · AI Agents & n8n",
      title: isAr
        ? "سير عمل ذكي يشتغل بدالك على مدار الساعة"
        : "Automated workflows & AI agents that run 24/7",
      summary: isAr
        ? "بناء وكلاء مبيعات وخدمة عملاء وأنظمة نشر وفوترة متكاملة باستخدام n8n وPython وSupabase وTelegram."
        : "Production n8n workflows, AI sales assistants on Messenger, auto-publishing pipelines, and operational systems built under real demand.",
      deliverables: isAr
        ? ["سير عمل n8n موثّق وقابل للتوسّع", "ربط قنوات التواصل وقاعدة البيانات", "اختبار عملي على حالات حقيقية"]
        : ["Documented n8n workflows", "Messaging & database integrations", "Tested on real customer scenarios"],
      ctaHref: isAr
        ? "mailto:omar.work381@gmail.com?subject=%D8%B7%D9%84%D8%A8%20%D8%AE%D8%AF%D9%85%D8%A9%3A%20%D8%A3%D8%AA%D9%85%D8%AA%D8%A9%20%D9%88%D9%88%D9%83%D9%84%D8%A7%D8%A1%20AI"
        : "mailto:omar.work381@gmail.com?subject=Request%3A%20AI%20Automation%20%26%20n8n",
      projects: [
        {
          title: isAr ? "وكيل مبيعات بالذكاء الاصطناعي" : "AI Sales Agent — n8n",
          tags: "n8n · AI Agent · Messenger",
          img: assetPrefix + "ai-sales-agent.jpg",
          href: projectPrefix + "ai-sales-agent.html"
        },
        {
          title: isAr ? "بوت مبيعات مواسم الخيرات" : "Mawasem Sales Bot — n8n",
          tags: isAr ? "n8n · بوت مبيعات · مواسم الخيرات" : "n8n · Sales bot · Mawasem",
          img: assetPrefix + "mawasem-bot.jpg",
          href: projectPrefix + "mawasem-sales-bot.html"
        },
        {
          title: isAr ? "الناشر التلقائي للمحتوى" : "Auto Publisher — n8n",
          tags: "n8n · Sheets · Facebook · Instagram",
          img: assetPrefix + "auto-publisher.jpg",
          href: projectPrefix + "auto-publisher.html"
        },
        {
          title: isAr ? "نظام فوترة بُني في موجة طلب مفاجئة" : "Invoicing System Built Under Surge",
          tags: "Python · Supabase · Telegram",
          img: null,
          href: projectPrefix + "mawasem-invoicing-system.html"
        }
      ]
    },
    {
      id: "ml",
      key: "3",
      shortLabel: isAr ? "البيانات وML" : "Data & ML",
      pinLabel: isAr ? "معمل البيانات وML" : "Data & ML Lab",
      eyebrow: isAr ? "المحطة 03 · التحليل وتعلّم الآلة" : "Station 03 · Analysis & ML",
      title: isAr
        ? "من ملفات خام إلى إجابات ونماذج تنبؤية"
        : "From raw exports to answers & predictive models",
      summary: isAr
        ? "تنظيف وربط وتحليل البيانات بـ SQL وPython، ثم بناء نماذج تعلّم آلة للتنبؤ والتصنيف وتقسيم العملاء بقراءة صادقة لدقتها."
        : "SQL & Python analysis that answers real business questions, plus validated machine-learning models for churn, prediction, and segmentation.",
      deliverables: isAr
        ? ["مجموعة بيانات نظيفة قابلة لإعادة الاستخدام", "تحليل مكتوب بتعريفات واضحة", "نموذج مُتحقق منه على بيانات لم يرها"]
        : ["Clean, reusable dataset", "Written analysis with clear definitions", "Model validated on unseen data"],
      ctaHref: isAr
        ? "mailto:omar.work381@gmail.com?subject=%D8%B7%D9%84%D8%A8%20%D8%AE%D8%AF%D9%85%D8%A9%3A%20%D8%AA%D8%AD%D9%84%D9%8A%D9%84%20%D8%A8%D9%8A%D8%A7%D9%86%D8%A7%D8%AA%20%D9%88%D8%AA%D8%B9%D9%84%D9%91%D9%85%20%D8%A2%D9%84%D8%A9"
        : "mailto:omar.work381@gmail.com?subject=Request%3A%20Data%20analysis%20%26%20ML",
      projects: [
        {
          title: isAr ? "التنبؤ بسرطان الثدي" : "Breast Cancer Prediction",
          tags: "Python · SVM · scikit-learn",
          img: assetPrefix + "breast.jpg",
          href: projectPrefix + "breast-cancer-prediction.html"
        },
        {
          title: isAr ? "التنبؤ بأمراض القلب" : "Heart Disease Prediction",
          tags: "Python · ML · scikit-learn",
          img: assetPrefix + "heart.jpg",
          href: projectPrefix + "heart-disease-prediction.html"
        },
        {
          title: isAr ? "تحليل المبيعات والفواتير لعلامة غذائية" : "Sales & Invoice Analysis (Food Brand)",
          tags: isAr ? "مواسم الخيرات · تحليل بيانات" : "Mawasem El Khairat · Analysis",
          img: null,
          href: projectPrefix + "mawasem-sales-analysis.html"
        },
        {
          title: isAr ? "لوحات ونماذج لعملاء العمل الحر" : "Freelance Dashboards & Models",
          tags: isAr ? "مستقل · منذ 2020" : "Freelance via Mostaql · Since 2020",
          img: null,
          href: projectPrefix + "freelance-dashboards-models.html"
        }
      ]
    },
    {
      id: "omar",
      key: "4",
      shortLabel: isAr ? "عن عمر" : "About Omar",
      pinLabel: isAr ? "مكتب عمر" : "Omar's Desk",
      eyebrow: isAr ? "المحطة 04 · عنّي وطريقة العمل" : "Station 04 · About & Process",
      title: isAr ? "عمر بدر — محلل بيانات ومطوّر Power BI" : "Omar Badr — Data Analyst & Power BI Developer",
      summary: isAr
        ? "مقيم في مصر وأعمل عن بُعد بالعربية والإنجليزية منذ 2020. طريقي إلى البيانات مرّ عبر التشغيل الحقيقي — لذلك تبدأ لوحاتي من القرار، لا من الرسم البياني."
        : "Based in Egypt, working remotely in Arabic & English since 2020. My path ran through real operations — my dashboards start from the decision, not the chart.",
      facts: isAr
        ? [
            { k: "الخبرة الحالية", v: "مواسم الخيرات (2024 — الآن): تحليل المبيعات وبناء أنظمة البيانات" },
            { k: "العمل الحر", v: "مستقل وعملاء دوليون منذ 2020" },
            { k: "الموقع واللغات", v: "مصر · العربية والإنجليزية" }
          ]
        : [
            { k: "Current role", v: "Mawasem El Khairat (2024–Present): Sales analytics & data systems" },
            { k: "Freelance", v: "Mostaql & remote clients since 2020" },
            { k: "Location & Languages", v: "Egypt · Arabic & English" }
          ],
      pipeline: isAr
        ? [
            { step: "1. Connect", desc: "نفهم القرار المطلوب قبل اختيار أي رسم" },
            { step: "2. Transform", desc: "فحص البيانات وما يمكنها الإجابة عنه بصدق" },
            { step: "3. Model", desc: "بناء النموذج والمقاييس على بياناتك الحقيقية" },
            { step: "4. Visualize", desc: "مراجعة مشتركة وضبط التعريفات" },
            { step: "5. Publish", desc: "تسليم كامل بملاحظات يسهل على فريقك إدارتها" }
          ]
        : [
            { step: "1. Connect", desc: "Start from the decision you need answered" },
            { step: "2. Transform", desc: "Audit what your data can honestly support" },
            { step: "3. Model", desc: "Build model, measures & logic on real data" },
            { step: "4. Visualize", desc: "Walk through together and refine definitions" },
            { step: "5. Publish", desc: "Handover with clear notes your team can maintain" }
          ]
    },
    {
      id: "proof",
      key: "5",
      shortLabel: isAr ? "الشهادات والتواصل" : "Proof & Contact",
      pinLabel: isAr ? "الشهادات والتواصل" : "Proof, Blog & Contact",
      eyebrow: isAr ? "المحطة 05 · إثبات العمل والتواصل" : "Station 05 · Proof, Blog & Contact",
      title: isAr ? "47 شهادة · 12 مقالاً · تواصل مباشر" : "47 Certificates · 12 Articles · Direct Contact",
      summary: isAr
        ? "أرسل لي السؤال الذي لا تجيب عنه جداولك — أرد عليك بما تستطيع بياناتك قوله وما لا تستطيع، قبل أي التزام."
        : "Send me the question your spreadsheets can't answer. I'll reply with what your data can and cannot tell you — before any commitment.",
      stats: isAr
        ? [
            { value: "47", label: "شهادة DataCamp" },
            { value: "4", label: "مسارات كاملة" },
            { value: "12", label: "مقال تقني (AR/EN)" }
          ]
        : [
            { value: "47", label: "DataCamp certs" },
            { value: "4", label: "Full tracks" },
            { value: "12", label: "Tech articles (AR/EN)" }
          ],
      reviews: [
        {
          quote: "«عمر شخص محترف وسريع في العمل ومتعاون جداً أنصح بالعمل معه شكراً عمر»",
          who: isAr ? "عماد — عميل على مستقل" : "Emad — Mostaql client"
        },
        {
          quote: "«الأستاذ عمر شاكر ومقدر لكم التعاون معه جداً سلس والاحترافية عالية بإدارة البيانات وتحليلها»",
          who: isAr ? "هشام — عميل على مستقل" : "Hisham — Mostaql client"
        }
      ],
      blogUrl,
      email: "omar.work381@gmail.com",
      links: [
        { label: "LinkedIn", href: "https://www.linkedin.com/in/omarbadrdata" },
        { label: "GitHub", href: "https://github.com/Omar-b381" },
        { label: "Guru", href: "https://www.guru.com/freelancers/omar-badr-1" },
        { label: "Contra", href: "https://contra.com/omar_badr_lgu9y63o" },
        { label: "Ureed", href: "https://app.ureed.com/profile/247256" }
      ]
    }
  ];

  return { isAr, assetPrefix, ui, stations };
}
