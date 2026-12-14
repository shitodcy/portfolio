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

  // 2. Typing intro + glitch/peel morph ("Arya Putra Bahari" -> glitch/corrupt -> "shitodcy")
  const prefixEl = document.getElementById('typed-prefix');
  const nameEl = document.getElementById('typed-name');
  if (prefixEl && nameEl) {
    const prefixText = 'Hello, my name is ';
    const realName = 'Arya Putra Bahari';
    const aliasName = 'shitodcy';
    const glitchChars = '!@#$%^&*+/:;<>?~01░▒▓';
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced) {
      const randChar = () => glitchChars[Math.floor(Math.random() * glitchChars.length)];

      // Glitch/peel transition from source text -> target text
      const glitchMorph = (fromText, toText, toIsAlias, onDone) => {
        nameEl.classList.add('is-glitching');
        const totalFrames = 18;
        let frame = 0;

        const step = () => {
          frame += 1;
          const progress = frame / totalFrames;

          if (progress < 0.45) {
            // Phase 1: corrupt & peel away characters from the end of fromText
            const peelRatio = progress / 0.45;
            const keepLen = Math.max(
              toText.length,
              Math.round(fromText.length - (fromText.length - toText.length) * peelRatio)
            );
            let out = '';
            for (let i = 0; i < keepLen; i += 1) {
              const ch = fromText[i] || '';
              if (ch === ' ') {
                out += Math.random() < peelRatio ? randChar() : ' ';
              } else {
                out += Math.random() < (0.35 + peelRatio * 0.65) ? randChar() : ch;
              }
            }
            nameEl.textContent = out;
          } else {
            // Phase 2: resolve corrupted glyphs left-to-right into toText
            const resolveRatio = (progress - 0.45) / 0.55;
            const lockedCount = Math.floor(resolveRatio * toText.length);
            let out = '';
            for (let i = 0; i < toText.length; i += 1) {
              if (i < lockedCount) {
                out += toText[i];
              } else {
                out += toText[i] === ' ' ? ' ' : randChar();
              }
            }
            nameEl.textContent = out;
          }

          if (frame < totalFrames) {
            setTimeout(step, 48);
          } else {
            nameEl.textContent = toText;
            nameEl.classList.remove('is-glitching');
            nameEl.classList.toggle('is-alias', toIsAlias);
            if (onDone) onDone();
          }
        };

        step();
      };

      const startMorphLoop = () => {
        setTimeout(() => {
          glitchMorph(realName, aliasName, true, () => {
            setTimeout(() => {
              glitchMorph(aliasName, realName, false, startMorphLoop);
            }, 2600);
          });
        }, 1800);
      };

      // Initial typing of "Hello, my name is " then "Arya Putra Bahari"
      prefixEl.textContent = '';
      nameEl.textContent = '';
      let pIdx = 0;
      let nIdx = 0;

      const typeInitial = () => {
        if (pIdx < prefixText.length) {
          pIdx += 1;
          prefixEl.textContent = prefixText.slice(0, pIdx);
          setTimeout(typeInitial, 55);
        } else if (nIdx < realName.length) {
          nIdx += 1;
          nameEl.textContent = realName.slice(0, nIdx);
          setTimeout(typeInitial, 70);
        } else {
          startMorphLoop();
        }
      };

      setTimeout(typeInitial, 300);
    }
  }

  // 3. Profile face blur reveal/hide with glitch error burst (desktop hover + mobile tap)
  const portrait = document.querySelector('.profile-portrait');
  if (portrait) {
    let glitchTimer = null;
    const triggerBlurGlitch = (direction) => {
      portrait.classList.remove('blur-glitch-out', 'blur-glitch-in');
      void portrait.offsetWidth; // restart CSS animation cleanly
      portrait.classList.add(direction === 'out' ? 'blur-glitch-out' : 'blur-glitch-in');
      clearTimeout(glitchTimer);
      glitchTimer = setTimeout(() => {
        portrait.classList.remove('blur-glitch-out', 'blur-glitch-in');
      }, 380);
    };

    const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (canHover) {
      portrait.addEventListener('mouseenter', () => triggerBlurGlitch('out'));
      portrait.addEventListener('mouseleave', () => triggerBlurGlitch('in'));
    }

    portrait.addEventListener('click', (e) => {
      e.stopPropagation();
      const willReveal = !portrait.classList.contains('revealed');
      portrait.classList.toggle('revealed', willReveal);
      triggerBlurGlitch(willReveal ? 'out' : 'in');
    });

    document.addEventListener('click', (e) => {
      if (portrait.classList.contains('revealed') && !portrait.contains(e.target)) {
        portrait.classList.remove('revealed');
        triggerBlurGlitch('in');
      }
    });

    window.addEventListener(
      'scroll',
      () => {
        if (portrait.classList.contains('revealed')) {
          portrait.classList.remove('revealed');
          triggerBlurGlitch('in');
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
  // 6. Living Gothic Cathedral effects (staggered star twinkle + subtle cursor tilt & aura)
  const cathedralStage = document.querySelector('.cathedral-stage');
  const cathedralPre = document.querySelector('.ascii-cathedral');
  if (cathedralStage && cathedralPre) {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Give each star an organic random twinkle rhythm
    cathedralPre.querySelectorAll('.cat-star').forEach((star) => {
      const dur = (2.2 + Math.random() * 3.4).toFixed(2);
      const delay = (-Math.random() * 4).toFixed(2);
      star.style.setProperty('--twinkle-dur', `${dur}s`);
      star.style.setProperty('--twinkle-delay', `${delay}s`);
    });

    // Subtle 3D tilt & moonlight aura following cursor on pointer-fine devices
    const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!prefersReduced && canHover) {
      cathedralStage.addEventListener('mousemove', (e) => {
        const rect = cathedralStage.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        const tiltY = ((nx - 0.5) * 6).toFixed(2);
        const tiltX = ((0.5 - ny) * 4).toFixed(2);

        cathedralPre.style.setProperty('--tilt-x', `${tiltX}deg`);
        cathedralPre.style.setProperty('--tilt-y', `${tiltY}deg`);
        cathedralStage.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
        cathedralStage.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
      });

      cathedralStage.addEventListener('mouseleave', () => {
        cathedralPre.style.setProperty('--tilt-x', '0deg');
        cathedralPre.style.setProperty('--tilt-y', '0deg');
        cathedralStage.style.setProperty('--mx', '68%');
        cathedralStage.style.setProperty('--my', '28%');
      });
    }
  }
})();
