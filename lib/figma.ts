export async function fetchFigmaFile(
  figmaUrl: string
) {

  try {

    // SUPPORT BOTH:
    // /file/
    // /design/

    const match =
      figmaUrl.match(
        /(?:file|design)\/([^\/\?]+)/
      );

    if (!match) {

      throw new Error(
        "Invalid Figma URL"
      );

    }

    const fileKey =
      match[1];

    console.log(
      "FIGMA FILE KEY:",
      fileKey
    );

    // FETCH FIGMA FILE

    const response =
      await fetch(

        `https://api.figma.com/v1/files/${fileKey}`,

        {
          headers: {
            "X-Figma-Token":
              process.env
                .FIGMA_ACCESS_TOKEN || ""
          }
        }

      );

    const data =
      await response.json();

    console.log(
      "FIGMA RESPONSE:",
      data
    );

    if (data.status) {

      throw new Error(
        data.err || "Figma API failed"
      );

    }

    return data;

  } catch (error) {

    console.log(
      "FIGMA ERROR:",
      error
    );

    return null;

  }

}