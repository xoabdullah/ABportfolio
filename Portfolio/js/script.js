/**
 * ================================================================
 * ABDULLAH PORTFOLIO — script.js
 * Core JavaScript: all UI interactions and features
 *
 * Author  : Abdullah Tanveer
 * Version : 1.0.0
 *
 * TABLE OF CONTENTS
 * 01. DOM Cache          — query all elements once
 * 02. Loader             — hide loading screen after assets ready
 * 03. Theme              — dark / light toggle + localStorage
 * 04. Sticky Navbar      — add .header--scrolled class on scroll
 * 05. Active Nav Link    — highlight link for visible section
 * 06. Mobile Menu        — open / close overlay + focus trap
 * 07. Smooth Scroll      — intercept anchor clicks
 * 08. Scroll Progress    — update width of progress bar
 * 09. Back to Top        — show button + scroll to top
 * 10. Custom Cursor      — dot + ring follow mouse
 * 11. Ripple Effect      — button click ripple
 * 12. Project Filter     — show/hide cards by category
 * 13. Contact Form       — validate + submit feedback
 * 14. Footer Year        — set current year
 * 15. Init               — bootstrap everything on DOMContentLoaded
 * ================================================================
 */

'use strict';

/* ================================================================
   01. DOM CACHE
   Query all required elements once and store references.
   Guard every element with a null check before use.
================================================================ */

const DOM = {
  /* Loader */
  loader:         document.getElementById('loader'),
  body:           document.body,
  html:           document.documentElement,

  /* Scroll progress bar */
  scrollProgress: document.getElementById('scrollProgress'),

  /* Header / Navbar */
  header:         document.getElementById('header'),
  navLinks:       document.querySelectorAll('.nav__link'),
  themeToggle:    document.getElementById('themeToggle'),

  /* Hamburger + Mobile Menu */
  hamburger:      document.getElementById('hamburger'),
  mobileMenu:     document.getElementById('mobileMenu'),
  mobileLinks:    document.querySelectorAll('.mobile-menu__link'),

  /* Custom cursor */
  cursorDot:      document.getElementById('cursorDot'),
  cursorRing:     document.getElementById('cursorRing'),

  /* All sections (for active nav detection) */
  sections:       document.querySelectorAll('main section[id]'),

  /* Back to top */
  backToTop:      document.getElementById('backToTop'),

  /* All buttons (ripple) */
  buttons:        document.querySelectorAll('.btn'),

  /* Project filter */
  filterBtns:     document.querySelectorAll('.filter-btn'),
  projectCards:   document.querySelectorAll('.project-card'),

  /* Contact form */
  contactForm:    document.getElementById('contactForm'),
  nameField:      document.getElementById('contactName'),
  emailField:     document.getElementById('contactEmail'),
  subjectField:   document.getElementById('contactSubject'),
  messageField:   document.getElementById('contactMessage'),
  submitBtn:      document.getElementById('submitBtn'),
  formSuccess:    document.getElementById('formSuccess'),
  formError:      document.getElementById('formError'),

  /* Error spans */
  nameError:      document.getElementById('nameError'),
  emailError:     document.getElementById('emailError'),
  subjectError:   document.getElementById('subjectError'),
  messageError:   document.getElementById('messageError'),

  /* Footer year */
  currentYear:    document.getElementById('currentYear'),

  /* Interactive elements (cursor hover detection) */
  interactives:   document.querySelectorAll(
    'a, button, .btn, .filter-btn, .nav__link, .mobile-menu__link, ' +
    '.social-icon, .project-card, .card, input, textarea, select, ' +
    '.back-to-top, .footer__nav-link'
  ),
};


/* ================================================================
   02. LOADER
   Hide the full-screen loading overlay after the window has
   fully loaded (or after 2.5s max, whichever comes first).
================================================================ */

const Loader = (() => {

  /**
   * Fade out the loader and remove the body.loading class
   * so the rest of the page becomes interactive.
   */
  const hide = () => {
    const loader = DOM.loader;
    if (!loader) return;

    /* Add hidden class — CSS handles the fade-out transition */
    loader.classList.add('loader--hidden');

    /* Remove body loading lock */
    DOM.body.classList.remove('loading');

    /* Remove loader from DOM after transition ends (0.5s) */
    loader.addEventListener('transitionend', () => {
      loader.remove();
    }, { once: true });
  };

  const init = () => {
    /* Hide after window load or 2.5s timeout — whichever is first */
    const maxWait = setTimeout(hide, 2500);

    window.addEventListener('load', () => {
      clearTimeout(maxWait);
      /* Short delay so the CSS fill animation completes visually */
      setTimeout(hide, 300);
    }, { once: true });
  };

  return { init };

})();


/* ================================================================
   03. THEME
   Toggle between data-theme="dark" and data-theme="light".
   Persist the user's choice in localStorage.
================================================================ */

const Theme = (() => {

  const STORAGE_KEY  = 'portfolio-theme';
  const DARK_VALUE   = 'dark';
  const LIGHT_VALUE  = 'light';
  const SWITCH_CLASS = 'theme-switching'; /* animation hook */

  /** Apply a theme to <html data-theme="..."> */
  const apply = (theme) => {
    DOM.html.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);

    /* Update aria-label for accessibility */
    if (DOM.themeToggle) {
      DOM.themeToggle.setAttribute(
        'aria-label',
        theme === DARK_VALUE
          ? 'Switch to light theme'
          : 'Switch to dark theme'
      );
    }
  };

  /** Read saved preference; fall back to system preference, then dark */
  const getSavedOrPreferred = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === DARK_VALUE || saved === LIGHT_VALUE) return saved;

    /* Respect OS preference if no saved value */
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return LIGHT_VALUE;
    }
    return DARK_VALUE;
  };

  /** Toggle between dark and light */
  const toggle = () => {
    const current = DOM.html.getAttribute('data-theme');
    const next    = current === DARK_VALUE ? LIGHT_VALUE : DARK_VALUE;

    /* Trigger icon swap animation */
    if (DOM.themeToggle) {
      DOM.themeToggle.classList.add(SWITCH_CLASS);
      DOM.themeToggle.addEventListener(
        'animationend',
        () => DOM.themeToggle.classList.remove(SWITCH_CLASS),
        { once: true }
      );
    }

    apply(next);
  };

  const init = () => {
    /* Apply saved / preferred theme immediately (before first paint) */
    apply(getSavedOrPreferred());

    /* Bind toggle button */
    if (DOM.themeToggle) {
      DOM.themeToggle.addEventListener('click', toggle);
    }

    /* Listen for OS-level preference changes */
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        /* Only update if user hasn't made a manual choice */
        if (!localStorage.getItem(STORAGE_KEY)) {
          apply(e.matches ? DARK_VALUE : LIGHT_VALUE);
        }
      });
    }
  };

  return { init };

})();


/* ================================================================
   04. STICKY NAVBAR
   Add .header--scrolled when page scrolls past 80px so CSS can
   apply the frosted-glass backdrop and border.
================================================================ */

const StickyNav = (() => {

  const SCROLL_THRESHOLD = 80;
  const SCROLLED_CLASS   = 'header--scrolled';

  const update = () => {
    if (!DOM.header) return;
    const scrolled = window.scrollY > SCROLL_THRESHOLD;
    DOM.header.classList.toggle(SCROLLED_CLASS, scrolled);
  };

  const init = () => {
    /* Run once on load to set correct state */
    update();
    window.addEventListener('scroll', update, { passive: true });
  };

  return { init };

})();


/* ================================================================
   05. ACTIVE NAV LINK
   Highlight the nav link whose section is currently most visible
   in the viewport using IntersectionObserver.
================================================================ */

const ActiveNav = (() => {

  const ACTIVE_CLASS = 'active';

  /**
   * Remove active class from all nav links
   * then add it to the link that matches the given section id.
   */
  const setActive = (id) => {
    DOM.navLinks.forEach((link) => {
      const href = link.getAttribute('href'); /* e.g. "#about" */
      link.classList.toggle(ACTIVE_CLASS, href === `#${id}`);
    });
  };

  const init = () => {
    if (!DOM.sections.length) return;

    /*
     * rootMargin: "-40% 0px -55% 0px"
     * A section is "active" when it occupies the middle band of the viewport.
     * This prevents flickering between adjacent sections.
     */
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-40% 0px -55% 0px',
        threshold:  0,
      }
    );

    DOM.sections.forEach((section) => observer.observe(section));

    /* Also activate hero link when at the very top */
    window.addEventListener(
      'scroll',
      () => {
        if (window.scrollY < 80) setActive('hero');
      },
      { passive: true }
    );
  };

  return { init };

})();


/* ================================================================
   06. MOBILE MENU
   Toggle the full-screen overlay mobile navigation.
   Implements: open, close, focus trap, Escape key, body lock.
================================================================ */

const MobileMenu = (() => {

  const OPEN_CLASS      = 'is-open';
  const MENU_OPEN_CLASS = 'menu-open'; /* locks body scroll */
  let isOpen            = false;

  /** Open the menu */
  const open = () => {
    if (!DOM.mobileMenu || !DOM.hamburger) return;

    isOpen = true;

    /* Remove [hidden] so CSS transitions can run */
    DOM.mobileMenu.removeAttribute('hidden');

    /* Short rAF delay lets the browser process the display change
       before the opacity/transform transition begins */
    requestAnimationFrame(() => {
      DOM.mobileMenu.classList.add(OPEN_CLASS);
    });

    DOM.hamburger.classList.add(OPEN_CLASS);
    DOM.hamburger.setAttribute('aria-expanded', 'true');
    DOM.hamburger.setAttribute('aria-label', 'Close navigation menu');

    /* Lock body scroll */
    DOM.body.classList.add(MENU_OPEN_CLASS);

    /* Move focus into the menu for keyboard/screen reader users */
    const firstLink = DOM.mobileMenu.querySelector('.mobile-menu__link');
    if (firstLink) firstLink.focus();
  };

  /** Close the menu */
  const close = () => {
    if (!DOM.mobileMenu || !DOM.hamburger) return;

    isOpen = false;

    DOM.mobileMenu.classList.remove(OPEN_CLASS);
    DOM.hamburger.classList.remove(OPEN_CLASS);
    DOM.hamburger.setAttribute('aria-expanded', 'false');
    DOM.hamburger.setAttribute('aria-label', 'Open mobile navigation menu');

    /* Restore body scroll */
    DOM.body.classList.remove(MENU_OPEN_CLASS);

    /* Re-add [hidden] after transition ends (0.35s) */
    setTimeout(() => {
      if (!isOpen) {
        DOM.mobileMenu.setAttribute('hidden', '');
      }
    }, 380);

    /* Return focus to hamburger */
    DOM.hamburger.focus();
  };

  /** Toggle */
  const toggle = () => (isOpen ? close() : open());

  /**
   * Focus trap — keep Tab / Shift+Tab inside the menu while open.
   * Collects all focusable elements inside the menu.
   */
  const trapFocus = (e) => {
    if (!isOpen) return;

    const focusable = DOM.mobileMenu.querySelectorAll(
      'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.key === 'Tab') {
      if (e.shiftKey) {
        /* Shift+Tab on first → wrap to last */
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        /* Tab on last → wrap to first */
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    if (e.key === 'Escape') close();
  };

  const init = () => {
    if (!DOM.hamburger || !DOM.mobileMenu) return;

    /* Hamburger click */
    DOM.hamburger.addEventListener('click', toggle);

    /* Close on each mobile nav link click */
    DOM.mobileLinks.forEach((link) => {
      link.addEventListener('click', close);
    });

    /* Keyboard events */
    document.addEventListener('keydown', trapFocus);

    /* Close when clicking the overlay backdrop (outside the list) */
    DOM.mobileMenu.addEventListener('click', (e) => {
      if (e.target === DOM.mobileMenu) close();
    });
  };

  return { init };

})();


/* ================================================================
   07. SMOOTH SCROLL
   Intercept all anchor <a href="#..."> clicks and scroll smoothly
   to the target section, accounting for the sticky navbar height.
================================================================ */

const SmoothScroll = (() => {

  /**
   * Get the height of the fixed navbar so we can offset the scroll
   * position and prevent the heading being hidden behind it.
   */
  const getNavHeight = () => {
    return DOM.header ? DOM.header.offsetHeight : 72;
  };

  /**
   * Scroll to an element by its id, offset by navbar height.
   * @param {string} targetId — the section id without '#'
   */
  const scrollTo = (targetId) => {
    const target = document.getElementById(targetId);
    if (!target) return;

    const offsetTop = target.getBoundingClientRect().top
                    + window.scrollY
                    - getNavHeight()
                    - 16; /* extra 16px breathing room */

    window.scrollTo({
      top:      Math.max(0, offsetTop),
      behavior: 'smooth',
    });
  };

  /**
   * Handle a click event on an anchor element.
   * Only intercept same-page hash links.
   */
  const handleClick = (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    /* Skip empty hash or pure # */
    if (!href || href === '#') return;

    const targetId = href.slice(1); /* strip '#' */
    const target   = document.getElementById(targetId);
    if (!target) return;

    e.preventDefault();
    scrollTo(targetId);
  };

  const init = () => {
    /* Delegate to document so it catches dynamically added links too */
    document.addEventListener('click', handleClick);
  };

  return { init, scrollTo };

})();


/* ================================================================
   08. SCROLL PROGRESS BAR
   Update the width of #scrollProgress as a percentage of
   how far the user has scrolled down the page.
================================================================ */

const ScrollProgress = (() => {

  const update = () => {
    if (!DOM.scrollProgress) return;

    const scrollTop    = window.scrollY;
    const docHeight    = document.documentElement.scrollHeight;
    const windowHeight = window.innerHeight;
    const scrollable   = docHeight - windowHeight;

    /* Avoid division by zero on very short pages */
    const percent = scrollable > 0
      ? Math.min(100, (scrollTop / scrollable) * 100)
      : 0;

    DOM.scrollProgress.style.width = `${percent}%`;

    /* Update ARIA value for screen readers */
    DOM.scrollProgress.setAttribute('aria-valuenow', Math.round(percent));
  };

  const init = () => {
    update(); /* set correct state on load */
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  };

  return { init };

})();


/* ================================================================
   09. BACK TO TOP
   Show #backToTop button after scrolling 300px down.
   Clicking it smoothly scrolls back to the very top of the page.
================================================================ */

const BackToTop = (() => {

  const SHOW_THRESHOLD  = 300;
  const VISIBLE_CLASS   = 'is-visible';

  /** Show or hide the button depending on scroll position */
  const updateVisibility = () => {
    if (!DOM.backToTop) return;

    const shouldShow = window.scrollY > SHOW_THRESHOLD;

    if (shouldShow) {
      /* Remove [hidden] before adding visible class so CSS transition works */
      DOM.backToTop.removeAttribute('hidden');
      /* rAF ensures the browser registers the display change first */
      requestAnimationFrame(() => {
        DOM.backToTop.classList.add(VISIBLE_CLASS);
      });
    } else {
      DOM.backToTop.classList.remove(VISIBLE_CLASS);
      /* Re-hide after CSS transition ends (0.4s) */
      setTimeout(() => {
        if (window.scrollY <= SHOW_THRESHOLD) {
          DOM.backToTop.setAttribute('hidden', '');
        }
      }, 420);
    }
  };

  /** Scroll smoothly to the top of the page */
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const init = () => {
    if (!DOM.backToTop) return;

    updateVisibility(); /* initial state */
    window.addEventListener('scroll', updateVisibility, { passive: true });
    DOM.backToTop.addEventListener('click', scrollToTop);

    /* Keyboard support — Enter / Space */
    DOM.backToTop.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        scrollToTop();
      }
    });
  };

  return { init };

})();


/* ================================================================
   10. CUSTOM CURSOR
   Move the dot and ring elements to follow the mouse.
   Add .cursor--hover when over interactive elements.
   Add .cursor--click briefly on mousedown.
   Hide entirely on touch devices (pointer: coarse).
================================================================ */

const Cursor = (() => {

  /* Current mouse coordinates */
  let mouseX = -100;
  let mouseY = -100;

  /* Ring lags behind for inertia effect */
  let ringX  = -100;
  let ringY  = -100;

  let rafId  = null;

  /** Check if device is touch-only — skip cursor on those devices */
  const isTouchDevice = () => {
    return window.matchMedia('(hover: none)').matches;
  };

  /** Move dot immediately; ring follows with lerp (linear interpolation) */
  const animateCursor = () => {
    if (!DOM.cursorDot || !DOM.cursorRing) return;

    /* Dot snaps instantly */
    DOM.cursorDot.style.left = `${mouseX}px`;
    DOM.cursorDot.style.top  = `${mouseY}px`;

    /* Ring lerps toward mouse position (smoothness factor 0.15) */
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;

    DOM.cursorRing.style.left = `${ringX}px`;
    DOM.cursorRing.style.top  = `${ringY}px`;

    rafId = requestAnimationFrame(animateCursor);
  };

  const init = () => {
    if (isTouchDevice()) return; /* do nothing on touch screens */

    const dot  = DOM.cursorDot;
    const ring = DOM.cursorRing;
    if (!dot || !ring) return;

    /* Track mouse position */
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    /* Hover state — enlarge when over interactive elements */
    document.addEventListener('mouseover', (e) => {
      const el = e.target.closest(
        'a, button, .btn, .filter-btn, .project-card, .card, input, textarea'
      );
      if (el) {
        dot.classList.add('cursor--hover');
        ring.classList.add('cursor--hover');
      }
    });

    document.addEventListener('mouseout', (e) => {
      const el = e.target.closest(
        'a, button, .btn, .filter-btn, .project-card, .card, input, textarea'
      );
      if (el) {
        dot.classList.remove('cursor--hover');
        ring.classList.remove('cursor--hover');
      }
    });

    /* Click state — briefly shrink */
    document.addEventListener('mousedown', () => {
      dot.classList.add('cursor--click');
      ring.classList.add('cursor--click');
    });

    document.addEventListener('mouseup', () => {
      dot.classList.remove('cursor--click');
      ring.classList.remove('cursor--click');
    });

    /* Hide cursor when mouse leaves the window */
    document.addEventListener('mouseleave', () => {
      dot.style.opacity  = '0';
      ring.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      dot.style.opacity  = '1';
      ring.style.opacity = '1';
    });

    /* Start the animation loop */
    rafId = requestAnimationFrame(animateCursor);
  };

  return { init };

})();


/* ================================================================
   11. RIPPLE EFFECT
   On every .btn click, create a span.ripple, position it at the
   click coordinates relative to the button, and let the CSS
   animation handle the expand + fade.
================================================================ */

const Ripple = (() => {

  /**
   * Create and inject a ripple span into a button element.
   * @param {MouseEvent|KeyboardEvent} e
   * @param {HTMLElement} btn
   */
  const createRipple = (e, btn) => {
    /* Remove any old ripple elements first */
    const existing = btn.querySelectorAll('.ripple');
    existing.forEach((r) => r.remove());

    const ripple = document.createElement('span');
    ripple.classList.add('ripple');

    /* Size the ripple to be large enough to cover the button */
    const diameter = Math.max(btn.offsetWidth, btn.offsetHeight);
    ripple.style.width  = `${diameter}px`;
    ripple.style.height = `${diameter}px`;

    /* Position at click point or button centre for keyboard */
    let x, y;
    if (e instanceof MouseEvent) {
      const rect = btn.getBoundingClientRect();
      x = e.clientX - rect.left - diameter / 2;
      y = e.clientY - rect.top  - diameter / 2;
    } else {
      /* Keyboard activation — ripple from centre */
      x = btn.offsetWidth  / 2 - diameter / 2;
      y = btn.offsetHeight / 2 - diameter / 2;
    }

    ripple.style.left = `${x}px`;
    ripple.style.top  = `${y}px`;

    btn.appendChild(ripple);

    /* Remove the span after the animation ends (0.65s) */
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  };

  const init = () => {
    DOM.buttons.forEach((btn) => {
      btn.addEventListener('click', (e) => createRipple(e, btn));

      /* Also fire on Space / Enter key */
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') createRipple(e, btn);
      });
    });
  };

  return { init };

})();


/* ================================================================
   12. PROJECT FILTER
   Show / hide .project-card elements based on their data-category
   attribute when a .filter-btn is clicked.

   Each project card has data-category="ai computer-vision" etc.
   Filter buttons have data-filter="all" | "ai" | "computer-vision"
================================================================ */

const ProjectFilter = (() => {

  const ACTIVE_CLASS  = 'filter-btn--active';
  const HIDDEN_CLASS  = 'is-hidden';
  const GRID_ID       = 'projectsGrid';

  /**
   * Filter cards by the given category string.
   * "all" shows every card.
   * Any other string checks whether the card's data-category
   * attribute contains that string as a word.
   *
   * @param {string} filter — the data-filter value of the clicked button
   */
  const filterCards = (filter) => {
    DOM.projectCards.forEach((card) => {
      if (filter === 'all') {
        card.classList.remove(HIDDEN_CLASS);
        card.removeAttribute('aria-hidden');
        return;
      }

      const categories = card.getAttribute('data-category') || '';

      /*
       * Split the category string on spaces and check for an exact
       * word match — prevents "ai" matching "ai-assisted" etc.
       */
      const categoryWords = categories.toLowerCase().split(/\s+/);
      const matches       = categoryWords.includes(filter.toLowerCase());

      card.classList.toggle(HIDDEN_CLASS, !matches);
      card.setAttribute('aria-hidden', String(!matches));
    });
  };

  /**
   * Update button states: deactivate all, activate the clicked one.
   * Also update aria-pressed for accessibility.
   *
   * @param {HTMLElement} activeBtn
   */
  const updateButtons = (activeBtn) => {
    DOM.filterBtns.forEach((btn) => {
      const isActive = btn === activeBtn;
      btn.classList.toggle(ACTIVE_CLASS, isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  };

  const init = () => {
    if (!DOM.filterBtns.length || !DOM.projectCards.length) return;

    DOM.filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') || 'all';

        updateButtons(btn);
        filterCards(filter);

        /* Smooth re-layout — a tiny reflow forces the grid to recalculate */
        const grid = document.getElementById(GRID_ID);
        if (grid) {
          /* Force a class toggle to trigger CSS transition */
          grid.style.opacity = '0.98';
          requestAnimationFrame(() => {
            grid.style.opacity = '1';
          });
        }
      });
    });

    /* Run "all" filter on init to ensure aria attributes are set */
    filterCards('all');
  };

  return { init };

})();


/* ================================================================
   13. CONTACT FORM VALIDATION
   Client-side validation with clear per-field error messages.
   On success shows a success banner. Simulates async submission
   (replace the setTimeout with a real fetch/EmailJS call later).

   Fields validated:
     - Full Name    — required, min 2 chars, max 60 chars
     - Email        — required, valid email format
     - Subject      — required, min 3 chars, max 100 chars
     - Message      — required, min 10 chars, max 2000 chars
================================================================ */

const ContactForm = (() => {

  /* ── Validation rules ──────────────────────────────────────── */

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const RULES = {
    name: {
      required:  true,
      minLength: 2,
      maxLength: 60,
      messages: {
        required:  'Please enter your full name.',
        minLength: 'Name must be at least 2 characters.',
        maxLength: 'Name must be 60 characters or fewer.',
      },
    },
    email: {
      required:  true,
      pattern:   EMAIL_REGEX,
      messages: {
        required: 'Please enter your email address.',
        pattern:  'Please enter a valid email address (e.g. you@example.com).',
      },
    },
    subject: {
      required:  true,
      minLength: 3,
      maxLength: 100,
      messages: {
        required:  'Please enter a subject.',
        minLength: 'Subject must be at least 3 characters.',
        maxLength: 'Subject must be 100 characters or fewer.',
      },
    },
    message: {
      required:  true,
      minLength: 10,
      maxLength: 2000,
      messages: {
        required:  'Please enter your message.',
        minLength: 'Message must be at least 10 characters.',
        maxLength: 'Message must be 2000 characters or fewer.',
      },
    },
  };

  /* ── Helper — show a field error ──────────────────────────── */

  /**
   * Display an error message for a field and mark it invalid.
   * @param {HTMLElement} field     — the input / textarea
   * @param {HTMLElement} errorEl   — the <span> that shows the message
   * @param {string}      message   — the error text
   */
  const showError = (field, errorEl, message) => {
    if (!field || !errorEl) return;

    errorEl.textContent = message;
    field.closest('.form-group')?.classList.add('has-error');
    field.setAttribute('aria-invalid', 'true');

    /* Shake animation — added and removed for re-trigger */
    field.classList.remove('anim-shake');
    /* rAF ensures the class removal is processed before re-adding */
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        field.classList.add('anim-shake');
        field.addEventListener(
          'animationend',
          () => field.classList.remove('anim-shake'),
          { once: true }
        );
      });
    });
  };

  /* ── Helper — clear a field error ─────────────────────────── */

  /**
   * Remove the error state from a field.
   * @param {HTMLElement} field
   * @param {HTMLElement} errorEl
   */
  const clearError = (field, errorEl) => {
    if (!field || !errorEl) return;

    errorEl.textContent = '';
    field.closest('.form-group')?.classList.remove('has-error');
    field.setAttribute('aria-invalid', 'false');
  };

  /* ── Validate a single field ───────────────────────────────── */

  /**
   * Run the validation rules for a given field.
   * Returns true if valid, false otherwise.
   *
   * @param {HTMLElement} field
   * @param {HTMLElement} errorEl
   * @param {object}      rules
   * @returns {boolean}
   */
  const validateField = (field, errorEl, rules) => {
    const value = field.value.trim();

    /* Required check */
    if (rules.required && !value) {
      showError(field, errorEl, rules.messages.required);
      return false;
    }

    /* Min length */
    if (rules.minLength && value.length < rules.minLength) {
      showError(field, errorEl, rules.messages.minLength);
      return false;
    }

    /* Max length */
    if (rules.maxLength && value.length > rules.maxLength) {
      showError(field, errorEl, rules.messages.maxLength);
      return false;
    }

    /* Pattern (email regex) */
    if (rules.pattern && !rules.pattern.test(value)) {
      showError(field, errorEl, rules.messages.pattern);
      return false;
    }

    /* All clear */
    clearError(field, errorEl);
    return true;
  };

  /* ── Validate the entire form ──────────────────────────────── */

  /**
   * Run all field validations.
   * Returns true only if every field passes.
   * @returns {boolean}
   */
  const validateAll = () => {
    const results = [
      validateField(DOM.nameField,    DOM.nameError,    RULES.name),
      validateField(DOM.emailField,   DOM.emailError,   RULES.email),
      validateField(DOM.subjectField, DOM.subjectError, RULES.subject),
      validateField(DOM.messageField, DOM.messageError, RULES.message),
    ];

    /* Focus the first invalid field */
    const fields = [DOM.nameField, DOM.emailField, DOM.subjectField, DOM.messageField];
    const errors = [DOM.nameError, DOM.emailError, DOM.subjectError, DOM.messageError];
    const rules  = [RULES.name,    RULES.email,    RULES.subject,    RULES.message];

    for (let i = 0; i < fields.length; i++) {
      if (!results[i]) {
        fields[i]?.focus();
        break;
      }
    }

    return results.every(Boolean);
  };

  /* ── Show/hide submission state ────────────────────────────── */

  const setSubmitting = (isSubmitting) => {
    if (!DOM.submitBtn) return;

    const textSpan    = DOM.submitBtn.querySelector('.btn__text');
    const spinnerSpan = DOM.submitBtn.querySelector('.btn__spinner');

    DOM.submitBtn.disabled = isSubmitting;

    if (textSpan)    textSpan.hidden    =  isSubmitting;
    if (spinnerSpan) spinnerSpan.hidden = !isSubmitting;
    if (spinnerSpan) spinnerSpan.removeAttribute('aria-hidden');
  };

  const showSuccess = () => {
    if (DOM.formSuccess) {
      DOM.formSuccess.removeAttribute('hidden');
      DOM.formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (DOM.formError) DOM.formError.setAttribute('hidden', '');
  };

  const showFormError = () => {
    if (DOM.formError) DOM.formError.removeAttribute('hidden');
    if (DOM.formSuccess) DOM.formSuccess.setAttribute('hidden', '');
  };

  const hideStatusMessages = () => {
    if (DOM.formSuccess) DOM.formSuccess.setAttribute('hidden', '');
    if (DOM.formError)   DOM.formError.setAttribute('hidden', '');
  };

  /* ── Simulate async form submission ────────────────────────── */

  /**
   * In production: replace this with an EmailJS call or fetch().
   * The function returns a Promise that resolves on success.
   *
   * Example with EmailJS:
   *   return emailjs.sendForm('SERVICE_ID', 'TEMPLATE_ID', form);
   */
  const submitForm = (form) => {
    /*
     * SIMULATION — remove this and uncomment EmailJS below in production.
     * Simulates a 1.5s network request.
     */
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        /* Toggle: resolve() for success demo, reject() for error demo */
        resolve({ status: 200, text: 'OK' });
      }, 1500);
    });

    /*
     * ── EMAILJS (uncomment and fill in your IDs) ────────────────
     * return emailjs.sendForm(
     *   'YOUR_SERVICE_ID',
     *   'YOUR_TEMPLATE_ID',
     *   form
     * );
     */
  };

  /* ── Handle form submit event ──────────────────────────────── */

  const handleSubmit = async (e) => {
    e.preventDefault();
    hideStatusMessages();

    /* Validate first — abort if any field fails */
    if (!validateAll()) return;

    /* Show loading spinner */
    setSubmitting(true);

    try {
      await submitForm(DOM.contactForm);

      /* Success path */
      setSubmitting(false);
      showSuccess();

      /* Reset the form */
      DOM.contactForm.reset();

      /* Clear error states */
      [DOM.nameField, DOM.emailField, DOM.subjectField, DOM.messageField]
        .forEach((f, i) => {
          clearError(f, [DOM.nameError, DOM.emailError, DOM.subjectError, DOM.messageError][i]);
        });

      /* Auto-hide success message after 6 seconds */
      setTimeout(() => {
        if (DOM.formSuccess) DOM.formSuccess.setAttribute('hidden', '');
      }, 6000);

    } catch (err) {
      /* Error path */
      console.error('Form submission error:', err);
      setSubmitting(false);
      showFormError();
    }
  };

  /* ── Live validation — clear error as user types ───────────── */

  const bindLiveValidation = () => {
    const pairs = [
      { field: DOM.nameField,    error: DOM.nameError,    rules: RULES.name    },
      { field: DOM.emailField,   error: DOM.emailError,   rules: RULES.email   },
      { field: DOM.subjectField, error: DOM.subjectError, rules: RULES.subject },
      { field: DOM.messageField, error: DOM.messageError, rules: RULES.message },
    ];

    pairs.forEach(({ field, error, rules }) => {
      if (!field) return;

      /* Clear error while typing (don't re-validate until blur) */
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          clearError(field, error);
        }
      });

      /* Full re-validate on blur (when user leaves the field) */
      field.addEventListener('blur', () => {
        /* Only validate if the field has been touched */
        if (field.value.trim() !== '' || field.getAttribute('aria-invalid') === 'true') {
          validateField(field, error, rules);
        }
      });
    });
  };

  const init = () => {
    if (!DOM.contactForm) return;

    DOM.contactForm.addEventListener('submit', handleSubmit);
    bindLiveValidation();
  };

  return { init };

})();


/* ================================================================
   14. FOOTER YEAR
   Automatically update the copyright year so it never goes stale.
================================================================ */

const FooterYear = (() => {

  const init = () => {
    if (!DOM.currentYear) return;
    DOM.currentYear.textContent = new Date().getFullYear();
  };

  return { init };

})();


/* ================================================================
   15. INIT
   Bootstrap all modules when the DOM is fully parsed.
   Order matters — Loader and Theme must run first.
================================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* 01 — Loader: must be first to avoid flash of unstyled content */
  Loader.init();

  /* 02 — Theme: apply saved/preferred theme before anything renders */
  Theme.init();

  /* 03 — Navbar */
  StickyNav.init();

  /* 04 — Active nav link highlighting */
  ActiveNav.init();

  /* 05 — Mobile menu */
  MobileMenu.init();

  /* 06 — Smooth scroll for all hash anchor links */
  SmoothScroll.init();

  /* 07 — Scroll progress bar */
  ScrollProgress.init();

  /* 08 — Back to top button */
  BackToTop.init();

  /* 09 — Custom cursor (desktop only) */
  Cursor.init();

  /* 10 — Button ripple effect */
  Ripple.init();

  /* 11 — Project filter */
  ProjectFilter.init();

  /* 12 — Contact form validation */
  ContactForm.init();

  /* 13 — Footer current year */
  FooterYear.init();

});
/* ── END OF script.js ──────────────────────────────────────────── */
