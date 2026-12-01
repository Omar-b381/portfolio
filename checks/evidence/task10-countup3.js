/* Task 10: count-up proof — install MutationObserver right after domcontentloaded */
const puppeteer = require('puppeteer-core');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/opt/meta-chromium/chrome', pipe: true,
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
      '--hatch-webgl-allowed-domains-file=/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt',
      '--hatch-webgl-allowed-domains-sha256=8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6',
      '--user-data-dir=/tmp/bento-shots/profile-task10f', '--force-device-scale-factor=1'],
  });
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('file:///home/hatch/workspace/portfolio-bento/index.html', { waitUntil: 'domcontentloaded' });
  const installed = await page.evaluate(() => {
    window.__countLog = [];
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        const el = (m.target.classList && m.target.classList.contains('count'))
          ? m.target : m.target.parentElement;
        if (el && el.classList && el.classList.contains('count')) {
          window.__countLog.push(Math.round(performance.now()) + 'ms:' + el.textContent);
        }
      }
    });
    mo.observe(document.querySelector('.hero-stats'), { subtree: true, characterData: true, childList: true });
    window.__mo = mo;
    return { atInstall: Array.from(document.querySelectorAll('.count')).map((el) => el.textContent),
      popAtInstall: Array.from(document.querySelectorAll('.count')).map((el) => el.classList.contains('pop')) };
  });
  console.log('AT-INSTALL', JSON.stringify(installed));
  await sleep(2500);
  const log = await page.evaluate(() => ({ n: window.__countLog.length,
    first12: window.__countLog.slice(0, 12), last5: window.__countLog.slice(-5),
    final: Array.from(document.querySelectorAll('.count')).map((el) => el.textContent),
    pop: Array.from(document.querySelectorAll('.count')).map((el) => el.classList.contains('pop')) }));
  console.log(JSON.stringify(log, null, 1));
  await browser.close();
  console.log('DONE');
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
