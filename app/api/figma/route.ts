import OpenAI from "openai";
import sharp from "sharp";
import path from "path";

import { extractStyles }
from "@/lib/extractStyles";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(
  req: Request
) {

  try {

    const formData =
      await req.formData();

    const designImage =
      formData.get(
        "designImage"
      ) as File;

    const developedImage =
      formData.get(
        "developedImage"
      ) as File;

    const websiteUrl =
      formData.get(
        "websiteUrl"
      ) as string;

    const figmaTokensRaw =
      formData.get(
        "figmaTokens"
      ) as string;

    const figmaTokens =
      figmaTokensRaw
        ? JSON.parse(
            figmaTokensRaw
          )
        : null;

    if (
      !designImage ||
      !developedImage
    ) {

      return Response.json({

        success: false,

        message:
          "Images required"

      });

    }

    // EXTRACT WEBSITE CSS

    let extractedStyles: any[] =
      [];

    if (websiteUrl) {

      extractedStyles =
        await extractStyles(
          websiteUrl
        );

    }

    // IMAGE BUFFERS

    const designBuffer =
      Buffer.from(
        await designImage
          .arrayBuffer()
      );

    const developedBuffer =
      Buffer.from(
        await developedImage
          .arrayBuffer()
      );

    // RESIZE

    const resizedDesign =
      await sharp(
        designBuffer
      )
        .resize({
          width: 1200
        })
        .jpeg({
          quality: 70
        })
        .toBuffer();

    const resizedDeveloped =
      await sharp(
        developedBuffer
      )
        .resize({
          width: 1200
        })
        .jpeg({
          quality: 70
        })
        .toBuffer();

    // DIMENSIONS

    const metadata =
      await sharp(
        resizedDeveloped
      ).metadata();

    const imageWidth =
      metadata.width || 1200;

    const imageHeight =
      metadata.height || 800;

    // BASE64

    const designBase64 =
      resizedDesign.toString(
        "base64"
      );

    const developedBase64 =
      resizedDeveloped.toString(
        "base64"
      );

    // OPENAI AUDIT

    const response =
      await openai.chat.completions.create({

        model: "gpt-4o",

        response_format: {
          type: "json_object"
        },

        messages: [

          {
            role: "system",
            content: `
You are an enterprise UI audit AI.

You receive:
1. Figma design tokens
2. Real website CSS values
3. UI screenshots

Prioritize:
- REAL CSS values
- REAL design tokens

over visual assumptions.

Find:
- font mismatches
- color mismatches
- spacing issues
- border radius issues
- component inconsistencies
- typography hierarchy issues

Return ONLY valid JSON:

{
  "summary": {
    "totalIssues": 0,
    "critical": 0,
    "medium": 0,
    "low": 0
  },
  "issues": [
    {
      "type": "",
      "severity": "",
      "component": "",
      "problem": "",
      "expected": "",
      "actual": "",
      "fix": "",
      "coordinates": {
        "x": 100,
        "y": 100,
        "width": 200,
        "height": 50
      }
    }
  ]
}
`
          },

          {
            role: "user",
            content: [

              {
                type: "text",
                text: `
FIGMA TOKENS:

${JSON.stringify(
  figmaTokens,
  null,
  2
)}

REAL WEBSITE CSS:

${JSON.stringify(
  extractedStyles,
  null,
  2
)}
`
              },

              {
                type: "image_url",
                image_url: {
                  url:
                    `data:image/jpeg;base64,${designBase64}`
                }
              },

              {
                type: "image_url",
                image_url: {
                  url:
                    `data:image/jpeg;base64,${developedBase64}`
                }
              }

            ]
          }

        ],

        max_tokens: 1800

      });

    const raw =
      response.choices[0]
        .message.content || "{}";

    const auditResult =
      JSON.parse(raw);

    // SVG RECTANGLES

    const svgRects =
      auditResult.issues.map(
        (issue: any) => {

          const c =
            issue.coordinates;

          return `
            <rect
              x="${c.x}"
              y="${c.y}"
              width="${c.width}"
              height="${c.height}"
              fill="none"
              stroke="red"
              stroke-width="4"
            />

            <text
              x="${c.x}"
              y="${c.y - 10}"
              fill="red"
              font-size="22"
              font-weight="bold"
            >
              ${issue.type}
            </text>
          `;

        }
      ).join("");

    // SVG

    const svgImage = `
      <svg
        width="${imageWidth}"
        height="${imageHeight}"
      >
        ${svgRects}
      </svg>
    `;

    // OUTPUT FILE

    const fileName =
      `audit-${Date.now()}.png`;

    const outputPath =
      path.join(
        process.cwd(),
        "public",
        "audits",
        fileName
      );

    // DRAW

    await sharp(
      resizedDeveloped
    )
      .composite([
        {
          input:
            Buffer.from(
              svgImage
            ),
          top: 0,
          left: 0
        }
      ])
      .toFile(outputPath);

    return Response.json({

      success: true,

      audit:
        auditResult,

      annotatedImage:
        `/audits/${fileName}`

    });

  } catch (error) {

    console.log(
      "ERROR:",
      error
    );

    return Response.json({

      success: false,

      message:
        "Audit failed"

    });

  }

}