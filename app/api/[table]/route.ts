import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getTable, pickAllowedColumns } from "@/lib/table-config";

// GET /api/:table?limit=20&offset=0&sort=created_at&order=desc&q=search
// Generic "list" endpoint that works for all 37 tables.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ table: string }> }
) {
  const { table: tableName } = await params;
  const table = getTable(tableName);
  if (!table) {
    return NextResponse.json({ error: `Unknown table "${tableName}"` }, { status: 404 });
  }

  const sp = req.nextUrl.searchParams;
  const limit = Math.min(Number(sp.get("limit") ?? 20), 200);
  const offset = Math.max(Number(sp.get("offset") ?? 0), 0);
  const sortCol = sp.get("sort");
  const sortDir = sp.get("order")?.toLowerCase() === "asc" ? "ASC" : "DESC";

  // Only allow sorting by a real column of this table (whitelist again).
  const orderBy =
    sortCol && table.columns.includes(sortCol)
      ? `ORDER BY "${sortCol}" ${sortDir}`
      : table.columns.includes("created_at")
      ? `ORDER BY "created_at" DESC`
      : "";

  const rows = await query(
    `SELECT * FROM "${table.name}" ${orderBy} LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  const count = await query<{ count: string }>(`SELECT COUNT(*)::text FROM "${table.name}"`);

  return NextResponse.json({
    table: table.name,
    total: Number(count.rows[0].count),
    limit,
    offset,
    data: rows.rows,
  });
}

// POST /api/:table  -> insert one row
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ table: string }> }
) {
  const { table: tableName } = await params;
  const table = getTable(tableName);
  if (!table) {
    return NextResponse.json({ error: `Unknown table "${tableName}"` }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Request body must be a JSON object" }, { status: 400 });
  }

  const data = pickAllowedColumns(table, body);
  const cols = Object.keys(data);
  if (cols.length === 0) {
    return NextResponse.json(
      { error: `No recognized columns for "${table.name}". Allowed: ${table.columns.join(", ")}` },
      { status: 400 }
    );
  }

  const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");
  const values = cols.map((c) => data[c]);
  const returning = table.pkType === "composite" ? "*" : `*`;

  try {
    const result = await query(
      `INSERT INTO "${table.name}" (${cols.map((c) => `"${c}"`).join(", ")})
       VALUES (${placeholders}) RETURNING ${returning}`,
      values
    );
    return NextResponse.json({ table: table.name, data: result.rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Insert failed" },
      { status: 400 }
    );
  }
}

// DELETE /api/:table?project_id=..&tag_id=..  -> for composite-PK join tables
// (project_tags, post_tags) which have no single "id" column.
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ table: string }> }
) {
  const { table: tableName } = await params;
  const table = getTable(tableName);
  if (!table) {
    return NextResponse.json({ error: `Unknown table "${tableName}"` }, { status: 404 });
  }
  if (table.pkType !== "composite" || !table.compositeKeys) {
    return NextResponse.json(
      { error: `"${table.name}" has a single id — use DELETE /api/${table.name}/:id instead` },
      { status: 400 }
    );
  }

  const sp = req.nextUrl.searchParams;
  const values: unknown[] = [];
  const whereParts: string[] = [];
  for (const key of table.compositeKeys) {
    const v = sp.get(key);
    if (!v) {
      return NextResponse.json({ error: `Missing query param "${key}"` }, { status: 400 });
    }
    values.push(v);
    whereParts.push(`"${key}" = $${values.length}`);
  }

  const result = await query(
    `DELETE FROM "${table.name}" WHERE ${whereParts.join(" AND ")} RETURNING *`,
    values
  );
  if (result.rowCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ table: table.name, deleted: result.rows[0] });
}
