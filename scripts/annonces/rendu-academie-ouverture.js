const { chromium } = require('playwright');
(async () => {
  const D = process.argv[2], fps = 30, duree = 25.2, seul = process.argv[3];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await p.goto('file://' + D + '/annonce_r.html');
  await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.getAnimations().forEach(a => a.pause()));
  const temps = seul ? seul.split(',').map(Number) : [...Array(Math.round(duree * fps)).keys()].map(i => i / fps);
  let i = 0;
  for (const t of temps) {
    await p.evaluate(ms => document.getAnimations().forEach(a => { a.currentTime = ms }), t * 1000);
    await p.screenshot({ path: `${D}/${seul ? 'apercu' : 'f'}/${String(i++).padStart(4, '0')}.png` });
  }
  await b.close();
})();
