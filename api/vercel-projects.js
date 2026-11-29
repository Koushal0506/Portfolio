/**
 * Vercel Serverless Function: GET /api/vercel-projects
 * Fetches deployed Vercel projects for this account/team and enriches them
 * with real metadata from GitHub (description, README, languages, topics)
 * and the project's live homepage HTML (<title>, meta description, intro <p>).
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
        let subtitle = "";
        const techStack = [];

        if (proj.framework) {
          techStack.push(formatFrameworkName(proj.framework));
        }

        if (proj.link?.type === "github" && proj.link.org && proj.link.repo) {
          const slug = `${proj.link.org}/${proj.link.repo}`;
          githubUrl = `https://github.com/${slug}`;

          const ghInfo = await fetchGitHubMetadata(slug);
          if (ghInfo.description) {
            description = ghInfo.description;
          }
          ghInfo.tech.forEach((t) => {
            if (!techStack.some((existing) => existing.toLowerCase() === t.toLowerCase())) {
              techStack.push(t);
            }
          });
        }

        // If GitHub had no description/README, read the live homepage's own title & summary
        if (liveUrl && (!description || !subtitle)) {
          const pageMeta = await fetchLivePageMetadata(liveUrl);
          if (!subtitle && pageMeta.title) {
            subtitle = pageMeta.title;
          }
          if (!description && pageMeta.description) {
            description = pageMeta.description;
          }
        }

        return {
          id: proj.id,
          name: formatProjectTitle(proj.name),
          subtitle: subtitle || "Live Vercel Deployment",
          slug: proj.name,
          liveUrl,
          githubUrl,
          description:
            description ||
            `Live web application deployed on Vercel${proj.framework ? ` (${proj.framework})` : ""}.`,
          techStack: techStack.length > 0 ? techStack.slice(0, 6) : ["Vercel"],
          updatedAt: proj.updatedAt || null,
        };
      })
    );

    res.setHeader("Cache-Control", "no-store, max-age=0");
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

async function fetchGitHubMetadata(slug) {
  let description = "";
  const tech = [];

  try {
    const [repoRes, langRes, readmeRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${slug}`, {
        headers: { "User-Agent": "Portfolio-Auto-Sync" },
      }),
      fetch(`https://api.github.com/repos/${slug}/languages`, {
        headers: { "User-Agent": "Portfolio-Auto-Sync" },
      }),
      fetch(`https://api.github.com/repos/${slug}/readme`, {
        headers: {
          "User-Agent": "Portfolio-Auto-Sync",
          Accept: "application/vnd.github.raw",
        },
      }),
    ]);

    if (repoRes.ok) {
      const ghData = await repoRes.json();
      if (ghData.description) {
        description = ghData.description.trim();
      }
      if (Array.isArray(ghData.topics)) {
        ghData.topics.slice(0, 4).forEach((topic) => tech.push(topic));
      }
    }

    if (langRes.ok) {
      const langs = await langRes.json();
      Object.keys(langs)
        .filter((lang) => lang !== "Procfile")
        .slice(0, 5)
        .forEach((lang) => tech.push(lang));
    }

    if (!description && readmeRes.ok) {
      const readme = await readmeRes.text();
      description = extractReadmeSummary(readme);
    }
  } catch {
    // Optional metadata
  }

  return { description, tech };
}

async function fetchLivePageMetadata(liveUrl) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const pageRes = await fetch(liveUrl, {
      headers: { "User-Agent": "Portfolio-Auto-Sync" },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!pageRes.ok) return { title: "", description: "" };
    const contentType = pageRes.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) return { title: "", description: "" };

    const html = await pageRes.text();
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const metaDescMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["']/i) ||
      html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["']/i);

    let title = titleMatch ? decodeEntities(stripTags(titleMatch[1])).trim() : "";
    let description = metaDescMatch ? decodeEntities(metaDescMatch[1]).trim() : "";

    if (!description) {
      const pMatches = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
      for (const m of pMatches) {
        const text = decodeEntities(stripTags(m[1])).replace(/\s+/g, " ").trim();
        if (text.length >= 45 && !text.toLowerCase().includes("javascript")) {
          description = text.length > 240 ? `${text.slice(0, 237)}...` : text;
          break;
        }
      }
    }

    if (title.toLowerCase().includes("vercel") && title.toLowerCase().includes("login")) {
      return { title: "", description: "" };
    }

    return { title, description };
  } catch {
    return { title: "", description: "" };
  }
}

function extractReadmeSummary(markdown) {
  const lines = markdown.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (
      !trimmed ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("!") ||
      trimmed.startsWith("[!") ||
      trimmed.startsWith("```") ||
      trimmed.startsWith("|") ||
      trimmed.startsWith("-") ||
      trimmed.startsWith("*")
    ) {
      continue;
    }
    const clean = trimmed.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "");
    if (clean.length >= 35) {
      return clean.length > 240 ? `${clean.slice(0, 237)}...` : clean;
    }
  }
  return "";
}

function stripTags(html) {
  return String(html || "").replace(/<[^>]+>/g, " ");
}

function decodeEntities(text) {
  return String(text || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function formatFrameworkName(fw) {
  const map = {
    flask: "Flask",
    nextjs: "Next.js",
    vite: "Vite",
    fastapi: "FastAPI",
    python: "Python",
  };
  return map[String(fw).toLowerCase()] || fw;
}

function formatProjectTitle(slug) {
  return String(slug || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}
