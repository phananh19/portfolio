import { NextResponse } from "next/server";
import { TABLES_IN_FK_ORDER } from "@/lib/table-config";

// GET /api/tables -> lists all 37 tables, their FK insertion order and columns.
// Used by the admin dashboard to render the table picker, and by anyone
// building a JSON/Excel import file to know exactly what shape it must be.
export async function GET() {
  return NextResponse.json({ count: TABLES_IN_FK_ORDER.length, tables: TABLES_IN_FK_ORDER });
}
