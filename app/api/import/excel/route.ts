import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { withTransaction } from "@/lib/db";
import { TABLES_IN_FK_ORDER, VALID_TABLE_NAMES, pickAllowedColumns } from "@/lib/table-config";

export const runtime = "nodejs";

interface ImportLog {
  table: string;
  status: "inserted" | "skipped" | "error" | "ignored_sheet";
  rows: number;
}

// POST /api/import/excel  (multipart/form-data, field name "file")
// Expects one .xlsx workbook where each SHEET NAME matches a table name
// exactly (e.g. "users", "projects", "skills"...). Each row in a sheet
// becomes one INSERT. Sheets are processed in FK-dependency order
// regardless of their order inside the workbook, and unknown sheet names
// are reported but simply skipped (not an error) so extra notes/instruction
// sheets don't break the import.
export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: 'Send a multipart/form-data body with a "file" field' }, { status: 400 });
  }

  const maxBytes = Number(process.env.IMPORT_MAX_BYTES ?? 10_485_760);
  if (file.size > maxBytes) {
    return NextResponse.json({ error: `File exceeds ${maxBytes} bytes` }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });

  const logs: ImportLog[] = [];
  const ignoredSheets = workbook.SheetNames.filter((s) => !VALID_TABLE_NAMES.has(s));
  for (const s of ignoredSheets) logs.push({ table: s, status: "ignored_sheet", rows: 0 });

  try {
    await withTransaction(async (client) => {
      for (const table of TABLES_IN_FK_ORDER) {
        const sheet = workbook.Sheets[table.name];
        if (!sheet) {
          logs.push({ table: table.name, status: "skipped", rows: 0 });
          continue;
        }
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: undefined });
        let inserted = 0;
        for (const rawRow of rows) {
          const data = pickAllowedColumns(table, rawRow);
          const cols = Object.keys(data);
          if (cols.length === 0) continue;
          const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");
          const values = cols.map((c) => data[c]);
          await client.query(
            `INSERT INTO "${table.name}" (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${placeholders})`,
            values
          );
          inserted++;
        }
        logs.push({ table: table.name, status: "inserted", rows: inserted });
      }
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Import failed";
    return NextResponse.json({ error: message, logs, rolledBack: true }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    totalInserted: logs.reduce((sum, l) => sum + l.rows, 0),
    logs,
  });
}
