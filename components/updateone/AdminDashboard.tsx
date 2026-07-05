"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Database, FileJson, FileSpreadsheet, Download, UploadCloud, CheckCircle2, XCircle, Loader2 } from "lucide-react";

interface TableMeta {
  name: string;
  order: number;
  pkType: string;
  columns: string[];
}

interface LogEntry {
  id: string;
  table: string;
  status: "inserted" | "skipped" | "error" | "ignored_sheet";
  rows: number;
}

type ImportKind = "json" | "excel";

export default function AdminDashboard() {
  const [tables, setTables] = useState<TableMeta[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [busy, setBusy] = useState<ImportKind | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/tables")
      .then((r) => r.json())
      .then((d) => setTables(d.tables ?? []));
  }, []);

  // Streams the log rows in one-by-one for a "real-time" feel even though
  // the API responds once the whole transaction is done.
  const revealLogs = useCallback((rows: Omit<LogEntry, "id">[]) => {
    setLogs([]);
    rows.forEach((row, i) => {
      setTimeout(() => {
        setLogs((prev) => [...prev, { ...row, id: `${row.table}-${i}` }]);
      }, i * 90);
    });
  }, []);

  const handleJsonFile = async (file: File) => {
    setBusy("json");
    setToast(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch("/api/import/json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Import failed");
      revealLogs(data.logs);
      setToast({ ok: true, text: `Imported ${data.totalInserted} rows across ${data.logs.length} tables.` });
    } catch (err) {
      setToast({ ok: false, text: err instanceof Error ? err.message : "Import failed" });
    } finally {
      setBusy(null);
    }
  };

  const handleExcelFile = async (file: File) => {
    setBusy("excel");
    setToast(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/import/excel", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Import failed");
      revealLogs(data.logs);
      setToast({ ok: true, text: `Imported ${data.totalInserted} rows across ${data.logs.length} sheets.` });
    } catch (err) {
      setToast({ ok: false, text: err instanceof Error ? err.message : "Import failed" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <main style={{ maxWidth: 1040, margin: "0 auto", padding: "40px 24px 80px" }}>
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}
      >
        <Database size={28} color="var(--accent)" />
        <div>
          <h1 style={{ margin: 0, fontSize: 26 }}>Portfolio Pro — Admin Console</h1>
          <p style={{ margin: 0, color: "var(--text-dim)" }}>
            {tables.length || 37} bảng · import JSON/Excel · CRUD tự động theo cấu hình
          </p>
        </div>
      </motion.header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <ImportCard
          icon={<FileJson size={20} />}
          title="Import JSON"
          desc="Một file .json, key = tên bảng, value = mảng record. Chèn theo đúng thứ tự khóa ngoại, có rollback nếu lỗi."
          accept="application/json"
          busy={busy === "json"}
          inputRef={jsonInputRef}
          onFile={handleJsonFile}
          templateHref="/api/import/json"
          templateLabel="Tải template JSON rỗng"
        />
        <ImportCard
          icon={<FileSpreadsheet size={20} />}
          title="Import Excel"
          desc="Một file .xlsx, mỗi sheet = một bảng (tên sheet trùng tên bảng). Mỗi dòng = một record."
          accept=".xlsx,.xls"
          busy={busy === "excel"}
          inputRef={excelInputRef}
          onFile={handleExcelFile}
          templateHref="/api/export/excel"
          templateLabel="Tải mẫu Excel (export hiện tại)"
        />
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            className="card"
            style={{
              marginTop: 20,
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              borderColor: toast.ok ? "var(--success)" : "var(--danger)",
            }}
          >
            {toast.ok ? <CheckCircle2 color="var(--success)" size={18} /> : <XCircle color="var(--danger)" size={18} />}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="card" style={{ marginTop: 24, padding: 20 }}>
        <h3 style={{ marginTop: 0, display: "flex", alignItems: "center", gap: 8 }}>
          Live log {busy && <Loader2 className="spin" size={16} />}
        </h3>
        <div className="mono" style={{ fontSize: 13, display: "flex", flexDirection: "column", gap: 6, minHeight: 40 }}>
          <AnimatePresence initial={false}>
            {logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "6px 10px",
                  borderRadius: 8,
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                <span>
                  {log.status === "inserted" && "✅"}
                  {log.status === "skipped" && "⏭️"}
                  {log.status === "ignored_sheet" && "⚠️"}
                  {log.status === "error" && "❌"} {log.table}
                </span>
                <span style={{ color: "var(--text-dim)" }}>
                  {log.status} · {log.rows} rows
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
          {logs.length === 0 && <span style={{ color: "var(--text-dim)" }}>Chưa có import nào chạy.</span>}
        </div>
      </section>

      <section style={{ marginTop: 24, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10 }}>
        {tables.map((t, i) => (
          <motion.a
            key={t.name}
            href={`/api/${t.name}`}
            target="_blank"
            rel="noreferrer"
            className="card"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.015, 0.4) }}
            whileHover={{ y: -3, borderColor: "var(--accent)" }}
            style={{ padding: 12, textDecoration: "none", color: "var(--text)", fontSize: 13 }}
          >
            <div style={{ color: "var(--text-dim)", fontSize: 11 }}>
              {String(t.order).padStart(2, "0")} · {t.pkType}
            </div>
            <div className="mono">{t.name}</div>
          </motion.a>
        ))}
      </section>
    </main>
  );
}

function ImportCard({
  icon,
  title,
  desc,
  accept,
  busy,
  inputRef,
  onFile,
  templateHref,
  templateLabel,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  accept: string;
  busy: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onFile: (file: File) => void;
  templateHref: string;
  templateLabel: string;
}) {
  const [dragOver, setDragOver] = useState(false);

  return (
    <motion.div
      className="card"
      whileHover={{ y: -2 }}
      style={{
        padding: 20,
        borderColor: dragOver ? "var(--accent)" : "var(--border)",
        position: "relative",
        overflow: "hidden",
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) onFile(file);
      }}
    >
      {busy && <div className="shimmer" style={{ position: "absolute", inset: 0 }} />}
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--accent)" }}>
        {icon}
        <strong>{title}</strong>
      </div>
      <p style={{ color: "var(--text-dim)", fontSize: 13, minHeight: 48 }}>{desc}</p>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = "";
        }}
      />

      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            padding: "10px 14px",
            borderRadius: 10,
            border: "none",
            background: "var(--accent)",
            color: "white",
            fontWeight: 600,
            cursor: busy ? "wait" : "pointer",
          }}
        >
          {busy ? <Loader2 size={16} className="spin" /> : <UploadCloud size={16} />}
          {busy ? "Đang import..." : "Chọn file / kéo-thả"}
        </button>
        <a
          href={templateHref}
          title={templateLabel}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 42,
            borderRadius: 10,
            border: "1px solid var(--border)",
            color: "var(--text-dim)",
          }}
        >
          <Download size={16} />
        </a>
      </div>
    </motion.div>
  );
}
