import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getTable, pickAllowedColumns } from "@/lib/table-config";

function notFoundTable(name: string) {
  return NextResponse.json({ error: `Unknown table "${name}"` }, { status: 404 });
}

function compositeGuard(table: ReturnType<typeof getTable>) {
  if (table && table.pkType === "composite") {
    return NextResponse.json(
      {
        error: `"${table.name}" uses a composite key (${table.compositeKeys?.join(
          ", "
        )}). Use query params on /api/${table.name} instead of /api/${table.name}/:id.`,
      },
      { status: 400 }
    );
  }
  return null;
}

// GET /api/:table/:id
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ table: string; id: string }> }
) {
  const { table: tableName, id } = await params;
  const table = getTable(tableName);
  if (!table) return notFoundTable(tableName);
  const guard = compositeGuard(table);
  if (guard) return guard;

  const result = await query(`SELECT * FROM "${table.name}" WHERE "${table.pk}" = $1`, [id]);
  if (result.rowCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ table: table.name, data: result.rows[0] });
}

// PUT /api/:table/:id  -> partial or full update
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ table: string; id: string }> }
) {
  const { table: tableName, id } = await params;
  const table = getTable(tableName);
  if (!table) return notFoundTable(tableName);
  const guard = compositeGuard(table);
  if (guard) return guard;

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

  const setClause = cols.map((c, i) => `"${c}" = $${i + 1}`).join(", ");
  const values = cols.map((c) => data[c]);
  values.push(id);

  const result = await query(
    `UPDATE "${table.name}" SET ${setClause} WHERE "${table.pk}" = $${values.length} RETURNING *`,
    values
  );
  if (result.rowCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ table: table.name, data: result.rows[0] });
}

// DELETE /api/:table/:id
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ table: string; id: string }> }
) {
  const { table: tableName, id } = await params;
  const table = getTable(tableName);
  if (!table) return notFoundTable(tableName);
  const guard = compositeGuard(table);
  if (guard) return guard;

  const result = await query(
    `DELETE FROM "${table.name}" WHERE "${table.pk}" = $1 RETURNING *`,
    [id]
  );
  if (result.rowCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ table: table.name, deleted: result.rows[0] });
}
