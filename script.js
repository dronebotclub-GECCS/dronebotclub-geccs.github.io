// ====== SETUP: paste your Google Apps Script Web App URL (ends in /exec) between the quotes. See README.md ======
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby998CzpgFi7tEk45aspfqHxDqcgKpA9NUzq_Tt0V7J7UfM1cgmzXqnDpcB3JAuS78V/exec";
// ==========================================================================================================

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

const form = document.getElementById("form");
const statusEl = document.getElementById("status");
const submitBtn = document.getElementById("submit");
const level = form.elements.level;
const email = form.elements.email;
const phone = form.elements.phone;
const proof = form.elements.proof;
const tiers = document.querySelectorAll(".pick");

function setStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = type || "";
}

function isConfigured() {
  return /^https:\/\/script\.google\.com\/.+\/exec$/.test(APPS_SCRIPT_URL);
}

function markTier() {
  tiers.forEach(t => t.setAttribute("aria-pressed", String(t.dataset.level === level.value)));
}

tiers.forEach(t => t.addEventListener("click", () => {
  level.value = t.dataset.level;
  markTier();
  document.getElementById("pay").scrollIntoView({ behavior: "smooth" });
}));
level.addEventListener("change", markTier);

function checkContact() {
  const missing = !email.value.trim() && !phone.value.trim();
  email.setCustomValidity(missing ? "Enter an email or a phone number." : "");
}
email.addEventListener("input", checkContact);
phone.addEventListener("input", checkContact);

proof.addEventListener("change", () => {
  const f = proof.files[0];
  let msg = "";
  if (f && !FILE_TYPES.includes(f.type)) msg = "Upload a JPG, PNG or WebP image, or a PDF.";
  else if (f && f.size > MAX_FILE_BYTES) msg = "The file is larger than 4 MB. Choose a smaller file.";
  proof.setCustomValidity(msg);
  if (msg) proof.reportValidity();
});

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.onerror = () => reject(new Error("Could not read the file."));
    r.readAsDataURL(file);
  });
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  checkContact();
  if (!form.reportValidity()) return;

  if (!isConfigured()) {
    setStatus("This form is not connected to the club's Google Sheet yet, so nothing was saved. The site owner needs to add the Apps Script URL in script.js (see README).", "warn");
    return;
  }

  const fd = new FormData(form);
  const payload = {
    name: fd.get("name").trim(),
    level: fd.get("level"),
    email: fd.get("email").trim(),
    phone: fd.get("phone").trim(),
    amount: Number(fd.get("amount")),
    upiRef: fd.get("upiRef").trim(),
    note: fd.get("note").trim(),
    website: fd.get("website"),
    consent: form.elements.consent.checked
  };

  submitBtn.disabled = true;
  setStatus("Sending your details...");
  try {
    const f = proof.files[0];
    if (f) payload.file = { name: f.name, type: f.type, data: await toBase64(f) };
    // text/plain avoids a CORS preflight, which Apps Script web apps do not answer.
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const out = await res.json();
    if (!out.ok) throw new Error(out.error || "The submission was rejected.");
    form.reset();
    markTier();
    setStatus("Thank you. We have received your contribution details for review. Payment confirmation may require manual verification by the club.", "ok");
  } catch (err) {
    setStatus("We could not send your details: " + (err.message || "unknown error") + ". Try again, or email dronebotclub@geca.ac.in.", "err");
  } finally {
    submitBtn.disabled = false;
  }
});
