/* Task 10: measure container widths at 280/320 for the overflow fix */
const puppeteer = require('puppeteer-core');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/opt/meta-chromium/chrome', pipe: true,
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
      '--hatch-webgl-allowed-domains-file=/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt',
      '--hatch-webgl-allowed-domains-sha256=8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6',
      '--user-data-dir=/tmp/bento-shots/profile-task10c', '--force-device-scale-factor=1'],
  });
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  for (const w of [280, 320, 360, 390]) {
    await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
    await page.goto('file:///home/hatch/workspace/portfolio-bento/index.html', { waitUntil: 'domcontentloaded' });
    await sleep(600);
    const m = await page.evaluate(() => {
      const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
        return { x: Math.round(r.x), w: Math.round(r.width), padL: cs.paddingLeft, padR: cs.paddingRight,
          contentW: Math.round(r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) }; };
      const diag = document.querySelector('.ndiagram');
      const vcard = diag ? diag.closest('.tile') : null;
      const facts = document.querySelector('.about-facts');
      const factRows = facts ? Array.from(facts.querySelectorAll('.fact')).map((f) => {
        const fr = f.getBoundingClientRect(); const num = f.querySelector('.num').getBoundingClientRect();
        const lbl = f.querySelector('.lbl').getBoundingClientRect();
        return { rowX: Math.round(fr.x), rowW: Math.round(fr.width), numW: Math.round(num.width), lblX: Math.round(lbl.x), lblW: Math.round(lbl.width), lblText: f.querySelector('.lbl').textContent.trim().slice(0, 30) };
      }) : [];
      return { wrap: box(document.querySelector('.wrap')), vcardTile: box(vcard), diagram: box(diag), factRows,
        wrapPad: getComputedStyle(document.querySelector('.wrap')).paddingLeft };
    });
    console.log('WIDTH', w, JSON.stringify(m));
  }
  await browser.close();
  console.log('DONE');
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
