import { query } from "./db";

// Read-side queries for the public homepage. Every function degrades
// gracefully (returns empty data instead of throwing) so a half-seeded
// database, or a cold Neon connection, never turns into a 500 page —
// the page just shows fewer sections instead of crashing.

export interface ProfileBundle {
  profile: Record<string, any> | null;
  languages: Record<string, any>[];
  skillGroups: { name: string; items: Record<string, any>[] }[];
  projects: (Record<string, any> & { links?: Record<string, any>[] })[];
  experiences: Record<string, any>[];
  certifications: Record<string, any>[];
  testimonials: Record<string, any>[];
  blogPosts: (Record<string, any> & { tag_names?: string[] })[];
  awards: Record<string, any>[];
  error?: boolean;
}

const EMPTY: ProfileBundle = {
  profile: null,
  languages: [],
  skillGroups: [],
  projects: [],
  experiences: [],
  certifications: [],
  testimonials: [],
  blogPosts: [],
  awards: [],
};

export async function getProfileBundle(): Promise<ProfileBundle> {
  try {
    const profileRes = await query(`SELECT * FROM profiles ORDER BY created_at ASC LIMIT 1`);
    const profile = profileRes.rows[0] ?? null;
    if (!profile) return EMPTY;

    const userId = profile.user_id;

    const [languagesRes, skillsRes, projectsRes, experiencesRes, certsRes, testimonialsRes, blogRes, awardsRes] =
      await Promise.all([
        query(`SELECT * FROM spoken_languages WHERE user_id = $1 ORDER BY sort_order`, [userId]),
        query(
          `SELECT s.*, sc.name AS category_name, sc.icon AS category_icon, COALESCE(sc.sort_order, 999) AS category_sort
           FROM skills s
           LEFT JOIN skill_categories sc ON sc.id = s.category_id
           WHERE s.user_id = $1
           ORDER BY category_sort, s.sort_order`,
          [userId]
        ),
        query(
          `SELECT * FROM v_projects_with_tags
           WHERE user_id = $1 AND status = 'published'
           ORDER BY is_featured DESC, sort_order ASC, published_at DESC
           LIMIT 6`,
          [userId]
        ),
        query(`SELECT * FROM experiences WHERE user_id = $1 ORDER BY start_date DESC`, [userId]),
        query(
          `SELECT * FROM certifications WHERE user_id = $1 ORDER BY issue_date DESC LIMIT 4`,
          [userId]
        ),
        query(
          `SELECT * FROM testimonials WHERE user_id = $1 AND is_published = TRUE ORDER BY sort_order LIMIT 3`,
          [userId]
        ),
        query(
          `SELECT * FROM v_blog_posts_with_tags
           WHERE user_id = $1 AND status = 'published'
           ORDER BY is_featured DESC, published_at DESC
           LIMIT 6`,
          [userId]
        ),
        query(
          `SELECT * FROM awards WHERE user_id = $1 ORDER BY is_featured DESC, issue_date DESC LIMIT 6`,
          [userId]
        ),
      ]);

    let projects = projectsRes.rows;
    if (projects.length > 0) {
      const ids = projects.map((p: any) => p.id);
      const linksRes = await query(
        `SELECT * FROM project_links WHERE project_id = ANY($1::uuid[]) ORDER BY sort_order`,
        [ids]
      );
      const linksByProject = new Map<string, any[]>();
      for (const link of linksRes.rows) {
        if (!linksByProject.has(link.project_id)) linksByProject.set(link.project_id, []);
        linksByProject.get(link.project_id)!.push(link);
      }
      projects = projects.map((p: any) => ({ ...p, links: linksByProject.get(p.id) ?? [] }));
    }

    const skillGroups = new Map<string, any[]>();
    for (const row of skillsRes.rows) {
      const key = row.category_name ?? "Khác";
      if (!skillGroups.has(key)) skillGroups.set(key, []);
      skillGroups.get(key)!.push(row);
    }

    return {
      profile,
      languages: languagesRes.rows,
      skillGroups: Array.from(skillGroups.entries()).map(([name, items]) => ({ name, items })),
      projects,
      experiences: experiencesRes.rows,
      certifications: certsRes.rows,
      testimonials: testimonialsRes.rows,
      blogPosts: blogRes.rows,
      awards: awardsRes.rows,
    };
  } catch (err) {
    console.error("[queries] getProfileBundle failed:", err);
    return { ...EMPTY, error: true };
  }
}
