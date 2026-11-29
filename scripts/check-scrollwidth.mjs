import { chromium } from 'playwright';

const widths = [360, 375, 390, 412, 768, 1024, 1180, 1280, 1440, 1920];
const pages = [
  { name: 'Home', path: '/' },
  { name: 'Shopify development', path: '/shopify-development/' },
  { name: 'Applications', path: '/applications/' },
  { name: 'Automation', path: '/automation/' },
  { name: 'Performance marketing', path: '/performance-marketing/' },
  { name: 'Work', path: '/work/' },
  { name: 'About', path: '/about/' },
  { name: 'Contact', path: '/contact/' },
  { name: 'Quote', path: '/quote/' },
  { name: 'Services', path: '/services/' },
  { name: 'Guides', path: '/guides/' },
  { name: 'Guide article', path: '/guides/abandoned-cart-recovery-whatsapp-vs-email/' },
  { name: 'Gurugram city page', path: '/shopify-development/gurugram/' },
];

async function run() {
  const browser = await chromium.launch({ headless: true });
  const results = {};

  for (const p of pages) {
    results[p.name] = {};
    const page = await browser.newPage();

    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`http://localhost:3456${p.path}`, { waitUntil: 'domcontentloaded', timeout: 8000 }).catch(async () => {
        // Fallback retry with commit
        await page.goto(`http://localhost:3456${p.path}`, { waitUntil: 'commit', timeout: 5000 });
      });
      await page.waitForTimeout(200);

      for (const w of widths) {
        await page.setViewportSize({ width: w, height: 800 });
        await page.waitForTimeout(100);

        // Check top
        const checkTop = await page.evaluate(() => {
          window.scrollTo(0, 0);
          return {
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
          };
        });

        // Scroll to trigger ScrollTriggers and pins
        await page.evaluate(async () => {
          const total = document.body.scrollHeight;
          window.scrollTo(0, total * 0.4);
          await new Promise((r) => setTimeout(r, 40));
          window.scrollTo(0, total * 0.7);
          await new Promise((r) => setTimeout(r, 40));
          window.scrollTo(0, total);
          await new Promise((r) => setTimeout(r, 40));
        });

        const checkScrolled = await page.evaluate(() => {
          return {
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
          };
        });

        const topDiff = Math.max(0, checkTop.scrollWidth - checkTop.innerWidth);
        const scrolledDiff = Math.max(0, checkScrolled.scrollWidth - checkScrolled.innerWidth);
        const maxDiff = Math.max(topDiff, scrolledDiff);

        results[p.name][w] = {
          pass: maxDiff === 0,
          diff: maxDiff,
          topSW: checkTop.scrollWidth,
          scrolledSW: checkScrolled.scrollWidth,
        };
      }
      console.log(`✓ Finished ${p.name}`);
    } catch (err) {
      console.error(`✗ Error on ${p.name}:`, err.message);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  console.log('RESULTS_START');
  console.log(JSON.stringify(results, null, 2));
  console.log('RESULTS_END');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
