import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const OUT = process.env.SHOT_DIR;
const BASE = "http://localhost:3000";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: "msedge", headless: true });

async function shootDesktop() {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  await page.goto(BASE + "/", { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${OUT}/01-hero.png` });

  const height = await page.evaluate(() => document.body.scrollHeight);
  console.log("desktop page height:", height);

  let i = 2;
  for (let y = 900; y < height; y += 1750) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `${OUT}/${String(i).padStart(2, "0")}-desktop.png` });
    i += 1;
  }

  // footer
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/90-footer.png` });
  await page.close();
}

async function shootMobile() {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await page.goto(BASE + "/", { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${OUT}/50-mobile-hero.png` });

  await page.evaluate(() => window.scrollTo(0, 1400));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/51-mobile-mid.png` });

  // open the mobile menu
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.getByLabel("Open menu").click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/52-mobile-menu.png` });
  await page.close();
}

async function shootShopAndLogin() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + "/shop", { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${OUT}/60-shop.png` });

  await page.goto(BASE + "/login", { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/61-login.png` });
  await page.close();
}

try {
  await shootDesktop();
  await shootMobile();
  await shootShopAndLogin();
  console.log("done");
} finally {
  await browser.close();
}
