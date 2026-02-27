/* سنة الفوتر */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* همبرجر */
const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");
if (menuBtn && navMenu){
  menuBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

/* زر ابدأ الرحلة */
const startBtn = document.getElementById("startBtn");
if (startBtn){
  startBtn.addEventListener("click", () => {
    const about = document.getElementById("about");
    if (about) about.scrollIntoView({ behavior: "smooth" });
  });
}

/* زر للأعلى */
const toTopBtn = document.getElementById("toTopBtn");
window.addEventListener("scroll", () => {
  if (!toTopBtn) return;
  if (window.scrollY > 350) toTopBtn.classList.add("show");
  else toTopBtn.classList.remove("show");
});
if (toTopBtn){
  toTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* Reveal */
const revealSections = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("active");
    else entry.target.classList.remove("active");
  });
}, { threshold: 0.18 });
revealSections.forEach(sec => revealObserver.observe(sec));

/* Counters */
const counters = document.querySelectorAll(".counter");
const statsSection = document.getElementById("stats");

function animateCounter(el){
  const target = Number(el.dataset.target);
  const duration = 1000;
  const startTime = performance.now();

  function step(now){
    const progress = Math.min((now - startTime) / duration, 1);
    el.textContent = Math.floor(target * progress).toLocaleString("ar-SA");
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function resetCounters(){
  counters.forEach(c => (c.textContent = "0"));
}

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

/* أخبار: Popup */
const newsPopup = document.getElementById("newsPopup");
const newsPopupTitle = document.getElementById("newsPopupTitle");
const newsPopupText = document.getElementById("newsPopupText");
const closeNews = document.getElementById("closeNews");

const newsDetails = {
  1: { title: "توسّع المسارات الثقافية", text: "تحسين تنظيم المسارات وإضافة نقاط إرشادية لتسهيل تجربة الزائر بين المواقع." },
  2: { title: "برامج وتجارب موسمية", text: "أنشطة متنوعة تشمل جولات وتجارب ضيافة وفعاليات تناسب مختلف الاهتمامات." },
  3: { title: "تحسين تجربة الزائر", text: "تطوير خدمات الزوار ونقاط الاستراحة لتكون الرحلة أكثر راحة." }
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