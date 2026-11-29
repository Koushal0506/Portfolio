document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobileViewport = window.matchMedia("(max-width: 768px)").matches;
  const currentPage = document.body.dataset.page || "home";

  const loader = document.getElementById("arena-loader");
  const header = document.querySelector(".site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const backToTopBtn = document.getElementById("back-to-top");
  const heroGlow = document.getElementById("hero-parallax-glow");

  // Dismiss entrance loader on home page
  if (loader) {
    const hideDelay = prefersReducedMotion ? 0 : 480;
    setTimeout(() => {
      loader.classList.add("hidden");
    }, hideDelay);
  }

  // Mobile navigation drawer
  function setMenuOpen(isOpen) {
    if (!menuToggle || !navMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    navMenu.classList.toggle("open", isOpen);
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isCurrentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isCurrentlyOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });
  }

  // Header scroll state & Back-to-Top visibility
  function handleScrollUI() {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", y > 16);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", y > 360);
    }
  }
  window.addEventListener("scroll", handleScrollUI, { passive: true });
  handleScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  // Render Featured Projects (Home), All Projects (Projects), or Dedicated Project Details
  const baseProjects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
  const featuredGrid = document.getElementById("featured-projects-grid");
  const allProjectsGrid = document.getElementById("all-projects-grid");
  const detailRoot = document.getElementById("project-detail-root");

  if (featuredGrid && baseProjects.length > 0) {
    baseProjects
      .filter((proj) => proj.featured)
      .forEach((proj) => {
        featuredGrid.appendChild(buildProjectCard(proj));
      });
  }

  if (allProjectsGrid && baseProjects.length > 0) {
    baseProjects.forEach((proj) => {
      allProjectsGrid.appendChild(buildProjectCard(proj));
    });
    loadAutoSyncedVercelProjects(allProjectsGrid, baseProjects);
  }

  if (detailRoot) {
    renderProjectDetailsPage(detailRoot, baseProjects);
  }

  // Copy email address to clipboard
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email;
      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = "Copied!";
        setTimeout(() => {
          copyEmailBtn.textContent = "Copy";
        }, 2000);
      } catch {
        copyEmailBtn.textContent = "koushal15156@gmail.com";
      }
    });
  }

  // Formspree Contact & Inquiry Submission with Validation
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const submitBtn = document.getElementById("contact-submit-btn");
    const submitText = submitBtn?.querySelector(".submit-text");
    const successBox = document.getElementById("form-status-success");
    const errorBox = document.getElementById("form-status-error");

    const fields = {
      name: {
        input: document.getElementById("contact-name"),
        error: document.getElementById("error-name"),
        validate: (val) => (val.trim().length >= 2 ? "" : "Please enter your full name."),
      },
      email: {
        input: document.getElementById("contact-email"),
        error: document.getElementById("error-email"),
        validate: (val) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
            ? ""
            : "Please enter a valid email address.",
      },
      subject: {
        input: document.getElementById("contact-subject"),
        error: document.getElementById("error-subject"),
        validate: (val) => (val.trim().length >= 2 ? "" : "Please enter a subject."),
      },
      category: {
        input: document.getElementById("contact-category"),
        error: document.getElementById("error-category"),
        validate: (val) => (val.trim() ? "" : "Please select an inquiry category."),
      },
      message: {
        input: document.getElementById("contact-message"),
        error: document.getElementById("error-message"),
        validate: (val) =>
          val.trim().length >= 5 ? "" : "Please enter a message (at least 5 characters).",
      },
    };

    function setFieldError(field, message) {
      if (!field.input || !field.error) return;
      field.error.textContent = message;
      field.input.classList.toggle("invalid", Boolean(message));
    }

    function hideStatusBanners() {
      if (successBox) successBox.hidden = true;
      if (errorBox) {
        errorBox.hidden = true;
        errorBox.textContent = "";
      }
    }

    Object.values(fields).forEach((field) => {
      if (!field.input) return;
      const eventName = field.input.tagName === "SELECT" ? "change" : "input";
      field.input.addEventListener(eventName, () => {
        if (field.input.classList.contains("invalid")) {
          setFieldError(field, field.validate(field.input.value));
        }
        hideStatusBanners();
      });
    });

    let isSubmitting = false;

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      hideStatusBanners();

      let hasErrors = false;
      Object.values(fields).forEach((field) => {
        const msg = field.validate(field.input ? field.input.value : "");
        setFieldError(field, msg);
        if (msg) hasErrors = true;
      });

      if (hasErrors) {
        const firstInvalid = contactForm.querySelector(".invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const endpoint = contactForm.getAttribute("action") || "";
      if (!endpoint || endpoint.includes("YOUR_FORMSPREE_FORM_ID")) {
        if (errorBox) {
          errorBox.textContent = "Formspree endpoint is not configured yet.";
          errorBox.hidden = false;
        }
        return;
      }

      isSubmitting = true;
      if (submitBtn) submitBtn.disabled = true;
      if (submitText) submitText.textContent = "SENDING...";

      try {
        const formData = new FormData(contactForm);
        const response = await fetch(endpoint, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" },
        });

        if (response.ok) {
          contactForm.reset();
          if (successBox) successBox.hidden = false;
        } else {
          let errMsg = "Unable to send your message right now. Please try again.";
          try {
            const data = await response.json();
            if (Array.isArray(data.errors) && data.errors.length > 0) {
              errMsg = data.errors.map((e) => e.message).join(" ");
            }
          } catch {
            // Keep default error message
          }
          if (errorBox) {
            errorBox.textContent = errMsg;
            errorBox.hidden = false;
          }
        }
      } catch {
        if (errorBox) {
          errorBox.textContent =
            "Network error while sending your message. Please check your connection and try again.";
          errorBox.hidden = false;
        }
      } finally {
        isSubmitting = false;
        if (submitBtn) submitBtn.disabled = false;
        if (submitText) submitText.textContent = "SEND MESSAGE";
      }
    });
  }

  // Subtle desktop-only parallax on hero crimson glow
  if (heroGlow && !prefersReducedMotion && !isMobileViewport) {
    window.addEventListener(
      "mousemove",
      (e) => {
        const xOffset = (e.clientX / window.innerWidth - 0.5) * 32;
        const yOffset = (e.clientY / window.innerHeight - 0.5) * 24;
        heroGlow.style.transform = `translate3d(${xOffset}px, ${yOffset}px, 0)`;
      },
      { passive: true }
    );
  }

  // Lightweight Ember Particle Canvas
  const canvas = document.getElementById("arena-particles");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const particleCount = isMobileViewport ? 12 : 30;
    let particles = [];
    let animationFrameId = null;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function createEmber() {
      return {
        x: Math.random() * canvas.width,
        y: canvas.height + Math.random() * 120,
        size: Math.random() * 2.2 + 0.8,
        speedY: Math.random() * 0.65 + 0.25,
        driftX: (Math.random() - 0.5) * 0.35,
        alpha: Math.random() * 0.55 + 0.2,
      };
    }

    function initParticles() {
      resizeCanvas();
      particles = Array.from({ length: particleCount }, () => {
        const p = createEmber();
        p.y = Math.random() * canvas.height;
        return p;
      });
    }

    function renderParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.y -= p.speedY;
        p.x += p.driftX;
        if (p.y < -10) Object.assign(p, createEmber());

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(215, 25, 32, ${p.alpha})`;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(renderParticles);
    }

    window.addEventListener("resize", resizeCanvas, { passive: true });
    initParticles();
    renderParticles();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      } else if (!document.hidden && !animationFrameId) {
        renderParticles();
      }
    });
  }

  // GSAP & ScrollTrigger Animations
  if (!prefersReducedMotion && typeof window.gsap !== "undefined") {
    const { gsap } = window;
    if (typeof window.ScrollTrigger !== "undefined") {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    const entranceDelay = currentPage === "home" ? 0.3 : 0.05;

    if (document.querySelectorAll(".gs-hero").length > 0) {
      gsap.from(".gs-hero", {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        delay: entranceDelay,
        ease: "power3.out",
      });
    }

    if (document.querySelector(".gs-hero-card")) {
      gsap.from(".gs-hero-card", {
        x: 24,
        opacity: 0,
        duration: 0.75,
        delay: entranceDelay + 0.15,
        ease: "power3.out",
      });
    }

    if (typeof window.ScrollTrigger !== "undefined") {
      gsap.utils.toArray(".gs-reveal").forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      const callout = document.getElementById("arena-callout");
      if (callout) {
        gsap.from(callout, {
          scale: 0.85,
          opacity: 0,
          duration: 0.45,
          ease: "back.out(1.7)",
        });
      }
    }
  }
});

/* ==========================================================================
   Project Card, Auto-Sync & Dedicated Details Builders
   ========================================================================== */

function getDetailsUrl(slug) {
  return `project.html?slug=${encodeURIComponent(slug)}`;
}

function buildProjectMedia(proj) {
  if (proj.previewType === "image" && proj.imageUrl) {
    const media = document.createElement("div");
    media.className = "hardware-media";

    const img = document.createElement("img");
    img.src = proj.imageUrl;
    img.alt = proj.imageAlt || proj.title;
    img.className = "hardware-image";
    img.loading = "lazy";

    const tag = document.createElement("span");
    tag.className = "hardware-tag";
    tag.textContent = proj.imageTag || "HARDWARE PROTOTYPE";

    media.append(img, tag);
    return media;
  }

  if (proj.previewType === "pipeline" && Array.isArray(proj.pipelineNodes)) {
    const media = document.createElement("div");
    media.className = "pipeline-media";
    media.setAttribute("aria-label", `${proj.title} Workflow`);

    const header = document.createElement("div");
    header.className = "pipeline-header";
    const badge = document.createElement("span");
    badge.className = "pipeline-badge";
    badge.textContent = "LANGGRAPH STATEGRAPH // 5-AGENT PIPELINE";
    header.appendChild(badge);

    const nodesWrap = document.createElement("div");
    nodesWrap.className = "pipeline-nodes";
    proj.pipelineNodes.forEach((node, idx) => {
      if (idx > 0) {
        const arrow = document.createElement("span");
        arrow.className = "pipeline-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.innerHTML = "&rarr;";
        nodesWrap.appendChild(arrow);
      }
      const box = document.createElement("div");
      box.className = "pipeline-node";
      const num = document.createElement("span");
      num.className = "node-num";
      num.textContent = node.num;
      const name = document.createElement("span");
      name.className = "node-name";
      name.textContent = node.name;
      const sub = document.createElement("span");
      sub.className = "node-sub";
      sub.textContent = node.sub;
      box.append(num, name, sub);
      nodesWrap.appendChild(box);
    });

    media.append(header, nodesWrap);
    return media;
  }

  // Default: browser-window iframe preview
  const frame = document.createElement("div");
  frame.className = "browser-frame";

  const bar = document.createElement("div");
  bar.className = "browser-bar";
  const dots = document.createElement("div");
  dots.className = "browser-dots";
  dots.setAttribute("aria-hidden", "true");
  dots.innerHTML =
    '<span class="dot dot-crimson"></span><span class="dot dot-steel"></span><span class="dot dot-steel"></span>';

  const address = document.createElement("div");
  address.className = "browser-address";
  address.title = proj.liveUrl || "";
  const lock = document.createElement("span");
  lock.className = "address-lock";
  lock.setAttribute("aria-hidden", "true");
  lock.innerHTML = "&#128274;";
  const addrText = document.createElement("span");
  addrText.className = "address-text";
  addrText.textContent = (proj.liveUrl || "").replace(/^https?:\/\//, "");
  address.append(lock, addrText);
  bar.append(dots, address);

  const viewport = document.createElement("div");
  viewport.className = "browser-viewport";
  if (proj.liveUrl) {
    const iframe = document.createElement("iframe");
    iframe.className = "browser-iframe";
    iframe.src = proj.liveUrl;
    iframe.title = `${proj.title} live homepage preview`;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer";
    viewport.appendChild(iframe);
  }

  frame.append(bar, viewport);
  return frame;
}

function buildProjectCard(proj) {
  const article = document.createElement("article");
  article.className =
    proj.previewType === "image"
      ? "arena-card project-card project-card-iot"
      : "arena-card project-card";

  article.appendChild(buildProjectMedia(proj));

  const body = document.createElement("div");
  body.className = "project-body";

  const top = document.createElement("div");
  top.className = "project-top";
  const typeSpan = document.createElement("span");
  typeSpan.className = "project-type";
  typeSpan.textContent = proj.arenaLabel || "PROJECT";
  top.appendChild(typeSpan);

  const detailsUrl = getDetailsUrl(proj.slug);

  const titleHeading = document.createElement("h3");
  titleHeading.className = "project-title";
  const titleLink = document.createElement("a");
  titleLink.href = detailsUrl;
  titleLink.className = "project-title-link";
  titleLink.textContent = proj.title;
  titleHeading.appendChild(titleLink);

  const subtitle = document.createElement("p");
  subtitle.className = "project-subtitle";
  subtitle.textContent = proj.subtitle || "Project Showcase";

  const points = document.createElement("ul");
  points.className = "project-points";
  (proj.features || [proj.description]).slice(0, 2).forEach((feat) => {
    const li = document.createElement("li");
    li.textContent = feat;
    points.appendChild(li);
  });

  const techList = document.createElement("ul");
  techList.className = "tech-pills";
  techList.setAttribute("aria-label", "Technologies used");
  (proj.techStack || []).forEach((tech) => {
    const pill = document.createElement("li");
    pill.textContent = tech;
    techList.appendChild(pill);
  });

  const footer = document.createElement("div");
  footer.className = "project-footer";

  const detailsBtn = document.createElement("a");
  detailsBtn.href = detailsUrl;
  detailsBtn.className = "btn btn-sm btn-crimson";
  detailsBtn.textContent = "View Details";
  footer.appendChild(detailsBtn);

  if (proj.liveUrl) {
    const liveBtn = document.createElement("a");
    liveBtn.href = proj.liveUrl;
    liveBtn.target = "_blank";
    liveBtn.rel = "noopener noreferrer";
    liveBtn.className = "btn btn-sm btn-steel";
    liveBtn.textContent = "Live Preview";
    footer.appendChild(liveBtn);
  }

  if (proj.githubUrl) {
    const ghBtn = document.createElement("a");
    ghBtn.href = proj.githubUrl;
    ghBtn.target = "_blank";
    ghBtn.rel = "noopener noreferrer";
    ghBtn.className = "btn btn-sm btn-crimson-outline";
    ghBtn.textContent = "GitHub";
    footer.appendChild(ghBtn);
  }

  body.append(top, titleHeading, subtitle, points, techList, footer);
  article.appendChild(body);
  return article;
}

function normalizeAutoSyncedProject(proj, arenaIndex) {
  const primaryTech =
    Array.isArray(proj.techStack) && proj.techStack.length > 0
      ? proj.techStack[0].toUpperCase()
      : "WEB";

  return {
    slug: proj.slug,
    arenaLabel: `ARENA ${String(arenaIndex).padStart(2, "0")} // ${primaryTech} & WEB`,
    title: proj.name,
    subtitle: proj.subtitle || "Live Vercel Deployment",
    previewType: "iframe",
    liveUrl: proj.liveUrl || "",
    githubUrl: proj.githubUrl || "",
    description: proj.description,
    features: [proj.description],
    techStack: proj.techStack || ["Vercel"]
  };
}

async function fetchAutoSyncedProjects() {
  try {
    const res = await fetch("/api/vercel-projects", { cache: "no-store" });
    if (!res.ok) return [];
    const payload = await res.json();
    if (!payload.configured || !Array.isArray(payload.projects)) return [];
    return payload.projects;
  } catch {
    return [];
  }
}

async function loadAutoSyncedVercelProjects(projectsGrid, baseProjects) {
  const synced = await fetchAutoSyncedProjects();
  if (synced.length === 0) return;

  const existingUrls = new Set();
  const existingTitles = new Set();
  baseProjects.forEach((p) => {
    if (p.liveUrl) existingUrls.add(p.liveUrl.toLowerCase().replace(/\/+$/, ""));
    if (p.githubUrl) existingUrls.add(p.githubUrl.toLowerCase().replace(/\/+$/, ""));
    if (p.title) existingTitles.add(p.title.trim().toLowerCase());
  });

  let arenaIndex = baseProjects.length;
  synced.forEach((raw) => {
    const normLive = (raw.liveUrl || "").toLowerCase().replace(/\/+$/, "");
    const normGh = (raw.githubUrl || "").toLowerCase().replace(/\/+$/, "");
    const normTitle = (raw.name || "").trim().toLowerCase();

    if (
      (normLive && existingUrls.has(normLive)) ||
      (normGh && existingUrls.has(normGh)) ||
      (normTitle && existingTitles.has(normTitle))
    ) {
      return;
    }

    arenaIndex += 1;
    const normalized = normalizeAutoSyncedProject(raw, arenaIndex);
    projectsGrid.appendChild(buildProjectCard(normalized));
  });
}

async function renderProjectDetailsPage(detailRoot, baseProjects) {
  const params = new URLSearchParams(window.location.search);
  let slug = (params.get("slug") || "").trim().toLowerCase();

  if (!slug) {
    const pathParts = window.location.pathname.split("/").filter(Boolean);
    if (pathParts.length >= 2 && pathParts[0].toLowerCase() === "project") {
      slug = pathParts[1].toLowerCase();
    }
  }

  let project = baseProjects.find((p) => p.slug.toLowerCase() === slug);

  if (!project && slug) {
    const synced = await fetchAutoSyncedProjects();
    const matchIndex = synced.findIndex((p) => (p.slug || "").toLowerCase() === slug);
    if (matchIndex !== -1) {
      project = normalizeAutoSyncedProject(synced[matchIndex], baseProjects.length + matchIndex + 1);
    }
  }

  if (!project) {
    const notFound = document.createElement("div");
    notFound.className = "arena-card project-detail-body";
    const h1 = document.createElement("h1");
    h1.className = "project-detail-title metallic-text";
    h1.textContent = "PROJECT NOT FOUND";
    const p = document.createElement("p");
    p.className = "project-detail-desc";
    p.textContent = "The requested project could not be found. Return to the Projects arena to explore all available work.";
    const back = document.createElement("a");
    back.href = "projects.html";
    back.className = "btn btn-crimson";
    back.textContent = "View All Projects";
    notFound.append(h1, p, back);
    detailRoot.appendChild(notFound);
    return;
  }

  document.title = `${project.title} | KOUSHAL FAND`;

  const card = document.createElement("article");
  card.className = "arena-card project-detail-card";

  const mediaWrap = document.createElement("div");
  mediaWrap.className = "project-detail-media";
  mediaWrap.appendChild(buildProjectMedia(project));

  const body = document.createElement("div");
  body.className = "project-detail-body";

  const head = document.createElement("div");
  head.className = "project-detail-head";
  const tag = document.createElement("span");
  tag.className = "section-tag";
  tag.textContent = project.arenaLabel || "PROJECT DETAILS";
  const h1 = document.createElement("h1");
  h1.className = "project-detail-title metallic-text";
  h1.textContent = project.title;
  const sub = document.createElement("p");
  sub.className = "project-subtitle";
  sub.textContent = project.subtitle || "";
  const desc = document.createElement("p");
  desc.className = "project-detail-desc";
  desc.textContent = project.description;
  head.append(tag, h1, sub, desc);

  const featuresSec = document.createElement("div");
  featuresSec.className = "project-detail-section";
  const featTitle = document.createElement("h2");
  featTitle.textContent = "KEY HIGHLIGHTS & IMPLEMENTATION";
  const featList = document.createElement("ul");
  featList.className = "project-points";
  (project.features || []).forEach((f) => {
    const li = document.createElement("li");
    li.textContent = f;
    featList.appendChild(li);
  });
  featuresSec.append(featTitle, featList);

  const techSec = document.createElement("div");
  techSec.className = "project-detail-section";
  const techTitle = document.createElement("h2");
  techTitle.textContent = "TECHNOLOGIES USED";
  const techList = document.createElement("ul");
  techList.className = "tech-pills";
  (project.techStack || []).forEach((t) => {
    const li = document.createElement("li");
    li.textContent = t;
    techList.appendChild(li);
  });
  techSec.append(techTitle, techList);

  const actions = document.createElement("div");
  actions.className = "project-detail-actions";

  if (project.liveUrl) {
    const liveBtn = document.createElement("a");
    liveBtn.href = project.liveUrl;
    liveBtn.target = "_blank";
    liveBtn.rel = "noopener noreferrer";
    liveBtn.className = "btn btn-crimson";
    liveBtn.textContent = "Live Preview / Demo";
    actions.appendChild(liveBtn);
  }

  if (project.githubUrl) {
    const ghBtn = document.createElement("a");
    ghBtn.href = project.githubUrl;
    ghBtn.target = "_blank";
    ghBtn.rel = "noopener noreferrer";
    ghBtn.className = "btn btn-crimson-outline";
    ghBtn.textContent = "GitHub Repository";
    actions.appendChild(ghBtn);
  }

  body.append(head, featuresSec, techSec, actions);
  card.append(mediaWrap, body);
  detailRoot.appendChild(card);
}
