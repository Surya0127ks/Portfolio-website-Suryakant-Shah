// ============================================================
// SURYAKANT SHAH — PORTFOLIO INTERACTION SCRIPT
// Vanilla JS · No external runtime dependencies except Lucide
// ============================================================

(function () {
  'use strict';

  // --- 1. Initialize Lucide Icons ----------------------------
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- 2. Dark / Light Theme Toggle --------------------------
  const themeToggle = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_KEY = 'surya-portfolio-theme-v2';

  let savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem(THEME_KEY);
  } catch {
    // Storage may be unavailable in private or restricted environments.
  }
  const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (themeMeta) {
      themeMeta.content = theme === 'light' ? '#ffffff' : '#09090b';
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    }
  }

  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(THEME_KEY, nextTheme);
      } catch {
        // Theme change still applies for the active session.
      }
      applyTheme(nextTheme);
    });
  }

  // --- 3. Mobile Hamburger Menu ------------------------------
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');

  if (menuToggle && mainNav) {
    const setMenuOpen = (isOpen) => {
      mainNav.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    };

    menuToggle.addEventListener('click', () => {
      setMenuOpen(!mainNav.classList.contains('is-open'));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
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

  // --- 4. Scroll Progress Bar & Active Nav Link Highlight ----
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scroll-progress');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const navTargets = navLinks
    .map((link) => {
      const section = document.getElementById(link.getAttribute('href').slice(1));
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  let scrollTicking = false;

  function updateScrollState() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;

    if (navbar) {
      navbar.classList.toggle('is-scrolled', scrollY > 12);
    }

    if (scrollProgress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      scrollProgress.style.setProperty('--scroll-progress', ratio.toFixed(4));
    }

    if (navTargets.length > 0) {
      const offset = 140;
      let activeLink = null;
      for (const item of navTargets) {
        if (item.section.getBoundingClientRect().top <= offset) {
          activeLink = item.link;
        }
      }
      navLinks.forEach((link) => link.classList.toggle('is-active', link === activeLink));
    }
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollState);
    }
  }

  updateScrollState();
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });

  // --- 5. Scroll Reveal Animations (IntersectionObserver) ----
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealNodes.length > 0) {
    const cutoff = window.innerHeight * 0.94;
    const hiddenNodes = [];

    revealNodes.forEach((el) => {
      if (el.getBoundingClientRect().top < cutoff) {
        return;
      }
      const siblings = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.hasAttribute('data-reveal')) : [];
      const siblingIdx = siblings.indexOf(el);
      if (siblingIdx > 0) {
        el.style.setProperty('--reveal-delay', `${Math.min(siblingIdx * 70, 240)}ms`);
      }
      el.classList.add('reveal-ready');
      hiddenNodes.push(el);
    });

    if (hiddenNodes.length > 0) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: '0px 0px -10px 0px' }
      );

      hiddenNodes.forEach((el) => observer.observe(el));

      const revealPassed = () => {
        const trigger = window.innerHeight * 0.96;
        hiddenNodes.forEach((el) => {
          if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top < trigger) {
            el.classList.add('is-visible');
            observer.unobserve(el);
          }
        });
      };

      window.addEventListener('hashchange', () => window.setTimeout(revealPassed, 120));
      window.addEventListener(
        'scroll',
        () => {
          if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
            revealPassed();
          }
        },
        { passive: true }
      );
    }
  }

  // --- 6. Hero Terminal Typing Effect ------------------------
  const terminalBody = document.getElementById('terminal-body');

  if (terminalBody) {
    const scriptLines = [
      {
        cmd: 'whoami',
        output: 'Suryakant Shah — .NET Full Stack Developer (ASP.NET Core, Angular, AI)'
      },
      {
        cmd: 'cat experience.txt',
        output: 'Virtuevise Technologies (6-Mo. Intern) · AI Chat Assistant in Live DMS'
      },
      {
        cmd: 'cat stack.json',
        output: '{ core: ["C#", "ASP.NET Core", "Angular", "PostgreSQL"], ai: ["Azure OpenAI", "Tool Calling", "Groq"], more: ["React", "Python"] }'
      },
      {
        cmd: 'status --goal',
        output: 'MCA 2026 (8.6 CGPA) · Open to Full-Time .NET / Full Stack roles'
      }
    ];

    const createLineRow = () => {
      const line = document.createElement('div');
      line.className = 'term-line';
      const prompt = document.createElement('span');
      prompt.className = 'term-prompt';
      prompt.textContent = '$';
      const cmdSpan = document.createElement('span');
      cmdSpan.className = 'term-cmd';
      line.append(prompt, cmdSpan);
      terminalBody.appendChild(line);
      return { line, cmdSpan };
    };

    const appendCursor = (target) => {
      const cursor = document.createElement('span');
      cursor.className = 'term-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      target.appendChild(cursor);
      return cursor;
    };

    const renderStaticTerminal = () => {
      terminalBody.textContent = '';
      scriptLines.forEach(({ cmd, output }) => {
        const { line, cmdSpan } = createLineRow();
        cmdSpan.textContent = cmd;
        const out = document.createElement('span');
        out.className = 'term-out';
        out.textContent = output;
        line.appendChild(out);
      });
      const { line } = createLineRow();
      appendCursor(line);
    };

    if (prefersReducedMotion) {
      renderStaticTerminal();
    } else {
      const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

      (async () => {
        for (const item of scriptLines) {
          const { line, cmdSpan } = createLineRow();
          const cursor = appendCursor(line);

          for (let i = 0; i < item.cmd.length; i += 1) {
            cmdSpan.textContent += item.cmd[i];
            await sleep(34);
          }

          await sleep(160);
          cursor.remove();

          const out = document.createElement('span');
          out.className = 'term-out';
          out.textContent = item.output;
          line.appendChild(out);
          await sleep(220);
        }

        const { line: finalLine } = createLineRow();
        appendCursor(finalLine);
      })();
    }
  }

  // --- 7. Copy Email Button ----------------------------------
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-email-label');

  if (copyBtn && copyLabel) {
    let timer = null;

    const markCopied = () => {
      copyBtn.classList.add('is-copied');
      copyLabel.textContent = 'Email Copied!';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        copyLabel.textContent = 'Copy Email Address';
      }, 2000);
    };

    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.copyEmail || 'Suryakants280@gmail.com';
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          markCopied();
          return;
        } catch {
          // Fall through to textarea copy fallback.
        }
      }
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        if (document.execCommand('copy')) {
          markCopied();
        }
      } finally {
        document.body.removeChild(textarea);
      }
    });
  }

  // --- 8. Contact Form Validation & Submission ---------------
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit-btn');

  if (contactForm && formStatus && submitBtn) {
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const msgInput = document.getElementById('contact-message');
    const nameErr = document.getElementById('error-name');
    const emailErr = document.getElementById('error-email');
    const msgErr = document.getElementById('error-message');

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const setFieldError = (input, errEl, message) => {
      if (!input || !errEl) return;
      errEl.textContent = message;
      input.classList.toggle('is-invalid', Boolean(message));
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    };

    const validateForm = () => {
      let isValid = true;
      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const msgVal = msgInput.value.trim();

      if (nameVal.length < 2) {
        setFieldError(nameInput, nameErr, 'Please enter your name (at least 2 characters).');
        isValid = false;
      } else {
        setFieldError(nameInput, nameErr, '');
      }

      if (!EMAIL_REGEX.test(emailVal)) {
        setFieldError(emailInput, emailErr, 'Please enter a valid email address.');
        isValid = false;
      } else {
        setFieldError(emailInput, emailErr, '');
      }

      if (msgVal.length < 10) {
        setFieldError(msgInput, msgErr, 'Please enter a short message (at least 10 characters).');
        isValid = false;
      } else {
        setFieldError(msgInput, msgErr, '');
      }

      return isValid;
    };

    [
      [nameInput, nameErr],
      [emailInput, emailErr],
      [msgInput, msgErr]
    ].forEach(([input, errEl]) => {
      input?.addEventListener('input', () => {
        if (input.classList.contains('is-invalid')) {
          setFieldError(input, errEl, '');
        }
      });
    });

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      formStatus.className = 'form-status';
      formStatus.textContent = '';

      if (!validateForm()) {
        return;
      }

      const actionUrl = contactForm.getAttribute('action') || '';
      const isPlaceholder = actionUrl.includes('your-form-id') || actionUrl === '#';

      submitBtn.disabled = true;

      if (isPlaceholder) {
        // Fallback smoothly when Formspree ID has not been configured yet.
        const subject = encodeURIComponent(`Portfolio inquiry from ${nameInput.value.trim()}`);
        const body = encodeURIComponent(
          `Name: ${nameInput.value.trim()}\nEmail: ${emailInput.value.trim()}\n\n${msgInput.value.trim()}`
        );
        formStatus.className = 'form-status is-success';
        formStatus.textContent =
          'Message validated! Opening your email client — or email Suryakants280@gmail.com directly.';
        window.location.href = `mailto:Suryakants280@gmail.com?subject=${subject}&body=${body}`;
        contactForm.reset();
        submitBtn.disabled = false;
        return;
      }

      try {
        const res = await fetch(actionUrl, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { Accept: 'application/json' }
        });

        if (res.ok) {
          formStatus.className = 'form-status is-success';
          formStatus.textContent = 'Thanks for reaching out! Your message has been sent.';
          contactForm.reset();
        } else {
          throw new Error('Submission failed');
        }
      } catch {
        formStatus.className = 'form-status is-error';
        formStatus.textContent =
          'Could not submit right now. Please email Suryakants280@gmail.com directly.';
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  // --- 9. Auto-Updating Copyright Year -----------------------
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
