(() => {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const site = window.SITE || {};
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(pointer: fine)");

  /* One-time homepage brand intro */
  const brandIntro = $(".brand-intro");
  if (brandIntro && document.documentElement.classList.contains("intro-pending") && !still.matches) {
    const locked = [...document.body.children].filter((child) => child !== brandIntro && child.tagName !== "SCRIPT");
    locked.forEach((child) => { child.inert = true; });
    document.body.classList.add("intro-playing");
    brandIntro.addEventListener("animationend", (event) => {
      if (event.target !== brandIntro || event.animationName !== "intro-exit") return;
      brandIntro.remove();
      document.documentElement.classList.remove("intro-pending");
      document.body.classList.remove("intro-playing");
      locked.forEach((child) => { child.inert = false; });
    });
    setTimeout(() => {
      brandIntro.classList.add("is-leaving");
    }, 3500);
  }

  /* Mobile menu */
  const btn = $(".menu-btn"), nav = $("#nav");
  const setMenu = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  };
  btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".header")) setMenu(false); });

  /* Active section in both navigations */
  const sections = $$("main > section"), dots = $(".dots");
  const navMap = { skills: "about", beyond: "projects" };
  let ticking = false;
  const spy = () => {
    ticking = false;
    const line = innerHeight * 0.4;
    let current = sections[0].id;
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s.id; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sections.at(-1).id;
    $$("[data-nav]").forEach((a) => {
      // Keep the nearest parent header link active for sections not listed in #nav.
      const id = a.closest("#nav") ? (navMap[current] || current) : current;
      const on = a.dataset.nav === id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    dots.classList.toggle("in-hero", current === "home");
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
  addEventListener("resize", spy);
  spy();

  /* Reveal on scroll */
  const io = "IntersectionObserver" in window && new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  const reveal = (els) => els.forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  reveal($$(".reveal"));

  /* Projects from data/projects.json */
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const list = $("#project-list");
  const note = (text) => list.replaceChildren(el("li", "body", text));
  const statusClass = (status) => {
    const s = String(status || "").toLowerCase();
    if (s.includes("complete")) return "status status-completed";
    if (s.includes("progress")) return "status status-progress";
    if (s.includes("concept")) return "status status-concept";
    return "status";
  };
  const isSafeLocalOrHttp = (url) => {
    const clean = typeof url === "string" ? url.trim() : "";
    return /^https?:\/\//i.test(clean) || /^[a-z0-9][a-z0-9/_-]*\.html(#.*)?$/i.test(clean);
  };
  const card = (p) => {
    const detailsUrl = isSafeLocalOrHttp(p.detailsUrl) ? p.detailsUrl.trim() : "";
    const li = el("li", detailsUrl ? "card project is-linked reveal" : "card project reveal");
    let art;
    if (detailsUrl) {
      art = el("a", "project-art display", p.title);
      art.href = detailsUrl;
      art.setAttribute("aria-label", `Open ${p.title} project details`);
    } else {
      art = el("div", "project-art display", p.title);
      art.setAttribute("aria-hidden", "true");
    }
    const body = el("div", "project-body");
    body.append(el("span", statusClass(p.status), p.status));
    if (detailsUrl) {
      const h3 = el("h3", "");
      const titleLink = el("a", "project-title-link", p.title);
      titleLink.href = detailsUrl;
      h3.append(titleLink);
      body.append(h3);
    } else {
      body.append(el("h3", "", p.title));
    }
    body.append(el("p", "", p.category), el("p", "", p.description));
    if (Array.isArray(p.screenshots)) {
      const shots = p.screenshots.filter((ph) => ph && typeof ph.src === "string" && ph.src.trim());
      const galleryWrap = el("div", shots.length ? "project-gallery" : "project-gallery is-empty");
      const head = el("div", "project-gallery-head");
      head.append(el("span", "project-gallery-label", "App Screenshots"));
      if (shots.length) {
        head.append(el("span", "project-gallery-count", `${shots.length} photo${shots.length > 1 ? "s" : ""}`));
        galleryWrap.append(head);
        const grid = el("div", "project-thumbs");
        const viewerData = {
          title: p.title,
          competition: p.category,
          result: p.status,
          highlight: p.description,
          photos: shots.map((ph, i) => ({
            src: ph.src.trim(),
            alt: ph.alt || `${p.title} screenshot ${i + 1}`,
            caption: ph.caption || "",
          })),
        };
        viewerData.photos.forEach((ph, idx) => {
          const tb = el("button", "project-thumb");
          tb.type = "button";
          tb.setAttribute("aria-label", `View ${p.title} screenshot ${idx + 1} of ${viewerData.photos.length}`);
          const img = document.createElement("img");
          img.src = ph.src;
          img.alt = ph.alt;
          img.loading = "lazy";
          tb.append(img);
          tb.addEventListener("click", () => openLightbox(viewerData, idx, tb));
          grid.append(tb);
        });
        galleryWrap.append(grid);
      } else {
        galleryWrap.append(head, el("p", "project-gallery-note", "App screenshots will appear here once real images are added to assets/safeclick/."));
      }
      body.append(galleryWrap);
    }
    const tags = el("ul", "tags");
    (p.tags || []).forEach((t) => tags.append(el("li", "", t)));
    body.append(tags);
    if (detailsUrl) {
      const dLink = el("a", "project-link", "View Project Details →");
      dLink.href = detailsUrl;
      body.append(dLink);
      li.addEventListener("click", (e) => {
        if (e.target.closest("a, button")) return;
        location.href = detailsUrl;
      });
    } else if (/^https?:\/\//i.test(p.link || "")) {
      const a = el("a", "project-link", "Visit " + p.title);
      a.href = p.link; a.target = "_blank"; a.rel = "noopener noreferrer";
      body.append(a);
    }
    li.append(art, body);
    return li;
  };
  if (location.protocol === "file:") {
    note("Projects load when the site runs on a server. In VS Code, use Live Server.");
  } else {
    fetch("data/projects.json")
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(({ projects }) => {
        if (!Array.isArray(projects) || !projects.length) return note("No projects yet. Add one in data/projects.json.");
        list.replaceChildren(...projects.map(card));
        reveal($$(".reveal", list));
      })
      .catch(() => note("Projects couldn't load. Check data/projects.json for a typo."));
  }

  /* Match gallery from data/matches.json + accessible lightbox */
  const gallery = $("#match-gallery");
  const lightbox = $("#lightbox");
  const lbImg = $("#lightbox-img");
  const lbTitle = $("#lightbox-title");
  const lbCounter = $("#lightbox-counter");
  const lbDetails = $("#lightbox-details");
  const lbHighlight = $("#lightbox-highlight");
  const lbPrev = $(".lightbox-prev", lightbox);
  const lbNext = $(".lightbox-next", lightbox);
  const lbClose = $(".lightbox-close", lightbox);
  let lbMatch = null, lbIndex = 0, lbReturnFocus = null;

  const formatMeta = (m) => [m.date, m.venue, m.team, m.position].filter(Boolean).join(" • ");
  const updateLightbox = () => {
    if (!lbMatch || !lbMatch.photos?.length) return;
    const photo = lbMatch.photos[lbIndex];
    lbImg.src = photo.src;
    lbImg.alt = photo.alt || `${lbMatch.title || lbMatch.opponent || "Match"} photo ${lbIndex + 1}`;
    lbTitle.textContent = lbMatch.title || (lbMatch.opponent ? `vs. ${lbMatch.opponent}` : "Match Highlight");
    lbCounter.textContent = `${lbIndex + 1} / ${lbMatch.photos.length}`;
    const details = [lbMatch.competition, formatMeta(lbMatch), lbMatch.result].filter(Boolean).join(" — ");
    lbDetails.textContent = details;
    lbHighlight.textContent = photo.caption || lbMatch.highlight || "";
    const multi = lbMatch.photos.length > 1;
    lbPrev.hidden = !multi;
    lbNext.hidden = !multi;
  };
  const openLightbox = (match, index, trigger) => {
    lbMatch = match;
    lbIndex = index;
    lbReturnFocus = trigger || null;
    updateLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  };
  const closeLightbox = () => {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lbImg.removeAttribute("src");
    if (lbReturnFocus?.isConnected && typeof lbReturnFocus.focus === "function") lbReturnFocus.focus();
    lbReturnFocus = null;
  };
  const stepLightbox = (delta) => {
    if (!lbMatch?.photos?.length) return;
    lbIndex = (lbIndex + delta + lbMatch.photos.length) % lbMatch.photos.length;
    updateLightbox();
  };
  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => stepLightbox(-1));
  lbNext.addEventListener("click", () => stepLightbox(1));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Tab") {
      const focusable = [...lightbox.querySelectorAll("button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])")].filter((el) => !el.hidden && el.getClientRects().length);
      if (!focusable.length) { e.preventDefault(); lbClose.focus(); return; }
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !lightbox.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !lightbox.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    } else if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") stepLightbox(-1);
    else if (e.key === "ArrowRight") stepLightbox(1);
  });

  const renderEmptyGallery = (message) => {
    const box = el("div", "card gallery-empty reveal");
    const svgNS = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(svgNS, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    const rect = document.createElementNS(svgNS, "rect");
    rect.setAttribute("x", "2"); rect.setAttribute("y", "5"); rect.setAttribute("width", "20"); rect.setAttribute("height", "14"); rect.setAttribute("rx", "2");
    const line = document.createElementNS(svgNS, "path");
    line.setAttribute("d", "M12 5v14M2 9h3v6H2M22 9h-3v6h3");
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "12"); circle.setAttribute("cy", "12"); circle.setAttribute("r", "2.5");
    icon.append(rect, line, circle);

    const h3 = el("h3", "", "Match Archive Coming Soon");
    const p = el("p", "body", message || "Real match photos and fixture highlights are being curated. No generated images or placeholder scores will be shown here — only verified match entries added through data/matches.json.");
    const fields = el("ul", "gallery-fields");
    ["Opponent", "Date", "Venue", "Competition", "Team", "Position", "Personal Highlight", "Multiple Photos"].forEach((label) => {
      fields.append(el("li", "", label));
    });
    box.append(icon, h3, p, fields);
    gallery.replaceChildren(box);
    reveal([box]);
  };

  const matchCard = (m) => {
    const article = el("a", "card match-card reveal");
    article.href = `match.html?id=${encodeURIComponent(m.id)}`;
    const englishTeam = (name) => String(name || "").replace(/\s*\([^)]*\p{Script=Arabic}[^)]*\)/gu, "").trim();
    const title = m.title
      ? String(m.title).replace(/\s*\([^)]*\p{Script=Arabic}[^)]*\)/gu, "").replace(/[\p{Script=Arabic}]+/gu, "").replace(/\s+/g, " ").trim()
      : `${englishTeam(m.team) || "Match"} vs ${englishTeam(m.opponent) || "Opponent"}`;
    const body = el("div", "match-body");
    body.append(el("h3", "", title));
    body.append(el("span", "match-view", "VIEW MATCH →"));
    article.append(body);
    return article;
  };
  if (location.protocol === "file:") {
    renderEmptyGallery("Match entries load when the site runs on a server. In VS Code, use Live Server.");
  } else {
    fetch("data/matches.json")
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(({ matches }) => {
        if (!Array.isArray(matches) || !matches.length) return renderEmptyGallery();
        const grid = el("div", "matches-grid");
        grid.append(...matches.filter((m) => m && m.id).map(matchCard));
        gallery.replaceChildren(grid);
        reveal($$(".reveal", grid));
      })
      .catch(() => renderEmptyGallery("The match gallery couldn't load. Check data/matches.json for a typo."));
  }

  /* Social links (hide any without a real URL), email, and location */
  $$("[data-social]").forEach((a) => {
    const raw = site[a.dataset.social];
    const url = typeof raw === "string" ? raw.trim() : "";
    if (/^https?:\/\//i.test(url)) {
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      return;
    }
    const item = a.closest("li");
    if (item) item.hidden = true;
    else a.hidden = true;
  });
  $$(".socials").forEach((ul) => {
    if (!$$("li", ul).some((li) => !li.hidden)) ul.hidden = true;
  });
  const email = typeof site.email === "string" ? site.email.trim() : "";
  if (email) {
    const a = el("a", "project-link", email);
    a.href = "mailto:" + email;
    $("#email-line").replaceChildren("Email: ", a);
  }
  const loc = typeof site.location === "string" ? site.location.trim() : "";
  if (loc) $("#location-line").textContent = "Location: " + loc;

  /* Contact form: opens WhatsApp with the visitor's request */
  const form = $("#contact-form"), formNote = $(".form-note", form);
  const fields = $$("input, textarea", form);
  const isInvalid = (f) => !f.value.trim() || !f.validity.valid;
  const whatsappNumber = String(site.whatsapp || "").replace(/\D/g, "");

  fields.forEach((f) => {
    f.addEventListener("input", () => {
      if (f.getAttribute("aria-invalid") === "true" && !isInvalid(f)) {
        f.setAttribute("aria-invalid", "false");
        if (!fields.some(isInvalid)) formNote.textContent = "";
      }
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    fields.forEach((f) => f.setAttribute("aria-invalid", String(isInvalid(f))));
    const bad = fields.find((f) => f.getAttribute("aria-invalid") === "true");
    if (bad) {
      formNote.textContent = "Please fill in all fields correctly.";
      bad.focus();
      return;
    }
    if (!whatsappNumber) {
      formNote.textContent = "WhatsApp number is not configured in js/config.js.";
      return;
    }

    const d = new FormData(form);
    const clean = (k) => String(d.get(k) || "").trim();
    const message =
      `New Portfolio Request\n\n` +
      `Name: ${clean("name")}\n` +
      `Email: ${clean("email")}\n` +
      `Phone: ${clean("phone")}\n` +
      `Message: ${clean("message")}`;

    const whatsappURL =
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
    formNote.textContent = "WhatsApp opened. Press send to submit your request.";
  });

  /* Pointer effects: card glow, magnetic buttons, portrait parallax */
  document.addEventListener("pointermove", (e) => {
    const c = e.target.closest?.(".card");
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--x", `${e.clientX - r.left}px`);
    c.style.setProperty("--y", `${e.clientY - r.top}px`);
  });
  const active = () => finePointer.matches && !still.matches;
  $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      if (!active()) return;
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.14}px, ${(e.clientY - r.top - r.height / 2) * 0.24}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
  const hero = $(".hero"), portrait = $(".portrait");
  hero.addEventListener("pointermove", (e) => {
    if (!active()) return;
    portrait.style.setProperty("--px", `${(e.clientX / innerWidth - 0.5) * -14}px`);
    portrait.style.setProperty("--py", `${(e.clientY / innerHeight - 0.5) * -6 + 3}px`);
  });
})();





