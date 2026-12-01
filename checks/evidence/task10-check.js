/* Task 10 headless gates: contrast, focus, overflow, Tab order (RTL),
   accessible names, reduced motion, RTL geometry, JS behaviours, screenshots.
   Runs the real index.html in headless Chromium (puppeteer-core). */
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const OUT = '/tmp/bento-shots/task10';
fs.mkdirSync(OUT, { recursive: true });
const URL = 'file:///home/hatch/workspace/portfolio-bento/index.html';
const LAUNCH = {
  executablePath: '/opt/meta-chromium/chrome',
  pipe: true,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--hide-scrollbars',
    '--hatch-webgl-allowed-domains-file=/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt',
    '--hatch-webgl-allowed-domains-sha256=8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6',
    '--user-data-dir=/tmp/bento-shots/profile-task10',
    '--force-device-scale-factor=1'],
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* --- in-page helpers (injected via evaluate) --- */
function contrastAll(selectors) {
  function parse(c) { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null;
    const p = m[1].split(',').map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
  function effBg(el) { let n = el; while (n) { const bg = getComputedStyle(n).backgroundColor;
    const c = parse(bg); if (c && c.a > 0) return c; n = n.parentElement; } return { r: 255, g: 255, b: 255, a: 1 }; }
  function lum(c) { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
  function ratio(fg, bg) { const l1 = lum(fg), l2 = lum(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
  return selectors.map((sel) => { const el = document.querySelector(sel); if (!el) return { sel, missing: true };
    const cs = getComputedStyle(el); const fg = parse(cs.color); const bg = effBg(el);
    return { sel, text: el.textContent.trim().slice(0, 40), fg: cs.color,
      effBg: 'rgb(' + bg.r + ',' + bg.g + ',' + bg.b + ')', ratio: +ratio(fg, bg).toFixed(2),
      fontSize: cs.fontSize, fontWeight: cs.fontWeight }; });
}

async function tabOrder(page, maxTabs = 60) {
  await page.evaluate(() => document.body.focus());
  const seq = [];
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    await sleep(60);
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const fv = el.matches(':focus-visible');
      const r = el.getBoundingClientRect();
      return { tag: el.tagName.toLowerCase(), id: el.id || '',
        cls: (el.className.baseVal !== undefined ? el.className.baseVal : el.className || '').toString().slice(0, 40),
        text: (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 44),
        href: el.getAttribute('href') || '',
        ariaLabel: el.getAttribute('aria-label') || '',
        focusVisible: fv, outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor,
        boxShadow: cs.boxShadow === 'none' ? 'none' : 'set', x: Math.round(r.x), y: Math.round(r.y) };
    });
    if (!info) break;
    // stop when we loop back to the first element (skip link) a 2nd time
    if (seq.length && info.id === seq[0].id && info.cls === seq[0].cls && info.text === seq[0].text) break;
    seq.push(info);
  }
  return seq;
}

(async () => {
  const browser = await puppeteer.launch(LAUNCH);
  const errors = [];
  const configs = [
    { name: '1440-light', w: 1440, h: 900, scheme: 'light', dsf: 1, mobile: false },
    { name: '1440-dark', w: 1440, h: 900, scheme: 'dark', dsf: 1, mobile: false },
    { name: '390-light', w: 390, h: 844, scheme: 'light', dsf: 2, mobile: true },
    { name: '390-dark', w: 390, h: 844, scheme: 'dark', dsf: 2, mobile: true },
  ];
  const results = {};
  for (const cfg of configs) {
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(cfg.name + ' pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(cfg.name + ' console: ' + m.text()); });
    await page.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: cfg.scheme },
      { name: 'prefers-reduced-motion', value: 'no-preference' },
    ]);
    await page.setViewport({ width: cfg.w, height: cfg.h, deviceScaleFactor: cfg.dsf, isMobile: cfg.mobile, hasTouch: cfg.mobile });
    await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await sleep(2200); // count-up + fonts settle
    const contrast = await page.evaluate(contrastAll, ['body', 'h1', '.lead', '.hero-stats .num', '.hero-stats .lbl',
      '.btn-solid', '.btn-ghost', '.btn-gold', '.tile--cta', '.tile--cta .btn-solid', '.tile--cta p',
      '.nav-links a', '.brand', '.brand b', 'footer', '.chip', '.proj-row', '.stat .lbl']);
    const overflow = {};
    for (const w of [280, 320, 390, 768, 1440]) {
      await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
      await sleep(150);
      overflow[w] = await page.evaluate(() => ({
        docScrollW: document.documentElement.scrollWidth,
        docClientW: document.documentElement.clientWidth,
        bodyScrollW: document.body.scrollWidth,
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      }));
    }
    await page.setViewport({ width: cfg.w, height: cfg.h, deviceScaleFactor: cfg.dsf, isMobile: cfg.mobile, hasTouch: cfg.mobile });
    await sleep(200);

    const geometry = await page.evaluate(() => {
      const rect = (s) => { const el = document.querySelector(s); if (!el) return null;
        const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) }; };
      const stats = Array.from(document.querySelectorAll('.hero-stats .stat')).map((s) => {
        const r = s.getBoundingClientRect(); const num = s.querySelector('.num').textContent;
        return { num, x: Math.round(r.x), w: Math.round(r.width) }; });
      const roles = Array.from(document.querySelectorAll('.hero-roles, .roles, [class*="role"]')).map((el) => el.textContent.trim().slice(0, 80));
      return { pageH: document.documentElement.scrollHeight,
        dir: document.documentElement.getAttribute('dir'),
        lang: document.documentElement.getAttribute('lang'),
        brand: rect('.brand'), heroTile: rect('.tile--hero'), ctaTile: rect('.tile--cta'),
        statsStrip: rect('.hero-stats'), stats, roles,
        ctaEmpty: (() => { const t = document.querySelector('.tile--cta'); if (!t) return null;
          const tr = t.getBoundingClientRect(); const kids = Array.from(t.children);
          const bottom = kids.length ? Math.max(...kids.map((k) => k.getBoundingClientRect().bottom)) : tr.top;
          return { tileH: Math.round(tr.height), contentBottom: Math.round(bottom - tr.top),
            emptyPx: Math.round(tr.height - (bottom - tr.top)), emptyPct: Math.round(100 * (1 - (bottom - tr.top) / tr.height)) }; })(),
      };
    });
    // role-label wrap detail (mobile): bounding boxes of role lines
    const roleWrap = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('.hero-roles span, .hero-roles li, .hero-split span').forEach((el) => {
        const r = el.getBoundingClientRect(); out.push({ text: el.textContent.trim().slice(0, 40), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) });
      });
      return out;
    });
    const names = await page.evaluate(() => {
      const bad = [];
      document.querySelectorAll('a, button').forEach((el) => {
        const name = (el.getAttribute('aria-label') || el.textContent || '').trim();
        if (!name) bad.push({ tag: el.tagName, id: el.id, cls: String(el.className).slice(0, 30), href: el.getAttribute('href') || '' });
      });
      const imgs = Array.from(document.querySelectorAll('img')).map((im) => ({ src: im.getAttribute('src'), alt: im.getAttribute('alt'), decorative: im.getAttribute('aria-hidden') === 'true' || im.getAttribute('role') === 'presentation' }));
      const svgs = Array.from(document.querySelectorAll('svg')).map((s) => ({ hidden: s.getAttribute('aria-hidden') === 'true', labelled: !!(s.getAttribute('aria-label') || s.getAttribute('role') === 'img' || s.querySelector('title')) }));
      return { interactiveCount: document.querySelectorAll('a, button').length, unnamed: bad, imgs, svgCount: svgs.length,
        svgUnlabelledVisible: svgs.filter((s) => !s.hidden && !s.labelled).length };
    });
    const arrows = await page.evaluate(() => {
      const found = [];
      document.querySelectorAll('.arr, .pipe .flow span, a, .lm').forEach((el) => {
        const t = el.textContent || '';
        if (/[←→↗↖↘↙‹›«»]/.test(t)) found.push({ cls: String(el.className).slice(0, 30), text: t.trim().slice(0, 60) });
      });
      return found;
    });
    const tabs = await tabOrder(page);
    const shots = { viewport: `${OUT}/task10-${cfg.name}.png`, full: `${OUT}/task10-${cfg.name}-full.png` };
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(200);
    await page.screenshot({ path: shots.viewport });
    await page.screenshot({ path: shots.full, fullPage: true });
    results[cfg.name] = { overflow, geometry, roleWrap, contrast, names, arrows, tabs, shots, dataTheme: await page.evaluate(() => document.documentElement.getAttribute('data-theme')) };
    console.log('DONE', cfg.name, 'pageH=' + geometry.pageH, 'tabs=' + tabs.length, 'unnamed=' + names.unnamed.length);
    await page.close();
  }

  // --- Reduced motion page ---
  const rp = await browser.newPage();
  await rp.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }]);
  await rp.setViewport({ width: 1440, height: 900 });
  await rp.goto(URL, { waitUntil: 'domcontentloaded' });
  await sleep(1200);
  const rm = await rp.evaluate(() => {
    const cs = (s) => { const el = document.querySelector(s); return el ? getComputedStyle(el) : null; };
    return {
      counts: Array.from(document.querySelectorAll('.count')).map((el) => el.textContent),
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      wordmarkAnim: cs('.wordmark') ? cs('.wordmark').animationDuration + '/' + cs('.wordmark').animationName : 'n/a',
      heroStatsAnim: cs('.hero-stats') ? cs('.hero-stats').animationDuration : 'n/a',
      checkPopDisplay: cs('.check-pop') ? cs('.check-pop').display : 'n/a',
      reducedMatches: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
  });
  // with reduced motion, scroll stats into view and confirm final values stay (no animation)
  await rp.evaluate(() => document.querySelector('.hero-stats').scrollIntoView({ block: 'center' }));
  await sleep(1500);
  rm.countsAfterScroll = await rp.evaluate(() => Array.from(document.querySelectorAll('.count')).map((el) => el.textContent));
  console.log('REDUCED-MOTION', JSON.stringify(rm));
  await rp.close();

  // --- JS behaviours re-test (light 1440) ---
  const jp = await browser.newPage();
  jp.on('pageerror', (e) => errors.push('js pageerror: ' + e.message));
  await jp.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  await jp.setViewport({ width: 1440, height: 900 });
  await jp.goto(URL, { waitUntil: 'domcontentloaded' });
  const samples = [];
  for (let i = 0; i < 30; i++) {
    const v = await jp.evaluate(() => Array.from(document.querySelectorAll('.count')).map((el) => el.textContent).join('|'));
    samples.push(v); if (v === '4+|60|98%|12|6' && i > 4) break; await sleep(50);
  }
  await sleep(1200);
  const settled = await jp.evaluate(() => ({ vals: Array.from(document.querySelectorAll('.count')).map((el) => el.textContent),
    pop: Array.from(document.querySelectorAll('.count')).map((el) => el.classList.contains('pop')) }));
  const theme = async () => jp.evaluate(() => ({ attr: document.documentElement.getAttribute('data-theme'),
    bg: getComputedStyle(document.body).backgroundColor,
    label: document.getElementById('themeBtn').getAttribute('aria-label') }));
  const themeBefore = await theme();
  await jp.evaluate(() => window.scrollTo(0, 0)); await jp.click('#themeBtn'); await sleep(300);
  const themeAfter1 = await theme();
  await jp.click('#themeBtn'); await sleep(300);
  const themeAfter2 = await theme();
  const copyState = () => jp.evaluate(() => ({ label: document.getElementById('copyMail').querySelector('.copy-label').textContent,
    popShow: document.getElementById('copyMail').querySelector('.check-pop').classList.contains('show'),
    busy: document.getElementById('copyMail').getAttribute('aria-busy'),
    loading: document.getElementById('copyMail').classList.contains('is-loading') }));
  const copyBefore = await copyState();
  await jp.evaluate(() => document.getElementById('copyMail').scrollIntoView({ block: 'center' }));
  await jp.click('#copyMail'); await sleep(400);
  const copyAfter = await copyState();
  await sleep(2200);
  const copyRestored = await copyState();
  // verification: every number/text/link as in spec is covered by the 18 static checks;
  // here record the live href inventory count + a spot check of key links
  const links = await jp.evaluate(() => ({ total: document.querySelectorAll('a[href]').length,
    mailto: document.querySelector('a[href^="mailto:"]').getAttribute('href').slice(0, 60),
    githubLinks: Array.from(document.querySelectorAll('a[href*="github.com"]')).map((a) => a.getAttribute('href')) }));
  console.log('COUNTUP samples:', JSON.stringify(samples.slice(0, 10)), 'settled:', JSON.stringify(settled));
  console.log('THEME before/1/2:', JSON.stringify([themeBefore, themeAfter1, themeAfter2]));
  console.log('COPY before/after/restored:', JSON.stringify([copyBefore, copyAfter, copyRestored]));
  console.log('LINKS:', JSON.stringify(links));
  await jp.close();

  console.log('ERRORS:', JSON.stringify(errors));
  fs.writeFileSync(OUT + '/task10-results.json', JSON.stringify({ results, reducedMotion: rm,
    js: { samples, settled, theme: [themeBefore, themeAfter1, themeAfter2], copy: [copyBefore, copyAfter, copyRestored], links },
    errors }, null, 2));
  await browser.close();
  console.log('ALL DONE');
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
