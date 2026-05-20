"use strict";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getCards() {
  return Array.from(document.querySelectorAll(".card"));
}

function showNoResults(show) {
  const noResults = document.getElementById("noResults");
  if (noResults) noResults.hidden = !show;
}

function setActiveFilter(activeButton) {
  document.querySelectorAll(".filter-btn").forEach((button) => {
    const isActive = button === activeButton;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function resetCards() {
  getCards().forEach((card) => card.classList.remove("hidden"));
  showNoResults(false);

  const allButton = document.querySelector('.filter-btn[data-filter="all"]');
  if (allButton) setActiveFilter(allButton);
}

function scrollToSongs() {
  document.getElementById("musicas")?.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "start",
  });
}

(function initNavbar() {
  const navbar = document.querySelector(".navbar");
  if (!navbar) return;

  function updateNavbar() {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  }

  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();
})();

(function initMobileMenu() {
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");
  const navbar = document.querySelector(".navbar");
  if (!hamburger || !mobileMenu) return;

  function setMenu(open) {
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
    mobileMenu.hidden = false;
    mobileMenu.classList.toggle("open", open);
    navbar?.classList.toggle("menu-open", open);
    document.body.classList.toggle("menu-open", open);

    if (!open) {
      window.setTimeout(() => {
        if (!mobileMenu.classList.contains("open")) mobileMenu.hidden = true;
      }, 280);
    }
  }

  hamburger.addEventListener("click", () => {
    setMenu(!mobileMenu.classList.contains("open"));
  });

  mobileMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
})();

(function initSearch() {
  const form = document.getElementById("searchForm");
  const input = document.getElementById("heroSearch");
  const searchTags = document.querySelectorAll(".search-tag");
  if (!form || !input) return;

  function search(query) {
    const term = normalizeText(query || input.value);
    if (!term) {
      resetCards();
      return;
    }

    let visibleCount = 0;

    getCards().forEach((card) => {
      const searchableText = normalizeText(card.textContent || "");
      const matches = searchableText.includes(term);
      card.classList.toggle("hidden", !matches);
      if (matches) visibleCount += 1;
    });

    const allButton = document.querySelector('.filter-btn[data-filter="all"]');
    if (allButton) setActiveFilter(allButton);
    showNoResults(visibleCount === 0);
    scrollToSongs();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    search();
  });

  input.addEventListener("input", () => {
    if (!input.value.trim()) resetCards();
  });

  searchTags.forEach((tag) => {
    tag.addEventListener("click", () => {
      input.value = tag.dataset.query || "";
      search(input.value);
    });
  });
})();

(function initFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const searchInput = document.getElementById("heroSearch");
  if (!filterButtons.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      let visibleCount = 0;

      getCards().forEach((card) => {
        const shouldShow = filter === "all" || card.dataset.level === filter;
        card.classList.toggle("hidden", !shouldShow);
        if (shouldShow) visibleCount += 1;
      });

      if (searchInput) searchInput.value = "";
      setActiveFilter(button);
      showNoResults(visibleCount === 0);
    });
  });
})();

(function initCounters() {
  const counters = document.querySelectorAll(".stats__number[data-target]");
  if (!counters.length) return;

  function formatCounter(value, label) {
    if (label.includes("%")) return `${value}%`;
    if (value >= 1000) return `${(value / 1000).toFixed(1).replace(".", ",")}k`;
    return value.toLocaleString("pt-BR");
  }

  function animateCounter(element) {
    const target = Number.parseInt(element.dataset.target, 10);
    const label = element.nextElementSibling?.textContent || "";

    if (prefersReducedMotion) {
      element.textContent = formatCounter(target, label);
      return;
    }

    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      element.textContent = current.toLocaleString("pt-BR");

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        element.textContent = formatCounter(target, label);
      }
    }

    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      animateCounter(entry.target);
    });
  }, { threshold: 0.45 });

  counters.forEach((counter) => observer.observe(counter));
})();

(function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  });
})();
