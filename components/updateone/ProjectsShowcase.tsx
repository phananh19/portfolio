"use client";

import { useEffect, useRef } from "react";
import Reveal from "./Reveal";
import { useAutoRotate } from "@/hooks/useAutoRotate";

const GRID_THRESHOLD = 3; // 3 or fewer -> static grid. More -> auto-rotating carousel.
const AUTOPLAY_MS = 10000;

function ProjectCardInner({ p }: { p: any }) {
  const tags = (p.tag_names && p.tag_names.length > 0 ? p.tag_names : p.tech_stack ?? []).slice(0, 5);
  const demo = p.links?.find((l: any) => l.type === "demo");
  const github = p.links?.find((l: any) => l.type === "github");
  return (
    <>
      <div className="corner tl" />
      <h3>{p.title}</h3>
      <p>{p.summary ?? "Chưa có mô tả cho dự án này."}</p>
      {tags.length > 0 && (
        <div className="proj-tags">
          {tags.map((t: string) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      )}
      {(demo || github) && (
        <div className="proj-links">
          {demo && (
            <a href={demo.url} className="proj-link" target="_blank" rel="noreferrer">
              Xem demo →
            </a>
          )}
          {github && (
            <a href={github.url} className="proj-link" target="_blank" rel="noreferrer">
              Xem code →
            </a>
          )}
        </div>
      )}
    </>
  );
}

// <= 3 published projects: plain grid, each card fades/rises in on scroll
// (same as before). > 3: an auto-rotating carousel that advances every
// 10s, pauses on hover, with arrow/dot controls and a countdown bar —
// this is the layout that "kicks in" as the project count grows.
export default function ProjectsShowcase({ projects }: { projects: any[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const isMany = projects.length > GRID_THRESHOLD;
  const { index, goTo, pause, resume, cycleKey } = useAutoRotate(projects.length, AUTOPLAY_MS);

  useEffect(() => {
    if (!isMany) return;
    const track = trackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;
    if (track && card) track.scrollTo({ left: card.offsetLeft - 8, behavior: "smooth" });
  }, [index, isMany]);

  if (projects.length === 0) return null;

  if (!isMany) {
    return (
      <div className="projects-grid">
        {projects.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.08} className="lacquer proj-card">
            <div className="proj-num">{String(i + 1).padStart(2, "0")}</div>
            <ProjectCardInner p={p} />
          </Reveal>
        ))}
      </div>
    );
  }

  return (
    <div className="carousel-viewport" onMouseEnter={pause} onMouseLeave={resume}>
      <div className="carousel-track" ref={trackRef}>
        {projects.map((p, i) => (
          <div className="lacquer proj-card" key={p.id}>
            <div className="proj-num">{String(i + 1).padStart(2, "0")}</div>
            <ProjectCardInner p={p} />
          </div>
        ))}
      </div>
      <div className="carousel-controls">
        <button className="arrow-btn" onClick={() => goTo((index - 1 + projects.length) % projects.length)} aria-label="Dự án trước">
          ‹
        </button>
        <div className="carousel-dots">
          {projects.map((_, i) => (
            <button
              key={i}
              className={`dot ${i === index ? "dot-active" : ""}`}
              onClick={() => goTo(i)}
              aria-label={`Đi tới dự án ${i + 1}`}
            />
          ))}
        </div>
        <button className="arrow-btn" onClick={() => goTo((index + 1) % projects.length)} aria-label="Dự án tiếp theo">
          ›
        </button>
      </div>
      <div className="carousel-auto-track">
        <div key={cycleKey} className="carousel-auto-fill running" />
      </div>
    </div>
  );
}
