#!/usr/bin/env python3
"""Generate static SEO pages (ar/en) for projects, blog posts and services
from seo/site-data.json (extracted verbatim from the pre-Strata homepage DATA), plus a full sitemap with hreflang.
Re-run after content changes: python3 seo/generate_pages.py
"""
import json, re, html, pathlib, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://omarbuilds.tech"
_sm = ROOT / "sitemap.xml"
TODAY = (max(re.findall(r"<lastmod>([^<]+)</lastmod>", _sm.read_text(encoding="utf-8")))
         if _sm.exists() else datetime.date.today().isoformat())  # preserve sitemap literally on restyle

DATA = json.loads((ROOT / "seo" / "site-data.json").read_text(encoding="utf-8"))

# Flagship automation work + invoicing app (real systems, proof-only copy)
EXTRA_PROJECTS = [
    {"id": "ai-sales-agent",
     "title": {"ar": "وكيل مبيعات ذكاء اصطناعي لماسنجر وإنستجرام", "en": "AI Sales Agent for Messenger & Instagram"},
     "description": {"ar": "وكيل مبيعات بيرد على عملاء ماسنجر وإنستجرام بالعربي المصري، بيأهل العميل، ومبيقولش أسعار غير معتمدة، وبيحوّل لإنسان وقت اللزوم — ورك فلو n8n من 56 عقدة شغال فعليًا.",
                     "en": "A sales agent that replies to Messenger and Instagram customers in Egyptian Arabic, qualifies leads, never quotes unapproved prices, and hands off to a human when needed — a live 56-node n8n workflow."},
     "tags": {"ar": ["n8n", "شات بوت", "أتمتة مبيعات"], "en": ["n8n", "Chatbot", "Sales Automation"]},
     "details": {"ar": {"subtitle": "رد فوري وتأهيل عملاء على مدار الساعة، بحدود واضحة وتصعيد لإنسان.",
                        "content": "<h2>المشكلة</h2><p>رسائل العملاء بتوصل في أي وقت، والرد المتأخر بيضيّع مبيعات. وفي نفس الوقت، بوت يقول سعر غلط أو يوعد بحاجة مش موجودة أخطر من التأخير.</p><h2>الحل</h2><p>ورك فلو n8n من 56 عقدة بيستقبل رسائل ماسنجر وإنستجرام، وبيرد بالعربي المصري من قاعدة معرفة معتمدة، وبيأهل العميل بأسئلة قصيرة، وبيسجل النتيجة، وبيبعت تنبيه تيليجرام. الأسعار غير المعتمدة ممنوعة في التعليمات، وأي طلب خصم أو حالة حساسة بتتصعّد لإنسان فورًا.</p><h2>النتيجة</h2><p>رد طبيعي بالمصري، ويحوّلك لما يلزم — من غير وعود أو أسعار مخترعة.</p>"},
                 "en": {"subtitle": "Instant replies and lead qualification around the clock, with clear limits and human handoff.",
                        "content": "<h2>The problem</h2><p>Customer messages arrive at any hour, and slow replies lose sales. At the same time, a bot quoting a wrong price or promising something that does not exist is worse than a delay.</p><h2>The solution</h2><p>A 56-node n8n workflow receives Messenger and Instagram messages, replies in Egyptian Arabic from an approved knowledge base, qualifies the lead with short questions, logs the outcome, and sends a Telegram alert. Unapproved prices are banned in its instructions, and any discount request or sensitive case escalates to a human immediately.</p><h2>The result</h2><p>Instant replies and structured qualification, with no invented prices or promises.</p>"}}},
    {"id": "auto-publisher",
     "title": {"ar": "نظام نشر تلقائي لفيسبوك وإنستجرام", "en": "Automated Publishing for Facebook & Instagram"},
     "description": {"ar": "جدول نشر في Google Sheets بيتنفذ لوحده: فحص كل 5 دقائق، إيميل موافقة فيه 10 دقائق لإيقاف أي بوست، نشر على فيسبوك وإنستجرام، وتنبيه تيليجرام — ورك فلو n8n من 49 عنصر شغال فعليًا.",
                     "en": "A Google Sheets publishing schedule that runs itself: checks every 5 minutes, a 10-minute approval email to stop any post, publishing to Facebook and Instagram, and a Telegram alert — a live 49-node n8n workflow."},
     "tags": {"ar": ["n8n", "نشر تلقائي", "سوشيال ميديا"], "en": ["n8n", "Auto Publishing", "Social Media"]},
     "details": {"ar": {"subtitle": "محتوى شهر كامل بيتجدول مرة واحدة ويتنشر لوحده، مع فرصة أخيرة للإيقاف.",
                        "content": "<h2>المشكلة</h2><p>النشر اليومي على أكتر من منصة بياكل وقت وبيتنسي، خصوصًا مع محتوى مجدول لأسابيع قدام.</p><h2>الحل</h2><p>ورك فلو n8n من 49 عنصر بيفحص شيت الجدولة كل 5 دقائق، وبيبعت إيميل موافقة قبل النشر فيه 10 دقائق تقدر توقف فيهم البوست، وبعدين بينشر على فيسبوك وإنستجرام وبيبعت تأكيد تيليجرام. النظام بينشر محتوى ديسمبر كامل لوحده ومراقب بتنبيهات فشل.</p><h2>النتيجة</h2><p>جدولة مرة واحدة ونشر منتظم من غير حضور يومي، مع تحكم بشري قبل كل بوست.</p>"},
                 "en": {"subtitle": "A full month of content scheduled once and published automatically, with a last chance to stop it.",
                        "content": "<h2>The problem</h2><p>Daily publishing across platforms eats time and gets forgotten, especially with content scheduled weeks ahead.</p><h2>The solution</h2><p>A 49-node n8n workflow checks the schedule sheet every 5 minutes, sends a pre-publish approval email with a 10-minute window to stop the post, then publishes to Facebook and Instagram and confirms on Telegram. It publishes a full month of December content on its own, with failure alerts.</p><h2>The result</h2><p>Schedule once, publish consistently with no daily presence, and keep human control before every post.</p>"}}},
    {"id": "invoicing-app",
     "title": {"ar": "تطبيق الفواتير والمخزون", "en": "Invoicing & Inventory Desktop App"},
     "description": {"ar": "تطبيق سطح مكتب لإدارة الفواتير والمخزون بـ Python و CustomTkinter، مرتبط بقاعدة بيانات سحابية Supabase، مع بوت Telegram مرافق لتقارير المبيعات والفواتير.",
                     "en": "A desktop app for invoicing and inventory management in Python and CustomTkinter, connected to a Supabase cloud database, with a companion Telegram bot for sales and invoice reports."},
     "tags": {"ar": ["Python", "CustomTkinter", "Supabase"], "en": ["Python", "CustomTkinter", "Supabase"]},
     "details": {"ar": {"subtitle": "فواتير ومخزون وتقارير مبيعات في نظام واحد.", "content": "<h2>عن المشروع</h2><p>تطبيق سطح مكتب لإدارة الفواتير والمخزون مبني بـ Python و CustomTkinter، مرتبط بقاعدة بيانات Supabase سحابية، مع بوت Telegram مرافق بيبعت تقارير المبيعات والفواتير.</p>"},
                 "en": {"subtitle": "Invoicing, inventory and sales reports in one system.", "content": "<h2>About the project</h2><p>A desktop invoicing and inventory app built with Python and CustomTkinter, connected to a Supabase cloud database, with a companion Telegram bot sending sales and invoice reports.</p>"}}},
]

AUTOMATION_SERVICE = {
    "id": "ai-automation",
    "title": {"ar": "أتمتة ذكاء اصطناعي للشركات", "en": "AI Automation for Business"},
    "desc": {"ar": "أنظمة أتمتة بـ n8n بترد على عملائك وتأهلهم وتنشر محتواك وتشغّل الشغل المتكرر لوحدها، بحدود واضحة وتصعيد لإنسان وقت اللزوم.",
             "en": "n8n automation systems that reply to and qualify your customers, publish your content, and run repetitive work on their own — with clear limits and human handoff when needed."},
    "outcomes": {"ar": ["وكيل مبيعات ماسنجر وإنستجرام بالعربي المصري من غير أسعار مخترعة",
                        "نشر تلقائي مجدول لفيسبوك وإنستجرام مع موافقة بشرية قبل كل بوست",
                        "تنبيهات وتصعيد لإنسان في الحالات الحساسة"],
                 "en": ["Messenger & Instagram sales agent in Egyptian Arabic, no invented prices",
                        "Scheduled auto-publishing for Facebook & Instagram with human approval before each post",
                        "Alerts and human escalation for sensitive cases"]},
}

projects = EXTRA_PROJECTS + DATA["projects"]
posts = DATA["posts"]
services = [AUTOMATION_SERVICE] + DATA["translations"]["services"]["items"]

UI = {
 "ar": {"dir": "rtl", "home": "الرئيسية", "projects": "المشاريع", "blog": "المدونة", "services": "الخدمات",
        "contact": "تواصل معي", "cta": "احجز مكالمة اكتشاف", "wa": "كلّمني واتساب", "other": "English",
        "projects_h": "مشاريع عمر بدر", "projects_d": "مشاريع أتمتة ذكاء اصطناعي وتحليل بيانات وتعلم آلة — أنظمة حقيقية شغالة ودراسات حالة كاملة.",
        "blog_h": "مدونة البيانات والذكاء الاصطناعي", "blog_d": "مقالات وشروحات تقنية مبسطة في تحليل البيانات وSQL وتعلم الآلة.",
        "services_h": "خدمات عمر بدر", "services_d": "أتمتة ذكاء اصطناعي أولًا، وبعدها تحليل البيانات ولوحات Power BI ونماذج تعلم الآلة.",
        "more": "اقرأ المزيد", "related_p": "مشاريع تانية", "related_b": "مقالات تانية",
        "cta_h": "عايز نظام يشتغل عنك؟", "cta_p": "احجز مكالمة اكتشاف ونتكلم عن شغلك وإيه اللي يستاهل يتأتمت.",
        "outcomes": "اللي هتستلمه", "brand": "عمر بدر — أتمتة", "tagline": "ذكاء اصطناعي يشتغل عنك"},
 "en": {"dir": "ltr", "home": "Home", "projects": "Projects", "blog": "Blog", "services": "Services",
        "contact": "Contact", "cta": "Book a discovery call", "wa": "WhatsApp me", "other": "العربية",
        "projects_h": "Omar Badr Projects", "projects_d": "AI automation, data analysis and machine learning projects — real running systems and full case studies.",
        "blog_h": "Data & AI Blog", "blog_d": "Practical articles and tutorials on data analysis, SQL and machine learning.",
        "services_h": "Omar Badr Services", "services_d": "AI automation first, then data analysis, Power BI dashboards and machine learning models.",
        "more": "Read more", "related_p": "More projects", "related_b": "More articles",
        "cta_h": "Want a system that works for you?", "cta_p": "Book a discovery call and let's talk about your work and what is worth automating.",
        "outcomes": "What you get", "brand": "Omar Badr — Automation", "tagline": "AI that works for you"},
}

CSS = """@font-face{font-family:'Cairo';src:url('/assets/fonts/Cairo.woff2') format('woff2');font-weight:200 1000;font-display:swap}
@font-face{font-family:'Rubik';src:url('/assets/fonts/Rubik-400.woff2') format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:'Rubik';src:url('/assets/fonts/Rubik-500.woff2') format('woff2');font-weight:500;font-display:swap}
@font-face{font-family:'Rubik';src:url('/assets/fonts/Rubik-600.woff2') format('woff2');font-weight:600;font-display:swap}
@font-face{font-family:'Rubik';src:url('/assets/fonts/Rubik-700.woff2') format('woff2');font-weight:700;font-display:swap}
*{box-sizing:border-box}
:root{--navy:#10243E;--bg:#060D18;--orange:#FF6B2C;--teal:#0E9594;--teal-l:#2DD4BF;--ink:#F2F6FB;--muted:#C7D2E0;--muted2:#8FA3B8;--line:rgba(148,197,255,.14);--glass:rgba(16,36,62,.55);--glass2:rgba(255,255,255,.045)}
body{margin:0;font-family:'Cairo',sans-serif;background:var(--bg);color:var(--ink);line-height:1.9;position:relative;overflow-x:hidden;-webkit-font-smoothing:antialiased}
html[lang=en] body{font-family:'Rubik','Cairo',sans-serif}
body::before{content:'';position:fixed;inset:0;z-index:-2;background:radial-gradient(900px 520px at 85% -5%,rgba(14,149,148,.28),transparent 60%),radial-gradient(800px 500px at 5% 18%,rgba(16,60,110,.45),transparent 60%),radial-gradient(700px 600px at 95% 75%,rgba(14,149,148,.14),transparent 60%),linear-gradient(180deg,#081426 0%,var(--bg) 40%,#050B14 100%)}
body::after{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.5;background-image:linear-gradient(rgba(148,197,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(148,197,255,.045) 1px,transparent 1px);background-size:72px 72px;mask-image:radial-gradient(ellipse 90% 60% at 50% 0%,#000 30%,transparent 75%)}
a{color:var(--teal-l);text-decoration:none}a:hover{text-decoration:underline}
.wrap{max-width:980px;margin:0 auto;padding:0 24px}
header{position:sticky;top:0;z-index:50;background:rgba(6,13,24,.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.nav{display:flex;align-items:center;justify-content:space-between;min-height:68px;gap:16px;flex-wrap:wrap;padding:8px 0}
.logo{font-weight:900;font-size:22px;color:#fff;letter-spacing:-.02em;white-space:nowrap}.logo:hover{text-decoration:none}
.logo sup{color:var(--orange);font-size:13px}
nav{display:flex;gap:26px;flex-wrap:wrap;align-items:center}
nav a{color:var(--muted);font-weight:600;font-size:16px}nav a:hover{color:#fff;text-decoration:none}
nav a.lang{border:1px solid var(--line);background:var(--glass2);border-radius:999px;padding:5px 14px;font-weight:700;color:#fff}
.btn{display:inline-block;background:var(--orange);color:#fff;font-weight:700;padding:11px 26px;border-radius:999px;font-size:16px;border:1px solid var(--orange);box-shadow:0 8px 28px rgba(255,107,44,.28);transition:all .2s}
.btn:hover{background:#FF7E45;text-decoration:none;transform:translateY(-1px)}
.btn.sm{padding:9px 20px;font-size:15px}
.hero{margin-top:44px;background:linear-gradient(160deg,rgba(45,212,191,.10),var(--glass) 45%,rgba(6,13,24,.65));border:1px solid rgba(45,212,191,.28);border-radius:24px;box-shadow:0 30px 70px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);padding:44px 40px;position:relative}
.kicker{display:inline-flex;align-items:center;gap:10px;background:rgba(14,149,148,.1);color:var(--teal-l);border:1px solid rgba(45,212,191,.3);border-radius:999px;padding:5px 16px;font-weight:700;font-size:15px}
.kicker::before{content:'';width:8px;height:8px;border-radius:50%;background:var(--teal-l);box-shadow:0 0 12px var(--teal-l)}
.hero h1{font-size:clamp(32px,5vw,52px);line-height:1.25;color:#fff;margin:20px 0 12px;font-weight:900}
.hero .lead{font-size:19px;color:var(--muted);margin:0;max-width:46em}
@media (max-width:640px){.hero{padding:30px 22px;margin-top:28px}nav{gap:16px}.nav{justify-content:center;text-align:center}}
main{padding:34px 0 10px}
h2{color:#fff;margin-top:36px;line-height:1.4}h3{color:#fff}
.lead{font-size:18px;color:var(--muted)}.meta{color:var(--muted2);font-size:15px;font-weight:700}
.chip{display:inline-block;background:rgba(14,149,148,.12);color:var(--teal-l);border:1px solid rgba(45,212,191,.3);border-radius:999px;padding:1px 14px;margin:2px;font-size:14px;font-weight:700}
.card{background:linear-gradient(160deg,rgba(255,255,255,.05),var(--glass));border:1px solid var(--line);border-radius:20px;box-shadow:0 18px 44px rgba(0,0,0,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);padding:24px 26px;margin:18px 0;transition:all .2s}
.card:hover{border-color:rgba(45,212,191,.45);transform:translateY(-2px)}
.card h2,.card h3{margin-top:0}.card h2 a{color:#fff}.card h2 a:hover{color:var(--teal-l);text-decoration:none}.card p{color:var(--muted)}
article,.prose{background:linear-gradient(160deg,rgba(255,255,255,.04),var(--glass));border:1px solid var(--line);border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.4);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);padding:32px 34px;margin:22px 0;color:var(--muted)}
article p,article li{color:var(--muted)}article strong{color:#fff}
.cta{background:linear-gradient(160deg,rgba(255,107,44,.14),var(--glass) 55%);border:1px solid rgba(255,107,44,.35);border-radius:24px;box-shadow:0 30px 70px rgba(0,0,0,.45);padding:38px 30px;margin:44px 0 54px;text-align:center}
.cta h2{color:#fff;margin-top:0}.cta p{color:var(--muted)}.cta .btn{margin-top:12px}
.btn.wa{background:#1DA851;border-color:#1DA851;box-shadow:0 8px 28px rgba(29,168,81,.28);display:inline-flex;align-items:center;gap:8px;margin-inline-start:10px}
.btn.wa:hover{background:#22BC5C}
figure.workflow{margin:26px 0;background:rgba(255,255,255,.96);border:1px solid rgba(45,212,191,.35);border-radius:18px;padding:14px}
figure.workflow img{width:100%;border-radius:10px}
figure.workflow figcaption{color:#33475f;font-size:14.5px;font-weight:700;text-align:center;padding-top:10px}
figure.workflow a{display:block;cursor:zoom-in}
figure.workflow .hint{color:#0E9594;font-size:13.5px}
.flowstrip{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:22px 0 4px}
.flowstrip .fpill{background:linear-gradient(160deg,rgba(45,212,191,.16),rgba(16,36,62,.7));border:1px solid rgba(45,212,191,.4);color:#fff;font-weight:800;font-size:15px;border-radius:999px;padding:6px 18px;backdrop-filter:blur(8px)}
.flowstrip .farrow{color:var(--orange);font-weight:900;font-size:17px}
.scopes{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin:26px 0 8px}
.scope{background:linear-gradient(160deg,rgba(255,255,255,.05),var(--glass));border:1px solid var(--line);border-radius:20px;padding:26px;backdrop-filter:blur(10px);position:relative}
.scope.core{border-color:rgba(45,212,191,.55);box-shadow:0 22px 50px rgba(0,0,0,.45),0 0 34px rgba(14,149,148,.18)}
.scope .badge{position:absolute;top:-13px;inset-inline-start:22px;background:var(--teal);color:#fff;font-weight:800;font-size:13px;border-radius:999px;padding:2px 14px}
.scope h3{margin:4px 0 8px;font-size:21px}
.scope p{color:var(--muted);font-size:15.5px;margin:0 0 14px}
.scope ul{margin:0;padding:0;list-style:none}
.scope li{color:var(--muted);padding-inline-start:24px;position:relative;margin:8px 0;font-size:15.5px}
.scope li::before{content:'✓';position:absolute;inset-inline-start:0;color:var(--teal-l);font-weight:900}
.scope-cta{text-align:center;margin:26px 0 6px}
@media (max-width:860px){.scopes{grid-template-columns:1fr}}
table{border-collapse:collapse;width:100%;overflow-x:auto;display:block}td,th{border:1px solid var(--line);padding:8px 10px;color:var(--muted)}
code{background:rgba(14,149,148,.16);color:var(--teal-l);padding:1px 6px;border-radius:6px;direction:ltr;unicode-bidi:embed}
pre{background:rgba(3,8,16,.8);border:1px solid var(--line);color:#dbe7f5;padding:16px;border-radius:12px;overflow-x:auto;direction:ltr;text-align:left}
footer{border-top:1px solid var(--line);padding:28px 18px 42px;text-align:center;color:var(--muted2);font-weight:600}
img{max-width:100%;height:auto;border-radius:14px}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}"""

# Analytics: set GA_ID to the GA4 Measurement ID (G-XXXXXXXXXX) to activate.
# Until then nothing loads and click events are no-ops.
GA_ID = ""
ANALYTICS = """<script>
const GA_ID='""" + '""' + """';
window.dataLayer=window.dataLayer||[];
if(GA_ID){const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.appendChild(s);
 function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config',GA_ID);}
document.addEventListener('click',e=>{const el=e.target.closest('[data-track]');if(!el)return;
 if(typeof window.gtag==='function')window.gtag('event',el.dataset.track,{event_category:'conversion'});});
</script>"""
WA_LINKS = {"ar": "https://wa.me/201220224039?text=%D8%A3%D9%87%D9%84%D9%8B%D8%A7%20%D8%B9%D9%85%D8%B1%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B9%D8%B1%D9%81%20%D8%AA%D9%81%D8%A7%D8%B5%D9%8A%D9%84%20%D9%88%D9%83%D9%8A%D9%84%20%D8%A7%D9%84%D9%85%D8%A8%D9%8A%D8%B9%D8%A7%D8%AA", "en": "https://wa.me/201220224039?text=Hi%20Omar%2C%20I%27d%20like%20to%20know%20more%20about%20the%20AI%20sales%20agent"}
WA_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.4M12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.8 9.8 0 1 1 8.3 4.6m0-21.6C5.5.2.2 5.5.2 12c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.6A11.8 11.8 0 0 0 12 23.8c6.5 0 11.8-5.3 11.8-11.8S18.5.2 12 .2"/></svg>'


SCOPES = {
 "ar": ("نطاقات الشغل", "النطاق الأساسي", [
   ("رد على الرسائل", "رد فوري بالمصري على ماسنجر وإنستجرام.",
    ["رد فوري بالمصري من قاعدة معرفة معتمدة", "حدود أسعار ووعود واضحة — مفيش اختراع", "تصعيد لإنسان في الحالات الحساسة"]),
   ("رد وتأهيل", "كل اللي فات، زائد تأهيل وتسجيل.",
    ["كل نطاق الرد على الرسائل", "أسئلة تأهيل قصيرة للعميل", "تسجيل النتيجة في شيت أو CRM", "تنبيهات فورية للحالات المهمة"]),
   ("نظام كامل بالمتابعة", "النظام كامل، من أول رسالة لحد المتابعة.",
    ["كل نطاق الرد والتأهيل", "متابعة تلقائية للعملاء اللي مردّوش", "تقارير دورية عن المحادثات والتحويل", "تحسين مستمر لقاعدة المعرفة والردود"])]),
 "en": ("Engagement scopes", "Core scope", [
   ("Reply to messages", "Instant replies in Egyptian Arabic on Messenger and Instagram.",
    ["Instant Egyptian-Arabic replies from an approved knowledge base", "Clear price and promise limits — nothing invented", "Human escalation for sensitive cases"]),
   ("Reply & qualify", "Everything above, plus qualification and logging.",
    ["Everything in Reply to messages", "Short qualification questions for each lead", "Outcomes logged to a sheet or CRM", "Instant alerts for important cases"]),
   ("Full system with follow-up", "The complete system, from first message to follow-up.",
    ["Everything in Reply & qualify", "Automatic follow-up with leads who went quiet", "Regular reports on conversations and conversion", "Continuous improvement of the knowledge base and replies"])]),
}

def scopes_html(lang):
    title, badge, cards = SCOPES[lang]
    out = []
    for i, (h, p, items) in enumerate(cards):
        core = i == 1
        lis = "".join(f"<li>{esc(x)}</li>" for x in items)
        out.append(f'<div class="scope{" core" if core else ""}">'
                   + (f'<span class="badge">{esc(badge)}</span>' if core else "")
                   + f"<h3>{esc(h)}</h3><p>{esc(p)}</p><ul>{lis}</ul></div>")
    u = UI[lang]
    return (f"<h2>{esc(title)}</h2>"
            f'<div class="scopes">{"".join(out)}</div>'
            f'<div class="scope-cta"><a class="btn" data-track="book_call_click" '
            f'href="https://calendly.com/omar-work381/30min">{u["cta"]}</a>'
            f'<a class="btn wa" data-track="whatsapp_click" href="{WA_LINKS[lang]}" '
            f'target="_blank" rel="noopener">{WA_ICON}{u["wa"]}</a></div>')

urls = []  # (path, priority)

def esc(s): return html.escape(str(s), quote=True)
def clean(content):
    content = re.sub(r"<(script|iframe|style)[\s\S]*?</\1>", "", content or "", flags=re.I)
    return content

def page(lang, path, title, desc, body, jsonld, priority="0.8", kicker="", wrap=True, hero_html=None, footer_html=None, body_class=""):
    u = UI[lang]; other = "en" if lang == "ar" else "ar"
    alt_path = "/" + other + path[len(lang)+1:]
    url = BASE + path
    full_title = f"{title} | {u['brand']}"
    hero_block = hero_html if hero_html is not None else (
        '<section class="hero">\n<span class="kicker">' + esc(kicker or u['tagline']) + '</span>\n'
        '<h1>' + esc(title) + '</h1>\n<p class="lead">' + esc(desc) + '</p>\n</section>')
    body_attr = f' class="{body_class}"' if body_class else ""
    home_href = "/" if lang == "ar" else "/en/"
    footer_block = footer_html if footer_html is not None else (
        '<footer>© 2026 ' + u['brand'] + ' · <a href="' + BASE + '/">omarbuilds.tech</a></footer>')
    doc = f"""<!DOCTYPE html>
<html lang="{lang}" dir="{u['dir']}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(full_title)}</title>
<meta name="description" content="{esc(desc[:300])}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="ar" href="{BASE}/ar{path[len(lang)+1:]}">
<link rel="alternate" hreflang="en" href="{BASE}/en{path[len(lang)+1:]}">
<link rel="alternate" hreflang="x-default" href="{BASE}/ar{path[len(lang)+1:]}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Omar Badr — Automation">
<meta property="og:title" content="{esc(full_title)}">
<meta property="og:description" content="{esc(desc[:300])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/assets/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(full_title)}">
<meta name="twitter:description" content="{esc(desc[:300])}">
<meta name="twitter:image" content="{BASE}/assets/og-image.png">
<meta name="theme-color" content="#060D18">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
{ANALYTICS}
<style>{CSS}</style>
<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>
</head>
<body{body_attr}>
<header><div class="wrap"><div class="nav">
<a class="logo" href="{home_href}">Omar Badr</a>
<nav>
<a href="/{lang}/services/">{u['services']}</a><a href="/{lang}/projects/">{u['projects']}</a><a href="/{lang}/blog/">{u['blog']}</a><a class="lang" href="{alt_path}">{u['other']}</a><a class="btn sm" data-track="book_call_click" href="https://calendly.com/omar-work381/30min">{u['cta']}</a>
</nav>
</div></div></header>
<div class="wrap">
{hero_block}
<main>
{'<article>' if wrap else ''}{body}{'</article>' if wrap else ''}
<div class="cta"><h2>{u['cta_h']}</h2><p>{u['cta_p']}</p><a class="btn" data-track="book_call_click" href="https://calendly.com/omar-work381/30min">{u['cta']}</a><a class="btn wa" data-track="whatsapp_click" href="{WA_LINKS[lang]}" target="_blank" rel="noopener">{WA_ICON}{u['wa']}</a></div>
</main>
{footer_block}
</div>
</body>
</html>
"""
    out = ROOT / path.strip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(doc, encoding="utf-8")
    urls.append((path, priority))

def crumbs(lang, section, section_label, title):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": UI[lang]["home"], "item": BASE + "/"},
        {"@type": "ListItem", "position": 2, "name": section_label, "item": f"{BASE}/{lang}/{section}/"},
        {"@type": "ListItem", "position": 3, "name": title}]}

def chips(tags): return "".join(f'<span class="chip">{esc(t)}</span>' for t in tags)


# --- Projects portfolio listing (approved preview omarbuilds-projects-v2, 13 Dec 2026) ---
# id, category, title ar/en, outcome ar/en, tags, github
LISTING_PROJECTS = [
 ("ai-sales-agent","automation","وكيل مبيعات ذكاء اصطناعي لماسنجر وإنستجرام","AI Sales Agent for Messenger & Instagram",
  "بيرد على العملاء بالعربي المصري، بيأهلهم، ومبيقولش أسعار غير معتمدة — وبيحوّل لإنسان وقت اللزوم.",
  "Replies in Egyptian Arabic, qualifies leads, never quotes unapproved prices — hands off to a human when needed.",
  ["n8n","Groq","Messenger","Instagram"],""),
 ("auto-publisher","automation","نظام نشر تلقائي لفيسبوك وإنستجرام","Automated Publishing for Facebook & Instagram",
  "جدول Google Sheets بيتنفذ لوحده: فحص كل 5 دقائق، موافقة بشرية قبل النشر، وتنبيه تيليجرام.",
  "A Google Sheets schedule that runs itself: 5-minute checks, human approval before posting, Telegram alerts.",
  ["n8n","Google Sheets","Facebook","Instagram"],""),
 ("invoicing-app","automation","تطبيق الفواتير والمخزون","Invoicing & Inventory Desktop App",
  "فواتير ومخزون وتقارير مبيعات في نظام واحد، مع بوت تيليجرام مرافق.",
  "Invoicing, inventory and sales reports in one system, with a companion Telegram bot.",
  ["Python","CustomTkinter","Supabase","Telegram"],""),
 ("rfm-analysis","data","تحليل عملاء التجارة الإلكترونية (RFM)","RFM Customer Segmentation",
  "تقسيم عملاء متجر إلكتروني لشرائح استراتيجية حسب سلوك الشراء وتحديد الأعلى قيمة.",
  "Segmenting e-commerce customers by purchasing behaviour to identify the highest-value groups.",
  ["Power BI","Python","RFM"],""),
 ("adidas-sales","data","تحليل مبيعات أديداس","Adidas Sales Analysis",
  "تحليل شامل لبيانات المبيعات وتقارير متكاملة تدعم قرارات البيع.",
  "A comprehensive sales-data analysis with integrated reports that support selling decisions.",
  ["Power BI","EDA","Sales Analysis"],""),
 ("saudi-records","data","تحليل السجلات التجارية السعودية","Saudi Commercial Records Analysis",
  "قياس نمو المنشآت الجديدة وتوزيعها الجغرافي والقطاعي لتقييم مستويات الاستثمار.",
  "Tracking new-business growth, geographic distribution and sector diversity to gauge investment.",
  ["Power BI","KPI","Performance Analysis"],""),
 ("hendawe-analysis","data","تحليل بيانات مكتبة هنداوي","Hindawi Library Data Analysis",
  "جمع وتحليل بيانات أكثر من 3,444 كتاب مجاني وقانوني بـ Python.",
  "Scraping and analysing data from over 3,444 free, legal books with Python.",
  ["Python","Web Scraping","Data Analysis"],""),
 ("heart-disease-prediction","ml","التنبؤ بأمراض القلب (تعلم آلة)","Heart Disease Prediction (Machine Learning)",
  "مشروع متكامل لبناء وتدريب نموذج يتنبأ باحتمالية الإصابة بأمراض القلب.",
  "An end-to-end model that predicts the probability of heart disease.",
  ["Machine Learning","Python","Scikit-learn"],"https://github.com/Omar-b381/End-to-End-Machine-Learning-Predicting-Heart-Disease"),
 ("cancer-prediction","ml","التنبؤ بسرطان الثدي (تعلم آلة)","Breast Cancer Prediction (Machine Learning)",
  "تصنيف أورام الثدي حميد أو خبيث بدقة 98% بخوارزميات تعلم الآلة.",
  "Classifying breast tumours as malignant or benign with 98% accuracy.",
  ["Machine Learning","Python","SVM"],"https://github.com/Omar-b381/Cancer-Prediction-with-Python"),
 ("dubizzle-scraper","scraping","أداة جمع بيانات دوبيزل","Dubizzle Data Scraping Tool",
  "أداة Python وSelenium بتجمع بيانات إعلانات السيارات من دوبيزل تلقائيًا.",
  "A Python + Selenium tool that automatically collects car-listing data from Dubizzle.",
  ["Web Scraping","Python","Selenium"],"https://github.com/Omar-b381/dubizzle-scraper"),
 ("amazon-scraper","scraping","أداة جمع بيانات أمازون","Amazon Data Scraping Tool",
  "أداة تستخرج عنوان المنتج وسعره وتقييمه من صفحات نتائج بحث أمازون.",
  "Extracts product title, price and rating from Amazon search-result pages.",
  ["Web Scraping","Python","BeautifulSoup"],"https://github.com/Omar-b381/Extract_data_from_amazon"),
]

LISTING_UI = {
 "ar": dict(eyebrow="البورتفوليو", h1='شغل حقيقي، <span class="grad">أنظمة شغالة.</span>',
   lead="11 مشروع بين أتمتة ذكاء اصطناعي وتحليل بيانات وتعلم آلة وجمع بيانات — أنظمة حقيقية شغالة فعليًا، ودراسات حالة كاملة لكل مشروع.",
   proof=[("11","مشروع منشور وموثّق"),("56","عقدة في ورك فلو وكيل المبيعات"),("49","عنصر في ورك فلو الناشر التلقائي")],
   featured="المشروع الرائد", case="دراسة الحالة", allwork="كل المشاريع", metric="عقدة n8n شغالة فعليًا",
   cats=[("all","الكل"),("automation","أتمتة"),("data","تحليل بيانات"),("ml","تعلم آلة"),("scraping","جمع بيانات")],
   catlabel={"automation":"أتمتة ذكاء اصطناعي","data":"تحليل بيانات","ml":"تعلم آلة","scraping":"جمع بيانات"},
   psr=[("المشكلة","رسائل العملاء بتوصل في أي وقت، والرد المتأخر بيضيّع مبيعات — وبوت يقول سعر غلط أخطر من التأخير."),
        ("النظام","ورك فلو n8n من 56 عقدة بيرد بالعربي المصري من قاعدة معرفة معتمدة وبيأهل العميل بأسئلة قصيرة."),
        ("النتيجة","رد فوري وتأهيل منظم، من غير أسعار أو وعود مخترعة، وتصعيد لإنسان في الحالات الحساسة.")],
   layers=[("LAYER 01","Messenger + Instagram","رسائل العملاء بتوصل هنا"),("LAYER 02","وكيل مبيعات بالعربي المصري","بيرد، يأهل العميل، ومبيقولش أسعار غير معتمدة"),("LAYER 03","نقطة مراجعة بشرية","تصعيد لإنسان وقت اللزوم — إنت دايمًا في الصورة")],
   live="نظام شغال فعليًا — وكيل المبيعات"),
 "en": dict(eyebrow="Portfolio", h1='Real work. <span class="grad">Live systems.</span>',
   lead="11 projects across AI automation, data analysis, machine learning and web scraping — real systems running in production, each with a full case study.",
   proof=[("11","published, documented projects"),("56","nodes in the sales-agent workflow"),("49","nodes in the auto-publisher workflow")],
   featured="Flagship project", case="Case study", allwork="All projects", metric="live n8n nodes",
   cats=[("all","All"),("automation","Automation"),("data","Data Analysis"),("ml","Machine Learning"),("scraping","Scraping")],
   catlabel={"automation":"AI Automation","data":"Data Analysis","ml":"Machine Learning","scraping":"Web Scraping"},
   psr=[("The problem","Customer messages arrive at any hour and slow replies lose sales — while a bot quoting a wrong price is worse than a delay."),
        ("The system","A 56-node n8n workflow replies in Egyptian Arabic from an approved knowledge base and qualifies leads with short questions."),
        ("The result","Instant replies and structured qualification, no invented prices or promises, human escalation for sensitive cases.")],
   layers=[("LAYER 01","Messenger + Instagram","Customer messages land here"),("LAYER 02","Sales agent in Egyptian Arabic","Replies, qualifies, never quotes unapproved prices"),("LAYER 03","Human checkpoint","Escalates to a human when needed — you stay in the loop")],
   live="A live system — the sales agent"),
}

PROJECTS_CSS = """
body.projects .wrap{max-width:1140px}
body.projects .hero{margin-top:0;background:none;border:none;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;padding:72px 0 8px;text-align:center}
body.projects .hero h1{font-size:clamp(42px,7vw,76px);line-height:1.2;margin:24px 0 14px;letter-spacing:-.01em}
body.projects .hero .lead{margin:0 auto;max-width:44em}
.grad{background:linear-gradient(92deg,#FF8A50,var(--orange));-webkit-background-clip:text;background-clip:text;color:transparent}
html[dir=rtl] .proof b{text-align:right}
.proof{display:grid;grid-template-columns:repeat(3,1fr);margin:44px 0 10px;background:linear-gradient(160deg,rgba(255,255,255,.05),var(--glass));border:1px solid var(--line);border-radius:20px;backdrop-filter:blur(10px);overflow:hidden}
.proof div{padding:22px 26px;text-align:start}
.proof div+div{border-inline-start:1px solid var(--line)}
.proof b{direction:ltr;unicode-bidi:isolate;display:block;font-size:38px;line-height:1.15;color:#fff;font-weight:900}
.proof b i{color:var(--orange);font-style:normal}
.proof span{color:var(--muted2);font-weight:600;font-size:15px}
.sec-label{display:flex;align-items:center;gap:14px;margin:52px 0 20px;color:var(--teal-l);font-weight:800;font-size:16px;letter-spacing:.02em}
.sec-label::after{content:'';flex:1;height:1px;background:var(--line)}
.flagship{display:grid;grid-template-columns:1.15fr .85fr;gap:36px;align-items:center;background:linear-gradient(160deg,rgba(45,212,191,.12),var(--glass) 48%,rgba(6,13,24,.7));border:1px solid rgba(45,212,191,.32);border-radius:26px;box-shadow:0 34px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(12px);padding:42px}
.flagship h2{font-size:clamp(28px,3.6vw,40px);line-height:1.35;color:#fff;margin:10px 0 18px;font-weight:900}
.cat{color:var(--teal-l);font-weight:800;font-size:14px;letter-spacing:.04em}
.psr{margin:0 0 20px;padding:0;list-style:none}
.psr li{color:var(--muted);margin:10px 0;padding-inline-start:18px;border-inline-start:2px solid rgba(45,212,191,.4)}
.psr b{color:#fff}
.tags{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 24px}
.tag{background:rgba(14,149,148,.12);color:var(--teal-l);border:1px solid rgba(45,212,191,.3);border-radius:999px;padding:2px 14px;font-size:14px;font-weight:700}
.metric{display:flex;align-items:baseline;gap:12px;margin-bottom:6px}
.metric b{direction:ltr;unicode-bidi:embed;font-size:64px;line-height:1;color:#fff;font-weight:900}
.metric b i{color:var(--orange);font-style:normal}
.metric span{color:var(--muted2);font-weight:700}
.layers{perspective:900px}
.layers .live{color:var(--teal-l);font-weight:800;font-size:14px;margin-bottom:16px;text-align:center;letter-spacing:.05em}
.layer{background:linear-gradient(160deg,rgba(45,212,191,.14),rgba(16,36,62,.75));border:1px solid rgba(45,212,191,.35);border-radius:16px;padding:16px 20px;margin:14px 0;transform:rotateX(8deg) rotateY(-6deg);box-shadow:0 22px 44px rgba(0,0,0,.45);position:relative}
html[dir=rtl] .layer{transform:rotateX(8deg) rotateY(6deg)}
.layer:nth-child(3){margin-inline-start:26px}.layer:nth-child(4){margin-inline-start:52px}
.layer small{display:block;color:var(--teal-l);font-weight:800;letter-spacing:.14em;font-size:11px}
.layer b{color:#fff;font-size:18px}
.layer p{margin:2px 0 0;color:var(--muted2);font-size:14.5px;line-height:1.6}
.layer .dot{position:absolute;inset-inline-end:18px;top:22px;width:10px;height:10px;border-radius:50%;background:var(--teal-l);box-shadow:0 0 14px var(--teal-l)}
.layer.hot .dot{background:var(--orange);box-shadow:0 0 14px var(--orange)}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:22px}
.filters{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 26px}
.fchip{font:inherit;font-weight:700;font-size:15px;color:var(--muted);background:var(--glass2);border:1px solid var(--line);border-radius:999px;padding:8px 20px;cursor:pointer;transition:all .2s}
.fchip:hover{color:#fff;border-color:rgba(45,212,191,.5)}
.fchip[aria-pressed=true]{background:var(--teal);border-color:var(--teal);color:#fff;box-shadow:0 8px 24px rgba(14,149,148,.35)}
.fchip .n{opacity:.75;font-size:13px;margin-inline-start:6px}
.fchip:focus-visible{outline:2px solid var(--teal-l);outline-offset:2px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
body.projects .card{display:flex;flex-direction:column;margin:0;padding:26px;transition:all .25s}
body.projects .card:hover{transform:translateY(-4px);box-shadow:0 26px 54px rgba(0,0,0,.45)}
.card .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.card .idx{color:var(--muted2);font-weight:900;font-size:15px;letter-spacing:.08em}
body.projects .card h3{margin:0 0 10px;font-size:21px;line-height:1.45}
.card h3 a{color:#fff}.card h3 a:hover{color:var(--teal-l);text-decoration:none}
body.projects .card p{margin:0;font-size:15.5px;flex:1}
body.projects .card .tags{margin:18px 0 20px}
.card .links{display:flex;gap:18px;align-items:center;border-top:1px solid var(--line);padding-top:16px;font-weight:800}
.card .links a{color:#fff}.card .links a:hover{color:var(--teal-l);text-decoration:none}
.card .links a.gh{color:var(--muted2);font-weight:700}
.arrow{display:inline-block;transition:transform .2s}
html[dir=rtl] .arrow{transform:scaleX(-1)}
.card:hover .arrow{transform:translateX(4px)}html[dir=rtl] .card:hover .arrow{transform:scaleX(-1) translateX(4px)}
[hidden]{display:none!important}
.fadein{animation:fade .45s ease both}
@keyframes fade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (max-width:960px){.grid{grid-template-columns:repeat(2,1fr)}.flagship{grid-template-columns:1fr;padding:32px 26px}}
@media (max-width:640px){.grid,.duo,.proof{grid-template-columns:1fr}.proof div+div{border-inline-start:none;border-top:1px solid var(--line)}
 .filters{flex-wrap:nowrap;overflow-x:auto;padding-bottom:8px;scrollbar-width:none}.filters::-webkit-scrollbar{display:none}.fchip{white-space:nowrap}
 body.projects .wrap{padding:0 16px}body.projects .nav{flex-wrap:nowrap;justify-content:space-between;min-height:60px;padding:6px 0;gap:8px}
 body.projects .logo{font-size:18px}body.projects nav{gap:8px;flex-wrap:nowrap}
 body.projects nav a:not(.lang):not(.btn){display:none}
 body.projects nav a.lang{padding:5px 10px;font-size:13.5px}
 body.projects .btn.sm{padding:8px 13px;font-size:13.5px;white-space:nowrap}
 body.projects .hero{padding-top:44px}.layer:nth-child(3){margin-inline-start:14px}.layer:nth-child(4){margin-inline-start:28px}}
"""

PROJECTS_JS = """
const chips=[...document.querySelectorAll('.fchip')];
const items=[...document.querySelectorAll('[data-cat]')];
chips.forEach(c=>c.addEventListener('click',()=>{
  chips.forEach(x=>x.setAttribute('aria-pressed',x===c?'true':'false'));
  const f=c.dataset.filter;
  items.forEach(el=>{
    const show=f==='all'||el.dataset.cat===f;
    el.hidden=!show;
    if(show){el.classList.remove('fadein');void el.offsetWidth;el.classList.add('fadein');}
  });
}));
"""

def listing_tags(tags):
    return '<div class="tags">' + "".join(f'<span class="tag">{esc(t)}</span>' for t in tags) + "</div>"

def listing_card(lang, i, p):
    u = LISTING_UI[lang]
    title = p[2] if lang == "ar" else p[3]
    out = p[4] if lang == "ar" else p[5]
    gh = f'<a class="gh" href="{p[7]}" target="_blank" rel="noopener">GitHub ↗</a>' if p[7] else ""
    return (f'<div class="card" data-cat="{p[1]}">'
            f'<div class="top"><span class="cat">{u["catlabel"][p[1]]}</span><span class="idx">{i:02d}</span></div>'
            f'<h3><a href="/{lang}/projects/{p[0]}/">{esc(title)}</a></h3><p>{esc(out)}</p>'
            f'{listing_tags(p[6])}'
            f'<div class="links"><a href="/{lang}/projects/{p[0]}/">{u["case"]} <span class="arrow">→</span></a>{gh}</div></div>')

def projects_listing(lang):
    u = LISTING_UI[lang]
    counts = {c: sum(1 for p in LISTING_PROJECTS if p[1] == c) for c, _ in u["cats"]}
    counts["all"] = len(LISTING_PROJECTS)
    chips = "".join(
        f'<button class="fchip" data-filter="{c}" aria-pressed="{"true" if c == "all" else "false"}">{label}<span class="n">{counts[c]}</span></button>'
        for c, label in u["cats"])
    proof = "".join(f'<div><b>{n}<i>.</i></b><span>{esc(s)}</span></div>' for n, s in u["proof"])
    psr = "".join(f'<li><b>{esc(h)}:</b> {esc(t)}</li>' for h, t in u["psr"])
    layers = "".join(
        f'<div class="layer{" hot" if i == 1 else ""}"><span class="dot"></span><small>{a}</small><b>{esc(b)}</b><p>{esc(c)}</p></div>'
        for i, (a, b, c) in enumerate(u["layers"]))
    flag = LISTING_PROJECTS[0]
    ftitle = flag[2] if lang == "ar" else flag[3]
    hero = (f'<section class="hero"><span class="kicker">{u["eyebrow"]}</span>'
            f'<h1>{u["h1"]}</h1><p class="lead">{esc(u["lead"])}</p>'
            f'<div class="proof">{proof}</div></section>')
    body = (f'<style>{PROJECTS_CSS}</style>'
            f'<div class="sec-label">{u["featured"]}</div>'
            f'<section class="flagship" data-cat="automation"><div>'
            f'<span class="cat">{u["catlabel"]["automation"]}</span><h2>{esc(ftitle)}</h2>'
            f'<div class="metric"><b>56<i>.</i></b><span>{u["metric"]}</span></div>'
            f'<ul class="psr">{psr}</ul>{listing_tags(flag[6])}'
            f'<a class="btn" href="/{lang}/projects/ai-sales-agent/">{u["case"]} <span class="arrow">→</span></a></div>'
            f'<div class="layers"><div class="live">{u["live"]}</div>{layers}</div></section>'
            f'<div class="duo">{"".join(listing_card(lang, i + 1, LISTING_PROJECTS[i]) for i in (1, 2))}</div>'
            f'<div class="sec-label">{u["allwork"]}</div>'
            f'<div class="filters" role="group" aria-label="filter">{chips}</div>'
            f'<section class="grid">{"".join(listing_card(lang, i + 1, p) for i, p in enumerate(LISTING_PROJECTS))}</section>'
            f'<script>{PROJECTS_JS}</script>')
    g = UI[lang]
    footer = (f'<footer>© 2026 {g["brand"]} · <a href="{BASE}/">omarbuilds.tech</a> · '
              f'<a href="/{lang}/services/">{g["services"]}</a> · <a href="/{lang}/projects/">{g["projects"]}</a> · '
              f'<a href="/{lang}/blog/">{g["blog"]}</a></footer>')
    return hero, body, footer

for lang in ("ar", "en"):
    u = UI[lang]
    # listings
    _hero, _body, _footer = projects_listing(lang)
    page(lang, f"/{lang}/projects/", u["projects_h"], u["projects_d"],
         _body,
         {"@context": "https://schema.org", "@type": "CollectionPage", "name": u["projects_h"], "url": f"{BASE}/{lang}/projects/"}, "0.9", wrap=False,
         hero_html=_hero, footer_html=_footer, body_class="projects")
    cards = "".join(f'<div class="card"><h2><a href="/{lang}/blog/{p["id"]}/">{esc(p["title"][lang])}</a></h2><p class="meta">{esc(p["date"][lang])} · {esc(p["readTime"][lang])}</p><p>{esc(p["excerpt"][lang])}</p>{chips(p["tags"][lang])}</div>' for p in posts)
    page(lang, f"/{lang}/blog/", u["blog_h"], u["blog_d"],
         cards,
         {"@context": "https://schema.org", "@type": "Blog", "name": u["blog_h"], "url": f"{BASE}/{lang}/blog/"}, "0.9", wrap=False)
    cards = "".join(f'<div class="card"><h2><a href="/{lang}/services/{s["id"]}/">{esc(s["title"][lang])}</a></h2><p>{esc(s["desc"][lang])}</p></div>' for s in services)
    page(lang, f"/{lang}/services/", u["services_h"], u["services_d"],
         cards,
         {"@context": "https://schema.org", "@type": "CollectionPage", "name": u["services_h"], "url": f"{BASE}/{lang}/services/"}, "0.9", wrap=False)
    # project pages
    for p in projects:
        det = p["details"][lang]
        rel = "".join(f'<li><a href="/{lang}/projects/{q["id"]}/">{esc(q["title"][lang])}</a></li>' for q in projects if q["id"] != p["id"])[:0]
        rel_items = [q for q in projects if q["id"] != p["id"]][:4]
        rel = "".join(f'<li><a href="/{lang}/projects/{q["id"]}/">{esc(q["title"][lang])}</a></li>' for q in rel_items)
        wf = {"ai-sales-agent": ("/assets/ai-sales-agent-workflow.png",
                                 "مخطط ورك فلو وكيل المبيعات الحقيقي في n8n — 56 عقدة" if lang == "ar" else "The real n8n workflow behind the sales agent — 56 nodes",
                                 ["رسالة", "الوكيل يرد", "تسجيل", "تحويل لإنسان"] if lang == "ar" else ["Message", "Agent replies", "Logged", "Human handoff"]),
              "auto-publisher": ("/assets/auto-publisher-workflow.png",
                                 "مخطط ورك فلو نظام النشر التلقائي الحقيقي في n8n — 49 عنصر" if lang == "ar" else "The real n8n workflow behind the auto-publisher — 49 nodes",
                                 ["جدول", "فحص", "موافقة بشرية", "نشر"] if lang == "ar" else ["Sheet", "Check", "Human approval", "Publish"])}
        wf_html = ""
        if p["id"] in wf:
            src, cap, steps = wf[p["id"]]
            arrow = "←" if lang == "ar" else "→"
            strip = f'<span class="farrow" aria-hidden="true">{arrow}</span>'.join(
                f'<span class="fpill">{esc(st)}</span>' for st in steps)
            hint = "دوس على الصورة لعرضها بالحجم الكامل" if lang == "ar" else "Click to view full size"
            wf_html = (f'<div class="flowstrip">{strip}</div>'
                       f'<figure class="workflow"><a href="{src}" target="_blank" rel="noopener">'
                       f'<img src="{src}" alt="{esc(cap)}" loading="lazy"></a>'
                       f'<figcaption>{esc(cap)}<br><span class="hint">{hint}</span></figcaption></figure>')
        body = (f'<p class="lead">{esc(det.get("subtitle") or p["description"][lang])}</p>'
                f'<p>{chips(p["tags"][lang] if isinstance(p["tags"], dict) else p["tags"])}</p>'
                f'{wf_html}'
                f'{clean(det.get("content",""))}'
                f'<h2>{u["related_p"]}</h2><ul>{rel}</ul>')
        page(lang, f"/{lang}/projects/{p['id']}/", p["title"][lang], p["description"][lang], body,
             {"@context": "https://schema.org", "@graph": [
                 {"@type": "CreativeWork", "name": p["title"][lang], "description": p["description"][lang],
                  "url": f"{BASE}/{lang}/projects/{p['id']}/", "author": {"@type": "Person", "name": "Omar Badr", "url": BASE + "/"}},
                 crumbs(lang, "projects", u["projects"], p["title"][lang])]}, kicker=u["projects"])
    # post pages
    for p in posts:
        rel_items = [q for q in posts if q["id"] != p["id"]][:4]
        rel = "".join(f'<li><a href="/{lang}/blog/{q["id"]}/">{esc(q["title"][lang])}</a></li>' for q in rel_items)
        body = (f'<p class="meta">{esc(p["date"][lang])} · {esc(p["readTime"][lang])}</p>'
                f'<p>{chips(p["tags"][lang])}</p>{clean(p["content"][lang])}'
                f'<h2>{u["related_b"]}</h2><ul>{rel}</ul>')
        page(lang, f"/{lang}/blog/{p['id']}/", p["title"][lang], p["excerpt"][lang], body,
             {"@context": "https://schema.org", "@graph": [
                 {"@type": "Article", "headline": p["title"][lang], "description": p["excerpt"][lang],
                  "url": f"{BASE}/{lang}/blog/{p['id']}/", "inLanguage": lang,
                  "author": {"@type": "Person", "name": "Omar Badr", "url": BASE + "/"},
                  "image": BASE + "/assets/og-image.png"},
                 crumbs(lang, "blog", u["blog"], p["title"][lang])]}, kicker=u["blog"])
    # service pages
    for s in services:
        outs = "".join(f"<li>{esc(o)}</li>" for o in s["outcomes"][lang])
        body = (''
                f'<h2>{u["outcomes"]}</h2><ul>{outs}</ul>'
                + (scopes_html(lang) if s["id"] == "ai-automation" else ""))
        page(lang, f"/{lang}/services/{s['id']}/", s["title"][lang], s["desc"][lang], body,
             {"@context": "https://schema.org", "@graph": [
                 {"@type": "Service", "name": s["title"][lang], "description": s["desc"][lang],
                  "url": f"{BASE}/{lang}/services/{s['id']}/",
                  "provider": {"@type": "Person", "name": "Omar Badr", "url": BASE + "/"}},
                 crumbs(lang, "services", u["services"], s["title"][lang])]}, "0.9", kicker=u["services"])

# sitemap with hreflang alternates
def alt_links(path):
    rest = path[3:]
    return (f'<xhtml:link rel="alternate" hreflang="ar" href="{BASE}/ar{rest}"/>'
            f'<xhtml:link rel="alternate" hreflang="en" href="{BASE}/en{rest}"/>'
            f'<xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/ar{rest}"/>')

home_alt = (f'<xhtml:link rel="alternate" hreflang="ar" href="{BASE}/"/>'
            f'<xhtml:link rel="alternate" hreflang="en" href="{BASE}/en/"/>'
            f'<xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/"/>')
entries = [f'  <url><loc>{BASE}/</loc>{home_alt}<lastmod>{TODAY}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>',
           f'  <url><loc>{BASE}/en/</loc>{home_alt}<lastmod>{TODAY}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>']
for path, pr in sorted(urls):
    entries.append(f'  <url><loc>{BASE}{path}</loc>{alt_links(path)}<lastmod>{TODAY}</lastmod><changefreq>monthly</changefreq><priority>{pr}</priority></url>')
sitemap = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
           + "\n".join(entries) + "\n</urlset>\n")
(ROOT / "sitemap.xml").write_text(sitemap, encoding="utf-8")
print(f"generated {len(urls)} pages, sitemap {len(entries)} urls")
