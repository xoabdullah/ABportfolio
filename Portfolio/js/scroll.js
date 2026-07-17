/**
 * ================================================================
 * ABDULLAH PORTFOLIO — scroll.js
 * Scroll-driven animations: AOS init, reveal, counters,
 * skill bars, and per-section entrance orchestration.
 *
 * Author  : Abdullah Tanveer
 * Version : 1.0.0
 *
 * Loaded AFTER script.js in index.html.
 * Depends on AOS (CDN) being available as window.AOS.
 *
 * TABLE OF CONTENTS
 * 01. Config & Constants     — thresholds, timing, selectors
 * 02. AOS Init               — Animate-On-Scroll library setup
 * 03. Reveal Animations      — IntersectionObserver for custom reveals
 * 04. Counter Animation      — animated number count-up
 * 05. Skill Bar Animation    — fills .skill-bar__fill to data-percent
 * 06. Section Animations     — per-section orchestration hooks
 * 07. Parallax               — subtle hero orb mouse-parallax
 * 08. Utility Helpers        — easing, RAF queue, reduced-motion
 * 09. Init                   — bootstrap all on DOMContentLoaded
 * ================================================================
 */

'use strict';

/* ================================================================
   01. CONFIG & CONSTANTS
================================================================ */

const SCROLL_CONFIG = {

  /* ── AOS ───────────────────────────────────────────────────── */
  aos: {
    duration:    750,       /* ms — default animation duration       */
    easing:      'ease-out-cubic',
    once:        true,      /* animate only on first scroll into view */
    offset:      80,        /* px from viewport bottom to trigger     */
    delay:       0,
    anchorPlacement: 'top-bottom',
  },

  /* ── IntersectionObserver (custom reveals) ─────────────────── */
  reveal: {
    threshold:  0.12,       /* 12% of element visible triggers reveal */
    rootMargin: '0px 0px -60px 0px', /* shrink bottom of root        */
  },

  /* ── Counters ──────────────────────────────────────────────── */
  counter: {
    duration:   2000,       /* ms — total count-up time               */
    threshold:  0.5,        /* 50% of counter visible to start        */
    easing:     'easeOutExpo',
  },

  /* ── Skill bars ────────────────────────────────────────────── */
  skillBar: {
    threshold:  0.25,       /* 25% of card visible to start fill      */
    staggerMs:  120,        /* delay between bars inside one card     */
    transitionMs: 1300,     /* fill transition duration               */
  },

  /* ── Section orchestration ─────────────────────────────────── */
  section: {
    threshold:  0.08,
    rootMargin: '0px 0px -50px 0px',
  },
};

/* ── Selectors ─────────────────────────────────────────────────── */

const SEL = {
  /* Reveal targets */
  revealEls:     '[data-reveal]',
  fadeUp:        '.section__header, .about__text, .about__visual, ' +
                 '.cert-card, .timeline__card',

  /* Skill bars — filled by JS on scroll */
  skillBars:     '.skill-bar__fill',          /* data-percent="N"     */
  skillCards:    '.skill-category',           /* parent observer      */

  /* Counters */
  counters:      '.stat-card__number',        /* data-target="N"      */
  statsRow:      '.stats-row',               /* parent observer      */

  /* Section wrappers */
  sections:      'main section[id]',

  /* Hero parallax */
  heroOrbs:      '.hero__orb',
  heroShapes:    '.hero__shape',
  heroContent:   '.hero__content',

  /* Section-specific selectors */
  timelineDots:   '.timeline__dot',
  timelineCards:  '.timeline__card',
  serviceCards:   '.service-card',
  projectCards:   '.project-card',
  achieveCards:   '.achievement-card',
  passionItems:   '.about__passion-item',
  certCard:       '.cert-card',
};

/* ================================================================
   02. AOS INIT
   Initialise the AOS (Animate On Scroll) library with our config.
   AOS is loaded as a CDN script before scroll.js, so window.AOS
   is guaranteed to exist by the time DOMContentLoaded fires.
================================================================ */

const AOSInit = (() => {

  const init = () => {
    /* Guard: AOS CDN must be loaded */
    if (typeof AOS === 'undefined') {
      console.warn('scroll.js: AOS library not found. Skipping AOS init.');
      return;
    }

    AOS.init({
      duration:        SCROLL_CONFIG.aos.duration,
      easing:          SCROLL_CONFIG.aos.easing,
      once:            SCROLL_CONFIG.aos.once,
      offset:          SCROLL_CONFIG.aos.offset,
      delay:           SCROLL_CONFIG.aos.delay,
      anchorPlacement: SCROLL_CONFIG.aos.anchorPlacement,
      /* Disable on reduced-motion devices */
      disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
  };

  return { init };

})();


/* ================================================================
   03. REVEAL ANIMATIONS
   Custom IntersectionObserver that adds .is-revealed to elements
   when they scroll into view.  Works alongside AOS for elements
   that don't use data-aos (e.g. passion items, info list, etc.).

   Classes added by this module:
     .is-revealed     — element is visible, trigger CSS animation
     .was-revealed    — prevents re-triggering if once:false

   CSS in animations.css listens for .is-revealed.
================================================================ */

const RevealAnimations = (() => {

  /* Track which elements have already been revealed (once-only) */
  const revealed = new WeakSet();

  /**
   * Build a group config for a set of elements.
   * @param {string}  selector
   * @param {object}  opts
   */
  const createGroup = (selector, opts = {}) => ({
    selector,
    threshold:  opts.threshold  ?? SCROLL_CONFIG.reveal.threshold,
    rootMargin: opts.rootMargin ?? SCROLL_CONFIG.reveal.rootMargin,
    stagger:    opts.stagger    ?? 0,       /* ms between sibling reveals   */
    once:       opts.once       ?? true,    /* only animate on first entry  */
    className:  opts.className  ?? 'is-revealed',
    onReveal:   opts.onReveal   ?? null,    /* optional callback            */
  });

  /* ── Reveal groups ─────────────────────────────────────────── */

  const GROUPS = [

    /* About passion items — staggered grid cells */
    createGroup('.about__passion-item', {
      stagger:   80,
      threshold: 0.1,
      onReveal: (el, i) => {
        el.style.transitionDelay = `${i * 80}ms`;
      },
    }),

    /* About info list items */
    createGroup('.about__info-item', {
      stagger:   60,
      threshold: 0.1,
      onReveal: (el, i) => {
        el.style.transitionDelay = `${i * 60}ms`;
      },
    }),

    /* Timeline responsibility list items */
    createGroup('.timeline__responsibilities li', {
      stagger:   70,
      threshold: 0.05,
      onReveal: (el, i) => {
        el.style.animationDelay = `${0.35 + i * 0.07}s`;
      },
    }),

    /* Badge tags inside timeline cards */
    createGroup('.timeline__tags li', {
      stagger:   50,
      threshold: 0.05,
    }),

    /* Project card stack badges */
    createGroup('.project-card__stack li', {
      stagger:   40,
      threshold: 0.05,
    }),

    /* Project card feature list items */
    createGroup('.project-card__features li', {
      stagger:   60,
      threshold: 0.05,
    }),

    /* Cert card topic list items */
    createGroup('.cert-card__topic-list li', {
      stagger:   50,
      threshold: 0.05,
    }),

    /* Service card bullet points */
    createGroup('.service-card__points li', {
      stagger:   60,
      threshold: 0.05,
    }),

    /* Achievement card tags */
    createGroup('.achievement-card__tags li', {
      stagger:   40,
      threshold: 0.05,
    }),

    /* Footer nav links — stagger per column */
    createGroup('.footer__nav-link', {
      stagger:   35,
      threshold: 0.05,
    }),
  ];

  /**
   * Observe a NodeList with an IntersectionObserver.
   * Each element gets .is-revealed when it enters the viewport.
   *
   * @param {NodeList|Array} elements
   * @param {object}         group config
   */
  const observeGroup = (elements, group) => {
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (group.once && revealed.has(entry.target)) return;

          const el    = entry.target;
          /* Stagger index based on DOM order within its parent */
          const index = Array.from(el.parentElement?.children ?? []).indexOf(el);

          /* Apply stagger delay */
          if (group.stagger && index >= 0) {
            el.style.transitionDelay = `${index * group.stagger}ms`;
            el.style.animationDelay  = `${index * group.stagger}ms`;
          }

          /* Fire custom callback */
          if (typeof group.onReveal === 'function') {
            group.onReveal(el, index);
          }

          /* Add reveal class */
          el.classList.add(group.className);

          /* Mark as revealed so once:true works */
          revealed.add(el);

          /* Unobserve after reveal if once */
          if (group.once) observer.unobserve(el);
        });
      },
      {
        threshold:  group.threshold,
        rootMargin: group.rootMargin,
      }
    );

    elements.forEach((el) => observer.observe(el));
  };

  const init = () => {
    /* Skip on reduced-motion — let elements appear immediately */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      GROUPS.forEach((group) => {
        document.querySelectorAll(group.selector)
          .forEach((el) => el.classList.add(group.className));
      });
      return;
    }

    /* Set up observers for each group */
    GROUPS.forEach((group) => {
      const elements = document.querySelectorAll(group.selector);
      observeGroup(elements, group);
    });
  };

  return { init };

})();


/* ================================================================
   04. COUNTER ANIMATION
   Watches .stats-row with IntersectionObserver.
   When .stats-row enters the viewport, every .stat-card__number
   counts up from 0 to its data-target value using an easing
   function over SCROLL_CONFIG.counter.duration milliseconds.

   HTML structure (from index.html):
     <span class="stat-card__number" data-target="2" id="statProjects">0</span>
     <span class="stat-card__number" data-target="2" id="statHackathons">0</span>
     <span class="stat-card__number" data-target="1" id="statCerts">0</span>
     <span class="stat-card__number" data-target="96" id="statAccuracy">0</span>
================================================================ */

const CounterAnimation = (() => {

  /* ── Easing functions ──────────────────────────────────────── */

  /**
   * easeOutExpo — fast start, decelerates toward end.
   * Gives counters a natural "snap to final value" feel.
   * @param {number} t — normalised time 0..1
   * @returns {number}  eased value 0..1
   */
  const easeOutExpo = (t) => {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  };

  /**
   * easeOutQuart — smoother deceleration.
   */
  const easeOutQuart = (t) => {
    return 1 - Math.pow(1 - t, 4);
  };

  /* ── Animate a single counter element ─────────────────────── */

  /**
   * Animate one counter from 0 → target over `duration` ms.
   *
   * @param {HTMLElement} el       — the .stat-card__number span
   * @param {number}      target   — final numeric value
   * @param {number}      duration — animation duration in ms
   * @param {number}      delay    — start delay in ms (for stagger)
   */
  const animateCounter = (el, target, duration, delay = 0) => {
    /* Store original content so we can restore on error */
    const original = el.textContent;

    /* Don't animate if target is 0 or NaN */
    if (!target || isNaN(target)) {
      el.textContent = original;
      return;
    }

    /* If reduced motion, just set the value instantly */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = target;
      el.classList.add('counter-done');
      return;
    }

    let startTime = null;
    let rafId     = null;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;

      const elapsed  = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1); /* clamp 0..1 */
      const eased    = easeOutExpo(progress);
      const current  = Math.round(eased * target);

      el.textContent = current;

      /* Update ARIA live so screen readers announce the value */
      el.setAttribute('aria-valuenow', current);

      if (progress < 1) {
        /* Continue the animation */
        rafId = requestAnimationFrame(step);
      } else {
        /* Ensure exact final value */
        el.textContent = target;
        el.setAttribute('aria-valuenow', target);

        /* Trigger CSS pop animation via class */
        el.classList.add('counter-done');

        /* Remove the class after the animation so it can retrigger */
        el.addEventListener(
          'animationend',
          () => el.classList.remove('counter-done'),
          { once: true }
        );
      }
    };

    /* Apply stagger delay then kick off rAF loop */
    if (delay > 0) {
      setTimeout(() => { rafId = requestAnimationFrame(step); }, delay);
    } else {
      rafId = requestAnimationFrame(step);
    }
  };

  /* ── Observe the stats row ─────────────────────────────────── */

  const init = () => {
    const statsRow = document.querySelector(SEL.statsRow);
    if (!statsRow) return;

    /* Collect all counter elements inside the stats row */
    const counterEls = statsRow.querySelectorAll(SEL.counters);
    if (!counterEls.length) return;

    /* Flag: only animate once */
    let hasAnimated = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || hasAnimated) return;

          hasAnimated = true;
          observer.unobserve(entry.target);

          /* Animate each counter with a stagger */
          counterEls.forEach((el, index) => {
            const target   = parseInt(el.getAttribute('data-target'), 10);
            const duration = SCROLL_CONFIG.counter.duration;
            const delay    = index * 150; /* 150ms stagger per counter */

            animateCounter(el, target, duration, delay);
          });
        });
      },
      {
        threshold:  SCROLL_CONFIG.counter.threshold,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    observer.observe(statsRow);
  };

  return { init };

})();


/* ================================================================
   05. SKILL BAR ANIMATION
   Watches each .skill-category card with IntersectionObserver.
   When a card enters the viewport, every .skill-bar__fill inside
   it transitions its width from 0% → its data-percent value.

   HTML structure (from index.html):
     <div class="skill-bar">
       <div class="skill-bar__fill" data-percent="80"></div>
     </div>

   The transition is defined in animations.css:
     .skill-bar__fill { transition: width 1.3s cubic-bezier(...) }
   This JS simply sets the inline width at the right moment.
================================================================ */

const SkillBarAnimation = (() => {

  /* Track animated cards to prevent double-firing */
  const animatedCards = new WeakSet();

  /**
   * Fill all skill bars inside a given card element.
   * Staggered so each bar starts slightly after the previous one.
   *
   * @param {HTMLElement} card — .skill-category element
   */
  const fillBarsInCard = (card) => {
    if (animatedCards.has(card)) return;
    animatedCards.add(card);

    const bars = card.querySelectorAll(SEL.skillBars);
    if (!bars.length) return;

    bars.forEach((bar, index) => {
      const percent = parseInt(bar.getAttribute('data-percent'), 10) || 0;
      const delay   = index * SCROLL_CONFIG.skillBar.staggerMs;

      /* Reset to 0 first (in case of re-visit or CSS already set it) */
      bar.style.width = '0%';

      /* Use a timeout for the stagger, then set the target width.
         The CSS transition on .skill-bar__fill handles the animation. */
      setTimeout(() => {

        /* If reduced motion, fill instantly without transition */
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          bar.style.transition = 'none';
          bar.style.width      = `${percent}%`;
          bar.classList.add('animated');
          return;
        }

        bar.style.width = `${percent}%`;

        /* Add .animated class after transition so the tip glow appears */
        bar.addEventListener(
          'transitionend',
          () => bar.classList.add('animated'),
          { once: true }
        );

      }, delay);
    });
  };

  const init = () => {
    const skillCards = document.querySelectorAll(SEL.skillCards);
    if (!skillCards.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          fillBarsInCard(entry.target);

          /* Unobserve once animated — no need to watch anymore */
          observer.unobserve(entry.target);
        });
      },
      {
        threshold:  SCROLL_CONFIG.skillBar.threshold,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    skillCards.forEach((card) => {
      /* Ensure bars start at 0 width before being observed */
      card.querySelectorAll(SEL.skillBars).forEach((bar) => {
        bar.style.width = '0%';
      });

      observer.observe(card);
    });
  };

  return { init };

})();


/* ================================================================
   06. SECTION ANIMATIONS
   Per-section IntersectionObserver hooks that orchestrate
   entrance animations for elements that AOS doesn't handle,
   or that need custom timing/sequencing beyond AOS.

   Sections handled:
     A. Hero            — scroll-in content on first load
     B. About           — passion items wave, info list slide
     C. Education       — timeline draw sequence
     D. Experience      — timeline draw sequence
     E. Skills          — category card stagger
     F. Projects        — card pop with delay
     G. Achievements    — stat bar + achievement card sequence
     H. Services        — service card wave
     I. Contact         — form field reveal
================================================================ */

const SectionAnimations = (() => {

  /* ── Utility: add a class to each element with a stagger ───── */

  /**
   * Add className to each element in els, staggered by delayMs.
   * @param {NodeList|Array} els
   * @param {string}         className
   * @param {number}         baseDelay    ms before first element
   * @param {number}         staggerMs    ms between each element
   */
  const staggerAdd = (els, className, baseDelay = 0, staggerMs = 80) => {
    els.forEach((el, i) => {
      setTimeout(() => {
        el.classList.add(className);
      }, baseDelay + i * staggerMs);
    });
  };

  /* ── Utility: observe a section, fire callback once ────────── */

  /**
   * @param {string}   sectionId
   * @param {Function} onEnter     — called when section enters viewport
   * @param {object}   opts
   */
  const observeSection = (sectionId, onEnter, opts = {}) => {
    const section = document.getElementById(sectionId);
    if (!section) return;

    const threshold  = opts.threshold  ?? SCROLL_CONFIG.section.threshold;
    const rootMargin = opts.rootMargin ?? SCROLL_CONFIG.section.rootMargin;
    const once       = opts.once       ?? true;

    let fired = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (once && fired) return;

          fired = true;
          onEnter(section, entry);

          if (once) observer.unobserve(section);
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(section);
  };

  /* ── A. HERO SECTION ────────────────────────────────────────── */
  /*
   * The hero content animations are handled entirely by CSS in
   * animations.css (.hero__badge, .hero__title etc. with
   * animation-delay values).  No JS intervention needed here.
   * We only add .section-entered for the section element itself
   * so CSS can use it as a hook if needed later.
   */
  const initHero = () => {
    observeSection('hero', (section) => {
      section.classList.add('section-entered');
    }, { threshold: 0.01 });
  };

  /* ── B. ABOUT SECTION ───────────────────────────────────────── */
  const initAbout = () => {
    observeSection('about', () => {
      /* Stagger passion items */
      const items = document.querySelectorAll('.about__passion-item');
      staggerAdd(items, 'is-revealed', 200, 80);

      /* Stagger info list */
      const infoItems = document.querySelectorAll('.about__info-item');
      staggerAdd(infoItems, 'is-revealed', 400, 70);

      /* CTA buttons pop in */
      const ctaBtns = document.querySelectorAll('.about__cta .btn');
      staggerAdd(ctaBtns, 'is-revealed', 600, 100);

    }, { threshold: 0.12 });
  };

  /* ── C & D. EDUCATION + EXPERIENCE TIMELINE ────────────────── */

  /**
   * Both education and experience share the same .timeline HTML
   * structure.  We find the timeline inside the given section and
   * animate its items sequentially — dot entrance, then card slide.
   *
   * @param {string} sectionId  — 'education' or 'experience'
   */
  const initTimeline = (sectionId) => {
    observeSection(sectionId, (section) => {
      const timelineItems = section.querySelectorAll('.timeline__item');

      timelineItems.forEach((item, itemIndex) => {
        const baseDelay = itemIndex * 250; /* 250ms between timeline items */

        /* 1. Dot entrance */
        const dot = item.querySelector('.timeline__dot');
        if (dot) {
          setTimeout(() => dot.classList.add('is-revealed'), baseDelay + 50);
        }

        /* 2. Connector line grows downward */
        const connector = item.querySelector('.timeline__connector');
        if (connector) {
          setTimeout(() => connector.classList.add('is-revealed'), baseDelay + 150);
        }

        /* 3. Card slides in */
        const card = item.querySelector('.timeline__card');
        if (card) {
          const isLeft = item.classList.contains('timeline__item--left');
          card.classList.add(isLeft ? 'reveal-from-left' : 'reveal-from-right');
          setTimeout(() => card.classList.add('is-revealed'), baseDelay + 200);
        }

        /* 4. Stagger responsibility list items inside card */
        const respItems = item.querySelectorAll('.timeline__responsibilities li');
        respItems.forEach((li, liIndex) => {
          setTimeout(
            () => li.classList.add('is-revealed'),
            baseDelay + 350 + liIndex * 80
          );
        });

        /* 5. Stagger tag badges */
        const tags = item.querySelectorAll('.timeline__tags li');
        tags.forEach((tag, tagIndex) => {
          setTimeout(
            () => tag.classList.add('is-revealed'),
            baseDelay + 500 + tagIndex * 50
          );
        });
      });

    }, { threshold: 0.06 });
  };

  /* ── E. SKILLS SECTION ──────────────────────────────────────── */
  /*
   * Skill bar fills are handled by SkillBarAnimation (section 05).
   * Here we stagger the category cards so they appear sequentially.
   */
  const initSkills = () => {
    observeSection('skills', () => {
      const cards = document.querySelectorAll('.skill-category');
      staggerAdd(cards, 'section-item-revealed', 0, 100);
    }, { threshold: 0.06 });
  };

  /* ── F. PROJECTS SECTION ────────────────────────────────────── */
  const initProjects = () => {
    observeSection('projects', () => {
      const cards = document.querySelectorAll('.project-card');
      staggerAdd(cards, 'section-item-revealed', 50, 150);
    }, { threshold: 0.08 });
  };

  /* ── G. ACHIEVEMENTS SECTION ────────────────────────────────── */
  /*
   * Counter animation is handled by CounterAnimation (section 04).
   * Here we handle the achievement cards and stats row visual entry.
   */
  const initAchievements = () => {
    observeSection('achievements', () => {
      /* Stagger stat cards */
      const statCards = document.querySelectorAll('.stat-card');
      staggerAdd(statCards, 'section-item-revealed', 0, 120);

      /* Stagger achievement cards */
      const achCards = document.querySelectorAll('.achievement-card');
      staggerAdd(achCards, 'section-item-revealed', 200, 160);

    }, { threshold: 0.08 });
  };

  /* ── H. SERVICES SECTION ────────────────────────────────────── */
  const initServices = () => {
    observeSection('services', () => {
      const cards = document.querySelectorAll('.service-card');
      staggerAdd(cards, 'section-item-revealed', 50, 100);
    }, { threshold: 0.08 });
  };

  /* ── I. CERTIFICATIONS SECTION ──────────────────────────────── */
  const initCertifications = () => {
    observeSection('certifications', () => {
      const card = document.querySelector('.cert-card');
      if (card) {
        setTimeout(() => card.classList.add('section-item-revealed'), 100);
      }

      /* Stagger topic list items */
      const topics = document.querySelectorAll('.cert-card__topic-list li');
      staggerAdd(topics, 'is-revealed', 300, 60);

    }, { threshold: 0.1 });
  };

  /* ── J. CONTACT SECTION ─────────────────────────────────────── */
  const initContact = () => {
    observeSection('contact', () => {
      /* Contact detail items slide in from left */
      const detailItems = document.querySelectorAll('.contact__detail-item');
      staggerAdd(detailItems, 'is-revealed', 100, 80);

      /* Form groups fade in */
      const formGroups = document.querySelectorAll('.form-group');
      staggerAdd(formGroups, 'is-revealed', 200, 70);

      /* Submit button pops last */
      const submitBtn = document.getElementById('submitBtn');
      if (submitBtn) {
        setTimeout(() => submitBtn.classList.add('is-revealed'), 600);
      }

    }, { threshold: 0.08 });
  };

  /* ── K. FOOTER ─────────────────────────────────────────────── */
  const initFooter = () => {
    const footer = document.querySelector('.footer');
    if (!footer) return;

    let fired = false;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || fired) return;
          fired = true;
          observer.unobserve(footer);

          /* Footer nav links stagger */
          const navLinks = footer.querySelectorAll('.footer__nav-link');
          staggerAdd(navLinks, 'is-revealed', 0, 30);

          /* Footer contact list */
          const contactItems = footer.querySelectorAll('.footer__contact-list li');
          staggerAdd(contactItems, 'is-revealed', 100, 50);

          /* Social icons */
          const socials = footer.querySelectorAll('.footer__socials .social-icon');
          staggerAdd(socials, 'is-revealed', 150, 60);
        });
      },
      { threshold: 0.05 }
    );

    observer.observe(footer);
  };

  const init = () => {
    initHero();
    initAbout();
    initTimeline('education');
    initTimeline('experience');
    initSkills();
    initProjects();
    initAchievements();
    initServices();
    initCertifications();
    initContact();
    initFooter();
  };

  return { init };

})();


/* ================================================================
   07. PARALLAX
   Subtle mouse-move parallax on the hero section orbs and shapes.
   Each orb layer moves at a different rate creating a depth effect.
   Disabled on touch devices and when prefers-reduced-motion is set.
================================================================ */

const Parallax = (() => {

  /* Parallax depth multipliers — larger = more movement */
  const LAYERS = [
    { selector: '.hero__orb--1',          depth: 0.018 },
    { selector: '.hero__orb--2',          depth: 0.025 },
    { selector: '.hero__orb--3',          depth: 0.012 },
    { selector: '.hero__shape--circle',   depth: 0.040 },
    { selector: '.hero__shape--ring',     depth: 0.030 },
    { selector: '.hero__shape--dot',      depth: 0.055 },
    { selector: '.hero__shape--line',     depth: 0.035 },
  ];

  let mouseX    = 0;
  let mouseY    = 0;
  let currentX  = 0;
  let currentY  = 0;
  let rafId     = null;
  let isActive  = false;

  /* Cache element references */
  let elements  = [];

  /**
   * Smooth lerp between current and target position.
   * Gives the orbs a lazy, fluid feel.
   */
  const lerp = (start, end, factor) => start + (end - start) * factor;

  /**
   * rAF loop — interpolates current toward mouse and applies transforms.
   */
  const animateParallax = () => {
    if (!isActive) return;

    /* Lerp toward mouse at 8% per frame (~60fps smoothing) */
    currentX = lerp(currentX, mouseX, 0.08);
    currentY = lerp(currentY, mouseY, 0.08);

    elements.forEach(({ el, depth }) => {
      /* Translate relative to viewport centre */
      const hw = window.innerWidth  / 2;
      const hh = window.innerHeight / 2;
      const tx = (currentX - hw) * depth;
      const ty = (currentY - hh) * depth;

      el.style.transform = `translate(${tx}px, ${ty}px)`;
    });

    rafId = requestAnimationFrame(animateParallax);
  };

  const init = () => {
    /* Skip on touch and reduced-motion devices */
    if (window.matchMedia('(hover: none)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const heroSection = document.getElementById('hero');
    if (!heroSection) return;

    /* Build element list */
    LAYERS.forEach(({ selector, depth }) => {
      const el = document.querySelector(selector);
      if (el) elements.push({ el, depth });
    });

    if (!elements.length) return;

    /* Track mouse only when inside the hero section */
    heroSection.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isActive) {
        isActive = true;
        rafId    = requestAnimationFrame(animateParallax);
      }
    });

    heroSection.addEventListener('mouseleave', () => {
      isActive = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      /* Smoothly reset transforms when mouse leaves */
      elements.forEach(({ el }) => {
        el.style.transition = 'transform 0.8s ease';
        el.style.transform  = 'translate(0px, 0px)';
        /* Remove the transition override after reset */
        setTimeout(() => {
          el.style.transition = '';
        }, 850);
      });

      /* Reset lerp targets */
      currentX = window.innerWidth  / 2;
      currentY = window.innerHeight / 2;
      mouseX   = currentX;
      mouseY   = currentY;
    });
  };

  return { init };

})();


/* ================================================================
   08. UTILITY HELPERS
   Shared utilities available to all modules in this file.
================================================================ */

const ScrollUtils = (() => {

  /**
   * Throttle a function to run at most once per `limit` ms.
   * Used for scroll/resize event handlers.
   *
   * @param {Function} fn
   * @param {number}   limit   ms
   * @returns {Function}
   */
  const throttle = (fn, limit = 100) => {
    let lastCall = 0;
    return (...args) => {
      const now = Date.now();
      if (now - lastCall >= limit) {
        lastCall = now;
        fn(...args);
      }
    };
  };

  /**
   * Debounce a function — only runs after `wait` ms of inactivity.
   *
   * @param {Function} fn
   * @param {number}   wait   ms
   * @returns {Function}
   */
  const debounce = (fn, wait = 150) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  };

  /**
   * Check if an element is at all visible in the viewport.
   *
   * @param {HTMLElement} el
   * @returns {boolean}
   */
  const isInViewport = (el) => {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return (
      rect.top    < window.innerHeight &&
      rect.bottom > 0 &&
      rect.left   < window.innerWidth  &&
      rect.right  > 0
    );
  };

  /**
   * Get the percentage an element has scrolled into view.
   * 0 = just entering bottom of viewport, 1 = fully visible / above.
   *
   * @param {HTMLElement} el
   * @returns {number}  0..1
   */
  const scrollPercent = (el) => {
    if (!el) return 0;
    const rect   = el.getBoundingClientRect();
    const vh     = window.innerHeight;
    const visible = vh - rect.top;
    return Math.min(1, Math.max(0, visible / (rect.height + vh)));
  };

  return { throttle, debounce, isInViewport, scrollPercent };

})();


/* ================================================================
   09. INIT
   Bootstrap all scroll modules after the DOM is ready.
   Order is important:
     1. AOS first    — sets up CSS classes used by other observers
     2. RevealAnimations  — custom IntersectionObserver groups
     3. SkillBarAnimation — must reset bars to 0 before observing
     4. CounterAnimation  — watches .stats-row
     5. SectionAnimations — per-section orchestration
     6. Parallax          — hero mouse-move depth effect
================================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* 01 — AOS library init */
  AOSInit.init();

  /* 02 — Custom reveal animations for small detail elements */
  RevealAnimations.init();

  /* 03 — Skill progress bars fill on scroll */
  SkillBarAnimation.init();

  /* 04 — Number counter animation */
  CounterAnimation.init();

  /* 05 — Per-section stagger orchestration */
  SectionAnimations.init();

  /* 06 — Hero parallax on mouse move */
  Parallax.init();

  /*
   * Handle window resize: refresh AOS and recalculate any
   * scroll-dependent values (debounced to avoid thrashing).
   */
  window.addEventListener(
    'resize',
    ScrollUtils.debounce(() => {
      if (typeof AOS !== 'undefined') AOS.refresh();
    }, 200)
  );

  /*
   * Refresh AOS after all images / fonts have loaded so that
   * element positions are fully calculated.
   */
  window.addEventListener('load', () => {
    if (typeof AOS !== 'undefined') {
      setTimeout(() => AOS.refresh(), 100);
    }
  });

});

/* ── END OF scroll.js ──────────────────────────────────────────── */
