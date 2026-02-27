/* سنة الفوتر */
document.getElementById("year").textContent = String(new Date().getFullYear());

/* همبرجر */
const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");
menuBtn.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
});

/* زر ابدأ الرحلة */
document.getElementById("startBtn").addEventListener("click", () => {
  document.getElementById("route").scrollIntoView({ behavior: "smooth" });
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

/* شريط تقدم الصفحة */
const progressBar = document.getElementById("progressBar");
function updateProgress(){
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${pct}%`;
}
window.addEventListener("scroll", updateProgress);
updateProgress();

/* Reveal */
const revealEls = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("active");
    else entry.target.classList.remove("active");
  });
}, { threshold: 0.18 });
revealEls.forEach(el => revealObserver.observe(el));

/* عدادات الإحصائيات (متكرر) */
const counters = document.querySelectorAll(".counter");
const statsSection = document.getElementById("stats");

function animateCounter(el){
  const target = Number(el.dataset.target);
  const duration = 1100;
  const start = performance.now();

  function step(now){
    const t = Math.min((now - start) / duration, 1);
    const value = Math.floor(target * t);
    el.textContent = value.toLocaleString("ar-SA");
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function resetCounters(){ counters.forEach(c => (c.textContent = "0")); }

let statsAnimating = false;
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting){
      if (!statsAnimating){
        statsAnimating = true;
        counters.forEach(animateCounter);
      }
    } else {
      statsAnimating = false;
      resetCounters();
    }
  });
}, { threshold: 0.35 });
statsObserver.observe(statsSection);

/* =========================================
   ROUTE: السيارة تبدأ فوق + تمشي مع السكروول + توقف عند المحطات
   ========================================= */
const routeSection = document.getElementById("route");
const routeStage = routeSection ? routeSection.querySelector(".route-stage") : null;
const routeCar = document.getElementById("routeCar");
const carBody = routeCar ? routeCar.querySelector(".car-body") : null;
const stopItems = Array.from(document.querySelectorAll(".stop-item"));

function clamp(v, min, max){ return Math.min(Math.max(v, min), max); }

let stopLockUntil = 0;
let lastStopIndex = -1;

/* إعدادات حركة السيارة داخل route-stage */
const START_Y = 30;     // بداية فوق
const END_PADDING = 140; // نهاية قبل أسفل القسم

function parkCar(ms = 1100){
  stopLockUntil = Date.now() + ms;
  routeCar.classList.add("parked");
  setTimeout(() => {
    if (Date.now() >= stopLockUntil) routeCar.classList.remove("parked");
  }, ms + 30);
}

function setCarY(y){
  if (!routeCar || !routeStage) return;
  const maxY = Math.max(routeStage.offsetHeight - END_PADDING - (carBody ? carBody.offsetHeight : 54), START_Y);
  const yy = clamp(y, START_Y, maxY);
  routeCar.style.transform = `translateX(-50%) translateY(${yy}px)`;
}

/* السيارة تمشي مع السكروول بشكل صحيح */
function moveCarWithScroll(){
  if (!routeSection || !routeStage || !routeCar) return;

  // إذا في وضع توقف (ضغط/محطة) لا تحرك
  if (Date.now() < stopLockUntil) return;

  const viewH = window.innerHeight;

  // موقع الـ stage بالنسبة للشاشة
  const stageRect = routeStage.getBoundingClientRect();

  // ما دخلنا قسم المحطات؟ خليها واقفة فوق
  if (stageRect.top > viewH ){
    setCarY(START_Y);
    return;
  }

  // خرجنا من القسم من تحت؟ خليها عند آخر مكان
  if (stageRect.bottom < viewH * 0.45){
    setCarY(999999);
    return;
  }

  // نقطة مرجعية داخل الشاشة (قريبة من أعلى القسم) عشان تعطي إحساس المشي
  const anchor = viewH * 0.28;

  // كم قطعنا داخل stage؟
  const progressPx = anchor - stageRect.top;   // يزيد مع السكروول
  const stageH = routeStage.offsetHeight;

  const carH = carBody ? carBody.offsetHeight : 54;
  const maxY = Math.max(stageH - END_PADDING - carH, 0);

  const y = START_Y + clamp(progressPx, 0, maxY);
  setCarY(y);
}

window.addEventListener("scroll", () => requestAnimationFrame(moveCarWithScroll));
window.addEventListener("resize", () => requestAnimationFrame(moveCarWithScroll));
requestAnimationFrame(moveCarWithScroll);

/* توقف تلقائي عند ظهور محطة (اختياري) */
const stopObserver = new IntersectionObserver((entries) => {
  // لا تقاطع التوقف اليدوي
  if (Date.now() < stopLockUntil) return;

  const visible = entries
    .filter(e => e.isIntersecting)
    .sort((a,b) => b.intersectionRatio - a.intersectionRatio);

  if (visible.length === 0) return;

  const idx = stopItems.indexOf(visible[0].target);
  if (idx !== -1 && idx !== lastStopIndex){
    lastStopIndex = idx;
    parkCar(900);
  }
}, { threshold: [0.35, 0.5, 0.65] });

stopItems.forEach(s => stopObserver.observe(s));

/* ضغط على المحطة: يروح لها + السيارة توقف عندها فعليًا */
stopItems.forEach((stopEl) => {
  stopEl.addEventListener("click", () => {
    if (!routeStage) return;

    stopEl.scrollIntoView({ behavior: "smooth", block: "center" });

    // حرك السيارة لمكان المحطة داخل stage
    const stopTop = stopEl.offsetTop;               // داخل grid
    const stopCenter = stopTop + (stopEl.offsetHeight * 0.35); // مركز بصري لطيف
    const carH = carBody ? carBody.offsetHeight : 54;

    // نضمن تكون السيارة “على الطريق” مقابل المحطة
    setCarY(stopCenter - carH / 2);

    parkCar(1400);
  });
});

/* أزرار المدن (تجريبية الآن) */
document.querySelectorAll("[data-city]").forEach(btn => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const city = btn.dataset.city;
    parkCar(1200);
    
  });
});

/* أخبار: Popup */
const newsPopup = document.getElementById("newsPopup");
const newsPopupTitle = document.getElementById("newsPopupTitle");
const newsPopupText = document.getElementById("newsPopupText");
const closeNews = document.getElementById("closeNews");

const newsDetails = {
  1: {
    title: "تنظيم مسارات تربط المحافظات",
    text: "إبراز المسارات البرّية بين المحافظات عبر نقاط توقف وخدمات واضحة، لرفع جودة تجربة الزائر وتسهيل التنقل."
  },
  2: {
    title: "مشاريع داعمة للخدمات",
    text: "تحسينات خدمية تساعد في تنظيم الحركة ورفع جودة المرافق، بما يدعم السياحة الداخلية."
  },
  3: {
    title: "فعاليات وطنية تُبرز الهوية",
    text: "فعاليات ثقافية ووطنية تعكس الهوية السعودية وتُبرز الجذور التاريخية للمنطقة."
  }
};

document.querySelectorAll(".news-btn").forEach(btn => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const key = btn.dataset.news;
    newsPopupTitle.textContent = newsDetails[key].title;
    newsPopupText.textContent = newsDetails[key].text;
    newsPopup.hidden = false;
  });
});

closeNews.addEventListener("click", () => { newsPopup.hidden = true; });
newsPopup.addEventListener("click", (e) => {
  if (e.target === newsPopup) newsPopup.hidden = true;
});
/* =========================
   Stops popup (ضغط اللوحة يفتح تفاصيل)
   ========================= */
const stopSigns = document.querySelectorAll(".stop-sign");

stopSigns.forEach((signBtn) => {
  const stopItem = signBtn.closest(".stop-item");
  const pop = stopItem ? stopItem.querySelector(".stop-pop") : null;
  const closeBtn = pop ? pop.querySelector(".close-pop") : null;

  if (!pop) return;

  function openPop(){
    // وقف السيارة عند المحطة
    if (stopItem){
      stopItem.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    pop.classList.add("open");
    pop.setAttribute("aria-hidden", "false");
    signBtn.setAttribute("aria-expanded", "true");

    // لو عندك دالة توقف السيارة
    if (typeof parkCar === "function") parkCar(1400);

    // حرك السيارة لمكان المحطة (إذا عندك routeStage و setCarY)
    if (typeof setCarY === "function" && typeof routeStage !== "undefined" && routeStage){
      const stopTop = stopItem.offsetTop;
      const stopCenter = stopTop + (stopItem.offsetHeight * 0.35);
      const carH = (typeof carBody !== "undefined" && carBody) ? carBody.offsetHeight : 54;
      setCarY(stopCenter - carH / 2);
    }
  }

  function closePop(){
    pop.classList.remove("open");
    pop.setAttribute("aria-hidden", "true");
    signBtn.setAttribute("aria-expanded", "false");
  }

  signBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openPop();
  });

  if (closeBtn){
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closePop();
    });
  }

  pop.addEventListener("click", (e) => {
    if (e.target === pop) closePop();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && pop.classList.contains("open")) closePop();
  });
});

/* =========================
   Mobile tap: فتح/إغلاق وصف المحطة
========================= */
(function () {
  const mq = window.matchMedia("(max-width: 760px)");
  const stopItems = Array.from(document.querySelectorAll(".stop-item"));

  function closeAll() {
    stopItems.forEach(item => item.classList.remove("open"));
  }

  function moveCarToStop(stopEl){
    // إذا عندك نفس دوال السيارة من قبل (parkCar / setCarY / routeStage / carBody)
    try {
      if (typeof parkCar === "function") parkCar(1200);

      if (typeof setCarY === "function" && typeof routeStage !== "undefined" && routeStage) {
        const stopTop = stopEl.offsetTop;
        const stopCenter = stopTop + (stopEl.offsetHeight * 0.35);
        const carH = (typeof carBody !== "undefined" && carBody) ? carBody.offsetHeight : 54;
        setCarY(stopCenter - carH / 2);
      }
    } catch (e) {
      // تجاهل لو ما كانت الدوال موجودة
    }
  }

  function bindMobile(){
    // نحذف أي فتح قديم
    closeAll();

    stopItems.forEach((item) => {
      const sign = item.querySelector(".stop-sign");
      if (!sign) return;

      // نمنع تكرار الربط
      if (sign.dataset.bound === "1") return;
      sign.dataset.bound = "1";

      sign.addEventListener("click", (e) => {
        
        e.stopPropagation();

        const isOpen = item.classList.contains("open");
        closeAll();
        if (!isOpen){
          item.classList.add("open");
          moveCarToStop(item);
          item.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });

    // الضغط خارج المحطات يقفل
    document.addEventListener("click", () => {
      if (!mq.matches) return;
      closeAll();
    });
  }

  bindMobile();

  mq.addEventListener("change", () => {
    // عند تغيير الحجم نعيد ترتيب السلوك
    closeAll();
    bindMobile();
  });
})();

document.querySelectorAll('.btn-primary[data-city]').forEach(button => {
  button.addEventListener('click', () => {

    const city = button.dataset.city;

    const cityPages = {
      yanbu: "./cities/html/yanbu.html",
      madinah: "./cities/html/madinah.html",
      alula: "./cities/html/alula.html",
      badr: "./cities/html/badr.html",
      khaybar: "./cities/html/khaybar.html",
      mahd: "./cities/html/mahd.html"
    };

    if (cityPages[city]) {
      window.location.href = cityPages[city];
    }

  });
});


