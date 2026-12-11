document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  const header = document.querySelector('.site-header');

  const setMenuState = (open) => {
    if (!nav || !menuToggle) return;
    nav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = !nav.classList.contains('open');
      setMenuState(isOpen);
    });

    document.addEventListener('click', (event) => {
      if (!nav.classList.contains('open')) return;
      const target = event.target;
      if (target instanceof Node && !nav.contains(target) && !menuToggle.contains(target)) {
        setMenuState(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && nav.classList.contains('open')) {
        setMenuState(false);
      }
    });
  }

  const navLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
  const allAnchorLinks = Array.from(document.querySelectorAll('a[href^="#"]'));
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const getHeaderOffset = () => {
    if (header instanceof HTMLElement) {
      return header.getBoundingClientRect().height + 12;
    }
    return 76;
  };

  allAnchorLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;

      if (href === '#') {
        event.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
        if (nav && nav.contains(link)) {
          setMenuState(false);
        }
        return;
      }

      const targetEl = document.querySelector(href);
      if (!(targetEl instanceof HTMLElement)) return;

      event.preventDefault();
      const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });

      if (window.history && typeof window.history.pushState === 'function') {
        window.history.pushState(null, '', href);
      }

      if (nav && nav.contains(link)) {
        setMenuState(false);
      }
    });
  });

  const sections = navLinks
    .map((link) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#') || href.length === 1) return null;
      const el = document.querySelector(href);
      return el instanceof HTMLElement ? { id: href.slice(1), el, link } : null;
    })
    .filter(Boolean);

  const setActiveNavLink = (activeId) => {
    sections.forEach((item) => {
      const isActive = item.id === activeId;
      item.link.classList.toggle('active', isActive);
      if (isActive) {
        item.link.setAttribute('aria-current', 'true');
      } else {
        item.link.removeAttribute('aria-current');
      }
    });
  };

  const updateActiveSectionOnScroll = () => {
    if (!sections.length) return;

    const scrollPosition = window.scrollY + getHeaderOffset() + 40;
    const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

    if (nearBottom) {
      setActiveNavLink(sections[sections.length - 1].id);
      return;
    }

    let currentId = sections[0].id;
    for (const item of sections) {
      if (item.el.offsetTop <= scrollPosition) {
        currentId = item.id;
      }
    }
    setActiveNavLink(currentId);
  };

  window.addEventListener('scroll', updateActiveSectionOnScroll, { passive: true });
  updateActiveSectionOnScroll();

  const revealTargets = Array.from(
    document.querySelectorAll(
      'main > section, .service-card, .project-card, .lab-card'
    )
  );

  if (revealTargets.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => {
        el.classList.add('is-visible');
      });
    } else {
      revealTargets.forEach((el, index) => {
        el.classList.add('reveal-ready');
        if (el.classList.contains('service-card') || el.classList.contains('project-card') || el.classList.contains('lab-card')) {
          el.style.transitionDelay = `${Math.min((index % 4) * 70, 210)}ms`;
        }
      });

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.12,
          rootMargin: '0px 0px -40px 0px'
        }
      );

      revealTargets.forEach((el) => observer.observe(el));
    }
  }

  const contactLink = document.querySelector('#contact a[href^="mailto:"]');
  if (contactLink instanceof HTMLAnchorElement) {
    contactLink.addEventListener('click', (event) => {
      const rawHref = (contactLink.getAttribute('href') || '').trim();
      const address = rawHref.replace(/^mailto:/i, '').split('?')[0].trim();
      if (!address) {
        event.preventDefault();
        const noteEl = document.querySelector('#contact .contact-note');
        if (noteEl instanceof HTMLElement) {
          noteEl.classList.add('highlight-note');
          window.setTimeout(() => {
            noteEl.classList.remove('highlight-note');
          }, 1200);
        }
      }
    });
  }
});
