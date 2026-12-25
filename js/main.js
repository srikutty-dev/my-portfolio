(() => {
  // Active nav highlight & mobile drawer
  const page = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a").forEach((a) => {
    if ((a.getAttribute("href") || "").toLowerCase() === page) a.classList.add("active");
  });

  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (toggle && navLinks) {
    toggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        navLinks.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Pointer-reactive mesh overlay
  document.addEventListener("pointermove", (e) => {
    document.documentElement.style.setProperty("--mx", `${(e.clientX / window.innerWidth) * 100}%`);
    document.documentElement.style.setProperty("--my", `${(e.clientY / window.innerHeight) * 100}%`);
  }, { passive: true });

  // Hero typing effect
  const typingEl = document.getElementById("typing-tagline");
  if (typingEl) {
    const phrases = [
      "Shipping ERPNext, CRM & Manufacturing platforms from discovery to cut-over.",
      "Aligning Finance, Supply Chain & Engineering in Agile Scrum/Kanban cycles.",
      "Protecting ERP core integrity across multi-entity VAT, GST & data migrations."
    ];
    let pi = 0, ci = 0, deleting = false;
    const tick = () => {
      const current = phrases[pi];
      ci = deleting ? ci - 1 : ci + 1;
      typingEl.textContent = current.slice(0, ci);
      let delay = deleting ? 26 : 48;
      if (!deleting && ci === current.length) { deleting = true; delay = 1900; }
      else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 350; }
      setTimeout(tick, delay);
    };
    tick();
  }

  // Scroll-reveal, counters & skill bars (mobile-safe for tall sections)
  const revealSection = (el) => {
    el.classList.add("visible");

    el.querySelectorAll("[data-target]").forEach((numEl) => {
      if (numEl.dataset.animated) return;
      numEl.dataset.animated = "1";
      const target = parseFloat(numEl.dataset.target);
      const suffix = numEl.dataset.suffix || "";
      const decimals = parseInt(numEl.dataset.decimals || "0", 10);
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / 1200, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        numEl.textContent = `${(target * eased).toFixed(decimals)}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    el.querySelectorAll(".progress-fill[data-width]").forEach((bar) => {
      bar.style.width = `${bar.dataset.width}%`;
    });
  };

  const revealTargets = document.querySelectorAll(".reveal");
  const isMobileOrShort = window.innerWidth <= 820;

  if (!("IntersectionObserver" in window)) {
    revealTargets.forEach(revealSection);
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealSection(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: isMobileOrShort ? 0.01 : 0.08, rootMargin: "0px 0px -20px 0px" });

    revealTargets.forEach((el) => {
      // Immediately reveal sections that are taller than the viewport so they never stay stuck at opacity: 0
      if (el.getBoundingClientRect().height > window.innerHeight * 0.85) {
        revealSection(el);
      } else {
        observer.observe(el);
      }
    });
  }

  // Auto-enhance tables for mobile responsiveness across all pages
  document.querySelectorAll("table").forEach((table) => {
    const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
      th.textContent.trim()
    );
    if (headers.length) {
      table.classList.add("stack-mobile");
      table.querySelectorAll("tbody tr").forEach((tr) => {
        Array.from(tr.children).forEach((cell, idx) => {
          if (cell.tagName === "TD" && headers[idx] && !cell.hasAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });
      });
    }
    if (
      table.parentElement &&
      !table.parentElement.classList.contains("table-wrap") &&
      !table.parentElement.classList.contains("table-responsive")
    ) {
      const wrapper = document.createElement("div");
      wrapper.className = "table-wrap";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }
  });

  // HTML5 Canvas particle mesh
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, particles = [];

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = Math.floor(window.innerWidth * dpr);
    h = canvas.height = Math.floor(window.innerHeight * dpr);
    const count = Math.min(72, Math.max(28, Math.floor((window.innerWidth * window.innerHeight) / 22000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45 * dpr,
      vy: (Math.random() - 0.5) * 0.45 * dpr,
      r: (Math.random() * 1.6 + 0.8) * dpr,
      hue: Math.random() > 0.78 ? "225, 0, 255" : "0, 242, 254"
    }));
  };
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const maxDist = 145 * Math.min(window.devicePixelRatio || 1, 2);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue}, 0.55)`;
      ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < maxDist) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(79, 172, 254, ${(1 - dist / maxDist) * 0.14})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  };
  draw();

  // Printable CV modal/export helper
  window.downloadCV = () => {
    const win = window.open("", "_blank", "width=880,height=1050");
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>Sridharsan - CV</title><style>body{font-family:Inter,Arial,sans-serif;max-width:820px;margin:36px auto;color:#111827;line-height:1.55}h1{margin-bottom:4px}h2{font-size:1.05rem;text-transform:uppercase;border-bottom:2px solid #0a1128;padding-bottom:4px;margin-top:22px}ul{padding-left:18px}</style></head><body><h1>SRIDHARSAN</h1><p>Product Manager, Project Manager &amp; ERP Functional Consultant<br>+91 8754205947 | sridharsan1417@gmail.com | Udumalaipettai, Tamil Nadu, India (Open to Relocate Anywhere)</p><h2>Summary</h2><p>Proactive and autonomous Product Manager, Project Manager &amp; ERP Functional Consultant with ~3.5 years of experience delivering ERPNext/Frappe, custom SaaS applications, multi-entity accounting, manufacturing, procurement, and data migrations across India, Jordan, UAE, and Abu Dhabi.</p><h2>Experience</h2><p><strong>Faircode Next Infotech Pvt Ltd, Kochi, India</strong> — Product Manager, Project Manager &amp; ERP Functional Consultant (Feb 2024 – Present)</p><ul><li>Product ownership for custom CRM, Manufacturing, and Procurement SaaS/ERP modules.</li><li>End-to-end P2P, BOM/Work Order manufacturing, O2C, multi-company COA, VAT/GST, and e-invoicing localization.</li><li>Dependency-ordered bulk data migrations from SAP, Odoo, and Tally into ERPNext.</li></ul><p><strong>Frutter Software Labs Pvt Ltd, India</strong> — Implementation &amp; Customer Success Associate (Jul 2023 – Jan 2024)</p><ul><li>Guided customer onboarding, functional configuration, UAT validation, and go-live stabilization.</li></ul><script>window.print();<\/script></body></html>`);
    win.document.close();
  };
})();
