import { NextRequest, NextResponse } from "next/server";
import { requireStaff, UnauthorizedError } from "@/lib/supabase/requireStaff";
import { parseProductSheet } from "@/lib/excel/parseProductSheet";
import { importProductRows } from "@/lib/excel/importProductRows";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const { user } = await requireStaff();

    const formData = await request.formData();
    const file = formData.get("file");
    const archiveMissing = formData.get("archiveMissing") === "true";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file was uploaded. Please choose an .xlsx file." },
        { status: 400 }
      );
    }

    if (!file.name.match(/\.xlsx?$/i)) {
      return NextResponse.json(
        { error: "Please upload a .xlsx or .xls file." },
        { status: 400 }
      );
    }

    const buffer = await file.arrayBuffer();
    const parsedRows = await parseProductSheet(buffer);

    if (parsedRows.length === 0) {
      return NextResponse.json(
        {
          error:
            "No product rows were found below the header row. Please check the file and try again.",
        },
        { status: 400 }
      );
    }

    const summary = await importProductRows(parsedRows, {
      archiveMissing,
      importedBy: user.id,
      filename: file.name,
    });

    return NextResponse.json({ success: true, summary });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    console.error("Excel import failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Something went wrong while importing the file.",
      },
      { status: 500 }
    );
  }
}
