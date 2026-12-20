// ---- Drone Bot Club site script ----
// FORM_ENDPOINT: paste the Google Apps Script Web App URL here (see README.md). Leave empty until configured.
const FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbwuctLwMHRAv1ihbe1EdgL6xGvKjYAlIjgWwuALlXrD8VQmPljIc23oE1gflcIzyvB8/exec";
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Header gets a solid look after scrolling
(function () {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const update = function () { header.classList.toggle("scrolled", window.scrollY > 20); };
  update();
  window.addEventListener("scroll", update, { passive: true });
})();

// Scroll reveal, process line, count-up
(function () {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    document.querySelectorAll("[data-process]").forEach(function (p) { p.style.setProperty("--progress", 1); p.classList.add("on"); });
    return;
  }
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("in");
      if (el.hasAttribute("data-process")) {
        el.classList.add("on");
        el.style.setProperty("--progress", 1);
      }
      el.querySelectorAll("[data-count]").forEach(countUp);
      if (el.hasAttribute("aria-label") && el.querySelector("[data-count]")) {/* handled above */}
      io.unobserve(el);
    });
  }, { threshold: 0.2 });
  items.forEach(function (el) { io.observe(el); });
})();

function countUp(node) {
  const target = Number(node.dataset.count);
  if (reducedMotion || !Number.isFinite(target)) return;
  const start = performance.now();
  const duration = 1100;
  (function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    node.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
    if (t < 1) requestAnimationFrame(tick);
  })(start);
}

// Pointer-responsive tilt on round cards (desktop only)
(function () {
  if (reducedMotion || !finePointer) return;
  document.querySelectorAll(".round, .tier").forEach(function (card) {
    let frame = 0;
    card.addEventListener("pointermove", function (event) {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--tilt-x", (x * 14).toFixed(2) + "deg");
        card.style.setProperty("--tilt-y", (y * -14).toFixed(2) + "deg");
      });
    }, { passive: true });
    card.addEventListener("pointerleave", function () {
      if (frame) cancelAnimationFrame(frame);
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    }, { passive: true });
  });
})();

function setStatus(form, message, kind) {
  const status = form.querySelector(".form-status");
  if (!status) return;
  status.textContent = message;
  status.dataset.kind = kind || "info";
}

function fileAsBase64(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onload = function () {
      const result = String(reader.result || "");
      resolve(result.substring(result.indexOf(",") + 1));
    };
    reader.onerror = function () {
      reject(new Error("The file could not be read."));
    };
    reader.readAsDataURL(file);
  });
}

document.querySelectorAll("[data-level]").forEach(function (button) {
  button.addEventListener("click", function () {
    const level = document.querySelector('[name="supportLevel"]');
    if (level) level.value = button.dataset.level;
    const giveSection = document.getElementById("give");
    if (giveSection) giveSection.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(function () {
      const amount = document.querySelector('[name="amount"]');
      if (amount) amount.focus();
    }, 400);
  });
});

document.querySelectorAll("form[data-form-type]").forEach(function (form) {
  const fileInput = form.querySelector('input[type="file"]');
  const fileName = form.querySelector("#file-name, [data-file-name]");

  if (fileInput) {
    fileInput.addEventListener("change", function () {
      const file = fileInput.files && fileInput.files[0];
      if (fileName) fileName.textContent = file ? file.name : "Choose a screenshot or PDF";
      if (file && file.size > MAX_FILE_BYTES) {
        fileInput.value = "";
        if (fileName) fileName.textContent = "Choose a screenshot or PDF";
        setStatus(form, "The proof file is over 4 MB. Please choose a smaller file.", "error");
      } else if (file) {
        setStatus(form, "", "info");
      }
    });
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    setStatus(form, "", "info");

    if (!FORM_ENDPOINT) {
      setStatus(form, "This form is a preview. Connect the admin-owned Google Sheet endpoint before collecting responses; see README.md.", "info");
      return;
    }

    const formData = new FormData(form);
    const formType = form.dataset.formType;
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const consent = formData.get("consent") === "on";
    const website = String(formData.get("website") || "");
    const amount = Number(formData.get("amount"));
    const supportLevel = String(formData.get("supportLevel") || "");
    const proofFile = fileInput && fileInput.files ? fileInput.files[0] : null;

    if (!name || !consent) {
      setStatus(form, "Please complete the required fields and consent checkbox.", "error");
      return;
    }
    if (!email && !phone) {
      setStatus(form, "Please add an email address or phone number so the team can reply.", "error");
      return;
    }
    if (formType === "donation" && (!supportLevel || !Number.isFinite(amount) || amount <= 0)) {
      setStatus(form, "Please select a support level and enter a valid amount.", "error");
      return;
    }
    if (proofFile && proofFile.size > MAX_FILE_BYTES) {
      setStatus(form, "The proof file is over 4 MB. Please choose a smaller file.", "error");
      return;
    }
    if (proofFile && !ALLOWED_FILE_TYPES.includes(proofFile.type)) {
      setStatus(form, "Please upload a JPG, PNG, WebP, or PDF proof file.", "error");
      return;
    }
    if (website) {
      setStatus(form, "Thank you. Your details were received.", "success");
      return;
    }

    const button = form.querySelector('[type="submit"]');
    const originalButton = button ? button.innerHTML : "";
    if (button) {
      button.disabled = true;
      button.textContent = "Sending…";
    }

    try {
      const proof = proofFile ? {
        data: await fileAsBase64(proofFile),
        fileName: proofFile.name,
        mimeType: proofFile.type,
        size: proofFile.size
      } : null;
      const payload = {
        formType: formType,
        name: name,
        organization: String(formData.get("organization") || "").trim(),
        email: email,
        phone: phone,
        interest: String(formData.get("interest") || ""),
        supportLevel: supportLevel,
        amount: formType === "donation" ? amount : "",
        upiReference: String(formData.get("upiReference") || "").trim(),
        message: String(formData.get("message") || "").trim(),
        consent: consent,
        website: website,
        proof: proof
      };

      await fetch(FORM_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify(payload)
      });
      form.reset();
      if (fileName) fileName.textContent = "Choose a screenshot or PDF";
      setStatus(form, "Your details were sent for review. The team will follow up with you.", "success");
    } catch (error) {
      setStatus(form, "We could not send this form. Please try again or contact dronebotclub@geca.ac.in.", "error");
    } finally {
      if (button) {
        button.disabled = false;
        button.innerHTML = originalButton;
      }
    }
  });
});

// Payment method tabs, copy UPI ID, and UPI-app link
(function () {
  const root = document.querySelector("[data-pay]");
  if (!root) return;
  const tabs = root.querySelectorAll("[data-tab]");
  function show(name) {
    tabs.forEach(function (t) {
      const on = t.dataset.tab === name;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      const pane = document.getElementById(t.getAttribute("aria-controls"));
      if (pane) pane.hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(t.dataset.tab); });
    t.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); show(next.dataset.tab);
    });
  });
  show("qr");

  const status = root.querySelector("[data-copy-status]");
  root.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const text = btn.dataset.copy;
      const done = function (ok) { if (status) status.textContent = ok ? "UPI ID copied." : "Could not copy. Please select and copy the ID manually."; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        const ta = document.createElement("textarea");
        ta.value = text; document.body.appendChild(ta); ta.select();
        let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta); done(ok);
      }
    });
  });

  // add the amount from the form to the UPI app link, when entered
  const link = root.querySelector("[data-upi-link]");
  const amount = document.querySelector('[name="amount"]');
  if (link && amount) {
    const base = link.getAttribute("href");
    amount.addEventListener("input", function () {
      const v = Number(amount.value);
      link.setAttribute("href", Number.isFinite(v) && v > 0 ? base + "&am=" + v.toFixed(2) : base);
    });
  }
})();

// Member login: UI only for now. Nothing is stored or sent.
(function () {
  const form = document.querySelector("[data-member-login]");
  if (!form) return;
  const status = form.querySelector(".form-status");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const id = form.elements.memberId.value.trim();
    const pw = form.elements.password.value;
    if (!id || !pw) {
      status.dataset.kind = "error";
      status.textContent = "Please enter your member email or ID and your password.";
      return;
    }
    form.elements.password.value = "";
    status.dataset.kind = "info";
    status.textContent = "Member login is not active yet. The club will enable it soon.";
  });
})();

// Dark / light theme toggle (choice is remembered in this browser)
(function () {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const buttons = document.querySelectorAll("[data-theme-toggle]");
  function current() { return root.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  function apply(theme) {
    root.setAttribute("data-theme", theme);
    if (meta) meta.setAttribute("content", theme === "light" ? "#f6f5f3" : "#08090B");
    buttons.forEach(function (b) {
      b.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
      b.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
    });
  }
  apply(current());
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      const next = current() === "light" ? "dark" : "light";
      apply(next);
      try { localStorage.setItem("dbc-theme", next); } catch (e) { /* storage blocked: theme still works for this visit */ }
    });
  });
})();

// Floating "Chat with us" button -> opens WhatsApp with a typed message
// Put the club's WhatsApp number below: country code + number, digits only (India example: 919876543210).
// Leave it empty and the button is hidden.
const WHATSAPP_NUMBER = "918530644363";
const WHATSAPP_MESSAGE = "Hello Drone Bot Club! I am interested in knowing more about the club. Could you please tell me what you work on and how I can join?";

(function () {
  const number = String(WHATSAPP_NUMBER).replace(/\D/g, "");
  if (number.length < 10 || number.length > 15) return;

  const wrap = document.createElement("div");
  wrap.className = "chat-widget";
  wrap.innerHTML =
    '<div class="chat-bubble" role="status" hidden>' +
      '<button type="button" class="chat-bubble-close" aria-label="Close message">×</button>' +
      '<strong>Questions about the club?</strong><span>Chat with us on WhatsApp.</span>' +
    '</div>' +
    '<a class="chat-btn" target="_blank" rel="noopener" aria-label="Chat with Drone Bot Club on WhatsApp">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6a.6.6 0 0 1-1-.46V16A2.5 2.5 0 0 1 4 13.5z"/><circle cx="8.5" cy="9.5" r="1.1"/><circle cx="12" cy="9.5" r="1.1"/><circle cx="15.5" cy="9.5" r="1.1"/></svg>' +
      '<span>Chat with us</span>' +
    '</a>';
  wrap.querySelector(".chat-btn").href = "https://wa.me/" + number + "?text=" + encodeURIComponent(WHATSAPP_MESSAGE);
  document.body.appendChild(wrap);

  // small greeting bubble, shown once per visit
  const bubble = wrap.querySelector(".chat-bubble");
  let seen = false;
  try { seen = sessionStorage.getItem("dbc-chat-bubble") === "1"; } catch (e) {}
  function hideBubble() {
    bubble.hidden = true;
    try { sessionStorage.setItem("dbc-chat-bubble", "1"); } catch (e) {}
  }
  bubble.querySelector(".chat-bubble-close").addEventListener("click", hideBubble);
  wrap.querySelector(".chat-btn").addEventListener("click", hideBubble);
  if (!seen) window.setTimeout(function () { if (!window.dbcPopupOpen) bubble.hidden = false; }, 5000);
})();

// Little drone that flies down the page as you scroll (desktop only, off for reduced motion)
(function () {
  if (reducedMotion) return;
  const NS = "http://www.w3.org/2000/svg";
  const wrap = document.createElement("div");
  wrap.className = "fly-drone";
  wrap.setAttribute("aria-hidden", "true");
  wrap.innerHTML =
    '<svg viewBox="0 0 84 64" focusable="false">' +
      '<ellipse class="fd-shadow" cx="42" cy="58" rx="20" ry="3.5"/>' +
      '<g class="fd-arms"><path d="M33 28 14 15M51 28 70 15M33 36 14 49M51 36 70 49"/></g>' +
      '<g class="fd-rotors">' +
        '<g transform="translate(14 15) scale(1 .42)"><circle class="fd-disc" r="14"/><line class="fd-blade" x1="-14" y1="0" x2="14" y2="0"/></g>' +
        '<g transform="translate(70 15) scale(1 .42)"><circle class="fd-disc" r="14"/><line class="fd-blade" x1="-14" y1="0" x2="14" y2="0"/></g>' +
        '<g transform="translate(14 49) scale(1 .42)"><circle class="fd-disc" r="14"/><line class="fd-blade" x1="-14" y1="0" x2="14" y2="0"/></g>' +
        '<g transform="translate(70 49) scale(1 .42)"><circle class="fd-disc" r="14"/><line class="fd-blade" x1="-14" y1="0" x2="14" y2="0"/></g>' +
      '</g>' +
      '<rect class="fd-body" x="29" y="22" width="26" height="20" rx="10"/>' +
      '<circle class="fd-cam" cx="42" cy="38" r="4.2"/>' +
      '<circle class="fd-led" cx="42" cy="26.5" r="2"/>' +
    '</svg>';
  document.body.appendChild(wrap);

  let x = 0, y = 120, tilt = 0, vel = 0, lastScroll = window.scrollY, started = false;
  const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function frame(t) {
    if (window.innerWidth >= 1100) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = clamp(window.scrollY / max, 0, 1);
      const top = 96, bottom = window.innerHeight - 250;
      const targetY = top + p * (bottom - top);
      const targetX = Math.sin(p * Math.PI * 7) * 22;
      if (!started) { y = targetY; x = targetX; started = true; wrap.classList.add("on"); }
      y += (targetY - y) * 0.07;
      const dx = targetX - x;
      x += dx * 0.07;
      const dv = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      vel += (dv - vel) * 0.12;
      const lean = clamp(dx * 0.5 + vel * 0.35, -16, 16);
      tilt += (lean - tilt) * 0.12;
      const calm = 1 - Math.min(1, Math.abs(vel) / 6);
      const bob = Math.sin(t / 420) * (1.5 + 4.5 * calm);
      wrap.style.transform = "translate3d(" + x.toFixed(1) + "px," + (y + bob).toFixed(1) + "px,0) rotate(" + tilt.toFixed(1) + "deg)";
      wrap.style.setProperty("--shadow", (0.25 + 0.45 * calm).toFixed(2));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

// Poster pop-up on the Home page: "Call for Sponsors" poster + a Contact us button that opens WhatsApp
// Set SHOW_POSTER_POPUP to false to switch it off. Change POPUP_POSTER to show a different poster.
const SHOW_POSTER_POPUP = true;
const POPUP_POSTER = "assets/poster-popup.jpg";
const POPUP_MESSAGE = "Hi Drone Bot Club, we are interested in sponsorship / partnership with your club. Please share the details.";

(function () {
  if (!SHOW_POSTER_POPUP || !document.getElementById("gallery")) return;
  const number = String(typeof WHATSAPP_NUMBER === "string" ? WHATSAPP_NUMBER : "").replace(/\D/g, "");
  if (number.length < 10 || number.length > 15 || typeof HTMLDialogElement === "undefined") return;
  let seen = false;
  try { seen = sessionStorage.getItem("dbc-poster-popup") === "1"; } catch (e) {}
  if (seen) return;

  const dlg = document.createElement("dialog");
  dlg.className = "poster-popup";
  dlg.setAttribute("aria-label", "Call for sponsors");
  dlg.innerHTML =
    '<button type="button" class="pp-close" aria-label="Close">\u00d7</button>' +
    '<img class="pp-img" alt="Drone Bot Club: Call for sponsors. Partner with the minds building tomorrow.">' +
    '<a class="button pp-contact" target="_blank" rel="noopener">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6a.6.6 0 0 1-1-.46V16A2.5 2.5 0 0 1 4 13.5z"/></svg>' +
      'Contact us <small>on WhatsApp</small>' +
    '</a>';
  dlg.querySelector(".pp-img").src = POPUP_POSTER;
  dlg.querySelector(".pp-contact").href = "https://wa.me/" + number + "?text=" + encodeURIComponent(POPUP_MESSAGE);
  document.body.appendChild(dlg);

  function close() {
    window.dbcPopupOpen = false;
    try { sessionStorage.setItem("dbc-poster-popup", "1"); } catch (e) {}
    if (dlg.open) dlg.close();
  }
  dlg.querySelector(".pp-close").addEventListener("click", close);
  dlg.querySelector(".pp-contact").addEventListener("click", close);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener("cancel", function () { window.dbcPopupOpen = false; try { sessionStorage.setItem("dbc-poster-popup", "1"); } catch (e) {} });

  window.setTimeout(function () {
    window.dbcPopupOpen = true;
    try { dlg.showModal(); } catch (e) { window.dbcPopupOpen = false; }
  }, 2500);
})();

// "Support us" dropdown (Sponsor / Partnership / Donation)
(function () {
  const drops = document.querySelectorAll("[data-drop]");
  if (!drops.length) return;
  function sync() {
    document.documentElement.classList.toggle("drop-open", !!document.querySelector("[data-drop].open"));
  }
  function close(d) {
    d.classList.remove("open");
    const b = d.querySelector(".drop-toggle");
    if (b) b.setAttribute("aria-expanded", "false");
    sync();
  }
  drops.forEach(function (d) {
    const btn = d.querySelector(".drop-toggle");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      const willOpen = !d.classList.contains("open");
      drops.forEach(close);
      if (willOpen) { d.classList.add("open"); btn.setAttribute("aria-expanded", "true"); sync(); }
    });
    d.addEventListener("mouseleave", function () {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) close(d);
    });
  });
  document.addEventListener("click", function (e) {
    drops.forEach(function (d) { if (!d.contains(e.target)) close(d); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    drops.forEach(function (d) {
      if (d.classList.contains("open")) { close(d); const b = d.querySelector(".drop-toggle"); if (b) b.focus(); }
    });
  });
})();

// Collaboration page: each "Collaborate with us" button opens WhatsApp with a typed message
// (uses WHATSAPP_NUMBER above; without it the button falls back to email)
(function () {
  const links = document.querySelectorAll("[data-collab]");
  if (!links.length) return;
  const n = String(typeof WHATSAPP_NUMBER === "string" ? WHATSAPP_NUMBER : "").replace(/\D/g, "");
  if (n.length < 10 || n.length > 15) return;
  links.forEach(function (a) {
    const kind = (a.dataset.collab || "collaboration").toLowerCase();
    const article = /^[aeiou]/.test(kind) ? "an" : "a";
    const text = "Hi Drone Bot Club, we would like to discuss " + article + " " + kind + " with your club. Please get in touch.";
    a.href = "https://wa.me/" + n + "?text=" + encodeURIComponent(text);
    a.target = "_blank";
    a.rel = "noopener";
  });
})();

/* ---- Footer map: exact location ----
   Google Maps me exact jagah par right-click karo, upar wale "19.8xxx, 75.3xxx" number par click karo (copy ho jayega),
   aur niche MAP_QUERY me paste kar do. */
const MAP_QUERY = "Computer Science and Engineering Department, Government College of Engineering, Station Road, Osmanpura, Aurangabad 431005";
const MAP_ZOOM = 19;
(() => {
  const frame = document.querySelector("iframe[data-map]");
  if (!frame || !MAP_QUERY) return;
  frame.src = "https://www.google.com/maps?q=" + encodeURIComponent(MAP_QUERY) + "&z=" + MAP_ZOOM + "&output=embed";
})();

/* ---- Scroll progress bar ---- */
(() => {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

/* ---- Moving background: drifting dots joined by thin lines (reacts to the mouse) ---- */
(() => {
  const canvas = document.createElement("canvas");
  canvas.className = "bg-net";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LINK = 150, MOUSE_R = 190;
  let w = 0, h = 0, dpr = 1, dots = [], mouse = { x: -9999, y: -9999 }, raf = 0;

  const make = () => {
    const area = w * h, small = w < 760;
    const n = Math.max(26, Math.min(small ? 36 : 78, Math.round(area / (small ? 26000 : 20000))));
    dots = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45,
      r: 1.2 + Math.random() * 1.6
    }));
  };
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    make();
  };
  const light = () => document.documentElement.getAttribute("data-theme") === "light";

  const frame = () => {
    ctx.clearRect(0, 0, w, h);
    const rgb = light() ? "217,85,0" : "255,107,0";
    const dotA = light() ? 0.5 : 0.75, lineA = light() ? 0.22 : 0.32;
    for (const d of dots) {
      if (!still) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < -10) d.x = w + 10; else if (d.x > w + 10) d.x = -10;
        if (d.y < -10) d.y = h + 10; else if (d.y > h + 10) d.y = -10;
        const mx = d.x - mouse.x, my = d.y - mouse.y, md = mx * mx + my * my;
        if (md < MOUSE_R * MOUSE_R && md > 1) { const f = (1 - Math.sqrt(md) / MOUSE_R) * 0.6; d.x += (mx / Math.sqrt(md)) * f; d.y += (my / Math.sqrt(md)) * f; }
      }
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j], dx = a.x - b.x, dy = a.y - b.y, dist = dx * dx + dy * dy;
        if (dist < LINK * LINK) {
          ctx.strokeStyle = "rgba(" + rgb + "," + (lineA * (1 - Math.sqrt(dist) / LINK)).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const mx = a.x - mouse.x, my = a.y - mouse.y, md = Math.sqrt(mx * mx + my * my);
      if (md < MOUSE_R) {
        ctx.strokeStyle = "rgba(" + rgb + "," + (0.5 * (1 - md / MOUSE_R)).toFixed(3) + ")";
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = "rgba(" + rgb + "," + dotA + ")";
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!still) raf = requestAnimationFrame(frame);
  };
  const start = () => { cancelAnimationFrame(raf); frame(); };

  resize(); start();
  let t;
  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { resize(); start(); }, 150); });
  window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  window.addEventListener("mouseleave", () => { mouse.x = mouse.y = -9999; });
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelAnimationFrame(raf); else if (!still) start(); });
})();
