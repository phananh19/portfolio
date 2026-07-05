"use client";

import { useAutoRotate } from "@/hooks/useAutoRotate";
import Reveal from "./Reveal";
// import { useAutoRotate } from "@/hooks/useAutoRotate";

const GRID_THRESHOLD = 2; // 2 or fewer -> static side-by-side. More -> auto-rotating single slide.
const AUTOPLAY_MS = 10000;

function TestimonialInner({ t }: { t: any }) {
  return (
    <>
      <p className="quote">&ldquo;{t.content}&rdquo;</p>
      <div className="testimonial-author">
        <strong>{t.author_name}</strong>
        {t.author_title && ` · ${t.author_title}`}
        {t.author_company && `, ${t.author_company}`}
      </div>
    </>
  );
}

export default function TestimonialsShowcase({ testimonials }: { testimonials: any[] }) {
  const isMany = testimonials.length > GRID_THRESHOLD;
  const { index, goTo, pause, resume, cycleKey } = useAutoRotate(testimonials.length, AUTOPLAY_MS);

  if (testimonials.length === 0) return null;

  if (!isMany) {
    return (
      <div className="testimonial-grid">
        {testimonials.map((t, i) => (
          <Reveal key={t.id} delay={i * 0.08} className="lacquer testimonial-card">
            <TestimonialInner t={t} />
          </Reveal>
        ))}
      </div>
    );
  }

  return (
    <div className="testimonial-carousel" onMouseEnter={pause} onMouseLeave={resume}>
      <div className="lacquer testimonial-card testimonial-slide" key={index}>
        <TestimonialInner t={testimonials[index]} />
      </div>
      <div className="carousel-dots">
        {testimonials.map((_, i) => (
          <button
            key={i}
            className={`dot ${i === index ? "dot-active" : ""}`}
            onClick={() => goTo(i)}
            aria-label={`Nhận xét ${i + 1}`}
          />
        ))}
      </div>
      <div className="carousel-auto-track">
        <div key={cycleKey} className="carousel-auto-fill running" />
      </div>
    </div>
  );
}
