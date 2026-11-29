/**
 * Vercel Serverless Function: GET /api/vercel-projects
 * Fetches deployed Vercel projects for this account/team and enriches them
 * with public GitHub repository metadata (description, topics, repo URL).
 */
export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.VERCEL_TOKEN || process.env.Vercel_Token;
  if (!token) {
    return res.status(200).json({
      configured: false,
      projects: [],
    });
  }

  const teamId = process.env.VERCEL_TEAM_ID || "";
  const excluded = new Set(
    (process.env.VERCEL_EXCLUDE_PROJECTS || "portfolio")
      .split(",")
      .map((name) => name.trim().toLowerCase())
      .filter(Boolean)
  );

  try {
    const apiUrl = new URL("https://api.vercel.com/v9/projects");
    apiUrl.searchParams.set("limit", "20");
    if (teamId) {
      apiUrl.searchParams.set("teamId", teamId);
    }

    const vercelRes = await fetch(apiUrl.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!vercelRes.ok) {
      return res.status(502).json({
        configured: true,
        error: "Unable to fetch projects from Vercel API.",
        projects: [],
      });
    }

    const data = await vercelRes.json();
    const rawProjects = Array.isArray(data.projects) ? data.projects : [];

    const activeProjects = rawProjects.filter((proj) => {
      const name = (proj.name || "").toLowerCase();
      if (!name || excluded.has(name)) return false;
      return Boolean(proj.targets?.production?.url || proj.latestDeployments?.length);
    });

    const enriched = await Promise.all(
      activeProjects.map(async (proj) => {
        const prodAlias =
          proj.targets?.production?.alias?.[0] ||
          proj.targets?.production?.url ||
          proj.latestDeployments?.[0]?.url ||
          "";

        const liveUrl = prodAlias ? `https://${prodAlias.replace(/^https?:\/\//, "")}` : "";

        let githubUrl = "";
        let description = "";
        let techStack = [];

        if (proj.framework) {
          techStack.push(proj.framework);
        }

        if (proj.link?.type === "github" && proj.link.org && proj.link.repo) {
          const slug = `${proj.link.org}/${proj.link.repo}`;
          githubUrl = `https://github.com/${slug}`;

          try {
            const ghRes = await fetch(`https://api.github.com/repos/${slug}`, {
              headers: { "User-Agent": "Portfolio-Auto-Sync" },
            });
            if (ghRes.ok) {
              const ghData = await ghRes.json();
              if (ghData.description) {
                description = ghData.description;
              }
              if (ghData.language && !techStack.includes(ghData.language)) {
                techStack.push(ghData.language);
              }
              if (Array.isArray(ghData.topics)) {
                ghData.topics.slice(0, 4).forEach((topic) => {
                  if (!techStack.includes(topic)) techStack.push(topic);
                });
              }
            }
          } catch {
            // Public GitHub metadata is optional; continue with Vercel data
          }
        }

        return {
          id: proj.id,
          name: formatProjectTitle(proj.name),
          slug: proj.name,
          liveUrl,
          githubUrl,
          description:
            description ||
            `Live web application deployed on Vercel${proj.framework ? ` (${proj.framework})` : ""}.`,
          techStack: techStack.length > 0 ? techStack : ["Vercel"],
          updatedAt: proj.updatedAt || null,
        };
      })
    );

    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json({
      configured: true,
      projects: enriched,
    });
  } catch {
    return res.status(500).json({
      configured: true,
      error: "Unexpected error while syncing Vercel projects.",
      projects: [],
    });
  }
}

function formatProjectTitle(slug) {
  return String(slug || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}
