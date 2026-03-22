(function () {
  const root = document.documentElement;
  const sectionReveal = {
    enterRatio: 0.82,
    exitRatio: 0.12,
  };

  function getWeddingDateSource() {
    return document.querySelector(".type-hero-date[datetime]");
  }

  function reportOverflow() {
    const overflow = root.scrollWidth - root.clientWidth;
    if (overflow > 1) {
      console.warn("Horizontal overflow detected:", overflow + "px");
      root.dataset.horizontalOverflow = "true";
    } else {
      root.dataset.horizontalOverflow = "false";
    }
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function pluralizeDays(days) {
    const mod10 = days % 10;
    const mod100 = days % 100;
    if (mod10 === 1 && mod100 !== 11) return "день";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "дня";
    return "дней";
  }

  function setupCountdown() {
    const countdown = document.querySelector(".countdown");
    if (!countdown) return;

    const dateSource = getWeddingDateSource();
    const targetString = dateSource ? dateSource.getAttribute("datetime") : "";
    const targetDate = new Date(targetString);
    if (Number.isNaN(targetDate.getTime())) return;

    const daysNode = countdown.querySelector('[data-unit="days"]');
    const hoursNode = countdown.querySelector('[data-unit="hours"]');
    const minutesNode = countdown.querySelector('[data-unit="minutes"]');
    const daysUnitNode = countdown.querySelector(".countdown__item .countdown__unit");

    function render() {
      const now = new Date();
      let diff = targetDate.getTime() - now.getTime();

      if (diff < 0) {
        diff = 0;
      }

      const totalMinutes = Math.floor(diff / 60000);
      const days = Math.floor(totalMinutes / (60 * 24));
      const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
      const minutes = totalMinutes % 60;

      if (daysNode) daysNode.textContent = String(days);
      if (hoursNode) hoursNode.textContent = pad(hours);
      if (minutesNode) minutesNode.textContent = pad(minutes);
      if (daysUnitNode) daysUnitNode.textContent = pluralizeDays(days);
    }

    render();
    window.setInterval(render, 60000);
  }

  function setupSectionReveal() {
    const sections = Array.from(document.querySelectorAll("main > .section"));
    if (!sections.length) return;

    root.classList.add("js-enhanced");
    sections[0].classList.add("is-visible");

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sections.forEach((section) => section.classList.add("is-visible"));
      return;
    }

    let ticking = false;

    function updateVisibility() {
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const enterLine = viewportHeight * sectionReveal.enterRatio;
      const exitLine = viewportHeight * sectionReveal.exitRatio;

      sections.forEach((section, index) => {
        if (index === 0) {
          section.classList.add("is-visible");
          return;
        }

        const rect = section.getBoundingClientRect();
        const shouldShow = rect.top <= enterLine && rect.bottom >= exitLine;
        section.classList.toggle("is-visible", shouldShow);
      });

      ticking = false;
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateVisibility);
      }
    }

    updateVisibility();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
  }

  function onReady() {
    document.body.classList.add("fonts-ready");
    reportOverflow();
    setupCountdown();
    setupSectionReveal();
    window.addEventListener("resize", reportOverflow, { passive: true });
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(onReady);
  } else {
    window.addEventListener("load", onReady, { once: true });
  }
})();
