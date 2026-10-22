/* ════════════════════════════════════════════════════════════
   DESIGN BY RITWIK NIMAAI — INTERACTIONS
   Original:  Preloader, Hero entrance, Scroll-reveal, Custom
              cursor, Magnetic button, Parallax
   New:       Extended scroll-reveal (Projects/Skills/Contact),
              FAQ accordion, Magnetic CTA, Mobile nav,
              Performance (rAF pausing, debounce)
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ──────────────────────────────────────────
     MOBILE NAVIGATION
  ────────────────────────────────────────── */
  function initMobileNav() {
    var toggle = document.querySelector('.nav-toggle');
    var menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;

    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      menu.classList.remove('nav-menu-open');
    }

    function openMenu() {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      menu.classList.add('nav-menu-open');
    }

    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close on Esc
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        toggle.focus();
      }
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' &&
          !menu.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    // Close on nav link click
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });
  }

  /* ──────────────────────────────────────────
     PRELOADER  +  HERO ENTRANCE
  ────────────────────────────────────────── */
  function revealHero() {
    var nav = document.querySelector('nav');
    var hero = document.querySelector('.hero');
    if (nav) nav.classList.add('nav-in');
    if (hero) {
      hero.classList.add('hero-in');
      hero.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('visible');
      });
      hero.querySelectorAll('.arc').forEach(function (el) {
        el.classList.add('in-view');
      });
    }
  }

  function initPreloader() {
    var preloader = document.getElementById('preloader');
    if (!preloader) { revealHero(); return; }
    var counterEl = preloader.querySelector('.pre-counter');

    function finish() {
      document.body.classList.add('is-ready');
      preloader.classList.add('preloader-exit');
      revealHero();
      var hideAfter = reducedMotion ? 0 : 950;
      setTimeout(function () { preloader.style.display = 'none'; }, hideAfter);
    }

    // Skip preloader if already shown this session
    var skipPreloader = false;
    try {
      if (sessionStorage.getItem('preloaderShown')) {
        skipPreloader = true;
      } else {
        sessionStorage.setItem('preloaderShown', '1');
      }
    } catch (e) {
      // sessionStorage unavailable — show preloader
    }

    if (reducedMotion || skipPreloader) { finish(); return; }

    // Failsafe: force-hide preloader after 4s
    var failsafeTimer = setTimeout(function () {
      if (!document.body.classList.contains('is-ready')) {
        finish();
      }
    }, 4000);

    var duration = 900;
    var start = null;

    function tick(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      if (counterEl) counterEl.textContent = Math.floor(progress * 100) + '%';
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        clearTimeout(failsafeTimer);
        setTimeout(finish, 150);
      }
    }
    requestAnimationFrame(tick);
  }

  /* ──────────────────────────────────────────
     SCROLL-REVEAL
     Covers all five sections: standard .reveal
     elements, mask-animated headings, project
     cards, rules list, and FAQ items.
  ────────────────────────────────────────── */
  function initScrollReveal() {
    // Combine all targets that need .visible added
    var selectors = [
      '.reveal',
      '.about-arrow-wrap',
      '.proj-heading',
      '.skills-heading',
      '.contact-heading',
      '.proj-item',
      '.skill-bar',
      '.rule-item',
      '.faq-item'
    ].join(', ');

    var els = document.querySelectorAll(selectors);

    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('visible'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.10, rootMargin: '0px 0px -40px 0px' });

    els.forEach(function (el) { io.observe(el); });
  }

  function initStickyRevealHeader() {
    var nav = document.querySelector('nav');
    if (!nav) return;

    var lastY = window.scrollY;
    var ticking = false;

    function update() {
      var currentY = window.scrollY;
      if (currentY <= 12) {
        nav.classList.remove('nav-hidden');
      } else if (currentY > lastY + 4) {
        nav.classList.add('nav-hidden');
      } else if (currentY < lastY - 4) {
        nav.classList.remove('nav-hidden');
      }
      lastY = currentY;
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ──────────────────────────────────────────
     FAQ ACCORDION
     One panel open at a time; animated height
     via scrollHeight → inline style.
  ────────────────────────────────────────── */
  function initFAQ() {
    var items = document.querySelectorAll('.faq-item');
    if (!items.length) return;

    // Set initial aria-hidden on all answers
    items.forEach(function (item) {
      var answer = item.querySelector('.faq-answer');
      var btn = item.querySelector('.faq-question');
      if (answer) answer.setAttribute('aria-hidden', 'true');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });

    items.forEach(function (item) {
      var btn = item.querySelector('.faq-question');
      var answer = item.querySelector('.faq-answer');
      if (!btn || !answer) return;

      btn.addEventListener('click', function () {
        var isOpen = item.classList.contains('is-open');

        // Close every panel
        items.forEach(function (i) {
          i.classList.remove('is-open');
          var a = i.querySelector('.faq-answer');
          var b = i.querySelector('.faq-question');
          if (a) { a.style.height = '0'; a.setAttribute('aria-hidden', 'true'); }
          if (b) b.setAttribute('aria-expanded', 'false');
        });

        // If this one was closed, open it
        if (!isOpen) {
          item.classList.add('is-open');
          answer.style.height = answer.scrollHeight + 'px';
          answer.setAttribute('aria-hidden', 'false');
          btn.setAttribute('aria-expanded', 'true');
        }
      });

      // Re-measure on window resize (e.g. font reflow changes scrollHeight)
      window.addEventListener('resize', function () {
        if (item.classList.contains('is-open')) {
          answer.style.height = answer.scrollHeight + 'px';
        }
      });
    });
  }

  /* ──────────────────────────────────────────
     CUSTOM CURSOR
  ────────────────────────────────────────── */
  function initCustomCursor() {
    if (reducedMotion || !isFinePointer) return;

    var dot = document.createElement('div');
    var ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    document.body.classList.add('has-custom-cursor');

    var mouseX = window.innerWidth / 2;
    var mouseY = window.innerHeight / 2;
    var ringX = mouseX;
    var ringY = mouseY;
    var cursorRafId = null;
    var cursorRunning = false;

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = 'translate(' + mouseX + 'px,' + mouseY + 'px) translate(-50%,-50%)';
    });

    function loop() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = 'translate(' + ringX + 'px,' + ringY + 'px) translate(-50%,-50%)';
      cursorRafId = requestAnimationFrame(loop);
    }

    function startCursorLoop() {
      if (!cursorRunning) {
        cursorRunning = true;
        cursorRafId = requestAnimationFrame(loop);
      }
    }

    function stopCursorLoop() {
      cursorRunning = false;
      if (cursorRafId) {
        cancelAnimationFrame(cursorRafId);
        cursorRafId = null;
      }
    }

    // Pause cursor loop when document is hidden
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopCursorLoop();
      } else {
        startCursorLoop();
      }
    });

    startCursorLoop();

    // Expand ring on any interactive element
    var hoverTargets = document.querySelectorAll('a, button, .hire-btn, .cta-btn');
    hoverTargets.forEach(function (el) {
      el.addEventListener('mouseenter', function () { ring.classList.add('is-hovering'); });
      el.addEventListener('mouseleave', function () { ring.classList.remove('is-hovering'); });
    });
  }

  /* ──────────────────────────────────────────
     MAGNETIC BUTTON
     Applies to the nav "Hire Me" and the
     contact section "HERE" CTA.
  ────────────────────────────────────────── */
  function initMagneticButtons() {
    if (reducedMotion || !isFinePointer) return;
    var btns = document.querySelectorAll('.hire-btn, .cta-btn');
    var strength = 0.35;

    btns.forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var relX = e.clientX - (rect.left + rect.width / 2);
        var relY = e.clientY - (rect.top + rect.height / 2);
        btn.style.transform = 'translate(' + relX * strength + 'px,' + relY * strength + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = 'translate(0,0)';
      });
    });
  }

  /* ──────────────────────────────────────────
     HERO PARALLAX
     Arcs and portrait drift subtly with cursor.
     Pauses when hero is off-screen or tab hidden.
  ────────────────────────────────────────── */
  function initParallax() {
    if (reducedMotion || !isFinePointer) return;
    var hero = document.querySelector('.hero');
    var arc1 = document.querySelector('.arc-1');
    var arc2 = document.querySelector('.arc-2');
    var photo = document.querySelector('.hero-photo-wrap');
    if (!hero) return;

    var targetX = 0, targetY = 0;
    var currentX = 0, currentY = 0;
    var parallaxRafId = null;
    var parallaxRunning = false;
    var heroVisible = true;

    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    hero.addEventListener('mouseleave', function () {
      targetX = 0; targetY = 0;
    });

    function loop() {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      if (arc1) arc1.style.transform = 'translate(' + currentX * 18 + 'px,' + currentY * 14 + 'px)';
      if (arc2) arc2.style.transform = 'translate(' + currentX * -22 + 'px,' + currentY * -16 + 'px)';
      if (photo) photo.style.transform = 'translateX(-50%) translate(' + currentX * 10 + 'px,' + currentY * 8 + 'px)';
      parallaxRafId = requestAnimationFrame(loop);
    }

    function startParallax() {
      if (!parallaxRunning && heroVisible && !document.hidden) {
        parallaxRunning = true;
        parallaxRafId = requestAnimationFrame(loop);
      }
    }

    function stopParallax() {
      parallaxRunning = false;
      if (parallaxRafId) {
        cancelAnimationFrame(parallaxRafId);
        parallaxRafId = null;
      }
    }

    // Use IO to pause when hero is off-screen
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) { startParallax(); } else { stopParallax(); }
      }, { threshold: 0 });
      io.observe(hero);
    }

    // Pause when tab is hidden
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopParallax(); } else { startParallax(); }
    });

    startParallax();
  }

  /* ──────────────────────────────────────────
     PROJECT ITEM HOVER — letter-spacing nudge
     Gives the proj-name a subtle extra tracking
     on hover for a withhoney-style micro-feel.
  ────────────────────────────────────────── */
  function initProjectHover() {
    if (reducedMotion) return;
    var links = document.querySelectorAll('.proj-link');
    links.forEach(function (link) {
      var name = link.querySelector('.proj-name');
      if (!name) return;
      link.addEventListener('mouseenter', function () {
        name.style.transition = 'letter-spacing 0.35s cubic-bezier(.16,1,.3,1)';
        name.style.letterSpacing = '0.01em';
      });
      link.addEventListener('mouseleave', function () {
        name.style.letterSpacing = '';
      });
    });
  }

  function initExtendedBuilds() {
    var toggle = document.querySelector('.proj-toggle');
    if (!toggle) return;

    var panel = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!panel) return;

    var animationId = 0;

    panel.addEventListener('transitionend', function (event) {
      if (event.target !== panel || event.propertyName !== 'height') return;
      if (Number(panel.getAttribute('data-animation-id')) !== animationId) return;

      if (toggle.getAttribute('aria-expanded') === 'true') {
        panel.style.height = 'auto';
      } else {
        panel.hidden = true;
      }
    });

    toggle.addEventListener('click', function () {
      var isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      var shouldExpand = !isExpanded;
      var currentHeight = panel.hidden ? 0 : panel.getBoundingClientRect().height;

      animationId += 1;
      panel.setAttribute('data-animation-id', String(animationId));
      toggle.setAttribute('aria-expanded', String(shouldExpand));
      panel.setAttribute('aria-hidden', String(!shouldExpand));
      panel.inert = !shouldExpand;

      if (shouldExpand) {
        panel.hidden = false;
      }

      panel.style.height = currentHeight + 'px';
      panel.style.opacity = shouldExpand ? '0' : getComputedStyle(panel).opacity;
      panel.offsetHeight;

      if (reducedMotion) {
        panel.style.height = shouldExpand ? 'auto' : '0';
        panel.style.opacity = shouldExpand ? '1' : '0';
        if (!shouldExpand) panel.hidden = true;
        return;
      }

      requestAnimationFrame(function () {
        panel.style.height = shouldExpand ? panel.scrollHeight + 'px' : '0';
        panel.style.opacity = shouldExpand ? '1' : '0';
      });
    });
  }

  function initProjectTilt() {
    if (reducedMotion || !isFinePointer) return;
    document.querySelectorAll('.proj-link').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var rotateY = ((e.clientX - rect.left) / rect.width - 0.5) * 5;
        var rotateX = ((e.clientY - rect.top) / rect.height - 0.5) * -4;
        card.style.transform = 'perspective(900px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  function initPortraitTilt() {
    if (reducedMotion || !isFinePointer) return;
    var portrait = document.querySelector('.skills-portrait-frame');
    if (!portrait) return;

    portrait.addEventListener('mousemove', function (event) {
      var bounds = portrait.getBoundingClientRect();
      var rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 7;
      var rotateX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -6;
      portrait.style.transform = 'perspective(900px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
    });

    portrait.addEventListener('mouseleave', function () {
      portrait.style.transform = '';
    });
  }

  /* ──────────────────────────────────────────
     HERO PARTICLES
     Pauses when hero is off-screen or tab hidden.
     Resize handler is debounced.
  ────────────────────────────────────────── */
  function initHeroParticles() {
    if (reducedMotion) return;
    var canvas = document.querySelector('.hero-particles');
    if (!canvas) return;
    var context = canvas.getContext('2d');
    var hero = canvas.closest('.hero');
    var particles = [];
    var pointer = { x: -1000, y: -1000 };
    var density = 0.000045;
    var particlesRafId = null;
    var particlesRunning = false;
    var heroVisible = true;

    function resize() {
      var bounds = hero.getBoundingClientRect();
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = bounds.width * ratio;
      canvas.height = bounds.height * ratio;
      canvas.style.width = bounds.width + 'px';
      canvas.style.height = bounds.height + 'px';
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      var count = Math.min(72, Math.max(24, Math.floor(bounds.width * bounds.height * density)));
      particles = Array.from({ length: count }, function () {
        return { x: Math.random() * bounds.width, y: Math.random() * bounds.height, vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18 };
      });
    }

    function draw() {
      var width = hero.clientWidth;
      var height = hero.clientHeight;
      context.clearRect(0, 0, width, height);
      particles.forEach(function (particle) {
        var dx = particle.x - pointer.x;
        var dy = particle.y - pointer.y;
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 130) {
          particle.vx += dx / Math.max(distance, 1) * 0.012;
          particle.vy += dy / Math.max(distance, 1) * 0.012;
        }
        particle.x = (particle.x + particle.vx + width) % width;
        particle.y = (particle.y + particle.vy + height) % height;
        context.fillStyle = 'rgba(10, 10, 10, 0.28)';
        context.beginPath();
        context.arc(particle.x, particle.y, 1.4, 0, Math.PI * 2);
        context.fill();
      });

      for (var i = 0; i < particles.length; i += 1) {
        for (var j = i + 1; j < particles.length; j += 1) {
          var xDistance = particles[i].x - particles[j].x;
          var yDistance = particles[i].y - particles[j].y;
          var gap = Math.sqrt(xDistance * xDistance + yDistance * yDistance);
          if (gap < 105) {
            context.strokeStyle = 'rgba(10, 10, 10, ' + (0.11 * (1 - gap / 105)) + ')';
            context.beginPath();
            context.moveTo(particles[i].x, particles[i].y);
            context.lineTo(particles[j].x, particles[j].y);
            context.stroke();
          }
        }
      }
      particlesRafId = requestAnimationFrame(draw);
    }

    function startParticles() {
      if (!particlesRunning && heroVisible && !document.hidden) {
        particlesRunning = true;
        particlesRafId = requestAnimationFrame(draw);
      }
    }

    function stopParticles() {
      particlesRunning = false;
      if (particlesRafId) {
        cancelAnimationFrame(particlesRafId);
        particlesRafId = null;
      }
    }

    hero.addEventListener('pointermove', function (event) {
      var bounds = hero.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
    });
    hero.addEventListener('pointerleave', function () { pointer.x = -1000; pointer.y = -1000; });

    // Debounced resize
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });

    // Pause when hero is off-screen
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) { startParticles(); } else { stopParticles(); }
      }, { threshold: 0 });
      io.observe(hero);
    }

    // Pause when tab is hidden
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopParticles(); } else { startParticles(); }
    });

    resize();
    startParticles();
  }

  /* ──────────────────────────────────────────
     INIT
  ────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    initMobileNav();
    initPreloader();
    initScrollReveal();
    initCustomCursor();
    initStickyRevealHeader();
    initMagneticButtons();
    initParallax();
    initFAQ();
    initExtendedBuilds();
    initProjectHover();
    initProjectTilt();
    initPortraitTilt();
    initHeroParticles();
  });

})();
