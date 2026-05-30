export function extractFigmaTokens(
  figmaData: any
) {

  const colors: any[] = [];

  const typography: any[] = [];

  const components: any[] = [];

  function walk(node: any) {

    if (!node) return;

    // COLORS

    if (
      node.fills &&
      Array.isArray(node.fills)
    ) {

      node.fills.forEach((fill: any) => {

        if (
          fill.type === "SOLID" &&
          fill.color
        ) {

          colors.push({

            node:
              node.name,

            color:
              fill.color

          });

        }

      });

    }

    // TYPOGRAPHY

    if (node.style) {

      typography.push({

        node:
          node.name,

        fontFamily:
          node.style.fontFamily,

        fontWeight:
          node.style.fontWeight,

        fontSize:
          node.style.fontSize,

        lineHeight:
          node.style.lineHeightPx

      });

    }

    // COMPONENTS

    if (
      node.type === "COMPONENT"
    ) {

      components.push({

        name:
          node.name,

        width:
          node.absoluteBoundingBox?.width,

        height:
          node.absoluteBoundingBox?.height

      });

    }

    // CHILDREN

    if (
      node.children &&
      Array.isArray(node.children)
    ) {

      node.children.forEach(
        walk
      );

    }

  }

  walk(figmaData.document);

  return {

    colors,

    typography,

    components

  };

}