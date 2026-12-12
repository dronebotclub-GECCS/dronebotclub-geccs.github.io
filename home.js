/* Renders the gallery and the notice bar from gallery.js and notices.js. You normally do not need to edit this file. */
(function () {
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }

  /* ---------- Gallery ---------- */
  (function gallery() {
    const section = document.getElementById("gallery");
    const root = document.getElementById("gallery-root");
    if (!section || !root || typeof GALLERY === "undefined" || !GALLERY.length) return;

    const items = GALLERY.filter(function (g) { return g && g.file; });
    if (!items.length) return;
    section.hidden = false;

    const dialog = document.getElementById("lightbox");
    const lbImg = dialog && dialog.querySelector("img");
    const lbCap = dialog && dialog.querySelector("figcaption");
    let current = 0;

    function open(i) {
      if (!dialog || !lbImg) return;
      current = (i + items.length) % items.length;
      const g = items[current];
      lbImg.src = "assets/gallery/" + g.file;
      lbImg.alt = g.alt || g.caption || "Drone Bot Club photo";
      lbCap.textContent = g.caption || "";
      if (!dialog.open) dialog.showModal();
    }

    items.forEach(function (g, i) {
      const fig = el("figure", "g-item");
      const btn = el("button", "g-open");
      btn.type = "button";
      btn.setAttribute("aria-label", "Open photo" + (g.caption ? ": " + g.caption : ""));
      const img = document.createElement("img");
      img.src = "assets/gallery/" + g.file;
      img.alt = g.alt || g.caption || "Drone Bot Club photo";
      img.loading = i < 3 ? "eager" : "lazy";
      img.decoding = "async";
      img.onerror = function () { fig.remove(); };
      btn.appendChild(img);
      btn.addEventListener("click", function () { open(i); });
      fig.appendChild(btn);
      if (g.caption) fig.appendChild(el("figcaption", "", g.caption));
      root.appendChild(fig);
    });

    // arrows scroll the strip
    const prev = section.querySelector("[data-g-prev]");
    const next = section.querySelector("[data-g-next]");
    function scrollBy(dir) { root.scrollBy({ left: dir * Math.max(280, root.clientWidth * 0.8), behavior: "smooth" }); }
    if (prev) prev.addEventListener("click", function () { scrollBy(-1); });
    if (next) next.addEventListener("click", function () { scrollBy(1); });
    if (items.length < 2) { if (prev) prev.hidden = true; if (next) next.hidden = true; }

    // lightbox controls
    if (dialog) {
      dialog.querySelector("[data-lb-close]").addEventListener("click", function () { dialog.close(); });
      dialog.querySelector("[data-lb-prev]").addEventListener("click", function () { open(current - 1); });
      dialog.querySelector("[data-lb-next]").addEventListener("click", function () { open(current + 1); });
      dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") open(current - 1);
        if (e.key === "ArrowRight") open(current + 1);
      });
      if (items.length < 2) { dialog.querySelector("[data-lb-prev]").hidden = true; dialog.querySelector("[data-lb-next]").hidden = true; }
    }
  })();

  /* ---------- Notice bar ---------- */
  (function notices() {
    const bar = document.getElementById("notice-bar");
    const viewport = document.getElementById("notice-root");
    if (!bar || !viewport || typeof NOTICES === "undefined") return;

    const now = new Date(); now.setHours(0, 0, 0, 0);
    const live = NOTICES.filter(function (n) {
      if (!n || !n.text) return false;
      if (n.until) {
        const end = new Date(n.until + "T23:59:59");
        if (!isNaN(end) && end < now) return false;
      }
      return true;
    });
    if (!live.length) return;
    bar.hidden = false;

    function fmt(d) {
      const dt = new Date(d + "T00:00:00");
      return isNaN(dt) ? "" : dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    }
    function group(hidden) {
      const g = el("div", "notice-group");
      if (hidden) { g.setAttribute("aria-hidden", "true"); g.classList.add("dup"); }
      live.forEach(function (n) {
        const href = safeUrl(n.link);
        const item = el(href ? "a" : "span", "notice-item");
        if (href) { item.href = href; item.target = "_blank"; item.rel = "noopener"; if (hidden) item.tabIndex = -1; }
        if (n.tag) item.appendChild(el("b", "notice-tag", n.tag));
        if (n.date && fmt(n.date)) item.appendChild(el("time", "notice-date", fmt(n.date)));
        item.appendChild(el("span", "notice-text", n.text));
        g.appendChild(item);
      });
      return g;
    }

    const track = el("div", "notice-track");
    track.appendChild(group(false));
    if (live.length > 1) {
      track.appendChild(group(true));
      const chars = live.reduce(function (s, n) { return s + n.text.length + 24; }, 0);
      track.style.setProperty("--dur", Math.max(18, Math.round(chars * 0.22)) + "s");
    } else {
      bar.classList.add("static");
    }
    viewport.appendChild(track);
  })();

  /* ---------- Faculty advisors ---------- */
  (function advisors() {
    const section = document.getElementById("faculty");
    const root = document.getElementById("faculty-root");
    if (!section || !root || typeof ADVISORS === "undefined" || !ADVISORS.length) return;
    section.hidden = false;

    function initials(name) {
      return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (p) { return p[0]; }).join("").toUpperCase();
    }
    const grid = el("div", "member-grid advisors");
    ADVISORS.forEach(function (m, i) {
      if (!m || !m.name) return;
      const card = el("article", "member reveal");
      card.style.setProperty("--d", (i * 0.08) + "s");
      const av = el("div", "m-avatar");
      if (m.photo) {
        const img = document.createElement("img");
        img.src = m.photo; img.alt = m.name; img.loading = "lazy";
        img.onerror = function () { av.textContent = initials(m.name); img.remove(); };
        av.appendChild(img);
      } else { av.textContent = initials(m.name); av.setAttribute("aria-hidden", "true"); }
      card.appendChild(av);
      card.appendChild(el("span", "m-role", m.role || "Faculty Advisor"));
      card.appendChild(el("h3", "m-name", m.name));
      if (m.info) card.appendChild(el("p", "m-info", m.info));
      const links = el("div", "m-links");
      if (m.phone) {
        const a = el("a", "m-link", m.phone);
        a.href = "tel:" + m.phone.replace(/[^+\d]/g, "");
        links.appendChild(a);
      }
      if (m.email) {
        const a = el("a", "m-link", "Email");
        a.href = "mailto:" + m.email;
        links.appendChild(a);
      }
      if (links.children.length) card.appendChild(links);
      grid.appendChild(card);
    });
    root.appendChild(grid);
  })();
})();
