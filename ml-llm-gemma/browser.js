const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    args: ['--headless', '--no-sandbox']
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:3003/');

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
})();
