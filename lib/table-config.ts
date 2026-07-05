import rawTables from "./tables.config.json";

export type PkType = "uuid" | "serial" | "bigserial" | "composite";

export interface TableConfig {
  name: string;
  order: number;
  pk: string | null;
  pkType: PkType;
  compositeKeys?: string[];
  columns: string[];
}

export const TABLES = rawTables as TableConfig[];

// Fast lookup, always sorted by FK-dependency order (permissions -> ... -> audit_logs)
export const TABLES_BY_NAME = new Map(TABLES.map((t) => [t.name, t]));
export const TABLES_IN_FK_ORDER = [...TABLES].sort((a, b) => a.order - b.order);
export const VALID_TABLE_NAMES = new Set(TABLES.map((t) => t.name));

export function getTable(name: string): TableConfig | undefined {
  return TABLES_BY_NAME.get(name);
}

// Whitelist the request body against the table's real columns.
// This is the only thing standing between "generic CRUD" and SQL injection
// via arbitrary column names, so every route MUST go through this.
export function pickAllowedColumns(
  table: TableConfig,
  body: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const col of table.columns) {
    if (Object.prototype.hasOwnProperty.call(body, col)) {
      out[col] = body[col];
    }
  }
  return out;
}
