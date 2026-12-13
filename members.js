/*
  Drone Bot Club — members data
  -----------------------------------------------------------------
  HOW TO ADD A MEMBER: copy one { ... } block below, paste it inside
  the list, and change the details. Every field except "name" and
  "role" is optional: leave it out (or "") and it will not be shown.

  name       Full name
  role       e.g. "Club Head", "Club Team", "Member"
  group      Section heading the member appears under (e.g. "Core team",
             "Members"). Members with the same group are shown together.
  photo      Photo path, e.g. "assets/members/sairaj.jpg"
             (square photo works best). If empty, initials are shown.
  info       One short line, e.g. "Mechanical Engineering · Third year"
  skills     List of areas, e.g. ["UAV", "Robotics", "Embedded"]
  phone      "+91 98765 43210"
  email      "name@example.com"
  instagram  "https://www.instagram.com/username/"
  linkedin   "https://www.linkedin.com/in/username/"
  github     "https://github.com/username"
  -----------------------------------------------------------------
*/
const MEMBERS = [
  // Team Captains
  { name: "Sairaj Sangekar", role: "Club Head", group: "Core team", info: "Team Captain", phone: "+91 86009 49193" },
  { name: "Hrushikesh Jadhav", role: "Club Co-Head", group: "Core team", info: "Team Captain", phone: "+91 878 827 5647" },

  //sp team
  { name: "R Nishad Kumar", role: "Sponsorship Team", group: "Core team", info: "Design Team", phone: "+91 86691 90385" },
  { name: "Shravani Joshi", role: "Club Team Member", group: "Core team", info: "Ground Control Station (GCS)", phone: "+91 70208 02556" },

  // Processing Team
  { name: "Anjali Tidke", role: "Team Member", group: "Core team", info: "Processing Team", phone: "+91 95183 75517" },
  { name: "Shaikh Ameen", role: "Team Member", group: "Core team", info: "Processing Team", phone: "+91 90675 12943" },
  { name: "Kartik Surwase", role: "Team Member", group: "Core team", info: "Processing Team", phone: "+91 85306 44363" },
  { name: "Soham Deepak Tilkari", role: "Team Member", group: "Core team", info: "Processing Team", phone: "+91 93702 07793" },

  // Ground Control Station (GCS)
  { name: "Narayani Ingole", role: "Team Member", group: "Core team", info: "Ground Control Station (GCS)", phone: "+91 72492 42183" },
  { name: "Sharvari Choudhari", role: "Team Member", group: "Core team", info: "Ground Control Station (GCS)", phone: "+91 70205 78593" },

  // Design Team
  { name: "Sahil Burbande", role: "Team Member", group: "Core team", info: "Design Team", phone: "+91 95522 50071" }
];

(function renderMembers() {
  const root = document.getElementById("members-root");
  if (!root) return;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (p) { return p[0]; }).join("").toUpperCase();
  }
  function link(label, href, external) {
    const a = el("a", "m-link", label);
    a.href = href;
    if (external) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : ""; }

  const groups = [];
  const byGroup = {};
  MEMBERS.forEach(function (m) {
    const g = m.group || "Members";
    if (!byGroup[g]) { byGroup[g] = []; groups.push(g); }
    byGroup[g].push(m);
  });

  root.textContent = "";
  groups.forEach(function (g, gi) {
    const sec = el("section", "member-group reveal");
    const head = el("div", "section-head");
    head.appendChild(el("p", "eyebrow", String(gi + 1).padStart(2, "0") + " · " + byGroup[g].length + (byGroup[g].length === 1 ? " person" : " people")));
    head.appendChild(el("h2", "", g));
    sec.appendChild(head);

    const grid = el("div", "member-grid");
    byGroup[g].forEach(function (m, i) {
      const card = el("article", "member reveal");
      card.style.setProperty("--d", (i * 0.06) + "s");

      const av = el("div", "m-avatar");
      if (m.photo) {
        const img = document.createElement("img");
        img.src = m.photo; img.alt = m.name; img.loading = "lazy";
        img.onerror = function () { av.textContent = initials(m.name); img.remove(); };
        av.appendChild(img);
      } else {
        av.textContent = initials(m.name);
        av.setAttribute("aria-hidden", "true");
      }
      card.appendChild(av);
      card.appendChild(el("span", "m-role", m.role || "Member"));
      card.appendChild(el("h3", "m-name", m.name));
      if (m.info) card.appendChild(el("p", "m-info", m.info));

      if (m.skills && m.skills.length) {
        const sk = el("div", "m-skills");
        m.skills.forEach(function (s) { sk.appendChild(el("span", "", s)); });
        card.appendChild(sk);
      }

      const links = el("div", "m-links");
      if (m.phone) links.appendChild(link(m.phone, "tel:" + m.phone.replace(/[^+\d]/g, "")));
      if (m.email) links.appendChild(link("Email", "mailto:" + m.email));
      if (safeUrl(m.instagram || "")) links.appendChild(link("Instagram", m.instagram, true));
      if (safeUrl(m.linkedin || "")) links.appendChild(link("LinkedIn", m.linkedin, true));
      if (safeUrl(m.github || "")) links.appendChild(link("GitHub", m.github, true));
      if (links.children.length) card.appendChild(links);

      grid.appendChild(card);
    });
    sec.appendChild(grid);
    root.appendChild(sec);
  });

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
