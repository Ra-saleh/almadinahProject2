const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");
if (menuBtn && navMenu){
  menuBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

const startBtn = document.getElementById("startBtn");
if (startBtn){
  startBtn.addEventListener("click", () => {
    const about = document.getElementById("about");
    if (about) about.scrollIntoView({ behavior: "smooth" });
  });
}

const toTopBtn = document.getElementById("toTopBtn");
window.addEventListener("scroll", () => {
  if (!toTopBtn) return;
  if (window.scrollY > 350) toTopBtn.classList.add("show");
  else toTopBtn.classList.remove("show");
});
if (toTopBtn){
  toTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

const revealSections = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("active");
    else entry.target.classList.remove("active");
  });
}, { threshold: 0.18 });
revealSections.forEach(sec => revealObserver.observe(sec));

const counters = document.querySelectorAll(".counter");
const statsSection = document.getElementById("stats");

function animateCounter(el){
  const target = Number(el.dataset.target);
  const duration = 1000;
  const startTime = performance.now();

  function step(now){
    const p = Math.min((now - startTime) / duration, 1);
    el.textContent = Math.floor(target * p).toLocaleString("ar-SA");
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function resetCounters(){ counters.forEach(c => (c.textContent = "0")); }

let statsIsAnimating = false;
if (statsSection){
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (!statsIsAnimating) {
          statsIsAnimating = true;
          counters.forEach(animateCounter);
        }
      } else {
        statsIsAnimating = false;
        resetCounters();
      }
    });
  }, { threshold: 0.35 });
  statsObserver.observe(statsSection);
}

const newsPopup = document.getElementById("newsPopup");
const newsPopupTitle = document.getElementById("newsPopupTitle");
const newsPopupText = document.getElementById("newsPopupText");
const closeNews = document.getElementById("closeNews");

const newsDetails = {
  1: { title: "مواد تعريفية للزوار", text: "إضافة ملخصات مبسطة تساعد الزائر على فهم هوية المحافظة وطابعها العام." },
  2: { title: "تحسين نقاط الاستراحة", text: "تهيئة نقاط توقف بسيطة تدعم الزوار خلال الرحلة وتزيد راحة التجول." },
  3: { title: "مسار زيارة مقترح", text: "اقتراح ترتيب مبسط لزيارة النقاط بما يناسب وقت الزائر." }
};

document.querySelectorAll(".news-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.news;
    if (!newsDetails[key] || !newsPopup) return;
    newsPopupTitle.textContent = newsDetails[key].title;
    newsPopupText.textContent = newsDetails[key].text;
    newsPopup.hidden = false;
  });
});

if (closeNews){
  closeNews.addEventListener("click", () => { if (newsPopup) newsPopup.hidden = true; });
}
if (newsPopup){
  newsPopup.addEventListener("click", (e) => {
    if (e.target === newsPopup) newsPopup.hidden = true;
  });
}