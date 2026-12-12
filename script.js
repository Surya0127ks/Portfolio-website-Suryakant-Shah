// ============================================================
// SURYAKANT SHAH — PORTFOLIO INTERACTION SCRIPT
// ============================================================

(function () {
  'use strict';

  // --- Mobile Navigation ---
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');

  if (menuToggle && mainNav) {
    const setMenuOpen = (isOpen) => {
      mainNav.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    };

    menuToggle.addEventListener('click', () => {
      setMenuOpen(!mainNav.classList.contains('is-open'));
    });

    // Close menu when clicking any nav link
    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    // Let keyboard users close the menu and return focus to its toggle.
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  // --- Dynamic Year in Footer ---
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // --- Dark / Light Theme Toggle ---
  const themeToggle = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  let savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem('portfolio-theme');
  } catch {
    // Storage can be unavailable in private or restricted browsing contexts.
  }
  const initialTheme = savedTheme === 'light' ? 'light' : 'dark';

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (themeMeta) {
      themeMeta.content = theme === 'light' ? '#faf9f9' : '#050506';
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    }
  }

  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.dataset.theme;
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem('portfolio-theme', nextTheme);
      } catch {
        // The theme still changes for this visit when storage is unavailable.
      }
      applyTheme(nextTheme);
    });
  }

  // --- Topbar Scroll State, Progress Bar & Active Nav Spy ---
  const topbar = document.querySelector('.topbar');
  const scrollProgress = document.getElementById('scroll-progress');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const navSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      const section = document.getElementById(id);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;

    if (topbar) {
      topbar.classList.toggle('is-scrolled', scrollY > 12);
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      scrollProgress.style.setProperty('--scroll-progress', progress.toFixed(4));
    }

    if (navSections.length > 0) {
      const offset = 140;
      let activeLink = null;
      for (const item of navSections) {
        if (item.section.getBoundingClientRect().top <= offset) {
          activeLink = item.link;
        }
      }
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link === activeLink);
      });
    }
  }

  function requestScrollUI() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }

  updateScrollUI();
  window.addEventListener('scroll', requestScrollUI, { passive: true });
  window.addEventListener('resize', requestScrollUI, { passive: true });

  // --- Standard Scroll Reveal Animations ---
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealGroups = [
      { selector: '.section > .container > .section-tag, .section > .container > .section-title, .section-header-row, .about-lead', step: 0 },
      { selector: '.about-body p', step: 80 },
      { selector: '.highlight-item', step: 80 },
      { selector: '.project-card', step: 80 },
      { selector: '.skill-box', step: 65 },
      { selector: '.timeline-card', step: 0 },
      { selector: '.edu-card, .cert-list', step: 80 },
      { selector: '.contact-box', step: 0 }
    ];

    const revealElements = [];
    const viewportCutoff = window.innerHeight * 0.94;

    revealGroups.forEach(({ selector, step }) => {
      const items = document.querySelectorAll(selector);
      items.forEach((el, index) => {
        if (el.classList.contains('reveal-ready')) {
          return;
        }
        const rect = el.getBoundingClientRect();
        // Keep anything already in or above the viewport immediately visible.
        if (rect.top < viewportCutoff) {
          return;
        }
        if (step > 0) {
          el.style.setProperty('--reveal-delay', `${Math.min(index * step, 280)}ms`);
        }
        el.classList.add('reveal-ready');
        revealElements.push(el);
      });
    });

    if (revealElements.length > 0) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -36px 0px'
        }
      );

      revealElements.forEach((el) => observer.observe(el));

      // Ensure anchor jumps or fast scrolls to the bottom reveal all passed items.
      const revealPassedItems = () => {
        const triggerLine = window.innerHeight * 0.96;
        revealElements.forEach((el) => {
          if (!el.classList.contains('is-visible')) {
            const rect = el.getBoundingClientRect();
            if (rect.top < triggerLine) {
              el.classList.add('is-visible');
              observer.unobserve(el);
            }
          }
        });
      };

      window.addEventListener('hashchange', () => window.setTimeout(revealPassedItems, 120));
      window.addEventListener('scroll', () => {
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
          revealPassedItems();
        }
      }, { passive: true });
    }
  }
})();
