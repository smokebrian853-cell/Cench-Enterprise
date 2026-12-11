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

  // Highlight active page link in navigation
  if (nav) {
    const rawPath = window.location.pathname.split('/').pop() || 'index.html';
    const currentPage = rawPath === '' ? 'index.html' : rawPath;
    const navAnchors = Array.from(nav.querySelectorAll('a'));

    navAnchors.forEach((link) => {
      const href = link.getAttribute('href');
      if (!href) return;
      const linkPage = href.split('#')[0] || 'index.html';
      const isMatch = linkPage === currentPage;

      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  // Smooth scrolling for same-page hash links
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const getHeaderOffset = () => {
    if (header instanceof HTMLElement) {
      return header.getBoundingClientRect().height + 16;
    }
    return 84;
  };

  const hashLinks = Array.from(document.querySelectorAll('a[href^="#"]'));
  hashLinks.forEach((link) => {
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

  // Subtle scroll reveal animations
  const revealTargets = Array.from(
    document.querySelectorAll(
      '.overview-card, .service-card, .project-card, .showcase-item, .lab-card, .portrait-card, .contact-card, .approach-banner'
    )
  );

  if (revealTargets.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    } else {
      revealTargets.forEach((el, index) => {
        el.classList.add('reveal-ready');
        el.style.transitionDelay = `${Math.min((index % 4) * 65, 195)}ms`;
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
          threshold: 0.1,
          rootMargin: '0px 0px -30px 0px'
        }
      );

      revealTargets.forEach((el) => observer.observe(el));
    }
  }

  // Copy buttons on contact.html
  const copyButtons = Array.from(document.querySelectorAll('.copy-btn[data-copy]'));
  copyButtons.forEach((button) => {
    if (!(button instanceof HTMLButtonElement)) return;
    const originalText = button.textContent || 'Copy';

    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy');
      if (!value) return;

      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(value);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = value;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }

        button.textContent = 'Copied!';
        window.setTimeout(() => {
          button.textContent = originalText;
        }, 1800);
      } catch {
        button.textContent = value;
        window.setTimeout(() => {
          button.textContent = originalText;
        }, 2500);
      }
    });
  });
});
