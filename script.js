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

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    document.addEventListener('click', (e) => {
      if (!mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
        setMenuOpen(false);
      }
    });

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

  // --- Light / Dark Theme Toggle (Default: Eye-Comfort Light) ---
  const themeToggle = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_STORAGE_KEY = 'portfolio-theme-mode';

  let savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    // Storage can be unavailable in private or restricted browsing contexts.
  }
  const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (themeMeta) {
      themeMeta.content = theme === 'dark' ? '#111214' : '#f7f6f4';
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', `Switch to ${theme === 'light' ? 'dark' : 'light'} mode`);
    }
  }

  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.dataset.theme;
      const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // The theme still changes for this visit when storage is unavailable.
      }
      applyTheme(nextTheme);
    });
  }

  // --- One-Click Copy Email ---
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailLabel = document.getElementById('copy-email-label');

  if (copyEmailBtn && copyEmailLabel) {
    let copyTimer = null;

    const showCopiedState = () => {
      copyEmailBtn.classList.add('is-copied');
      copyEmailLabel.textContent = 'Copied!';
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {
        copyEmailBtn.classList.remove('is-copied');
        copyEmailLabel.textContent = 'Copy Email';
      }, 2000);
    };

    const fallbackCopy = (text) => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        if (document.execCommand('copy')) {
          showCopiedState();
        }
      } finally {
        document.body.removeChild(textarea);
      }
    };

    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.copyEmail || 'Suryakants280@gmail.com';
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          showCopiedState();
          return;
        } catch {
          // Fall through to legacy textarea copy if clipboard permission is denied.
        }
      }
      fallbackCopy(email);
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

  // --- Motion Enhancements (Respects Reduced Motion) ---
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    // 1. Scroll Reveal Animations
    const revealGroups = [
      { selector: '.section > .container > .section-tag, .section > .container > .section-title, .section-header-row, .about-lead', step: 0 },
      { selector: '.timeline-card', step: 0 },
      { selector: '.project-card', step: 80 },
      { selector: '.skill-box', step: 60 },
      { selector: '.about-body p', step: 80 },
      { selector: '.highlight-item', step: 80 },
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
        if (rect.top < viewportCutoff) {
          return;
        }
        if (step > 0) {
          el.style.setProperty('--reveal-delay', `${Math.min(index * step, 240)}ms`);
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

    // 2. Subtle Pointer Spotlight on Cards (Desktop Fine Pointers)
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const spotlightCards = document.querySelectorAll('.bento-card, .project-card, .skill-box, .edu-card');
      spotlightCards.forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
          card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        });
      });
    }
  }
})();
