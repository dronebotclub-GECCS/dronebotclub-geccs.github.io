/*
  Drone Bot Club — PROJECTS (the Projects page)
  ---------------------------------------------------------------
  HOW TO ADD A PROJECT
  Copy one { ... } block below, paste it inside the list and change the details.
  Every field except "title" is optional (leave it out and it is not shown).

  title    Project name
  tag      Small label above the title, e.g. "Autonomous drones", "Competition"
  status   e.g. "In progress", "Completed"
  summary  Two or three lines about the project
  points   Short bullet list of what the project does or achieved, e.g. ["Point one", "Point two"]
  tech     Chips such as ["Raspberry Pi 5", "Pixhawk 6C"]
  image    Photo path, e.g. "assets/gallery/drone-in-flight-1.jpg". Without a photo a plain panel is shown.
  link     Optional web address. A "Learn more" button appears.

  Order here = order on the page. If the list is empty a "coming soon" message is shown.
*/
const PROJECTS = [
  {
    title: "NIDAR 2027 · Mission One",
    tag: "Autonomous drones",
    status: "In progress",
    summary: "A two-drone system for the NIDAR 2027 competition. A scout drone searches the area, detects the target and sends its GPS location. A delivery drone then navigates to that location and drops the payload.",
    points: ["Scout drone: search, target detection and GPS location", "Delivery drone: autonomous navigation and payload drop"],
    tech: ["Raspberry Pi 5", "Pixhawk 6C", "GPS navigation"],
    image: "assets/gallery/drone-in-flight-1.jpg"
  },
  {
    title: "NIDAR 2026",
    tag: "Competition",
    status: "Completed",
    summary: "A dual-drone disaster-response system for the NIDAR national competition. A surveillance (scout) drone searches the disaster zone, detects people and geotags their location, and a delivery drone then flies to those locations to drop relief payloads. Designed modularly, so each drone can work independently or together.",
    points: [
      "Scout drone: wide-area search and real-time mapping to find survivors and assess damage",
      "Delivery drone: precise payload transport to isolated or high-risk areas",
      "Jetson Orin Nano runs a Python human-detection model on the live camera feed",
      "Pixhawk shares GPS, altitude and timestamp over MAVLink; each person gets a unique ID in a CSV log",
      "Long-range telemetry sends locations to the delivery drone, which navigates in Guided mode",
      "Mission Planner monitors both drones with live maps, status and flight data"
    ],
    tech: ["Raspberry Pi", "Jetson Orin Nano", "Pixhawk", "MAVLink", "Mission Planner", "Computer vision"],
    image: "assets/gallery/nidar-drones-1.jpg"
  },
  {
    title: "Robo Soccer",
    tag: "Competition",
    status: "Completed",
    summary: "Our team secured 2nd position in a Robo Soccer competition."
  }
];

(function renderProjects() {
  const root = document.getElementById("projects-root");
  if (!root) return;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : ""; }

  root.textContent = "";
  if (!PROJECTS.length) {
    root.appendChild(el("p", "fine", "Projects coming soon."));
    return;
  }

  const list = el("div", "project-list");
  PROJECTS.forEach(function (p, i) {
    const card = el("article", "project reveal" + (i % 2 ? " flip" : ""));

    const media = el("div", "project-media");
    if (p.image) {
      const img = document.createElement("img");
      img.src = p.image; img.alt = p.title; img.loading = "lazy";
      img.onerror = function () { img.remove(); media.classList.add("no-photo"); };
      media.appendChild(img);
    } else {
      media.classList.add("no-photo");
    }
    media.appendChild(el("span", "project-n", String(i + 1).padStart(2, "0")));
    card.appendChild(media);

    const body = el("div", "project-body");
    const meta = el("div", "project-meta");
    if (p.tag) meta.appendChild(el("span", "project-tag", p.tag));
    if (p.status) {
      const st = el("span", "project-status", p.status);
      if (/progress|ongoing/i.test(p.status)) st.classList.add("live");
      meta.appendChild(st);
    }
    if (meta.children.length) body.appendChild(meta);
    body.appendChild(el("h3", "", p.title || "Project"));
    if (p.summary) body.appendChild(el("p", "project-summary", p.summary));
    if (p.points && p.points.length) {
      const ul = el("ul", "project-points");
      p.points.forEach(function (t) { ul.appendChild(el("li", "", t)); });
      body.appendChild(ul);
    }
    if (p.tech && p.tech.length) {
      const chips = el("div", "project-tech");
      p.tech.forEach(function (t) { chips.appendChild(el("span", "", t)); });
      body.appendChild(chips);
    }
    if (safeUrl(p.link || "")) {
      const a = el("a", "button button-ghost", "Learn more ↗");
      a.href = p.link; a.target = "_blank"; a.rel = "noopener";
      body.appendChild(a);
    }
    card.appendChild(body);
    list.appendChild(card);
  });
  root.appendChild(list);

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
