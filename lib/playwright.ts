import { chromium } from "playwright";

export async function captureWebsite(
  url: string
) {

  const browser =
    await chromium.launch({
      headless: true
    });

  const page =
    await browser.newPage({
      viewport: {
        width: 1440,
        height: 3000
      }
    });

  await page.goto(url, {
    waitUntil: "networkidle"
  });

  const screenshot =
    await page.screenshot({
      fullPage: true,
      type: "png"
    });

  await browser.close();

  return screenshot;

}