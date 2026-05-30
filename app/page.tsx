"use client";

import { useRef, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function Home() {

  const reportRef =
    useRef<HTMLDivElement>(null);

  const [designImage, setDesignImage] =
    useState<File | null>(null);

  const [developedImage, setDevelopedImage] =
    useState<File | null>(null);

  const [designPreview, setDesignPreview] =
    useState("");

  const [developedPreview, setDevelopedPreview] =
    useState("");

  const [auditResult, setAuditResult] =
    useState<any>(null);

  const [annotatedImage, setAnnotatedImage] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const downloadPDF = async () => {

    if (!reportRef.current) return;

    const canvas =
      await html2canvas(reportRef.current);

    const imageData =
      canvas.toDataURL("image/png");

    const pdf =
      new jsPDF("p", "mm", "a4");

    const pdfWidth =
      pdf.internal.pageSize.getWidth();

    const pdfHeight =
      (canvas.height * pdfWidth) /
      canvas.width;

    pdf.addImage(
      imageData,
      "PNG",
      0,
      0,
      pdfWidth,
      pdfHeight
    );

    pdf.save(
      "ui-audit-report.pdf"
    );

  };
  const downloadExcel =
  async () => {

    if (!auditResult)
      return;

    const response =
      await fetch(
        "/api/export-excel",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify({
            auditResult
          })
        }
      );

    const blob =
      await response.blob();

    const url =
      window.URL.createObjectURL(
        blob
      );

    const a =
      document.createElement(
        "a"
      );

    a.href = url;

    a.download =
      "ui-audit.xlsx";

    a.click();

    window.URL.revokeObjectURL(
      url
    );

  };

  const runAudit = async () => {

    if (
      !designImage ||
      !developedImage
    ) {

      alert(
        "Upload both images"
      );

      return;

    }

    try {

      setLoading(true);

      const formData =
        new FormData();

      formData.append(
        "designImage",
        designImage
      );

      formData.append(
        "developedImage",
        developedImage
      );

      const response =
        await fetch(
          "/api/audit",
          {
            method: "POST",
            body: formData
          }
        );

      const data =
        await response.json();

      console.log(data);

      if (!data.success) {

        alert(
          data.message ||
          "Audit failed"
        );

        return;

      }

      setAuditResult(
        data.audit
      );

      setAnnotatedImage(
        data.annotatedImage
      );

    } catch (error) {

      console.log(error);

      alert(
        "Audit failed"
      );

    } finally {

      setLoading(false);

    }

  };

  return (

    <main className="min-h-screen bg-gray-100 p-10">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-5xl font-bold mb-3">
          AI UI Audit
        </h1>

        <p className="text-gray-600 mb-10">
          Compare design screenshots with developed UI screenshots using AI.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* DESIGN */}

          <div className="bg-white rounded-2xl border p-6">

            <h2 className="text-2xl font-semibold mb-4">
              Upload Design
            </h2>

            <div className="border-2 border-dashed rounded-xl p-6 text-center">

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {

                  const file =
                    e.target.files?.[0];

                  if (file) {

                    setDesignImage(
                      file
                    );

                    setDesignPreview(
                      URL.createObjectURL(
                        file
                      )
                    );

                  }

                }}
              />

              {
                designPreview && (

                  <img
                    src={designPreview}
                    alt="Design"
                    className="mt-6 rounded-xl border max-h-[500px] object-contain mx-auto"
                  />

                )
              }

            </div>

          </div>

          {/* DEVELOPED */}

          <div className="bg-white rounded-2xl border p-6">

            <h2 className="text-2xl font-semibold mb-4">
              Upload Developed UI
            </h2>

            <div className="border-2 border-dashed rounded-xl p-6 text-center">

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {

                  const file =
                    e.target.files?.[0];

                  if (file) {

                    setDevelopedImage(
                      file
                    );

                    setDevelopedPreview(
                      URL.createObjectURL(
                        file
                      )
                    );

                  }

                }}
              />

              {
                developedPreview && (

                  <img
                    src={developedPreview}
                    alt="Developed"
                    className="mt-6 rounded-xl border max-h-[500px] object-contain mx-auto"
                  />

                )
              }

            </div>

          </div>

        </div>

        {/* BUTTONS */}

        <div className="mt-10 flex gap-4">

          <button

            onClick={runAudit}

            className="bg-black text-white px-8 py-4 rounded-xl text-lg"
          >

            {
              loading
                ? "Running Audit..."
                : "Run AI Audit"
            }

          </button>

          {
            auditResult && (

              <button

                onClick={
                  downloadPDF
                }

                className="bg-blue-600 text-white px-8 py-4 rounded-xl text-lg"
              >

                Download PDF

              </button>
              

            )
          }
          {
  auditResult && (

    <button

      onClick={downloadExcel}

      className="bg-green-600 text-white px-8 py-4 rounded-xl text-lg"

    >

      Download Excel

    </button>

  )
}

        </div>

        {/* REPORT */}

        {
          auditResult && (

            <div
              ref={reportRef}
              className="mt-12 bg-white rounded-2xl border p-8"
            >

              <h2 className="text-4xl font-bold mb-8">
                UI Audit Report
              </h2>

              {/* SUMMARY */}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">

                <div className="bg-red-100 rounded-xl p-5">

                  <p className="text-sm text-gray-600">
                    Critical
                  </p>

                  <p className="text-4xl font-bold">
                    {auditResult.summary?.critical || 0}
                  </p>

                </div>

                <div className="bg-yellow-100 rounded-xl p-5">

                  <p className="text-sm text-gray-600">
                    Medium
                  </p>

                  <p className="text-4xl font-bold">
                    {auditResult.summary?.medium || 0}
                  </p>

                </div>

                <div className="bg-green-100 rounded-xl p-5">

                  <p className="text-sm text-gray-600">
                    Low
                  </p>

                  <p className="text-4xl font-bold">
                    {auditResult.summary?.low || 0}
                  </p>

                </div>

                <div className="bg-blue-100 rounded-xl p-5">

                  <p className="text-sm text-gray-600">
                    Total
                  </p>

                  <p className="text-4xl font-bold">
                    {auditResult.summary?.totalIssues || 0}
                  </p>

                </div>

              </div>

              {/* ANNOTATED IMAGE */}

              {
                annotatedImage && (

                  <div className="mb-10">

                    <h3 className="text-2xl font-bold mb-4">
                      Annotated Screenshot
                    </h3>

                    <img
                      src={annotatedImage}
                      alt="Annotated"
                      className="rounded-xl border"
                    />

                  </div>

                )
              }

              {/* ISSUES */}

              <div className="space-y-5">

                {
                  auditResult.issues?.map(
                    (
                      issue: any,
                      index: number
                    ) => (

                      <div
                        key={index}
                        className="border rounded-2xl p-6"
                      >

                        <div className="flex justify-between mb-4">

                          <h3 className="text-2xl font-bold">
                            {issue.component}
                          </h3>

                          <span className="bg-black text-white px-4 py-1 rounded-full text-sm">
                            {issue.severity}
                          </span>

                        </div>

                        <div className="space-y-3">

                          <p>
                            <strong>Type:</strong> {issue.type}
                          </p>

                          <p>
                            <strong>Problem:</strong> {issue.problem}
                          </p>

                          <p>
                            <strong>Expected:</strong> {issue.expected}
                          </p>

                          <p>
                            <strong>Actual:</strong> {issue.actual}
                          </p>

                          <p>
                            <strong>Fix:</strong> {issue.fix}
                          </p>

                        </div>

                      </div>

                    )
                  )
                }

              </div>

            </div>

          )
        }

      </div>

    </main>

  );

}