import { chromium } from "playwright";

export async function extractStyles(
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

  // EXTRACT ELEMENT STYLES

  const styles =
    await page.evaluate(() => {

      const elements =
        Array.from(
          document.querySelectorAll(
            "button, input, h1, h2, h3, p, div"
          )
        );

      return elements.slice(0, 50).map((el) => {

        const style =
          window.getComputedStyle(el);

        const rect =
          el.getBoundingClientRect();

        return {

          tag: el.tagName,

          text:
            el.textContent?.slice(0, 50),

          fontSize:
            style.fontSize,

          fontWeight:
            style.fontWeight,

          color:
            style.color,

          backgroundColor:
            style.backgroundColor,

          padding:
            style.padding,

          margin:
            style.margin,

          borderRadius:
            style.borderRadius,

          width:
            rect.width,

          height:
            rect.height

        };

      });

    });

  await browser.close();

  return styles;

}