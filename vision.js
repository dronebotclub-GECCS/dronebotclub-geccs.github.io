/*
  Drone Bot Club — VISION (the Vision page)
  ---------------------------------------------------------------
  Fill in the details below. Nothing else needs to change.

  statement   The vision in one strong paragraph.
  pillars     Optional list of ideas that support the vision. Each one is { title: "...", text: "..." }
              Example:
                { title: "Learn by building", text: "We turn classroom knowledge into working systems." },

  If "statement" is empty and "pillars" is empty, a "coming soon" note is shown.
*/
const VISION = {
  statement: "",
  pillars: [
    // { title: "Title of the first idea", text: "A line or two about it." },
  ]
};

(function renderVision() {
  const root = document.getElementById("vision-root");
  if (!root) return;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  root.textContent = "";
  const hasStatement = typeof VISION.statement === "string" && VISION.statement.trim() !== "";
  const pillars = Array.isArray(VISION.pillars) ? VISION.pillars.filter(function (p) { return p && p.title; }) : [];

  if (!hasStatement && !pillars.length) {
    const soon = el("div", "vision-soon reveal");
    soon.appendChild(el("p", "eyebrow", "Coming soon"));
    soon.appendChild(el("h2", "", "Our vision will be shared here."));
    soon.appendChild(el("p", "", "We are putting it into words. Please check back soon."));
    root.appendChild(soon);
  } else {
    if (hasStatement) {
      const box = el("div", "vision-statement reveal");
      box.appendChild(el("p", "eyebrow", "Our vision"));
      box.appendChild(el("p", "vision-big", VISION.statement.trim()));
      root.appendChild(box);
    }
    if (pillars.length) {
      const rows = el("div", "rows vision-pillars");
      pillars.forEach(function (p, i) {
        const row = el("article", "row reveal");
        row.appendChild(el("span", "n", String(i + 1).padStart(2, "0")));
        row.appendChild(el("h3", "", p.title));
        row.appendChild(el("p", "", p.text || ""));
        rows.appendChild(row);
      });
      root.appendChild(rows);
    }
  }

  // reveal anything rendered after the main observer ran
  const nodes = root.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    nodes.forEach(function (n) { io.observe(n); });
  } else {
    nodes.forEach(function (n) { n.classList.add("in"); });
  }
})();
