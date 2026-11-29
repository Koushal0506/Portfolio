document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobileViewport = window.matchMedia("(max-width: 768px)").matches;

  const loader = document.getElementById("arena-loader");
  const header = document.querySelector(".site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const backToTopBtn = document.getElementById("back-to-top");
  const heroGlow = document.getElementById("hero-parallax-glow");

  // Dismiss cinematic entrance loader quickly so content is interactive right away
  if (loader) {
    const hideDelay = prefersReducedMotion ? 0 : 520;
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
      backToTopBtn.classList.toggle("visible", y > 420);
    }
  }
  window.addEventListener("scroll", handleScrollUI, { passive: true });
  handleScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  // Active navigation link highlighting
  if (sections.length > 0 && "IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => sectionObserver.observe(section));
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
          errorBox.textContent =
            "Formspree endpoint is not configured yet. Please replace YOUR_FORMSPREE_FORM_ID in index.html with your Formspree form ID.";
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
            // Keep default error message if response body is not JSON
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
    const particleCount = isMobileViewport ? 12 : 32;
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

        if (p.y < -10) {
          Object.assign(p, createEmber());
        }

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

  // Auto-load any newly deployed Vercel projects from /api/vercel-projects
  const projectsGrid = document.querySelector("#projects .projects-grid");
  if (projectsGrid) {
    loadAutoSyncedVercelProjects(projectsGrid);
  }

  // GSAP & ScrollTrigger Cinematic Animations (safely skipped if reduced-motion or CDN offline)
  if (!prefersReducedMotion && typeof window.gsap !== "undefined") {
    const { gsap } = window;
    if (typeof window.ScrollTrigger !== "undefined") {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    gsap.from(".gs-hero", {
      y: 26,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      delay: 0.35,
      ease: "power3.out",
    });

    gsap.from(".gs-hero-card", {
      x: 28,
      opacity: 0,
      duration: 0.85,
      delay: 0.5,
      ease: "power3.out",
    });

    if (typeof window.ScrollTrigger !== "undefined") {
      gsap.utils.toArray(".gs-reveal").forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      const callout = document.getElementById("arena-callout");
      if (callout) {
        gsap.from(callout, {
          scale: 0.85,
          opacity: 0,
          duration: 0.5,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: "#projects",
            start: "top 82%",
            once: true,
          },
        });
      }
    }
  }
});

async function loadAutoSyncedVercelProjects(projectsGrid) {
  try {
    const res = await fetch("/api/vercel-projects", { cache: "no-store" });
    if (!res.ok) return;
    const payload = await res.json();
    if (!payload.configured || !Array.isArray(payload.projects) || payload.projects.length === 0) {
      return;
    }

    const existingLinks = new Set(
      Array.from(projectsGrid.querySelectorAll("a[href]")).map((a) =>
        a.href.toLowerCase().replace(/\/+$/, "")
      )
    );
    const existingTitles = new Set(
      Array.from(projectsGrid.querySelectorAll(".project-title")).map((el) =>
        el.textContent.trim().toLowerCase()
      )
    );

    let arenaIndex = projectsGrid.querySelectorAll(".project-card").length;

    payload.projects.forEach((proj) => {
      const normalizedLive = (proj.liveUrl || "").toLowerCase().replace(/\/+$/, "");
      const normalizedGh = (proj.githubUrl || "").toLowerCase().replace(/\/+$/, "");
      const normalizedName = (proj.name || "").trim().toLowerCase();

      if (
        (normalizedLive && existingLinks.has(normalizedLive)) ||
        (normalizedGh && existingLinks.has(normalizedGh)) ||
        (normalizedName && existingTitles.has(normalizedName))
      ) {
        return;
      }

      arenaIndex += 1;
      const card = buildSyncedProjectCard(proj, arenaIndex);
      projectsGrid.appendChild(card);
    });
  } catch {
    // Keep curated static projects if /api/vercel-projects is unavailable (e.g., local file:// open)
  }
}

function buildSyncedProjectCard(proj, arenaIndex) {
  const article = document.createElement("article");
  article.className = "arena-card project-card";

  // Browser preview frame
  const browserFrame = document.createElement("div");
  browserFrame.className = "browser-frame";

  const browserBar = document.createElement("div");
  browserBar.className = "browser-bar";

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

  browserBar.append(dots, address);

  const viewport = document.createElement("div");
  viewport.className = "browser-viewport";
  if (proj.liveUrl) {
    const iframe = document.createElement("iframe");
    iframe.className = "browser-iframe";
    iframe.src = proj.liveUrl;
    iframe.title = `${proj.name} live preview`;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer";
    viewport.appendChild(iframe);
  }
  browserFrame.append(browserBar, viewport);

  // Project body
  const body = document.createElement("div");
  body.className = "project-body";

  const top = document.createElement("div");
  top.className = "project-top";
  const typeSpan = document.createElement("span");
  typeSpan.className = "project-type";
  const primaryTech =
    Array.isArray(proj.techStack) && proj.techStack.length > 0
      ? proj.techStack[0].toUpperCase()
      : "WEB";
  typeSpan.textContent = `ARENA ${String(arenaIndex).padStart(2, "0")} // ${primaryTech} & WEB`;
  top.appendChild(typeSpan);

  const title = document.createElement("h3");
  title.className = "project-title";
  title.textContent = proj.name;

  const subtitle = document.createElement("p");
  subtitle.className = "project-subtitle";
  subtitle.textContent = proj.subtitle || "Live Vercel Deployment";

  const points = document.createElement("ul");
  points.className = "project-points";
  const li = document.createElement("li");
  li.textContent = proj.description;
  points.appendChild(li);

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

  if (proj.liveUrl) {
    const liveBtn = document.createElement("a");
    liveBtn.href = proj.liveUrl;
    liveBtn.target = "_blank";
    liveBtn.rel = "noopener noreferrer";
    liveBtn.className = "btn btn-sm btn-crimson";
    liveBtn.textContent = "Live Preview";
    footer.appendChild(liveBtn);
  }

  if (proj.githubUrl) {
    const ghBtn = document.createElement("a");
    ghBtn.href = proj.githubUrl;
    ghBtn.target = "_blank";
    ghBtn.rel = "noopener noreferrer";
    ghBtn.className = "btn btn-sm btn-crimson-outline";
    ghBtn.textContent = "GitHub Repository";
    footer.appendChild(ghBtn);
  }

  body.append(top, title, subtitle, points, techList, footer);
  article.append(browserFrame, body);
  return article;
}
