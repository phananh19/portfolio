import { query } from "./db";

// All reads are best-effort: if a table is empty or the DB isn't reachable
// yet, callers get [] / null instead of a thrown error, so the public page
// never crashes mid-interview — it just shows fewer sections.
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error("[portfolio-data]", err);
    return fallback;
  }
}

export interface Profile {
  user_id: string;
  full_name: string;
  tagline: string | null;
  bio: string | null;
  location: string | null;
  city: string | null;
  country: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  email_public: string | null;
  available_for_hire: boolean;
}

export async function getPrimaryProfile(): Promise<Profile | null> {
  return safe(async () => {
    const r = await query<Profile>(
      `SELECT user_id, full_name, tagline, bio, location, city, country,
              github_url, linkedin_url, email_public, available_for_hire
       FROM profiles ORDER BY created_at ASC LIMIT 1`
    );
    return r.rows[0] ?? null;
  }, null);
}

export interface SpokenLanguage { name: string; level: string; is_native: boolean }
export async function getSpokenLanguages(userId: string): Promise<SpokenLanguage[]> {
  return safe(async () => {
    const r = await query<SpokenLanguage>(
      `SELECT name, level, is_native FROM spoken_languages WHERE user_id = $1 ORDER BY sort_order`,
      [userId]
    );
    return r.rows;
  }, []);
}

export interface SkillCategory {
  category: string;
  skills: { name: string; proficiency_pct: number | null; level: string }[];
}
export async function getSkillsByCategory(userId: string): Promise<SkillCategory[]> {
  return safe(async () => {
    const r = await query<{ category: string; name: string; proficiency_pct: number | null; level: string }>(
      `SELECT sc.name AS category, s.name, s.proficiency_pct, s.level
       FROM skills s
       JOIN skill_categories sc ON sc.id = s.category_id
       WHERE s.user_id = $1
       ORDER BY sc.sort_order, s.sort_order`,
      [userId]
    );
    const map = new Map<string, SkillCategory>();
    for (const row of r.rows) {
      if (!map.has(row.category)) map.set(row.category, { category: row.category, skills: [] });
      map.get(row.category)!.skills.push({ name: row.name, proficiency_pct: row.proficiency_pct, level: row.level });
    }
    return [...map.values()];
  }, []);
}

export interface Experience {
  company_name: string;
  position: string;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
  tech_stack: string[] | null;
}
export async function getExperiences(userId: string): Promise<Experience[]> {
  return safe(async () => {
    const r = await query<Experience>(
      `SELECT company_name, position, start_date, end_date, is_current, description, tech_stack
       FROM experiences WHERE user_id = $1 ORDER BY start_date DESC`,
      [userId]
    );
    return r.rows;
  }, []);
}

export interface ProjectCard {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  tech_stack: string[] | null;
  tag_names: string[];
  github_url: string | null;
  demo_url: string | null;
}
export async function getFeaturedProjects(userId: string): Promise<ProjectCard[]> {
  return safe(async () => {
    const r = await query<{
      id: string; title: string; slug: string; summary: string | null; tech_stack: string[] | null; tag_names: string[];
    }>(
      `SELECT p.id, p.title, p.slug, p.summary, p.tech_stack,
              COALESCE(array_agg(t.name ORDER BY t.name) FILTER (WHERE t.id IS NOT NULL), '{}') AS tag_names
       FROM projects p
       LEFT JOIN project_tags pt ON pt.project_id = p.id
       LEFT JOIN tags t ON t.id = pt.tag_id
       WHERE p.user_id = $1 AND p.status = 'published'
       GROUP BY p.id
       ORDER BY p.is_featured DESC, p.sort_order, p.published_at DESC NULLS LAST
       LIMIT 6`,
      [userId]
    );
    const links = await query<{ project_id: string; type: string; url: string }>(
      `SELECT project_id, type, url FROM project_links WHERE project_id = ANY($1)`,
      [r.rows.map((p) => p.id)]
    );
    return r.rows.map((p) => ({
      ...p,
      github_url: links.rows.find((l) => l.project_id === p.id && l.type === "github")?.url ?? null,
      demo_url: links.rows.find((l) => l.project_id === p.id && l.type === "demo")?.url ?? null,
    }));
  }, []);
}

export interface Testimonial {
  author_name: string;
  author_title: string | null;
  author_company: string | null;
  content: string;
  rating: number | null;
}
export async function getTestimonials(userId: string): Promise<Testimonial[]> {
  return safe(async () => {
    const r = await query<Testimonial>(
      `SELECT author_name, author_title, author_company, content, rating
       FROM testimonials WHERE user_id = $1 AND is_published = TRUE
       ORDER BY is_featured DESC, sort_order LIMIT 4`,
      [userId]
    );
    return r.rows;
  }, []);
}

export interface Certification { name: string; issuer: string; issue_date: string }
export async function getCertifications(userId: string): Promise<Certification[]> {
  return safe(async () => {
    const r = await query<Certification>(
      `SELECT name, issuer, issue_date FROM certifications WHERE user_id = $1 ORDER BY issue_date DESC LIMIT 6`,
      [userId]
    );
    return r.rows;
  }, []);
}

export interface PortfolioStats {
  published_projects: number;
  total_experiences: number;
  total_skills: number;
  total_certs: number;
}
export async function getStats(userId: string): Promise<PortfolioStats | null> {
  return safe(async () => {
    const r = await query<PortfolioStats>(
      `SELECT published_projects, total_experiences, total_skills, total_certs
       FROM v_portfolio_stats WHERE user_id = $1`,
      [userId]
    );
    return r.rows[0] ?? null;
  }, null);
}
