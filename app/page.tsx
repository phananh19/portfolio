import ProjectsShowcase from "@/components/update/ProjectsShowcase";
import Reveal from "@/components/update/Reveal";
import SkillCategoryCard from "@/components/update/SkillCategoryCard";
import StatCounter from "@/components/update/StatCounter";
import TestimonialsShowcase from "@/components/update/TestimonialsShowcase";
import VisitTracker from "@/components/update/VisitTracker";
import AwardsStrip from "@/components/updateone/AwardsStrip";
import BlogShowcase from "@/components/updateone/BlogShowcase";
import { getProfileBundle } from "@/lib/updateone/queries";
// import { getProfileBundle } from "@/lib/update/queries";
import type { Metadata } from "next";
import Link from "next/link";
// import { getProfileBundle } from "@/lib/queries";
// import Reveal from "@/components/Reveal";
// import VisitTracker from "@/components/VisitTracker";
// import StatCounter from "@/components/StatCounter";
// import SkillCategoryCard from "@/components/SkillCategoryCard";
// import ProjectsShowcase from "@/components/ProjectsShowcase";
// import TestimonialsShowcase from "@/components/TestimonialsShowcase";
// import BlogShowcase from "@/components/BlogShowcase";
// import AwardsStrip from "@/components/AwardsStrip";

export const revalidate = 60; // re-fetch from Postgres at most once a minute

function formatDate(value: unknown): string {
  if (!value) return "";
  const d = new Date(value as string);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("vi-VN", { year: "numeric", month: "short" });
}

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getProfileBundle();
  if (!profile) return { title: "Portfolio Pro" };
  return {
    title: profile.meta_title || `${profile.full_name} — ${profile.tagline ?? "Full-stack Developer"}`,
    description: profile.meta_description || profile.bio || undefined,
  };
}

function Divider() {
  return (
    <div className="wrap">
      <div className="pf-divider">
        <div className="line" />
        <div className="mark" />
        <div className="line" />
      </div>
    </div>
  );
}

export default async function HomePage() {
  const { profile, languages, skillGroups, projects, experiences, certifications, testimonials, blogPosts, awards } =
    await getProfileBundle();

  if (!profile) return <EmptyState />;

  const featuredSkills = skillGroups
    .flatMap((g) => g.items)
    .filter((s) => s.is_featured)
    .slice(0, 6);

  return (
    <div className="pf">
      <div className="bg-glow" />
      <VisitTracker profileId={profile.id} />

      <nav className="pf-nav">
        <div className="wrap">
          <div className="brand">
            {profile.full_name?.split(" ").slice(0, -4).join(" ") || profile.full_name}
            <span>.</span>
          </div>
          <div className="navlinks">
            <a href="#about">Giới thiệu</a>
            <a href="#skills">Kỹ năng</a>
            <a href="#projects">Dự án</a>
            {blogPosts.length > 0 && <a href="#blog">Bài viết</a>}
            {experiences.length > 0 && <a href="#experience">Hành trình</a>}
            <a href="#contact">Liên hệ</a>
            <Link href="/admin" className="admin-link">
              Admin
            </Link>
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="wrap hero-grid">
          <div>
            {profile.location && <span className="eyebrow">{profile.location}</span>}
            <h1>
              {profile.tagline ? (
                profile.tagline
              ) : (
                <>
                  Xây hệ thống chạy được, <em>không chỉ đẹp trên demo.</em>
                </>
              )}
            </h1>
            <p className="lede">
              {profile.bio ?? `${profile.full_name} — lập trình viên full-stack.`}
            </p>
            <div className="hero-cta">
              <a href="#projects" className="btn btn-primary">
                Xem dự án
              </a>
              <a href="#contact" className="btn btn-ghost">
                Liên hệ
              </a>
            </div>
          </div>

          <Reveal className="lacquer hero-visual">
            <div className="corner tl" />
            <div className="corner br" />
            <svg viewBox="0 0 400 140" fill="none" style={{ width: "100%", height: 130 }}>
              <path
                d="M10 100 Q 80 20, 150 70 T 300 50 T 390 90"
                stroke="#B8944F"
                strokeWidth="1"
                opacity="0.5"
              />
              <path
                d="M20 60 Q 100 110, 180 55 T 340 75"
                stroke="#8A2E3A"
                strokeWidth="1"
                opacity="0.4"
              />
              <circle cx="150" cy="70" r="2.5" fill="#B8944F" />
              <circle cx="300" cy="50" r="2.5" fill="#B8944F" />
            </svg>
            {featuredSkills.length > 0 && (
              <div className="pills">
                {featuredSkills.map((s) => (
                  <span key={s.id} className="pill">
                    {s.name}
                  </span>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </header>

      <Divider />

      <section id="about" className="pf-section">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Giới thiệu</span>
          </Reveal>
          <div className="about-grid">
            <Reveal className="about-body">
              <h2>Được dựng từ dữ liệu thật, không phải nội dung mẫu.</h2>
              {profile.bio ? (
                <p>{profile.bio}</p>
              ) : (
                <p>Chưa có tiểu sử — cập nhật cột <strong>bio</strong> trong bảng profiles.</p>
              )}
            </Reveal>
            <Reveal delay={0.1} className="lacquer facts">
              <div className="corner tl" />
              <dl>
                {profile.location && (
                  <>
                    <dt>Vị trí</dt>
                    <dd>{profile.location}</dd>
                  </>
                )}
                {languages.length > 0 && (
                  <>
                    <dt>Ngôn ngữ</dt>
                    <dd>{languages.map((l) => l.name).join(", ")}</dd>
                  </>
                )}
                {profile.available_for_hire !== null && (
                  <>
                    <dt>Nhận dự án</dt>
                    <dd>{profile.available_for_hire ? "Có" : "Hiện chưa nhận"}</dd>
                  </>
                )}
                {certifications.length > 0 && (
                  <>
                    <dt>Chứng chỉ</dt>
                    <dd>{certifications.length} chứng chỉ</dd>
                  </>
                )}
              </dl>
            </Reveal>
          </div>

          <AwardsStrip awards={awards} />

          <div className="stats-row">
            <Reveal className="lacquer stat">
              <StatCounter value={projects.length} />
              <div className="stat-label">Dự án đã publish</div>
            </Reveal>
            <Reveal delay={0.06} className="lacquer stat">
              <StatCounter value={skillGroups.flatMap((g) => g.items).length} />
              <div className="stat-label">Kỹ năng</div>
            </Reveal>
            <Reveal delay={0.12} className="lacquer stat">
              <StatCounter value={experiences.length} />
              <div className="stat-label">Kinh nghiệm làm việc</div>
            </Reveal>
            <Reveal delay={0.18} className="lacquer stat">
              <StatCounter value={certifications.length} />
              <div className="stat-label">Chứng chỉ</div>
            </Reveal>
          </div>
        </div>
      </section>

      {skillGroups.length > 0 && (
        <>
          <Divider />
          <section id="skills" className="pf-section">
            <div className="wrap">
              <Reveal>
                <span className="eyebrow">Kỹ năng</span>
                <h2 style={{ marginTop: 14 }}>Công cụ dùng hằng ngày</h2>
              </Reveal>
              <div className="skills-grid">
                {skillGroups.map((group, i) => (
                  <SkillCategoryCard key={group.name} name={group.name} items={group.items} delay={i * 0.06} />
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {projects.length > 0 && (
        <>
          <Divider />
          <section id="projects" className="pf-section">
            <div className="wrap">
              <Reveal>
                <span className="eyebrow">Dự án</span>
                <h2 style={{ marginTop: 14 }}>Dự án nổi bật</h2>
              </Reveal>
              <ProjectsShowcase projects={projects} />
            </div>
          </section>
        </>
      )}

      {blogPosts.length > 0 && (
        <>
          <Divider />
          <section id="blog" className="pf-section">
            <div className="wrap">
              <Reveal>
                <span className="eyebrow">Bài viết</span>
                <h2 style={{ marginTop: 14 }}>Ghi lại những gì đã học</h2>
              </Reveal>
              <BlogShowcase posts={blogPosts} />
            </div>
          </section>
        </>
      )}

      {experiences.length > 0 && (
        <>
          <Divider />
          <section id="experience" className="pf-section">
            <div className="wrap">
              <Reveal>
                <span className="eyebrow">Hành trình</span>
                <h2 style={{ marginTop: 14 }}>Kinh nghiệm làm việc</h2>
              </Reveal>
              <div className="timeline">
                {experiences.map((exp) => (
                  <Reveal key={exp.id} className="tl-item">
                    <div className="tl-year">
                      {formatDate(exp.start_date)} — {exp.is_current ? "Hiện tại" : formatDate(exp.end_date)}
                    </div>
                    <h3>
                      {exp.position} · {exp.company_name}
                    </h3>
                    {exp.description && <p>{exp.description}</p>}
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {testimonials.length > 0 && (
        <>
          <Divider />
          <section className="pf-section">
            <div className="wrap">
              <Reveal>
                <span className="eyebrow">Nhận xét</span>
                <h2 style={{ marginTop: 14 }}>Khách hàng nói gì</h2>
              </Reveal>
              <TestimonialsShowcase testimonials={testimonials} />
            </div>
          </section>
        </>
      )}

      <section id="contact" className="pf-section">
        <div className="wrap">
          <Reveal className="lacquer contact-panel">
            <div className="corner tl" />
            <div className="corner br" />
            <span className="eyebrow" style={{ justifyContent: "center" }}>
              Liên hệ
            </span>
            <h2 style={{ marginTop: 14 }}>Có một hệ thống cần được xây?</h2>
            <p className="lede">Đang nhận các dự án full-stack, tích hợp AI, hoặc thiết kế lại database.</p>
            <div className="contact-links">
              {profile.email_public && <a href={`mailto:${profile.email_public}`}>✉ {profile.email_public}</a>}
              {profile.github_url && (
                <a href={profile.github_url} target="_blank" rel="noreferrer">
                  GitHub ↗
                </a>
              )}
              {profile.linkedin_url && (
                <a href={profile.linkedin_url} target="_blank" rel="noreferrer">
                  LinkedIn ↗
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="pf-footer">
        <p>
          © {new Date().getFullYear()} {profile.full_name} · Dữ liệu từ portfolio_pro ·{" "}
          <Link href="/admin">Admin console</Link>
        </p>
      </footer>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="pf">
      <div className="bg-glow" />
      <div className="empty-state">
        <div className="lacquer">
          <div className="corner tl" />
          <div className="corner br" />
          <span className="eyebrow" style={{ justifyContent: "center" }}>
            Chưa có dữ liệu
          </span>
          <h2 style={{ marginTop: 14 }}>Trang này đang chờ được lấp đầy.</h2>
          <p className="lede" style={{ margin: "14px auto 24px" }}>
            Chưa có bản ghi nào trong bảng <code>profiles</code>. Thêm một profile qua bảng điều
            khiển admin, hoặc import JSON/Excel để trang này tự hiển thị dữ liệu thật.
          </p>
          <Link href="/admin" className="btn btn-primary">
            Mở admin console
          </Link>
        </div>
      </div>
    </div>
  );
}
