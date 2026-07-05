"use client";

import { motion } from "framer-motion";

export default function SkillBar({ label, pct }: { label: string; pct: number }) {
  return (
    <div className="skill-row">
      <div className="skill-name">{label}</div>
      <div className="skill-track">
        <motion.div
          className="skill-fill"
          initial={{ width: 0 }}
          whileInView={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
