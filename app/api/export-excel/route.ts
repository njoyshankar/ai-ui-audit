import { createAuditExcel }
from "@/lib/excel";

export async function POST(
  req: Request
) {

  try {

    const body =
      await req.json();

    const {
      auditResult
    } = body;

    const buffer =
      await createAuditExcel(
        auditResult
      );

    return new Response(
      buffer,
      {
        headers: {

          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

          "Content-Disposition":
            "attachment; filename=ui-audit.xlsx"

        }
      }
    );

  } catch (error) {

    console.log(error);

    return Response.json({

      success: false,

      message:
        "Excel export failed"

    });

  }

}