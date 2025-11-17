import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REPORT_PATH = path.join(process.cwd(), "public", "inflation-report.pdf");

export async function GET() {
  try {
    const file = await fs.readFile(REPORT_PATH);
    return new NextResponse(file as unknown as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=inflation-report.pdf",
        "Content-Length": file.length.toString(),
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Failed to read prebuilt PDF", error);
    return NextResponse.json(
      { message: "تعذر العثور على ملف البحث." },
      { status: 500 }
    );
  }
}
