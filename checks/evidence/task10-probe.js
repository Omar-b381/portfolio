/* Task 10: overflow culprit probe at 280/320 + unlabelled SVGs + count-up fast probe */
const puppeteer = require('puppeteer-core');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/opt/meta-chromium/chrome', pipe: true,
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars',
      '--hatch-webgl-allowed-domains-file=/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt',
      '--hatch-webgl-allowed-domains-sha256=8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6',
      '--user-data-dir=/tmp/bento-shots/profile-task10b', '--force-device-scale-factor=1'],
  });
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  for (const w of [280, 320]) {
    await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
    await page.goto('file:///home/hatch/workspace/portfolio-bento/index.html', { waitUntil: 'domcontentloaded' });
    await sleep(800);
    const culprits = await page.evaluate((vw) => {
      const out = [];
      document.querySelectorAll('*').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > vw + 0.5 || r.right > vw + 0.5 || r.left < -0.5) {
          const cs = getComputedStyle(el);
          out.push({ tag: el.tagName.toLowerCase(), cls: String(el.className.baseVal !== undefined ? el.className.baseVal : el.className).slice(0, 50),
            id: el.id || '', x: Math.round(r.x), right: Math.round(r.right), w: Math.round(r.width),
            text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50),
            minW: cs.minWidth, whiteSpace: cs.whiteSpace, overflow: cs.overflowX });
        }
      });
      return { docScrollW: document.documentElement.scrollWidth, n: out.length, out: out.slice(0, 25) };
    }, w);
    console.log('WIDTH', w, JSON.stringify(culprits, null, 1));
  }
  // unlabelled SVGs
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('file:///home/hatch/workspace/portfolio-bento/index.html', { waitUntil: 'domcontentloaded' });
  await sleep(500);
  const svgs = await page.evaluate(() => Array.from(document.querySelectorAll('svg')).map((s) => ({
    cls: s.getAttribute('class') || '', hidden: s.getAttribute('aria-hidden'),
    parent: s.parentElement ? (s.parentElement.tagName.toLowerCase() + '.' + String(s.parentElement.className).slice(0, 30) + ' "' + (s.parentElement.textContent || '').trim().slice(0, 30) + '"') : '',
    hasTitle: !!s.querySelector('title'), role: s.getAttribute('role') })));
  console.log('SVGS', JSON.stringify(svgs, null, 1));
  // role chips at 390: line boxes of each role item
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('file:///home/hatch/workspace/portfolio-bento/index.html', { waitUntil: 'domcontentloaded' });
  await sleep(800);
  const roles = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.about-roles > *').forEach((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el, '::before');
      out.push({ tag: el.tagName, cls: String(el.className).slice(0, 30), text: el.textContent.trim().slice(0, 45),
        x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
        before: cs.content + ' ' + cs.width + ' ' + cs.backgroundColor });
    });
    return out;
  });
  console.log('ROLES-390', JSON.stringify(roles, null, 1));
  // count-up fast probe: keep stats out of view, then scroll into view and poll every 15ms
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('file:///home/hatch/workspace/portfolio-bento/index.html', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await sleep(300);
  const before = await page.evaluate(() => Array.from(document.querySelectorAll('.count')).map((el) => el.textContent));
  await page.evaluate(() => document.querySelector('.hero-stats').scrollIntoView({ block: 'center' }));
  const samples = [];
  for (let i = 0; i < 80; i++) {
    samples.push(await page.evaluate(() => Array.from(document.querySelectorAll('.count')).map((el) => el.textContent).join('|')));
    await sleep(15);
  }
  console.log('COUNTUP-BEFORE-SCROLL', JSON.stringify(before));
  console.log('COUNTUP-FAST', JSON.stringify(samples.filter((s, i, a) => a.indexOf(s) === i)));
  await browser.close();
  console.log('DONE');
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
