(() => {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const detail = $("#match-detail");
  const lightbox = $("#lightbox");
  const lbImg = $("#lightbox-img"), lbTitle = $("#lightbox-title"), lbCounter = $("#lightbox-counter");
  const lbDetails = $("#lightbox-details"), lbHighlight = $("#lightbox-highlight");
  const lbPrev = $(".lightbox-prev"), lbNext = $(".lightbox-next"), lbClose = $(".lightbox-close");
  let photos = [], photoIndex = 0, matchTitle = "Match", returnFocus = null;
  const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const showPhoto = () => {
    const p = photos[photoIndex]; lbImg.src = p.src; lbImg.alt = p.alt || `${matchTitle} photo ${photoIndex + 1}`;
    lbTitle.textContent = matchTitle; lbCounter.textContent = `${photoIndex + 1} / ${photos.length}`;
    lbDetails.textContent = [window.currentMatch.competition, window.currentMatch.date, window.currentMatch.team, window.currentMatch.position].filter(Boolean).join(" · ");
    lbHighlight.textContent = p.caption || window.currentMatch.highlight || "";
    lbPrev.hidden = lbNext.hidden = photos.length < 2;
  };
  const openPhoto = (index, trigger) => { photoIndex = index; returnFocus = trigger; showPhoto(); lightbox.hidden = false; document.body.style.overflow = "hidden"; lbClose.focus(); };
  const closePhoto = () => { lightbox.hidden = true; document.body.style.overflow = ""; lbImg.removeAttribute("src"); if (returnFocus?.isConnected && typeof returnFocus.focus === "function") returnFocus.focus(); returnFocus = null; };
  lbClose.addEventListener("click", closePhoto);
  lbPrev.addEventListener("click", () => { photoIndex = (photoIndex + photos.length - 1) % photos.length; showPhoto(); });
  lbNext.addEventListener("click", () => { photoIndex = (photoIndex + 1) % photos.length; showPhoto(); });
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closePhoto(); });
  addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Tab") {
      const focusable = [...lightbox.querySelectorAll("button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])")].filter((el) => !el.hidden && el.getClientRects().length);
      if (!focusable.length) { e.preventDefault(); lbClose.focus(); return; }
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !lightbox.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !lightbox.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    } else if (e.key === "Escape") closePhoto();
    else if (e.key === "ArrowLeft") lbPrev.click();
    else if (e.key === "ArrowRight") lbNext.click();
  });

  const id = new URLSearchParams(location.search).get("id");
  fetch("data/matches.json").then((r) => { if (!r.ok) throw new Error("load"); return r.json(); }).then(({ matches }) => {
    const match = (matches || []).find((m) => m.id === id);
    if (!match) throw new Error("missing");
    window.currentMatch = match;
    matchTitle = `${match.team || "Match"} vs. ${match.opponent || "Opponent"}`;
    photos = Array.isArray(match.photos) ? match.photos.filter((p) => p?.src) : [];
    const heading = node("header", "sec-head match-detail-head"); heading.append(node("h1", "display", matchTitle));
    const gallery = node("div", "match-detail-photos");
    photos.forEach((photo, i) => { const button = node("button", "match-detail-photo"); button.type = "button"; const img = document.createElement("img"); img.src = photo.src; img.alt = photo.alt || `${matchTitle} photo ${i + 1}`; img.loading = "lazy"; button.append(img); button.addEventListener("click", () => openPhoto(i, button)); gallery.append(button); });
    const info = node("section", "card match-information"); info.setAttribute("aria-label", "Match information");
    const fields = [["My Team", match.team], ["Opponent", match.opponent], ["Match Date", match.date], ["Competition", match.competition], ["Venue", match.venue], ["Position", match.position], ["Personal Highlight", match.highlight], ["Match Result", match.result]].filter(([label, value]) => value && (label !== "Venue" || match.venue) && (label !== "Match Result" || match.result));
    const dl = document.createElement("dl"); dl.className = "match-info-grid";
    fields.forEach(([label, value]) => { const row = document.createElement("div"); row.append(node("dt", "", label), node("dd", "", value)); dl.append(row); });
    info.append(node("h2", "display", "Match Information"), dl);
    detail.replaceChildren(heading, gallery, info);
  }).catch(() => { detail.replaceChildren(node("p", "body", "Match details could not be found.")); });
})();
