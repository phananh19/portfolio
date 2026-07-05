"use client";

import { useState } from "react";
import Reveal from "./Reveal";
import SkillBar from "./SkillBar";

const LEVEL_PCT: Record<string, number> = { beginner: 35, intermediate: 60, advanced: 80, expert: 95 };
const VISIBLE_COUNT = 5;

// A category with 5 or fewer skills renders flat, like before. Past that,
// it collapses to the top 5 and reveals the rest with an animated expand
// — so a category with 20 skills doesn't tower over its neighbors.
export default function SkillCategoryCard({
  name,
  items,
  delay = 0,
}: {
  name: string;
  items: any[];
  delay?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasMore = items.length > VISIBLE_COUNT;
  const shown = expanded ? items : items.slice(0, VISIBLE_COUNT);

  return (
    <Reveal delay={delay} className="lacquer skill-cat">
      <h3>
        {name}
        <span className="skill-count">{items.length}</span>
      </h3>
      <div className={`skill-list ${expanded ? "expanded" : ""}`}>
        {shown.map((s) => (
          <SkillBar key={s.id} label={s.name} pct={s.proficiency_pct ?? LEVEL_PCT[s.level] ?? 60} />
        ))}
      </div>
      {hasMore && (
        <button className="skill-more" onClick={() => setExpanded((v) => !v)}>
          {expanded ? "Thu gọn ↑" : `Xem thêm ${items.length - VISIBLE_COUNT} kỹ năng ↓`}
        </button>
      )}
    </Reveal>
  );
}
