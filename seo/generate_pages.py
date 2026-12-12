#!/usr/bin/env python3
"""Generate static SEO pages (ar/en) for projects, blog posts and services
from the DATA embedded in index.html, plus a full sitemap with hreflang.
Re-run after content changes: python3 seo/generate_pages.py
"""
import json, re, html, pathlib, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://omarbuilds.tech"
TODAY = datetime.date.today().isoformat()

h = (ROOT / "index.html").read_text(encoding="utf-8")
start = h.index("{", h.index("var DATA"))
depth = 0; instr = False; esc = False
for i in range(start, len(h)):
    c = h[i]
    if instr:
        if esc: esc = False
        elif c == "\\": esc = True
        elif c == '"': instr = False
    else:
        if c == '"': instr = True
        elif c == "{": depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                DATA = json.loads(h[start:i+1]); break

# Flagship automation work + invoicing app (real systems, proof-only copy)
EXTRA_PROJECTS = [
    {"id": "ai-sales-agent",
     "title": {"ar": "وكيل مبيعات ذكاء اصطناعي لماسنجر وإنستجرام", "en": "AI Sales Agent for Messenger & Instagram"},
     "description": {"ar": "وكيل مبيعات بيرد على عملاء ماسنجر وإنستجرام بالعربي المصري، بيأهل العميل، ومبيقولش أسعار غير معتمدة، وبيحوّل لإنسان وقت اللزوم — ورك فلو n8n من 59 عنصر شغال فعليًا.",
                     "en": "A sales agent that replies to Messenger and Instagram customers in Egyptian Arabic, qualifies leads, never quotes unapproved prices, and hands off to a human when needed — a live 59-node n8n workflow."},
     "tags": {"ar": ["n8n", "شات بوت", "أتمتة مبيعات"], "en": ["n8n", "Chatbot", "Sales Automation"]},
     "details": {"ar": {"subtitle": "رد فوري وتأهيل عملاء على مدار الساعة، بحدود واضحة وتصعيد لإنسان.",
                        "content": "<h2>المشكلة</h2><p>رسائل العملاء بتوصل في أي وقت، والرد المتأخر بيضيّع مبيعات. وفي نفس الوقت، بوت يقول سعر غلط أو يوعد بحاجة مش موجودة أخطر من التأخير.</p><h2>الحل</h2><p>ورك فلو n8n من 59 عنصر بيستقبل رسائل ماسنجر وإنستجرام، وبيرد بالعربي المصري من قاعدة معرفة معتمدة، وبيأهل العميل بأسئلة قصيرة، وبيسجل النتيجة، وبيبعت تنبيه تيليجرام. الأسعار غير المعتمدة ممنوعة في التعليمات، وأي طلب خصم أو حالة حساسة بتتصعّد لإنسان فورًا.</p><h2>النتيجة</h2><p>رد فوري وتأهيل منظم من غير ما العميل يحس إنه بيكلم روبوت، ومن غير وعود أو أسعار مخترعة.</p>"},
                 "en": {"subtitle": "Instant replies and lead qualification around the clock, with clear limits and human handoff.",
                        "content": "<h2>The problem</h2><p>Customer messages arrive at any hour, and slow replies lose sales. At the same time, a bot quoting a wrong price or promising something that does not exist is worse than a delay.</p><h2>The solution</h2><p>A 59-node n8n workflow receives Messenger and Instagram messages, replies in Egyptian Arabic from an approved knowledge base, qualifies the lead with short questions, logs the outcome, and sends a Telegram alert. Unapproved prices are banned in its instructions, and any discount request or sensitive case escalates to a human immediately.</p><h2>The result</h2><p>Instant replies and structured qualification, with no invented prices or promises.</p>"}}},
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
        "contact": "تواصل معي", "cta": "احجز مكالمة تعارف 20 دقيقة", "other": "English",
        "projects_h": "مشاريع عمر بدر", "projects_d": "مشاريع أتمتة ذكاء اصطناعي وتحليل بيانات وتعلم آلة — أنظمة حقيقية شغالة ودراسات حالة كاملة.",
        "blog_h": "مدونة البيانات والذكاء الاصطناعي", "blog_d": "مقالات وشروحات تقنية مبسطة في تحليل البيانات وSQL وتعلم الآلة.",
        "services_h": "خدمات عمر بدر", "services_d": "أتمتة ذكاء اصطناعي أولًا، وبعدها تحليل البيانات ولوحات Power BI ونماذج تعلم الآلة.",
        "more": "اقرأ المزيد", "related_p": "مشاريع تانية", "related_b": "مقالات تانية",
        "cta_h": "عايز نظام يشتغل عنك؟", "cta_p": "احجز مكالمة تعارف 20 دقيقة ونتكلم عن شغلك وإيه اللي يستاهل يتأتمت.",
        "outcomes": "اللي هتستلمه", "brand": "عمر بدر — أتمتة"},
 "en": {"dir": "ltr", "home": "Home", "projects": "Projects", "blog": "Blog", "services": "Services",
        "contact": "Contact", "cta": "Book a 20-minute intro call", "other": "العربية",
        "projects_h": "Omar Badr Projects", "projects_d": "AI automation, data analysis and machine learning projects — real running systems and full case studies.",
        "blog_h": "Data & AI Blog", "blog_d": "Practical articles and tutorials on data analysis, SQL and machine learning.",
        "services_h": "Omar Badr Services", "services_d": "AI automation first, then data analysis, Power BI dashboards and machine learning models.",
        "more": "Read more", "related_p": "More projects", "related_b": "More articles",
        "cta_h": "Want a system that works for you?", "cta_p": "Book a 20-minute intro call and let's talk about your work and what is worth automating.",
        "outcomes": "What you get", "brand": "Omar Badr — Automation"},
}

CSS = """*{box-sizing:border-box}body{margin:0;font-family:Cairo,Rubik,system-ui,sans-serif;background:#0b1a2e;color:#e8eef5;line-height:1.9}
a{color:#2dd4bf;text-decoration:none}a:hover{text-decoration:underline}
header{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;padding:18px 24px;background:#10243E;border-bottom:3px solid #0E9594}
.logo{font-weight:900;color:#fff;font-size:20px}.logo b{color:#FF6B2C}
nav{display:flex;gap:18px;flex-wrap:wrap}nav a{color:#cfe0ef;font-weight:700}
main{max-width:860px;margin:0 auto;padding:36px 22px 60px}
h1{font-size:34px;line-height:1.4;color:#fff}h2{color:#fff;margin-top:34px}h3{color:#e8eef5}
.lead{font-size:19px;color:#b9cbdd}.meta{color:#8fa8bf;font-size:15px}
.chip{display:inline-block;background:#14304f;color:#7fe3dc;border:1px solid #0E9594;border-radius:999px;padding:2px 12px;margin:2px;font-size:14px}
.card{background:#10243E;border:1px solid #1d3d63;border-radius:14px;padding:20px;margin:16px 0}
.card h2,.card h3{margin-top:0}.card p{color:#b9cbdd}
.cta{background:linear-gradient(135deg,#10243E,#0d3b4c);border:1px solid #0E9594;border-radius:16px;padding:26px;margin-top:44px;text-align:center}
.btn{display:inline-block;background:#FF6B2C;color:#fff;font-weight:800;border-radius:10px;padding:12px 26px;margin-top:10px}
table{border-collapse:collapse;width:100%;overflow-x:auto;display:block}td,th{border:1px solid #1d3d63;padding:8px 10px}
code{background:#14304f;padding:1px 6px;border-radius:6px;direction:ltr;unicode-bidi:embed}
pre{background:#0a1626;padding:16px;border-radius:10px;overflow-x:auto;direction:ltr;text-align:left}
footer{padding:24px;text-align:center;color:#8fa8bf;border-top:1px solid #1d3d63}
img{max-width:100%;height:auto}"""

urls = []  # (path, priority)

def esc(s): return html.escape(str(s), quote=True)
def clean(content):
    content = re.sub(r"<(script|iframe|style)[\s\S]*?</\1>", "", content or "", flags=re.I)
    return content

def page(lang, path, title, desc, body, jsonld, priority="0.8"):
    u = UI[lang]; other = "en" if lang == "ar" else "ar"
    alt_path = "/" + other + path[len(lang)+1:]
    url = BASE + path
    full_title = f"{title} | {u['brand']}"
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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&family=Rubik:wght@400;700;900&display=swap" rel="stylesheet">
<style>{CSS}</style>
<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>
</head>
<body>
<header>
<a class="logo" href="/">OMAR <b>BADR</b> · AUTOMATION</a>
<nav>
<a href="/">{u['home']}</a><a href="/{lang}/services/">{u['services']}</a><a href="/{lang}/projects/">{u['projects']}</a><a href="/{lang}/blog/">{u['blog']}</a><a href="/#contact">{u['contact']}</a><a href="{alt_path}">{u['other']}</a>
</nav>
</header>
<main>
{body}
<div class="cta"><h2>{u['cta_h']}</h2><p>{u['cta_p']}</p><a class="btn" href="/#contact">{u['cta']}</a></div>
</main>
<footer>© 2026 {u['brand']} · <a href="{BASE}/">omarbuilds.tech</a></footer>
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

for lang in ("ar", "en"):
    u = UI[lang]
    # listings
    cards = "".join(f'<div class="card"><h2><a href="/{lang}/projects/{p["id"]}/">{esc(p["title"][lang])}</a></h2><p>{esc(p["description"][lang])}</p>{chips(p["tags"][lang] if isinstance(p["tags"], dict) else p["tags"])}</div>' for p in projects)
    page(lang, f"/{lang}/projects/", u["projects_h"], u["projects_d"],
         f'<h1>{u["projects_h"]}</h1><p class="lead">{u["projects_d"]}</p>{cards}',
         {"@context": "https://schema.org", "@type": "CollectionPage", "name": u["projects_h"], "url": f"{BASE}/{lang}/projects/"}, "0.9")
    cards = "".join(f'<div class="card"><h2><a href="/{lang}/blog/{p["id"]}/">{esc(p["title"][lang])}</a></h2><p class="meta">{esc(p["date"][lang])} · {esc(p["readTime"][lang])}</p><p>{esc(p["excerpt"][lang])}</p>{chips(p["tags"][lang])}</div>' for p in posts)
    page(lang, f"/{lang}/blog/", u["blog_h"], u["blog_d"],
         f'<h1>{u["blog_h"]}</h1><p class="lead">{u["blog_d"]}</p>{cards}',
         {"@context": "https://schema.org", "@type": "Blog", "name": u["blog_h"], "url": f"{BASE}/{lang}/blog/"}, "0.9")
    cards = "".join(f'<div class="card"><h2><a href="/{lang}/services/{s["id"]}/">{esc(s["title"][lang])}</a></h2><p>{esc(s["desc"][lang])}</p></div>' for s in services)
    page(lang, f"/{lang}/services/", u["services_h"], u["services_d"],
         f'<h1>{u["services_h"]}</h1><p class="lead">{u["services_d"]}</p>{cards}',
         {"@context": "https://schema.org", "@type": "CollectionPage", "name": u["services_h"], "url": f"{BASE}/{lang}/services/"}, "0.9")
    # project pages
    for p in projects:
        det = p["details"][lang]
        rel = "".join(f'<li><a href="/{lang}/projects/{q["id"]}/">{esc(q["title"][lang])}</a></li>' for q in projects if q["id"] != p["id"])[:0]
        rel_items = [q for q in projects if q["id"] != p["id"]][:4]
        rel = "".join(f'<li><a href="/{lang}/projects/{q["id"]}/">{esc(q["title"][lang])}</a></li>' for q in rel_items)
        body = (f'<h1>{esc(p["title"][lang])}</h1><p class="lead">{esc(det.get("subtitle") or p["description"][lang])}</p>'
                f'<p>{chips(p["tags"][lang] if isinstance(p["tags"], dict) else p["tags"])}</p>'
                f'{clean(det.get("content",""))}'
                f'<h2>{u["related_p"]}</h2><ul>{rel}</ul>')
        page(lang, f"/{lang}/projects/{p['id']}/", p["title"][lang], p["description"][lang], body,
             {"@context": "https://schema.org", "@graph": [
                 {"@type": "CreativeWork", "name": p["title"][lang], "description": p["description"][lang],
                  "url": f"{BASE}/{lang}/projects/{p['id']}/", "author": {"@type": "Person", "name": "Omar Badr", "url": BASE + "/"}},
                 crumbs(lang, "projects", u["projects"], p["title"][lang])]})
    # post pages
    for p in posts:
        rel_items = [q for q in posts if q["id"] != p["id"]][:4]
        rel = "".join(f'<li><a href="/{lang}/blog/{q["id"]}/">{esc(q["title"][lang])}</a></li>' for q in rel_items)
        body = (f'<h1>{esc(p["title"][lang])}</h1><p class="meta">{esc(p["date"][lang])} · {esc(p["readTime"][lang])}</p>'
                f'<p>{chips(p["tags"][lang])}</p>{clean(p["content"][lang])}'
                f'<h2>{u["related_b"]}</h2><ul>{rel}</ul>')
        page(lang, f"/{lang}/blog/{p['id']}/", p["title"][lang], p["excerpt"][lang], body,
             {"@context": "https://schema.org", "@graph": [
                 {"@type": "Article", "headline": p["title"][lang], "description": p["excerpt"][lang],
                  "url": f"{BASE}/{lang}/blog/{p['id']}/", "inLanguage": lang,
                  "author": {"@type": "Person", "name": "Omar Badr", "url": BASE + "/"},
                  "image": BASE + "/assets/og-image.png"},
                 crumbs(lang, "blog", u["blog"], p["title"][lang])]})
    # service pages
    for s in services:
        outs = "".join(f"<li>{esc(o)}</li>" for o in s["outcomes"][lang])
        body = (f'<h1>{esc(s["title"][lang])}</h1><p class="lead">{esc(s["desc"][lang])}</p>'
                f'<h2>{u["outcomes"]}</h2><ul>{outs}</ul>')
        page(lang, f"/{lang}/services/{s['id']}/", s["title"][lang], s["desc"][lang], body,
             {"@context": "https://schema.org", "@graph": [
                 {"@type": "Service", "name": s["title"][lang], "description": s["desc"][lang],
                  "url": f"{BASE}/{lang}/services/{s['id']}/",
                  "provider": {"@type": "Person", "name": "Omar Badr", "url": BASE + "/"}},
                 crumbs(lang, "services", u["services"], s["title"][lang])]}, "0.9")

# sitemap with hreflang alternates
def alt_links(path):
    rest = path[3:]
    return (f'<xhtml:link rel="alternate" hreflang="ar" href="{BASE}/ar{rest}"/>'
            f'<xhtml:link rel="alternate" hreflang="en" href="{BASE}/en{rest}"/>'
            f'<xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/ar{rest}"/>')

entries = [f'  <url><loc>{BASE}/</loc><lastmod>{TODAY}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>']
for path, pr in sorted(urls):
    entries.append(f'  <url><loc>{BASE}{path}</loc>{alt_links(path)}<lastmod>{TODAY}</lastmod><changefreq>monthly</changefreq><priority>{pr}</priority></url>')
sitemap = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
           + "\n".join(entries) + "\n</urlset>\n")
(ROOT / "sitemap.xml").write_text(sitemap, encoding="utf-8")
print(f"generated {len(urls)} pages, sitemap {len(entries)} urls")
