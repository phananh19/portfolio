import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { query } from "@/lib/db";
import { TABLES_IN_FK_ORDER } from "@/lib/table-config";

export const runtime = "nodejs";

// GET /api/export/excel -> downloads a single .xlsx with one sheet per table
// (same sheet-name-equals-table-name convention as the importer), so you can
// export -> edit in Excel -> re-import as a round trip.
export async function GET() {
  const workbook = XLSX.utils.book_new();

  for (const table of TABLES_IN_FK_ORDER) {
    const result = await query(`SELECT * FROM "${table.name}" ORDER BY 1`);
    const sheet =
      result.rows.length > 0
        ? XLSX.utils.json_to_sheet(result.rows)
        : XLSX.utils.aoa_to_sheet([table.columns]); // empty table -> header-only sheet
    XLSX.utils.book_append_sheet(workbook, sheet, table.name.slice(0, 31)); // Excel sheet name limit
  }

  // const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
  // return new NextResponse(buffer, {
  //   headers: {
  //     "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //     "Content-Disposition": `attachment; filename="portfolio_pro_export_${Date.now()}.xlsx"`,
  //   },
  // });
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;

return new NextResponse(new Uint8Array(buffer), {
  headers: {
    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": `attachment; filename="portfolio_pro_export_${Date.now()}.xlsx"`,
  },
});
}
