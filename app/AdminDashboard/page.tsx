import ScrollReveal from "@/components/ScrollReveal";
import "./portfolio.css";
import { getCertifications, getExperiences, getFeaturedProjects, getPrimaryProfile, getSkillsByCategory, getSpokenLanguages, getStats, getTestimonials } from "@/lib/portfolio-data";

// import {
//   getPrimaryProfile,
//   getSpokenLanguages,
//   getSkillsByCategory,
//   getExperiences,
//   getFeaturedProjects,
//   getTestimonials,
//   getCertifications,
//   getStats,
// } from "@/lib/portfolio-data";

export const revalidate = 0; // always fetch fresh — this is a live demo of the DB, not a static build

function formatDateRange(start: string, end: string | null, isCurrent: boolean) {
  const s = new Date(start).getFullYear();
  if (isCurrent) return `${s} — hiện tại`;
  if (!end) return `${s}`;
  return `${s} — ${new Date(end).getFullYear()}`;
}

export default async function Home() {
  const profile = await getPrimaryProfile();
  const userId = profile?.user_id ?? null;

  const [languages, skillGroups, experiences, projects, testimonials, certifications, stats] = userId
    ? await Promise.all([
        getSpokenLanguages(userId),
        getSkillsByCategory(userId),
        getExperiences(userId),
        getFeaturedProjects(userId),
        getTestimonials(userId),
        getCertifications(userId),
        getStats(userId),
      ])
    : [[], [], [], [], [], [], null];

  const name = profile?.full_name ?? "Chưa có hồ sơ";
  const tagline = profile?.tagline ?? "Chưa thiết lập profile trong database";
  const bio = profile?.bio;
  const location = profile?.location ?? profile?.city ?? "—";

  return (
    <div className="lp-page">
      <ScrollReveal />

      <nav>
        <div className="lp-wrap">
          <div className="lp-brand">
            {name.split(" ").slice(-2).join(" ") || name}
            <span>.</span>
          </div>
          <div className="lp-navlinks">
            <a href="#about">Giới thiệu</a>
            <a href="#skills">Kỹ năng</a>
            <a href="#projects">Dự án</a>
            <a href="#experience">Hành trình</a>
            <a href="#contact">Liên hệ</a>
            <a href="/admin">Quản trị ↗</a>
          </div>
        </div>
      </nav>

      <header className="lp-hero">
        <div className="lp-wrap lp-hero-grid">
          <div>
            <span className="lp-eyebrow">{location}</span>
            <h1>{tagline}</h1>
            {stats && (
              <p className="lp-lede">
                {stats.published_projects} dự án đã publish · {stats.total_skills} kỹ năng ·{" "}
                {stats.total_experiences} vị trí công việc — tất cả lấy trực tiếp từ database.
              </p>
            )}
            <div className="lp-hero-cta">
              <a href="#projects" className="lp-btn lp-btn-primary">
                Xem dự án
              </a>
              <a href="#contact" className="lp-btn lp-btn-ghost">
                Liên hệ
              </a>
            </div>
          </div>

          <div className="lp-lacquer lp-hero-visual lp-reveal">
            <div className="lp-corner lp-corner-tl" />
            <div className="lp-corner lp-corner-br" />
            <svg className="lp-brush-motif" viewBox="0 0 400 140" fill="none">
              <path d="M10 100 Q 80 20, 150 70 T 300 50 T 390 90" stroke="#B8944F" strokeWidth="1" opacity="0.5" />
              <path d="M20 60 Q 100 110, 180 55 T 340 75" stroke="#8A2E3A" strokeWidth="1" opacity="0.4" />
              <circle cx="150" cy="70" r="2.5" fill="#B8944F" />
              <circle cx="300" cy="50" r="2.5" fill="#B8944F" />
            </svg>
            <div className="lp-pills">
              {(skillGroups.flatMap((g) => g.skills).slice(0, 6).length > 0
                ? skillGroups.flatMap((g) => g.skills).slice(0, 6).map((s) => s.name)
                : ["Next.js", "NestJS", "TypeScript", "PostgreSQL", "Prisma", "Python"]
              ).map((n) => (
                <span key={n} className="lp-pill">
                  {n}
                </span>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="lp-wrap">
        <div className="lp-divider">
          <div className="lp-line" />
          <div className="lp-mark" />
          <div className="lp-line" />
        </div>
      </div>

      <section id="about">
        <div className="lp-wrap">
          <span className="lp-eyebrow lp-reveal">Giới thiệu</span>
          <div className="lp-about-grid">
            <div className="lp-about-body lp-reveal">
              <h2>Về {name}</h2>
              {bio ? (
                <p>{bio}</p>
              ) : (
                <p>
                  Chưa có bio trong bảng <strong>profiles</strong>. Thêm qua /admin hoặc trực tiếp trong database.
                </p>
              )}
            </div>
            <div className="lp-lacquer lp-facts lp-reveal">
              <div className="lp-corner lp-corner-tl" />
              <dl>
                <dt>Vị trí</dt>
                <dd>{location}</dd>
                <dt>Ngôn ngữ</dt>
                <dd>{languages.length > 0 ? languages.map((l) => l.name).join(", ") : "Chưa thiết lập"}</dd>
                <dt>Nhận dự án</dt>
                <dd>{profile?.available_for_hire ? "Có" : "Hiện tại chưa"}</dd>
                <dt>Liên hệ</dt>
                <dd>{profile?.email_public ?? "—"}</dd>
              </dl>
            </div>
          </div>

          {stats && (
            <div className="lp-stats-row">
              <div className="lp-lacquer lp-stat lp-reveal">
                <div className="lp-stat-num">{stats.published_projects}</div>
                <div className="lp-stat-label">Dự án đã publish</div>
              </div>
              <div className="lp-lacquer lp-stat lp-reveal">
                <div className="lp-stat-num">{stats.total_skills}</div>
                <div className="lp-stat-label">Kỹ năng</div>
              </div>
              <div className="lp-lacquer lp-stat lp-reveal">
                <div className="lp-stat-num">{stats.total_experiences}</div>
                <div className="lp-stat-label">Kinh nghiệm làm việc</div>
              </div>
              <div className="lp-lacquer lp-stat lp-reveal">
                <div className="lp-stat-num">{stats.total_certs}</div>
                <div className="lp-stat-label">Chứng chỉ</div>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="lp-wrap">
        <div className="lp-divider">
          <div className="lp-line" />
          <div className="lp-mark" />
          <div className="lp-line" />
        </div>
      </div>

      {skillGroups.length > 0 && (
        <>
          <section id="skills">
            <div className="lp-wrap">
              <span className="lp-eyebrow lp-reveal">Kỹ năng</span>
              <h2 className="lp-reveal" style={{ marginTop: 14 }}>
                Trực tiếp từ bảng skills
              </h2>
              <div className="lp-skills-grid">
                {skillGroups.map((group) => (
                  <div className="lp-lacquer lp-skill-cat lp-reveal" key={group.category}>
                    <h3>{group.category}</h3>
                    {group.skills.map((s) => (
                      <div className="lp-skill-row" key={s.name}>
                        <div className="lp-skill-name">
                          <span>{s.name}</span>
                        </div>
                        <div className="lp-skill-track">
                          <div className="lp-skill-fill" data-w={s.proficiency_pct ?? 60} />
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="lp-wrap">
            <div className="lp-divider">
              <div className="lp-line" />
              <div className="lp-mark" />
              <div className="lp-line" />
            </div>
          </div>
        </>
      )}

      {projects.length > 0 && (
        <>
          <section id="projects">
            <div className="lp-wrap">
              <span className="lp-eyebrow lp-reveal">Dự án</span>
              <h2 className="lp-reveal" style={{ marginTop: 14 }}>
                Dự án đã publish
              </h2>
              <div className="lp-projects-grid">
                {projects.map((p, i) => (
                  <div className="lp-lacquer lp-proj-card lp-reveal" key={p.id}>
                    <div className="lp-corner lp-corner-tl" />
                    <div className="lp-proj-num">{String(i + 1).padStart(2, "0")}</div>
                    <h3>{p.title}</h3>
                    <p>{p.summary ?? "Chưa có mô tả cho dự án này."}</p>
                    <div className="lp-proj-tags">
                      {(p.tag_names.length > 0 ? p.tag_names : p.tech_stack ?? []).slice(0, 5).map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                    <a href={p.demo_url ?? p.github_url ?? "#"} className="lp-proj-link">
                      {p.demo_url ? "Xem demo" : p.github_url ? "Xem code" : "Chi tiết"} <span className="lp-arrow">→</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="lp-wrap">
            <div className="lp-divider">
              <div className="lp-line" />
              <div className="lp-mark" />
              <div className="lp-line" />
            </div>
          </div>
        </>
      )}

      {experiences.length > 0 && (
        <>
          <section id="experience">
            <div className="lp-wrap">
              <span className="lp-eyebrow lp-reveal">Hành trình</span>
              <h2 className="lp-reveal" style={{ marginTop: 14 }}>
                Kinh nghiệm làm việc
              </h2>
              <div className="lp-timeline">
                {experiences.map((e) => (
                  <div className="lp-tl-item lp-reveal" key={`${e.company_name}-${e.start_date}`}>
                    <div className="lp-tl-year">{formatDateRange(e.start_date, e.end_date, e.is_current)}</div>
                    <h3>
                      {e.position} · {e.company_name}
                    </h3>
                    {e.description && <p>{e.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="lp-wrap">
            <div className="lp-divider">
              <div className="lp-line" />
              <div className="lp-mark" />
              <div className="lp-line" />
            </div>
          </div>
        </>
      )}

      {testimonials.length > 0 && (
        <section id="testimonials">
          <div className="lp-wrap">
            <span className="lp-eyebrow lp-reveal">Nhận xét</span>
            <h2 className="lp-reveal" style={{ marginTop: 14 }}>
              Đồng nghiệp và khách hàng nói gì
            </h2>
            <div className="lp-testimonial-grid">
              {testimonials.map((t) => (
                <div className="lp-lacquer lp-testimonial lp-reveal" key={t.author_name}>
                  <p className="lp-quote">&ldquo;{t.content}&rdquo;</p>
                  <div className="lp-author">
                    <strong>{t.author_name}</strong>
                    {t.author_title && ` · ${t.author_title}`}
                    {t.author_company && ` · ${t.author_company}`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {certifications.length > 0 && (
        <div className="lp-wrap">
          <div className="lp-certs-row">
            {certifications.map((c) => (
              <div className="lp-cert-pill" key={c.name}>
                <strong>{c.name}</strong> — {c.issuer}
              </div>
            ))}
          </div>
        </div>
      )}

      <section id="contact">
        <div className="lp-wrap">
          <div className="lp-lacquer lp-contact-panel lp-reveal">
            <div className="lp-corner lp-corner-tl" />
            <div className="lp-corner lp-corner-br" />
            <span className="lp-eyebrow" style={{ justifyContent: "center" }}>
              Liên hệ
            </span>
            <h2 style={{ marginTop: 14 }}>Có một hệ thống cần được xây?</h2>
            <p className="lp-lede">Đang nhận các dự án full-stack, tích hợp AI, hoặc thiết kế lại database.</p>
            <div className="lp-contact-links">
              {profile?.email_public && <a href={`mailto:${profile.email_public}`}>✉ {profile.email_public}</a>}
              {profile?.github_url && (
                <a href={profile.github_url} target="_blank" rel="noreferrer">
                  GitHub ↗
                </a>
              )}
              {profile?.linkedin_url && (
                <a href={profile.linkedin_url} target="_blank" rel="noreferrer">
                  LinkedIn ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer>
        <p>
          © {new Date().getFullYear()} {name} · Dữ liệu lấy trực tiếp từ PostgreSQL · <a href="/admin">Xem admin console</a>
        </p>
      </footer>
    </div>
  );
}
