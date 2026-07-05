"use client";

import Reveal from "./Reveal";

function formatYear(value: unknown): string {
  if (!value) return "";
  const d = new Date(value as string);
  return Number.isNaN(d.getTime()) ? "" : String(d.getFullYear());
}

// A quiet horizontal strip of pills — awards are supporting evidence, not
// a section that needs its own carousel machinery even when there are many.
export default function AwardsStrip({ awards }: { awards: any[] }) {
  if (awards.length === 0) return null;
  return (
    <div className="awards-row">
      {awards.map((a, i) => (
        <Reveal key={a.id} delay={i * 0.05} className="award-pill">
          <strong>{a.title}</strong>
          <span>
            {a.issuer}
            {a.issue_date ? ` · ${formatYear(a.issue_date)}` : ""}
          </span>
        </Reveal>
      ))}
    </div>
  );
}
