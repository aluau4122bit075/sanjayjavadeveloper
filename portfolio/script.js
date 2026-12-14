// Empty values show as disabled buttons
const CONFIG = {
  resume: "resume.pdf",
  web3formsKey: "",   // free key from web3forms.com
  links: { email: "sanjaysenthil574@gmail.com", linkedin: "", github: "",
           fraudView: "", fraudGit: "", fitDemo: "", fitGit: "" }
};
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);

function setLink(a, url, download) {
  if (!url) { a.classList.add("off"); a.title = "Not added yet"; a.setAttribute("aria-disabled", "true"); return; }
  a.href = url;
  if (download) a.download = "Sanjay_S_Resume.pdf";
  else if (!url.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
}
$$("[data-link]").forEach(a => {
  const k = a.dataset.link, v = CONFIG.links[k];
  setLink(a, v && k === "email" ? "mailto:" + v : v);
});
$$("[data-resume]").forEach(a => setLink(a, CONFIG.resume, true));

// Mobile menu
const menu = $("#menu"), nav = $("header nav");
const toggle = open => { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
menu.onclick = () => toggle(!nav.classList.contains("open"));
nav.onclick = e => { if (e.target.tagName === "A") toggle(false); };

// Highlight the active section
addEventListener("scroll", () => {
  let id = "home";
  $$("main section").forEach(s => { if (s.getBoundingClientRect().top < 150) id = s.id; });
  $$("header nav a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
}, { passive: true });

// Reveal on scroll
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("show")));
  $$("main section h2:not(.role), .timeline li").forEach(el => { el.classList.add("reveal"); io.observe(el); });
}

// Typing title
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const words = ["Java Full Stack Developer", "Frontend Learner", "Problem Solver"];
  let w = 0, n = 0, step = 1;
  (function type() {
    n += step;
    $("#typed").textContent = words[w].slice(0, n);
    let wait = step > 0 ? 80 : 40;
    if (n === words[w].length) { step = -1; wait = 1800; }
    else if (n === 0) { step = 1; w = (w + 1) % words.length; }
    setTimeout(type, wait);
  })();
}

// Contact form
const form = $("#form"), status = $("#status");
form.onsubmit = async e => {
  e.preventDefault();
  let valid = true;
  form.querySelectorAll("input, textarea").forEach(f => {
    const v = f.value.trim();
    const msg = !v ? "This field is required."
      : f.type === "email" && !/^\S+@\S+\.\S+$/.test(v) ? "Enter a valid email address." : "";
    f.nextElementSibling.textContent = msg;
    if (msg) valid = false;
  });
  if (!valid) return;
  if (!CONFIG.web3formsKey) { status.textContent = "Message not sent: the form is not connected to an email service yet."; return; }
  const button = form.querySelector("button");
  button.disabled = true;
  status.textContent = "Sending...";
  try {
    const data = { ...Object.fromEntries(new FormData(form)), access_key: CONFIG.web3formsKey };
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const out = await res.json();
    if (!out.success) throw new Error();
    form.reset();
    status.textContent = "Message sent. Thank you!";
  } catch { status.textContent = "Message not sent. Please try again."; }
  button.disabled = false;
};