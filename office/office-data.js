/* Bilingual station data for Omar's Interactive 3D Tiny Office */

export function getOfficeData(lang) {
  const isAr = lang === "ar";
  const assetPrefix = isAr ? "../../assets/" : "../assets/";
  const projectPrefix = isAr ? "../projects/" : "../projects/";
  const blogUrl = isAr ? "../blog/index.html" : "../en/blog/index.html";

  const ui = isAr
    ? {
        loading: "جارٍ فتح مكتب عمر 3D...",
        overview: "نظرة شاملة",
        close: "إغلاق",
        request: "اطلب مشروعاً مشابهاً",
        openBlog: "تصفّح المدونة (12)",
        tourStart: "جولة تلقائية",
        tourStop: "إيقاف الجولة",
        activities: [
          "عمر يبني نظاماً جديداً بـ Vibe Coding على مكتبه",
          "بوت البيانات ينقل حزمة بيانات من معمل ML إلى شاشات Power BI",
          "بوت الأتمتة يشغّل سير عمل n8n لوكيل المبيعات",
          "استراحة قهوة سريعة عند ركن الإسبريسو"
        ]
      }
    : {
        loading: "Opening Omar's 3D Tiny Office...",
        overview: "Overview",
        close: "Close",
        request: "Request a similar project",
        openBlog: "Read the Blog (12)",
        tourStart: "Auto Tour",
        tourStop: "Stop Tour",
        activities: [
          "Omar is shipping a custom tool via Vibe Coding at his desk",
          "BI Bot is carrying a data cube from the ML Lab to Power BI",
          "Auto Bot is running the n8n AI Sales Agent pipeline",
          "Quick espresso break at the studio coffee bar"
        ]
      };

  const stations = [
    {
      id: "powerbi",
      key: "1",
      shortLabel: isAr ? "البيانات و BI" : "Data & BI",
      pinLabel: isAr ? "ركن Power BI" : "Power BI Wall",
      eyebrow: isAr ? "المحطة 01 · تحليل البيانات و BI" : "Station 01 · Data & Power BI",
      title: isAr ? "لوحات مؤشرات يقرأها المدير من نظرة واحدة" : "Dashboards a manager reads at a glance",
      summary: isAr
        ? "نماذج بيانات نظيفة ومقاييس DAX وتقارير Power BI تفاعلية مبنية من واقع التشغيل."
        : "Clean star-schema models, DAX measures, and interactive Power BI reports built around real decisions.",
      ctaHref: "mailto:omar.work381@gmail.com?subject=Power%20BI%20Dashboard%20Inquiry",
      projects: [
        { title: isAr ? "تقسيم العملاء RFM" : "RFM Customer Segmentation", tags: "Power BI · Python · DAX", img: assetPrefix + "rfm.jpg", href: projectPrefix + "rfm-segmentation.html" },
        { title: isAr ? "تحليل مبيعات أديداس" : "Adidas Sales Analysis", tags: "Power BI · Retail", img: assetPrefix + "adidas.jpg", href: projectPrefix + "adidas-sales.html" },
        { title: isAr ? "السجلات التجارية السعودية" : "Saudi Commercial Records", tags: "Power BI · Maps", img: assetPrefix + "saudi.jpg", href: projectPrefix + "saudi-commercial-records.html" },
        { title: isAr ? "تحليل مكتبة هنداوي" : "Hindawi Library Analysis", tags: "Python · Power BI", img: assetPrefix + "hindawi.jpg", href: projectPrefix + "hindawi-library.html" }
      ]
    },
    {
      id: "ml",
      key: "2",
      shortLabel: isAr ? "تعلّم الآلة" : "Machine Learning",
      pinLabel: isAr ? "معمل ML" : "ML & Data Lab",
      eyebrow: isAr ? "المحطة 02 · تعلّم الآلة" : "Station 02 · Machine Learning",
      title: isAr ? "من وصف الماضي إلى التنبؤ بالمستقبل" : "From reporting the past to predicting outcomes",
      summary: isAr
        ? "نماذج تصنيف وتقسيم عملاء وتنبؤ مُختبرة على بيانات جديدة مع قراءة صادقة للدقة."
        : "Validated classification, churn, and segmentation models with transparent accuracy and business explanations.",
      ctaHref: "mailto:omar.work381@gmail.com?subject=Machine%20Learning%20Inquiry",
      projects: [
        { title: isAr ? "التنبؤ بأمراض القلب" : "Heart Disease Prediction", tags: "Python · scikit-learn", img: assetPrefix + "heart.jpg", href: projectPrefix + "heart-disease-prediction.html" },
        { title: isAr ? "التنبؤ بسرطان الثدي" : "Breast Cancer Prediction", tags: "Python · SVM", img: assetPrefix + "breast.jpg", href: projectPrefix + "breast-cancer-prediction.html" },
        { title: isAr ? "تحليل مبيعات مواسم الخيرات" : "Mawasem Sales Analysis", tags: "Analysis · Operations", img: null, href: projectPrefix + "mawasem-sales-analysis.html" }
      ]
    },
    {
      id: "automation",
      key: "3",
      shortLabel: isAr ? "الأتمتة" : "AI Automation",
      pinLabel: isAr ? "ركن الأتمتة (n8n)" : "AI & n8n Desk",
      eyebrow: isAr ? "المحطة 03 · الأتمتة ووكلاء AI" : "Station 03 · AI Automation",
      title: isAr ? "سير عمل n8n وبوتات تشتغل بدالك 24/7" : "n8n pipelines & AI agents running 24/7",
      summary: isAr
        ? "وكلاء مبيعات على Messenger وTelegram وأتمتة نشر المحتوى والعمليات اليومية."
        : "AI sales agents on Messenger and Telegram, plus automated publishing and operational workflows in n8n.",
      ctaHref: "mailto:omar.work381@gmail.com?subject=AI%20Automation%20Inquiry",
      projects: [
        { title: isAr ? "وكيل مبيعات بالذكاء الاصطناعي" : "AI Sales Agent (n8n)", tags: "n8n · AI Agent · Messenger", img: assetPrefix + "ai-sales-agent.jpg", href: projectPrefix + "ai-sales-agent.html" },
        { title: isAr ? "بوت مبيعات مواسم الخيرات" : "Mawasem Sales Bot", tags: "n8n · Operations", img: assetPrefix + "mawasem-bot.jpg", href: projectPrefix + "mawasem-sales-bot.html" },
        { title: isAr ? "الناشر التلقائي للمحتوى" : "Auto Publisher Workflow", tags: "n8n · Sheets · Social", img: assetPrefix + "auto-publisher.jpg", href: projectPrefix + "auto-publisher.html" }
      ]
    },
    {
      id: "omar",
      key: "4",
      shortLabel: isAr ? "Vibe Coding" : "Vibe Coding",
      pinLabel: isAr ? "مكتب عمر · Vibe Coding" : "Omar's Desk · Vibe Coding",
      eyebrow: isAr ? "المحطة 04 · Vibe Coding والأنظمة" : "Station 04 · Vibe Coding & Systems",
      title: isAr ? "بناء وشحن أنظمة حقيقية بسرعة تحت ضغط العمل" : "Shipping real internal apps fast under live demand",
      summary: isAr
        ? "الجمع بين هندسة البيانات والبرمجة بمساعدة AI لإطلاق تطبيقات وأدوات مخصصة في أيام لا شهور."
        : "Combining solid data architecture with AI-assisted engineering to ship custom internal tools in days.",
      ctaHref: "mailto:omar.work381@gmail.com?subject=Custom%20Tool%20%2F%20Vibe%20Coding",
      projects: [
        { title: isAr ? "نظام فوترة بُني في موجة طلب مفاجئة" : "Invoicing System Built Under Surge", tags: "Python · Supabase · Telegram", img: null, href: projectPrefix + "mawasem-invoicing-system.html" },
        { title: isAr ? "لوحات ونماذج لعملاء مستقل" : "Freelance Dashboards & Models", tags: "Mostaql · Since 2020", img: null, href: projectPrefix + "freelance-dashboards-models.html" }
      ]
    },
    {
      id: "proof",
      key: "5",
      shortLabel: isAr ? "المدونة والتواصل" : "Blog & Contact",
      pinLabel: isAr ? "الشهادات والمدونة" : "47 Certs, Blog & Contact",
      eyebrow: isAr ? "المحطة 05 · الإثبات والمدونة والتواصل" : "Station 05 · Proof, Blog & Contact",
      title: isAr ? "47 شهادة DataCamp · 12 مقالاً · تواصل مباشر" : "47 DataCamp Certs · 12 Articles · Direct Contact",
      summary: isAr
        ? "أرسل لي السؤال الذي لا تجيب عنه جداولك أو العملية اليدوية التي تريد أتمتتها وسأرد عليك بوضوح قبل أي التزام."
        : "Send me the data question or manual workflow slowing your team down. I will reply plainly before any commitment.",
      ctaHref: "mailto:omar.work381@gmail.com",
      blogUrl
    }
  ];

  return { isAr, assetPrefix, ui, stations };
}
