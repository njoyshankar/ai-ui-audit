import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const designImage =
      formData.get("designImage") as File;

    const developedImage =
      formData.get("developedImage") as File;

    if (!designImage || !developedImage) {
      return Response.json({
        success: false,
        message: "Both images are required",
      });
    }

    // Convert images to base64

    const designBuffer = Buffer.from(
      await designImage.arrayBuffer()
    );

    const developedBuffer = Buffer.from(
      await developedImage.arrayBuffer()
    );

    const designBase64 =
      designBuffer.toString("base64");

    const developedBase64 =
      developedBuffer.toString("base64");

    const response =
      await openai.chat.completions.create({
        model: "gpt-4o",

        response_format: {
          type: "json_object",
        },

        messages: [
          {
            role: "system",
            content: `
You are a professional UI audit AI.

Compare:
1. Design Screenshot
2. Developed UI Screenshot

Return ONLY this JSON format:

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
      "fix": ""
    }
  ]
}

Rules:

- Always return summary
- Always return issues array
- Always calculate counts
- If there are issues, add them to issues array
- Return valid JSON only
- No markdown
- No explanations outside JSON

Focus on:
- Missing elements
- Layout differences
- Typography issues
- Color differences
- Spacing issues
- Alignment issues
- Component inconsistencies
`,
          },

          {
            role: "user",
            content: [
              {
                type: "text",
                text:
                  "Compare these screenshots and generate a UI audit report.",
              },

              {
                type: "image_url",
                image_url: {
                  url: `data:${designImage.type};base64,${designBase64}`,
                },
              },

              {
                type: "image_url",
                image_url: {
                  url: `data:${developedImage.type};base64,${developedBase64}`,
                },
              },
            ],
          },
        ],

        max_tokens: 2000,
      });

    const raw =
      response.choices[0].message.content || "{}";

    console.log(
      "OPENAI RAW RESPONSE:"
    );

    console.log(raw);

    const auditResult =
      JSON.parse(raw);

    console.log(
      "PARSED AUDIT:"
    );

    console.log(auditResult);

    return Response.json({
      success: true,
      audit: auditResult,
      annotatedImage: "",
    });

  } catch (error) {

    console.log(
      "AUDIT ERROR:",
      error
    );

    return Response.json({
      success: false,
      message: "Audit failed",
    });

  }
}