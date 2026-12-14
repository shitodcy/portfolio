/* Minimal Gothic Terminal Interactions */
(function () {
  'use strict';

  // 1. Mobile collapsible navigation menu
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-links a');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.textContent = isOpen ? '[ CLOSE ]' : '[ MENU ]';
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (navMenu.classList.contains('open')) {
          navMenu.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
          navToggle.textContent = '[ MENU ]';
        }
      });
    });
  }

  // 2. Typing intro animation ("Hello, my name is Arya Putra Bahari" <-> "shitodcy")
  const typedEl = document.getElementById('typed-intro');
  if (typedEl) {
    const phrases = ['Hello, my name is Arya Putra Bahari', 'shitodcy'];
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced) {
      let phraseIndex = 0;
      let charIndex = 0;
      let isDeleting = false;

      const tick = () => {
        const current = phrases[phraseIndex];

        if (!isDeleting) {
          charIndex += 1;
          typedEl.textContent = current.slice(0, charIndex);

          if (charIndex === current.length) {
            isDeleting = true;
            setTimeout(tick, 2000);
            return;
          }
          setTimeout(tick, 75);
        } else {
          charIndex -= 1;
          typedEl.textContent = current.slice(0, charIndex);

          if (charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            setTimeout(tick, 400);
            return;
          }
          setTimeout(tick, 40);
        }
      };

      typedEl.textContent = '';
      setTimeout(tick, 350);
    }
  }

  // 3. Tap-to-reveal face blur on mobile / touch devices (auto re-blur on outside tap or scroll)
  const portrait = document.querySelector('.profile-portrait');
  if (portrait) {
    portrait.addEventListener('click', (e) => {
      e.stopPropagation();
      portrait.classList.toggle('revealed');
    });

    document.addEventListener('click', (e) => {
      if (portrait.classList.contains('revealed') && !portrait.contains(e.target)) {
        portrait.classList.remove('revealed');
      }
    });

    window.addEventListener(
      'scroll',
      () => {
        if (portrait.classList.contains('revealed')) {
          portrait.classList.remove('revealed');
        }
      },
      { passive: true }
    );
  }

  // 3. Project category filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-filter');

      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      projectCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        if (target === 'all' || cat === target) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // 4. Active nav link highlighting on scroll
  const sections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
  }
})();
