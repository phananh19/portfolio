import { NextRequest, NextResponse } from "next/server";
import { withTransaction } from "@/lib/db";
import { TABLES_IN_FK_ORDER, VALID_TABLE_NAMES, getTable, pickAllowedColumns } from "@/lib/table-config";

export const runtime = "nodejs";

interface ImportLog {
  table: string;
  status: "inserted" | "skipped" | "error";
  rows: number;
  message?: string;
}

// POST /api/import/json
// Body shape: { "users": [ {...}, {...} ], "profiles": [ {...} ], ... }
// Keys are table names (any subset of the 37). Rows are inserted inside a
// single transaction, walking tables in FK-dependency order so parents
// (users, tags, roles...) always land before children (projects, skills...).
// Any error rolls back the WHOLE import so the DB never ends up half-seeded.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Body must be a JSON object keyed by table name" }, { status: 400 });
  }

  const unknownKeys = Object.keys(body).filter((k) => !VALID_TABLE_NAMES.has(k));
  if (unknownKeys.length > 0) {
    return NextResponse.json({ error: `Unknown table(s): ${unknownKeys.join(", ")}` }, { status: 400 });
  }

  const logs: ImportLog[] = [];

  try {
    await withTransaction(async (client) => {
      for (const table of TABLES_IN_FK_ORDER) {
        const rows = body[table.name];
        if (!Array.isArray(rows) || rows.length === 0) {
          logs.push({ table: table.name, status: "skipped", rows: 0 });
          continue;
        }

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

// GET /api/import/json -> returns an empty JSON template with every table
// as a key, in the correct FK order, so you can fill it in and re-POST it.
export async function GET() {
  const template: Record<string, unknown[]> = {};
  for (const t of TABLES_IN_FK_ORDER) template[t.name] = [];
  return NextResponse.json(template);
}
