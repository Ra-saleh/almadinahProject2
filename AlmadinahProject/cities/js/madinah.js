/* سنة الفوتر */
const yearEl = document.getElementById("year");
yearEl.textContent = String(new Date().getFullYear());

/* همبرجر */
const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");

menuBtn.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
});

/* زر ابدأ الرحلة */
const startBtn = document.getElementById("startBtn");
startBtn.addEventListener("click", () => {
  document.getElementById("about").scrollIntoView({ behavior: "smooth" });
});

/* زر للأعلى */
const toTopBtn = document.getElementById("toTopBtn");
window.addEventListener("scroll", () => {
  if (window.scrollY > 350) toTopBtn.classList.add("show");
  else toTopBtn.classList.remove("show");
});
toTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* Reveal متكرر */
const revealSections = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("active");
    else entry.target.classList.remove("active");
  });
}, { threshold: 0.18 });
revealSections.forEach(sec => revealObserver.observe(sec));

/* أرقام متحركة (متكرر) */
const counters = document.querySelectorAll(".counter");
const statsSection = document.getElementById("stats");

function animateCounter(el){
  const target = Number(el.dataset.target);
  const duration = 1000;
  const startTime = performance.now();

  function step(now){
    const progress = Math.min((now - startTime) / duration, 1);
    const value = Math.floor(target * progress);
    el.textContent = value.toLocaleString("ar-SA");
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function resetCounters(){
  counters.forEach(c => (c.textContent = "0"));
}

let statsIsAnimating = false;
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

/* نشرة أخبار: Popup */
const newsPopup = document.getElementById("newsPopup");
const newsPopupTitle = document.getElementById("newsPopupTitle");
const newsPopupText = document.getElementById("newsPopupText");
const closeNews = document.getElementById("closeNews");

const newsDetails = {
  1: {
    title: "تطوير الخدمات حول المنطقة المركزية",
    text: "تشمل التطويرات تحسين الممرات، تنظيم الحركة، وإضافة خدمات مساندة للزوار بهدف رفع جودة التجربة وتسهيل الوصول."
  },
  2: {
    title: "فعاليات يوم التأسيس",
    text: "تنظيم فعاليات وطنية تبرز هوية المملكة وتراثها الأصيل، وتمنح الزوار فرصة للاستمتاع بالأجواء والأنشطة الثقافية."
  },
  3: {
    title: "تجارب ثقافية: متاحف ومعارض للزوار",
    text: "اقتراح زيارة المتاحف والمعارض للاستمتاع بتجربة ثقافية وتعليمية، ومشاهدة معروضات تعكس التاريخ والهوية."
  }
};

document.querySelectorAll(".news-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.news;
    newsPopupTitle.textContent = newsDetails[key].title;
    newsPopupText.textContent = newsDetails[key].text;
    newsPopup.hidden = false;
  });
});

closeNews.addEventListener("click", () => {
  newsPopup.hidden = true;
});

newsPopup.addEventListener("click", (e) => {
  if (e.target === newsPopup) newsPopup.hidden = true;
});