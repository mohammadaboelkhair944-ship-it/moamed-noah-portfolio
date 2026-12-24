(() => {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  /* Mobile menu */
  const btn = $(".menu-btn"), nav = $("#nav");
  if (btn && nav) {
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
  }

  /* Reveal on scroll */
  const io = "IntersectionObserver" in window && new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  const reveal = (els) => els.forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  reveal($$(".reveal"));

  /* Element helper */
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  /* Accessible Lightbox (same interaction model as main portfolio) */
  const lightbox = $("#lightbox");
  const lbImg = $("#lightbox-img");
  const lbTitle = $("#lightbox-title");
  const lbCounter = $("#lightbox-counter");
  const lbDetails = $("#lightbox-details");
  const lbHighlight = $("#lightbox-highlight");
  const lbPrev = $(".lightbox-prev", lightbox);
  const lbNext = $(".lightbox-next", lightbox);
  const lbClose = $(".lightbox-close", lightbox);
  let lbShots = [], lbIndex = 0, lbReturnFocus = null;

  const updateLightbox = () => {
    if (!lbShots.length) return;
    const shot = lbShots[lbIndex];
    lbImg.src = shot.src;
    lbImg.alt = shot.alt || `SafeClick screenshot ${lbIndex + 1}`;
    lbTitle.textContent = "SafeClick — ضغطة آمنة";
    lbCounter.textContent = `${lbIndex + 1} / ${lbShots.length}`;
    lbDetails.textContent = "Android Application • Completed – Usable Version";
    lbHighlight.textContent = shot.caption || "";
    const multi = lbShots.length > 1;
    lbPrev.hidden = !multi;
    lbNext.hidden = !multi;
  };
  const openLightbox = (shots, index, trigger) => {
    lbShots = shots;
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
    if (!lbShots.length) return;
    lbIndex = (lbIndex + delta + lbShots.length) % lbShots.length;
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

  /* Screenshot gallery, technologies & APK download from data/projects.json */
  const gallery = $("#sc-gallery");
  const techList = $("#sc-tech-list");
  const dlMsg = $("#sc-download-msg");
  const dlAction = $("#sc-download-action");

  const renderEmpty = (message) => {
    const box = el("div", "card gallery-empty reveal");
    const svgNS = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(svgNS, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    const rect = document.createElementNS(svgNS, "rect");
    rect.setAttribute("x", "6"); rect.setAttribute("y", "2"); rect.setAttribute("width", "12"); rect.setAttribute("height", "20"); rect.setAttribute("rx", "2");
    const line = document.createElementNS(svgNS, "path");
    line.setAttribute("d", "M10 18h4");
    icon.append(rect, line);
    box.append(
      icon,
      el("h3", "", "Real Screenshots Coming Soon"),
      el("p", "body", message || "No generated or stock screenshots are displayed here. Real SafeClick screenshots will appear automatically once added to assets/safeclick/ and listed in data/projects.json.")
    );
    gallery.replaceChildren(box);
    reveal([box]);
  };

  const renderScreenshots = (rawShots) => {
    const shots = Array.isArray(rawShots)
      ? rawShots.filter((s) => s && typeof s.src === "string" && s.src.trim()).map((s, i) => ({
          src: s.src.trim(),
          alt: s.alt || `SafeClick screenshot ${i + 1}`,
          caption: s.caption || "",
        }))
      : [];
    if (!shots.length) return renderEmpty();

    const grid = el("div", "sc-shots-grid");
    shots.forEach((shot, idx) => {
      const btnCard = el("button", "card sc-shot-card reveal");
      btnCard.type = "button";
      btnCard.setAttribute("aria-label", `View SafeClick screenshot ${idx + 1} of ${shots.length}`);
      const frame = el("div", "sc-shot-frame");
      const img = document.createElement("img");
      img.src = shot.src;
      img.alt = shot.alt;
      img.loading = "lazy";
      frame.append(img);
      btnCard.append(frame);
      if (shot.caption) btnCard.append(el("span", "sc-shot-caption", shot.caption));
      btnCard.addEventListener("click", () => openLightbox(shots, idx, btnCard));
      grid.append(btnCard);
    });
    gallery.replaceChildren(grid);
    reveal($$(".reveal", grid));
  };

  const renderTech = (techs) => {
    if (!Array.isArray(techs) || !techs.length) return;
    techList.replaceChildren(...techs.filter(Boolean).map((t) => el("li", "", String(t))));
  };

  const renderDownload = (apkUrl) => {
    const clean = typeof apkUrl === "string" ? apkUrl.trim() : "";
    const isSafe = clean && !/^javascript:/i.test(clean);
    if (!isSafe) return;
    dlMsg.textContent = "Download the latest usable SafeClick APK for Android devices.";
    const a = el("a", "btn btn-solid magnetic");
    a.href = clean;
    a.setAttribute("download", "");
    a.textContent = "Download SafeClick APK";
    dlAction.replaceChildren(a);
  };

  if (location.protocol === "file:") {
    renderEmpty("Screenshots load when the site runs on a server. In VS Code, use Live Server.");
  } else {
    fetch("data/projects.json")
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(({ projects }) => {
        const sc = (projects || []).find((p) => String(p.title || "").toLowerCase() === "safeclick");
        if (!sc) return renderEmpty();
        renderScreenshots(sc.screenshots);
        renderTech(sc.technologies);
        renderDownload(sc.apkUrl);
      })
      .catch(() => renderEmpty("Could not load SafeClick data. Check data/projects.json for a typo."));
  }

  /* Subtle pointer glow on cards */
  document.addEventListener("pointermove", (e) => {
    const c = e.target.closest?.(".card");
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--x", `${e.clientX - r.left}px`);
    c.style.setProperty("--y", `${e.clientY - r.top}px`);
  });
})();
