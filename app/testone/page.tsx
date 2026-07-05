import Link from "next/link";

export default function Home() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div className="card" style={{ padding: 40, maxWidth: 480, textAlign: "center" }}>
        <h1 style={{ marginTop: 0 }}>Portfolio Pro</h1>
        <p style={{ color: "var(--text-dim)" }}>
          37-table CRUD API + JSON/Excel import console for portfolio_pro.
        </p>
        <Link
          href="/admin"
          style={{
            display: "inline-block",
            marginTop: 16,
            padding: "10px 20px",
            borderRadius: 10,
            background: "var(--accent)",
            color: "white",
            textDecoration: "none",
            fontWeight: 600,
          }}
        >
          Open Admin Dashboard →
        </Link>
      </div>
    </main>
  );
}
