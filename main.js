document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;

  // 2) Dark / Light Theme Switch
  const themeToggleBtn = document.getElementById("theme-toggle-button");
  const THEME_KEY = "portfolio_theme_mode";

  function applyTheme(mode) {
    if (mode === "light") {
      htmlEl.classList.remove("dark");
    } else {
      htmlEl.classList.add("dark");
      mode = "dark";
    }
    localStorage.setItem(THEME_KEY, mode);
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme || (htmlEl.classList.contains("dark") ? "dark" : "light"));

  themeToggleBtn?.addEventListener("click", () => {
    const nextMode = htmlEl.classList.contains("dark") ? "light" : "dark";
    applyTheme(nextMode);
  });

  // 1) ScrollSpy
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main .section"));
  const navbar = document.getElementById("header");

  function updateActiveNavLink() {
    const navHeight = navbar ? navbar.offsetHeight : 80;
    const scrollPos = window.scrollY + navHeight + 120;
    let currentId = sections[0]?.id || "";

    for (const section of sections) {
      if (scrollPos >= section.offsetTop) currentId = section.id;
    }

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20) {
      currentId = sections[sections.length - 1]?.id || currentId;
    }

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", updateActiveNavLink, { passive: true });
  window.addEventListener("resize", updateActiveNavLink);
  updateActiveNavLink();

  // 3) Portfolio Tabs
  const filterButtons = Array.from(document.querySelectorAll(".portfolio-filter"));
  const portfolioItems = Array.from(document.querySelectorAll(".portfolio-item"));

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filterValue = btn.dataset.filter || "all";
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      portfolioItems.forEach((item) => {
        const show = filterValue === "all" || item.dataset.category === filterValue;
        item.classList.toggle("hidden", !show);
      });
    });
  });

  // 4) Testimonials Carousel
  const track = document.getElementById("testimonials-carousel");
  const prevBtn = document.getElementById("prev-testimonial");
  const nextBtn = document.getElementById("next-testimonial");
  const indicators = Array.from(document.querySelectorAll(".carousel-indicator"));

  if (track) {
    const cards = Array.from(track.children);
    let currentIndex = 0;

    const getVisibleCount = () => (window.innerWidth <= 640 ? 1 : window.innerWidth <= 992 ? 2 : 3);
    const getMaxIndex = () => Math.max(0, cards.length - getVisibleCount());

    function renderCarousel() {
      const maxIndex = getMaxIndex();
      if (currentIndex > maxIndex) currentIndex = 0;
      if (currentIndex < 0) currentIndex = maxIndex;

      const offset = currentIndex * (100 / getVisibleCount());
      const sign = htmlEl.dir === "rtl" ? 1 : -1;
      track.style.transform = `translateX(${sign * offset}%)`;

      indicators.forEach((dot, idx) => {
        dot.classList.toggle("active", idx === currentIndex);
      });
    }

    prevBtn?.addEventListener("click", () => { currentIndex--; renderCarousel(); });
    nextBtn?.addEventListener("click", () => { currentIndex++; renderCarousel(); });
    indicators.forEach((dot) => {
      dot.addEventListener("click", () => {
        currentIndex = Math.min(Number(dot.dataset.index || 0), getMaxIndex());
        renderCarousel();
      });
    });

    window.addEventListener("resize", renderCarousel);
    renderCarousel();
  }

  // 5) Customizer Sidebar
  const settingsToggle = document.getElementById("settings-toggle");
  const settingsSidebar = document.getElementById("settings-sidebar");
  const closeSettingsBtn = document.getElementById("close-settings");
  const resetSettingsBtn = document.getElementById("reset-settings");
  const fontOptions = Array.from(document.querySelectorAll(".font-option"));
  const colorSwatches = Array.from(document.querySelectorAll(".color-swatch"));

  const CUSTOMIZER_KEY = "portfolio_customizer_v1";
  const DEFAULT_CUSTOMIZER = { font: "tajawal", primary: "#6366f1", secondary: "#8b5cf6" };
  const FONT_MAP = {
    tajawal: '"Tajawal", sans-serif',
    cairo: '"Cairo", sans-serif',
    alexandria: '"Alexandria", sans-serif'
  };

  function setSidebarOpen(isOpen) {
    settingsSidebar?.classList.toggle("open", isOpen);
    settingsToggle?.classList.toggle("open", isOpen);
    settingsSidebar?.setAttribute("aria-hidden", String(!isOpen));
  }

  function applyCustomizer(config) {
    const fontKey = FONT_MAP[config.font] ? config.font : DEFAULT_CUSTOMIZER.font;
    const primary = config.primary || DEFAULT_CUSTOMIZER.primary;
    const secondary = config.secondary || DEFAULT_CUSTOMIZER.secondary;

    htmlEl.style.setProperty("--font-main", FONT_MAP[fontKey]);
    htmlEl.style.setProperty("--primary", primary);
    htmlEl.style.setProperty("--secondary", secondary);

    fontOptions.forEach((btn) => btn.classList.toggle("active", btn.dataset.font === fontKey));
    colorSwatches.forEach((swatch) => swatch.classList.toggle("active", swatch.dataset.primary?.toLowerCase() === primary.toLowerCase()));

    localStorage.setItem(CUSTOMIZER_KEY, JSON.stringify({ font: fontKey, primary, secondary }));
  }

  let savedCustomizer = DEFAULT_CUSTOMIZER;
  try {
    const parsed = JSON.parse(localStorage.getItem(CUSTOMIZER_KEY) || "null");
    if (parsed) savedCustomizer = { ...DEFAULT_CUSTOMIZER, ...parsed };
  } catch (_) {}
  applyCustomizer(savedCustomizer);

  settingsToggle?.addEventListener("click", () => setSidebarOpen(!settingsSidebar?.classList.contains("open")));
  closeSettingsBtn?.addEventListener("click", () => setSidebarOpen(false));
  document.addEventListener("click", (e) => {
    if (!settingsSidebar || !settingsToggle) return;
    if (!settingsSidebar.contains(e.target) && !settingsToggle.contains(e.target) && settingsSidebar.classList.contains("open")) {
      setSidebarOpen(false);
    }
  });

  fontOptions.forEach((btn) => btn.addEventListener("click", () => {
    savedCustomizer.font = btn.dataset.font || DEFAULT_CUSTOMIZER.font;
    applyCustomizer(savedCustomizer);
  }));

  colorSwatches.forEach((swatch) => swatch.addEventListener("click", () => {
    savedCustomizer.primary = swatch.dataset.primary || DEFAULT_CUSTOMIZER.primary;
    savedCustomizer.secondary = swatch.dataset.secondary || DEFAULT_CUSTOMIZER.secondary;
    applyCustomizer(savedCustomizer);
  }));

  resetSettingsBtn?.addEventListener("click", () => {
    savedCustomizer = { ...DEFAULT_CUSTOMIZER };
    applyCustomizer(savedCustomizer);
  });

  // 6) Scroll to Top
  const scrollTopBtn = document.getElementById("scroll-to-top");
  const toggleScrollTop = () => scrollTopBtn?.classList.toggle("show", window.scrollY > 350);
  window.addEventListener("scroll", toggleScrollTop, { passive: true });
  toggleScrollTop();
  scrollTopBtn?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Contact form
  const contactForm = document.querySelector(".contact-form");
  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("تم استلام رسالتك بنجاح!");
    contactForm.reset();
  });
});