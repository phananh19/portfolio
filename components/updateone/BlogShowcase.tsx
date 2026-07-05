"use client";

import { useEffect, useRef } from "react";
import Reveal from "./Reveal";
import { useAutoRotate } from "@/hooks/useAutoRotate";

const GRID_THRESHOLD = 3;
const AUTOPLAY_MS = 10000;

function formatDate(value: unknown): string {
  if (!value) return "";
  const d = new Date(value as string);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("vi-VN", { year: "numeric", month: "short", day: "2-digit" });
}

function PostCardInner({ p }: { p: any }) {
  const tags: string[] = (p.tag_names ?? []).slice(0, 3);
  return (
    <>
      <div className="corner tl" />
      <div className="post-meta">
        {formatDate(p.published_at)}
        {p.read_time_min ? ` · ${p.read_time_min} phút đọc` : ""}
      </div>
      <h3>{p.title}</h3>
      <p>{p.excerpt ?? "Chưa có tóm tắt cho bài viết này."}</p>
      {tags.length > 0 && (
        <div className="proj-tags">
          {tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      )}
      <a href={`/blog/${p.slug}`} className="proj-link">
        Đọc bài viết →
      </a>
    </>
  );
}

// Same adaptive pattern as ProjectsShowcase: <=3 posts render as a static
// grid; more than that switches to a 10s auto-rotating carousel.
export default function BlogShowcase({ posts }: { posts: any[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const isMany = posts.length > GRID_THRESHOLD;
  const { index, goTo, pause, resume, cycleKey } = useAutoRotate(posts.length, AUTOPLAY_MS);

  useEffect(() => {
    if (!isMany) return;
    const track = trackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;
    if (track && card) track.scrollTo({ left: card.offsetLeft - 8, behavior: "smooth" });
  }, [index, isMany]);

  if (posts.length === 0) return null;

  if (!isMany) {
    return (
      <div className="projects-grid">
        {posts.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.08} className="lacquer proj-card post-card">
            <PostCardInner p={p} />
          </Reveal>
        ))}
      </div>
    );
  }

  return (
    <div className="carousel-viewport" onMouseEnter={pause} onMouseLeave={resume}>
      <div className="carousel-track" ref={trackRef}>
        {posts.map((p) => (
          <div className="lacquer proj-card post-card" key={p.id}>
            <PostCardInner p={p} />
          </div>
        ))}
      </div>
      <div className="carousel-controls">
        <button className="arrow-btn" onClick={() => goTo((index - 1 + posts.length) % posts.length)} aria-label="Bài trước">
          ‹
        </button>
        <div className="carousel-dots">
          {posts.map((_, i) => (
            <button key={i} className={`dot ${i === index ? "dot-active" : ""}`} onClick={() => goTo(i)} aria-label={`Đi tới bài ${i + 1}`} />
          ))}
        </div>
        <button className="arrow-btn" onClick={() => goTo((index + 1) % posts.length)} aria-label="Bài tiếp theo">
          ›
        </button>
      </div>
      <div className="carousel-auto-track">
        <div key={cycleKey} className="carousel-auto-fill running" />
      </div>
    </div>
  );
}
