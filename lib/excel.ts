import ExcelJS from "exceljs";

export async function createAuditExcel(
  auditResult: any
) {
  const workbook =
    new ExcelJS.Workbook();

  const worksheet =
    workbook.addWorksheet(
      "UI Audit"
    );

  worksheet.columns = [
    {
      header: "Issue #",
      key: "id",
      width: 10,
    },
    {
      header: "Component",
      key: "component",
      width: 30,
    },
    {
      header: "Severity",
      key: "severity",
      width: 15,
    },
    {
      header: "Type",
      key: "type",
      width: 20,
    },
    {
      header: "Problem",
      key: "problem",
      width: 40,
    },
    {
      header: "Expected",
      key: "expected",
      width: 40,
    },
    {
      header: "Actual",
      key: "actual",
      width: 40,
    },
    {
      header: "Fix",
      key: "fix",
      width: 40,
    },
  ];

  auditResult.issues?.forEach(
    (
      issue: any,
      index: number
    ) => {
      worksheet.addRow({
        id: index + 1,
        component:
          issue.component,
        severity:
          issue.severity,
        type: issue.type,
        problem:
          issue.problem,
        expected:
          issue.expected,
        actual:
          issue.actual,
        fix: issue.fix,
      });
    }
  );

  const buffer =
    await workbook.xlsx.writeBuffer();

  return buffer;
}