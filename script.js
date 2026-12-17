/* ==========================================================
   ADVOXPERT – script.js
   1. Services data   2. Search + filters   3. Page switching
   4. Callback form   5. Animated counters
   ========================================================== */

/* 1. SERVICES DATA: [name, category] */
const SERVICES = [
  ["Private Limited Company", "reg"],
  ["LLP Registration", "reg"],
  ["OPC Registration", "reg"],
  ["Partnership Firm", "reg"],
  ["Sole Proprietorship", "reg"],
  ["GST Registration", "gst"],
  ["GST Filing", "gst"],
  ["GST Advisory", "gst"],
  ["Trademark Registration", "ip"],
  ["Trademark Renewal", "ip"],
  ["Copyright Registration", "ip"],
  ["Patent Registration", "ip"],
  ["Bookkeeping & Accounting", "acc"],
  ["Income Tax Return Filing", "acc"],
  ["TDS Return Filing", "acc"],
  ["Annual Compliance", "acc"],
  ["FSSAI License", "lic"],
  ["MSME Registration", "lic"]
];

/* 2. SEARCH + CATEGORY FILTERS */
let activeCategory = "all";
const list = document.getElementById("list");
const searchBox = document.getElementById("q");

function drawServices() {
  const text = searchBox.value.toLowerCase();

  const results = SERVICES.filter(function (service) {
    const matchesCategory = activeCategory === "all" || service[1] === activeCategory;
    const matchesText = service[0].toLowerCase().includes(text);
    return matchesCategory && matchesText;
  });

  list.innerHTML = results.map(function (service) {
    return `
      <a class="card" href="#service">
        <h3 style="margin:0 0 6px;font-size:17px">${service[0]}</h3>
        <div class="price" style="font-size:13px;color:var(--slate);font-weight:600;margin-bottom:12px">Get a quote</div>
        <span class="more">View details →</span>
      </a>`;
  }).join("");

  document.getElementById("none").style.display = results.length ? "none" : "block";
}

searchBox.oninput = drawServices;

document.getElementById("chips").onclick = function (e) {
  if (!e.target.dataset.c) return;           // ignore clicks outside a chip
  activeCategory = e.target.dataset.c;
  document.querySelectorAll(".chip").forEach(function (chip) {
    chip.classList.toggle("on", chip === e.target);
  });
  drawServices();
};

/* 3. PAGE SWITCHING (hash routing): #home, #services, #service */
function route() {
  const hash = location.hash.slice(1) || "home";
  const scrollTargets = ["expert", "expertform"];

  let view = hash;
  if (scrollTargets.includes(hash)) {
    view = hash === "expertform" ? "service" : "home";
  }
  if (!document.getElementById("v-" + view)) view = "home";

  document.querySelectorAll(".view").forEach(function (section) {
    section.classList.toggle("on", section.id === "v-" + view);
  });
  document.getElementById("links").classList.remove("open");   // close mobile menu

  if (scrollTargets.includes(hash)) {
    setTimeout(function () {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 30);
  } else {
    window.scrollTo(0, 0);
  }
}

addEventListener("hashchange", route);
route();
drawServices();

/* 4. FORMS: fill dropdowns, then validate every .lead form */
const STATES = ["Andaman & Nicobar Islands","Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chandigarh","Chhattisgarh","Dadra & Nagar Haveli","Daman & Diu","Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jammu & Kashmir","Jharkhand","Karnataka","Kerala","Lakshadweep","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Puducherry","Punjab","Rajasthan","Sikkim","Tamil Nadu","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Telangana"];
const ALL_SERVICES = ["Private Limited Company","LLP Registration","One Person Company","Partnership Firm","Sole Proprietorship","GST Registration","GST Filing","GST Advisory","GST For Individual","GST Rates","Trademark Registration","Digital Signature Certificate","MSME/SSI Registration","FSSAI [Food License]","ISO Certification","IEC [Import/Export Code]","Psara License","Shops and Establishments License","Provident Fund (EPF) Registration","ESI Registration","Trademark Watch","Trademark Renewal","Copyright Registration","Patent Registration","IT Return Filling","Annual Compliance For PVT","Annual Compliance for LLP","Book-Keeping & Accounting","TDS Return Filing","Changes in Company","Individual Pancard","Logo Design"];

function fillSelect(el, label, items) {
  el.innerHTML = '<option value="">' + label + '</option>' +
    items.map(function (x) { return "<option>" + x.replace(/&/g, "&amp;") + "</option>"; }).join("");
}
document.querySelectorAll("select.st").forEach(function (s) { fillSelect(s, "Select State", STATES); });
document.querySelectorAll("select.svc").forEach(function (s) { fillSelect(s, "Select Subservice", ALL_SERVICES); });

document.querySelectorAll("form.lead").forEach(function (form) {
  form.onsubmit = function (e) {
    e.preventDefault();
    const message = form.querySelector(".msg");
    let ok = true;

    form.querySelectorAll("[required]").forEach(function (field) {
      let valid = field.value.trim() !== "";
      if (valid && field.hasAttribute("data-phone")) valid = field.value.replace(/\D/g, "").length >= 10;
      if (valid && field.type === "email") valid = /^\S+@\S+\.\S+$/.test(field.value);
      field.classList.toggle("bad", !valid);
      if (!valid) ok = false;
    });

    if (!ok) {
      message.className = "msg err";
      message.textContent = "Please complete the highlighted fields (phone needs 10 digits).";
      return;
    }
    message.className = "msg ok";
    message.textContent = "Thanks for reaching out! Our expert team will connect with you shortly.";
    form.reset();
  };
});

/* 5. ANIMATED COUNTERS: count up once when the stats band is visible */
(function () {
  const numbers = document.querySelectorAll(".num");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  numbers.forEach(function (n) { n.textContent = "0"; });

  const observer = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      obs.unobserve(entry.target);

      const target = Number(entry.target.dataset.t);
      const duration = 1400;
      const start = performance.now();

      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);          // slows near the end
        entry.target.textContent = Math.round(target * eased).toLocaleString("en-IN");
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });

  numbers.forEach(function (n) { observer.observe(n); });
})();