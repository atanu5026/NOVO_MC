/* ============================================================
   NOVO MC — Interactive Client Script (Vanilla ES6+)
   ============================================================ */

(() => {
  'use strict';

  const SERVER_IP = 'play.novomc.fun';
  const FORCE_MAINTENANCE = false;
  const SHOW_EVENT_POPUP = true; // Set to false to hide the fullscreen popup
  const VOTE_STORAGE_KEY = 'novomc_votes_v1';

  /* ---------- Toast Notification ---------- */
  const getToastContainer = () => {
    let el = document.querySelector('.toast-container');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast-container';
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    return el;
  };

  const showToast = (message) => {
    const container = getToastContainer();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M20 6 9 17l-5-5"/>
      </svg>
      <span></span>
    `;
    toast.querySelector('span').textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('hide');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    }, 2200);
  };

  /* ---------- Copy to Clipboard ---------- */
  const copyText = async (text, label) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(label || `Copied: ${text}`);
    } catch {
      showToast(`Copy manually: ${text}`);
    }
  };

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-copy]');
    if (!trigger) return;
    const value = trigger.getAttribute('data-copy');
    const label = trigger.getAttribute('data-copy-label') || `Copied ${value}`;
    copyText(value, label);
  });

  /* ---------- Navbar Scroll State & Mobile Menu ---------- */
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  const updateNavbar = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 28);
  };
  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.navbar-wrap')) {
        mobileMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Lenis Smooth Scroll & Anchor Scrolling ---------- */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;

  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (typeof window.Lenis === 'function' && !prefersReduced && !isTouchDevice && window.innerWidth > 1024) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    const rafLenis = (time) => {
      lenis.raf(time);
      requestAnimationFrame(rafLenis);
    };
    requestAnimationFrame(rafLenis);
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;
    e.preventDefault();
    if (lenis) {
      lenis.scrollTo(target, { offset: -80 });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    }
  });

  /* ---------- Cursor Spotlight on Glass Cards ---------- */
  document.querySelectorAll('.glass-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x.toFixed(2)}%`);
      card.style.setProperty('--my', `${y.toFixed(2)}%`);
    });
  });

  /* ---------- Subtle Mouse Parallax on Hero Background Photo ---------- */
  const heroSection = document.querySelector('.hero');
  const heroBg = heroSection ? heroSection.querySelector('.hero-bg') : null;
  if (heroSection && heroBg && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroSection.addEventListener('pointermove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      heroBg.style.setProperty('--hx', `${(-nx * 18).toFixed(2)}px`);
      heroBg.style.setProperty('--hy', `${(-ny * 12).toFixed(2)}px`);
    });
    heroSection.addEventListener('pointerleave', () => {
      heroBg.style.setProperty('--hx', '0px');
      heroBg.style.setProperty('--hy', '0px');
    });
  }

  /* ---------- Scroll Reveal Animations ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* ---------- Ambient Neon Blue Particle Canvas ---------- */
  const canvas = document.getElementById('particles-canvas');

  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const PARTICLE_COUNT = 52;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createParticle = (initial = false) => ({
      x: Math.random() * width,
      y: initial ? Math.random() * height : height + Math.random() * 60,
      r: Math.random() * 1.9 + 0.6,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(Math.random() * 0.42 + 0.14),
      alpha: Math.random() * 0.55 + 0.18,
      pulse: Math.random() * Math.PI * 2,
    });

    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, () => createParticle(true));
    window.addEventListener('resize', resize, { passive: true });

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.018;

        if (p.y < -20 || p.x < -20 || p.x > width + 20) {
          particles[i] = createParticle(false);
          continue;
        }

        const glowAlpha = p.alpha * (0.72 + Math.sin(p.pulse) * 0.28);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(85, 204, 255, ${glowAlpha.toFixed(3)})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(14, 165, 255, 0.85)';
        ctx.fillRect(p.x, p.y, p.r * 1.9, p.r * 1.9);
      }
      ctx.shadowBlur = 0;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Themed Particle Canvases for Every Box ---------- */
  const PARTICLE_THEMES = {
    gold: {
      colors: ['#fffbeb', '#fef08a', '#facc15', '#f59e0b', '#fbbf24'],
      shadow: 'rgba(250, 204, 21, 0.9)',
      count: 34,
    },
    violet: {
      colors: ['#f5f3ff', '#ddd6fe', '#a78bfa', '#8b5cf6', '#c4b5fd'],
      shadow: 'rgba(139, 92, 246, 0.92)',
      count: 30,
    },
    red: {
      colors: ['#ffe4e6', '#fca5a5', '#ef4444', '#dc2626', '#f87171'],
      shadow: 'rgba(239, 68, 68, 0.92)',
      count: 30,
    },
    blue: {
      colors: ['#f0f9ff', '#bae6fd', '#7dd3fc', '#38bdf8', '#0ea5e9'],
      shadow: 'rgba(14, 165, 255, 0.85)',
      count: 16,
    },
    blueWide: {
      colors: ['#f0f9ff', '#bae6fd', '#7dd3fc', '#38bdf8', '#0ea5e9'],
      shadow: 'rgba(14, 165, 255, 0.85)',
      count: 24,
    },
  };

  const drawSparkleStar = (ctx, x, y, r) => {
    ctx.beginPath();
    for (let i = 0; i < 4; i += 1) {
      const outerA = (i * Math.PI) / 2;
      const innerA = outerA + Math.PI / 4;
      const ox = x + Math.cos(outerA) * r;
      const oy = y + Math.sin(outerA) * r;
      const ix = x + Math.cos(innerA) * (r * 0.28);
      const iy = y + Math.sin(innerA) * (r * 0.28);
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
  };

  const initCardParticles = (cardCanvas) => {
    const themeKey = cardCanvas.getAttribute('data-particles') || 'gold';
    const theme = PARTICLE_THEMES[themeKey] || PARTICLE_THEMES.gold;
    const pCtx = cardCanvas.getContext('2d');
    const hostCard = cardCanvas.closest('.glass-card');
    let pW = 0;
    let pH = 0;
    let list = [];
    let isVisible = true;
    let rafId = null;

    const resizeCard = () => {
      const rect = hostCard ? hostCard.getBoundingClientRect() : cardCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      pW = Math.max(rect.width, 1);
      pH = Math.max(rect.height, 1);
      cardCanvas.width = Math.round(pW * dpr);
      cardCanvas.height = Math.round(pH * dpr);
      pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (initial = false) => {
      const roll = Math.random();
      return {
        x: Math.random() * pW,
        y: initial ? Math.random() * pH : pH + Math.random() * 20,
        size: roll > 0.78 ? Math.random() * 3.2 + 2.2 : Math.random() * 2.1 + 1,
        vx: (Math.random() - 0.5) * 0.26,
        vy: -(Math.random() * 0.52 + 0.18),
        alpha: Math.random() * 0.65 + 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.035 + 0.018,
        kind: roll > 0.8 ? 'star' : roll > 0.35 ? 'square' : 'orb',
        color: theme.colors[Math.floor(Math.random() * theme.colors.length)],
      };
    };

    const renderFrame = (advance) => {
      pCtx.clearRect(0, 0, pW, pH);
      for (let i = 0; i < list.length; i += 1) {
        const p = list[i];
        if (advance) {
          p.x += p.vx + Math.sin(p.phase * 0.7) * 0.12;
          p.y += p.vy;
          p.phase += p.speed;

          if (p.y < -16 || p.x < -16 || p.x > pW + 16) {
            list[i] = spawn(false);
            continue;
          }
        }

        const edgeFade = Math.min(1, p.y / 38, (pH - p.y + 20) / 38);
        const twinkle = 0.55 + Math.sin(p.phase) * 0.45;
        pCtx.globalAlpha = Math.max(0, p.alpha * twinkle * edgeFade);
        pCtx.fillStyle = p.color;
        pCtx.shadowBlur = p.kind === 'star' ? 14 : 10;
        pCtx.shadowColor = theme.shadow;

        if (p.kind === 'star') {
          drawSparkleStar(pCtx, p.x, p.y, p.size * 1.45);
        } else if (p.kind === 'square') {
          const s = p.size * 1.45;
          pCtx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
        } else {
          pCtx.beginPath();
          pCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          pCtx.fill();
        }
      }
      pCtx.globalAlpha = 1;
      pCtx.shadowBlur = 0;
    };

    const tickCard = () => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      renderFrame(true);
      rafId = requestAnimationFrame(tickCard);
    };

    resizeCard();
    list = Array.from({ length: theme.count }, () => spawn(true));

    if (prefersReduced) {
      renderFrame(false);
    } else {
      tickCard();
      if ('IntersectionObserver' in window && hostCard) {
        const obs = new IntersectionObserver(
          (entries) => {
            isVisible = entries.some((e) => e.isIntersecting);
            if (isVisible && !rafId) tickCard();
          },
          { threshold: 0.05 }
        );
        obs.observe(hostCard);
      }
    }

    if ('ResizeObserver' in window && hostCard) {
      new ResizeObserver(() => {
        resizeCard();
        if (prefersReduced) renderFrame(false);
      }).observe(hostCard);
    } else {
      window.addEventListener('resize', () => {
        resizeCard();
        if (prefersReduced) renderFrame(false);
      }, { passive: true });
    }
  };

  /* Auto-attach blue neon particles to every remaining .glass-card box */
  document.querySelectorAll('.glass-card').forEach((card) => {
    if (card.querySelector('.card-particles[data-particles]')) return;
    const c = document.createElement('canvas');
    c.className = 'card-particles';
    c.setAttribute('aria-hidden', 'true');
    const isWide = card.classList.contains('discord-shell') || card.classList.contains('vote-progress-card');
    c.setAttribute('data-particles', isWide ? 'blueWide' : 'blue');
    card.prepend(c);
  });

  document.querySelectorAll('.card-particles[data-particles]').forEach(initCardParticles);

  /* ---------- Store Key Bundles Accordion ---------- */
  const bundleTriggers = document.querySelectorAll('.store-bundle-trigger');
  if (bundleTriggers.length) {
    bundleTriggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const currentItem = btn.closest('.store-bundle');
        if (!currentItem) return;
        const willOpen = !currentItem.classList.contains('open');

        document.querySelectorAll('.store-bundle.open').forEach((item) => {
          item.classList.remove('open');
          const t = item.querySelector('.store-bundle-trigger');
          const p = item.querySelector('.store-bundle-panel');
          if (t) t.setAttribute('aria-expanded', 'false');
          if (p) p.setAttribute('aria-hidden', 'true');
        });

        if (willOpen) {
          currentItem.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          const panel = currentItem.querySelector('.store-bundle-panel');
          if (panel) panel.setAttribute('aria-hidden', 'false');
        }
      });
    });
  }

  /* ---------- Rank Detail Page Renderer (rank.html) ---------- */
  const rankDetailName = document.getElementById('rank-detail-name');
  if (rankDetailName) {
    const RANKS_DATA = {
      novoplus: {
        name: 'NOVO+',
        tag: 'Top Tier Rank',
        price: '₹150 /month',
        sub: 'Full Netherite Gear • 3 Totems • 16 Gapples • 32 Diamonds',
        items: [
          'Netherite Helmet (Protection IV, Unbreaking III, Respiration III)',
          'Netherite Chestplate (Protection IV, Unbreaking III, Mending, Thorns III)',
          'Netherite Leggings (Protection IV, Unbreaking III, Mending)',
          'Netherite Boots (Protection IV, Unbreaking III, Depth Strider III)',
          'Netherite Sword (Sharpness V, Sweeping Edge III, Unbreaking III, Mending)',
          'Netherite Pickaxe (Efficiency V, Fortune III, Unbreaking III, Mending)',
          'Netherite Axe (Efficiency V, Fortune III, Unbreaking III)',
          'Netherite Shovel (Efficiency V, Fortune III, Unbreaking III)',
          'Golden Apple × 16',
          'Ender Pearl × 16',
          'Totem of Undying × 3',
          'Cooked Beef × 64',
          'Obsidian × 64',
          'Diamonds × 32',
        ],
      },
      void: {
        name: 'VOID',
        tag: 'Elite Tier Rank',
        price: '₹100 /month',
        sub: 'Full Netherite Gear • 2 Totems • 12 Gapples • 16 Diamonds',
        items: [
          'Netherite Helmet (Protection IV, Unbreaking III, Respiration III)',
          'Netherite Chestplate (Protection IV, Unbreaking III, Mending, Thorns III)',
          'Netherite Leggings (Protection IV, Unbreaking III, Mending)',
          'Netherite Boots (Protection IV, Unbreaking III, Feather Falling IV, Depth Strider III)',
          'Netherite Sword (Sharpness V, Sweeping Edge III, Unbreaking III, Mending)',
          'Netherite Pickaxe (Efficiency V, Fortune III, Unbreaking III, Mending)',
          'Netherite Axe (Efficiency V, Fortune III, Unbreaking III)',
          'Netherite Shovel (Efficiency V, Fortune III, Unbreaking III)',
          'Golden Apple × 12',
          'Ender Pearl × 12',
          'Totem of Undying × 2',
          'Cooked Beef × 64',
          'Diamonds × 16',
        ],
      },
      mythic: {
        name: 'MYTHIC',
        tag: 'Popular Rank',
        price: '₹80 /month',
        sub: 'Max Diamond Gear • 1 Totem • 8 Gapples • 8 Diamonds',
        items: [
          'Diamond Helmet (Protection IV, Unbreaking III, Mending, Respiration III)',
          'Diamond Chestplate (Protection IV, Unbreaking III, Mending, Thorns III)',
          'Diamond Leggings (Protection IV, Unbreaking III, Mending)',
          'Diamond Boots (Protection IV, Unbreaking III, Feather Falling IV, Depth Strider III)',
          'Diamond Sword (Sharpness V, Sweeping Edge III, Unbreaking III, Mending)',
          'Diamond Pickaxe (Efficiency V, Fortune III, Unbreaking III)',
          'Diamond Axe (Efficiency V, Fortune III, Unbreaking III)',
          'Diamond Shovel (Efficiency V, Fortune III, Unbreaking III)',
          'Golden Apple × 8',
          'Ender Pearl × 10',
          'Totem of Undying × 1',
          'Cooked Beef × 64',
          'Diamonds × 8',
        ],
      },
      vip: {
        name: 'VIP',
        tag: 'Starter+ Rank',
        price: '₹50 /month',
        sub: 'Diamond Gear • Shield • 5 Gapples • 16 Iron Ingots',
        items: [
          'Diamond Helmet (Protection II, Unbreaking III)',
          'Diamond Chestplate (Protection II, Unbreaking III)',
          'Diamond Leggings (Protection II, Unbreaking III)',
          'Diamond Boots (Protection II, Unbreaking III)',
          'Diamond Sword (Sharpness III, Unbreaking III)',
          'Diamond Pickaxe (Efficiency III, Unbreaking III)',
          'Shield',
          'Golden Apple × 5',
          'Ender Pearl × 8',
          'Cooked Beef × 32',
          'Iron Ingots × 16',
        ],
      },
      orion: {
        name: 'ORION',
        tag: 'Starter Rank',
        price: '₹40 /month',
        sub: 'Full Iron Gear • Shield • 3 Gapples • 8 Iron Ingots',
        items: [
          'Iron Helmet',
          'Iron Chestplate',
          'Iron Leggings',
          'Iron Boots',
          'Iron Sword',
          'Iron Pickaxe',
          'Iron Axe',
          'Iron Shovel',
          'Shield',
          'Golden Apple × 3',
          'Ender Pearl × 4',
          'Cooked Beef × 32',
          'Iron Ingots × 8',
        ],
      },
    };

    const params = new URLSearchParams(window.location.search);
    const key = (params.get('rank') || 'novoplus').toLowerCase();
    const data = RANKS_DATA[key] || RANKS_DATA.novoplus;

    document.title = `${data.name} Rank — NOVO MC Store`;
    rankDetailName.textContent = data.name;
    const tagEl = document.getElementById('rank-detail-tag');
    const priceEl = document.getElementById('rank-detail-price');
    const subEl = document.getElementById('rank-detail-sub');
    const listEl = document.getElementById('rank-detail-list');
    if (tagEl) tagEl.textContent = data.tag;
    if (priceEl) priceEl.textContent = data.price;
    if (subEl) subEl.textContent = data.sub;
    if (listEl) {
      listEl.innerHTML = '';
      data.items.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        listEl.appendChild(li);
      });
    }
  }

  /* ---------- Crate Detail Page Renderer (crate.html) ---------- */
  const crateDetailName = document.getElementById('crate-detail-name');
  if (crateDetailName) {
    const CRATES_DATA = {
      novoplus: {
        name: 'NOVO +',
        tag: 'Top Tier Crate',
        price: '₹100',
        sub: 'Top-Tier Crate • Best Rewards',
        items: ['NOVO + Crate Key delivered in-game'],
      },
      monthly: {
        name: 'Monthly Crate',
        tag: 'Limited Crate',
        price: '₹80',
        sub: 'Limited Monthly Loot & Gear',
        items: ['Monthly Crate Key delivered in-game'],
      },
      party: {
        name: 'Party Crate',
        tag: 'Special Crate',
        price: '₹70',
        sub: 'Event & Celebration Rewards',
        items: ['Party Crate Key delivered in-game'],
      },
      epic: {
        name: 'Epic Crate',
        tag: 'Popular Crate',
        price: '₹50',
        sub: 'Custom Enchants • Netherite Loot',
        items: ['Epic Crate Key delivered in-game'],
      },
      arcane: {
        name: 'Arcane Crate',
        tag: 'Starter Crate',
        price: '₹40',
        sub: 'Starter Gear • Coins • XP',
        items: ['Arcane Crate Key delivered in-game'],
      },
    };

    const params = new URLSearchParams(window.location.search);
    const key = (params.get('crate') || 'novoplus').toLowerCase();
    const data = CRATES_DATA[key] || CRATES_DATA.novoplus;

    document.title = `${data.name} — NOVO MC Store`;
    crateDetailName.textContent = data.name;
    const tagEl = document.getElementById('crate-detail-tag');
    const priceEl = document.getElementById('crate-detail-price');
    const subEl = document.getElementById('crate-detail-sub');
    const listEl = document.getElementById('crate-detail-list');
    if (tagEl) tagEl.textContent = data.tag;
    if (priceEl) priceEl.textContent = data.price;
    if (subEl) subEl.textContent = data.sub;
    if (listEl) {
      listEl.innerHTML = '';
      data.items.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        listEl.appendChild(li);
      });
    }
  }

  /* ---------- Server Launch Countdown Timer (24 Dec 2026 9:30 PM IST) ---------- */
  const ltDays = document.getElementById('lt-days');
  const ltHours = document.getElementById('lt-hours');
  const ltMins = document.getElementById('lt-mins');
  const ltSecs = document.getElementById('lt-secs');

  if (ltDays && ltHours && ltMins && ltSecs) {
    const targetTime = new Date('2026-12-24T21:30:00+05:30').getTime();
    const pad = (n) => String(Math.max(0, n)).padStart(2, '0');
    const timerWrap = document.querySelector('.hero-timer-card');
    let timerId = null;

    const updateTimer = () => {
      const diff = targetTime - Date.now();
      if (diff <= 0) {
        if (timerId) clearInterval(timerId);
        if (timerWrap) timerWrap.remove();
        return;
      }
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      ltDays.textContent = pad(days);
      ltHours.textContent = pad(hours);
      ltMins.textContent = pad(mins);
      ltSecs.textContent = pad(secs);
    };

    updateTimer();
    if (targetTime - Date.now() > 0) {
      timerId = setInterval(updateTimer, 1000);
    }
  }

  /* ---------- Latest YouTube Video Auto-Fetch (@novo.valorant) ---------- */
  const ytTitleEl = document.getElementById('latest-yt-title');
  const ytThumbEl = document.getElementById('latest-yt-thumb');
  const ytLinkEl = document.getElementById('latest-yt-link');
  const ytThumbLinkEl = document.getElementById('latest-yt-thumb-link');

  if (ytTitleEl && ytThumbEl && ytLinkEl) {
    const applyLatestVideo = (title, link, thumb) => {
      if (title) ytTitleEl.textContent = title;
      if (link) {
        ytLinkEl.href = link;
        if (ytThumbLinkEl) ytThumbLinkEl.href = link;
      }
      const videoIdMatch = link && link.match(/(?:[?&]v=|\/shorts\/|\/live\/)([^&/?]+)/);
      const thumbUrl = thumb || (videoIdMatch ? `https://i.ytimg.com/vi/${videoIdMatch[1]}/hqdefault.jpg` : '');
      if (thumbUrl) {
        ytThumbEl.src = thumbUrl;
        ytThumbEl.alt = title || 'Latest NOVO YT Video';
      }
    };

    const rssUrl = encodeURIComponent('https://www.youtube.com/feeds/videos.xml?channel_id=UC4T8S69-ShL8g3jMixs7HcA');
    fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const latest = data && data.items && data.items[0];
        if (latest) applyLatestVideo(latest.title, latest.link, latest.thumbnail);
      })
      .catch(() => {
        // Keep fallback thumbnail and @novo.valorant/videos link
      });
  }

  /* ---------- Gallery Lightbox Modal (gallery.html) ---------- */
  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
  if (galleryCards.length) {
    const lightbox = document.createElement('div');
    lightbox.className = 'gallery-lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.innerHTML = `
      <button type="button" class="gallery-lightbox-close" aria-label="Close">&times;</button>
      <button type="button" class="gallery-lightbox-nav gallery-lightbox-prev" aria-label="Previous">&#8249;</button>
      <div class="gallery-lightbox-inner">
        <img src="" alt="" class="gallery-lightbox-img">
        <p class="gallery-lightbox-caption"></p>
      </div>
      <button type="button" class="gallery-lightbox-nav gallery-lightbox-next" aria-label="Next">&#8250;</button>
    `;
    document.body.appendChild(lightbox);

    const lbImg = lightbox.querySelector('.gallery-lightbox-img');
    const lbCap = lightbox.querySelector('.gallery-lightbox-caption');
    let currentIdx = 0;

    const showSlide = (idx) => {
      currentIdx = (idx + galleryCards.length) % galleryCards.length;
      const card = galleryCards[currentIdx];
      const img = card.querySelector('img');
      const title = card.querySelector('.gallery-title');
      if (img) {
        lbImg.src = img.src;
        lbImg.alt = img.alt || '';
      }
      if (lbCap) lbCap.textContent = title ? title.textContent : '';
      lightbox.classList.add('open');
    };

    const closeLightbox = () => lightbox.classList.remove('open');

    galleryCards.forEach((card, idx) => {
      card.addEventListener('click', () => showSlide(idx));
    });

    lightbox.querySelector('.gallery-lightbox-close').addEventListener('click', closeLightbox);
    lightbox.querySelector('.gallery-lightbox-prev').addEventListener('click', () => showSlide(currentIdx - 1));
    lightbox.querySelector('.gallery-lightbox-next').addEventListener('click', () => showSlide(currentIdx + 1));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showSlide(currentIdx - 1);
      if (e.key === 'ArrowRight') showSlide(currentIdx + 1);
    });
  }

  /* ---------- Fullscreen Event Popup ---------- */
  const eventPopup = document.getElementById('event-popup');
  const eventPopupClose = document.getElementById('event-popup-close');
  if (eventPopup && SHOW_EVENT_POPUP) {
    eventPopup.classList.add('open');
    const closeEventPopup = () => eventPopup.classList.remove('open');
    if (eventPopupClose) eventPopupClose.addEventListener('click', closeEventPopup);
    eventPopup.addEventListener('click', (e) => {
      if (e.target === eventPopup) closeEventPopup();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && eventPopup.classList.contains('open')) closeEventPopup();
    });
  }

  /* ---------- Website Visitor Counter ---------- */
  const visitorCountEl = document.getElementById('visitor-count');
  if (visitorCountEl) {
    const visitedKey = 'novomc_visited_session';
    const endpoint = sessionStorage.getItem(visitedKey)
      ? 'https://abacus.jasoncameron.dev/get/novomc-fun/visits'
      : 'https://abacus.jasoncameron.dev/hit/novomc-fun/visits';

    fetch(endpoint)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.value === 'number') {
          visitorCountEl.textContent = data.value.toLocaleString();
          sessionStorage.setItem(visitedKey, '1');
        } else {
          visitorCountEl.textContent = '1+';
        }
      })
      .catch(() => {
        visitorCountEl.textContent = '1+';
      });
  }

  /* ---------- Live Server Status Check ---------- */
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');
  const statusMeta = document.getElementById('status-meta');
  const playersStat = document.getElementById('stat-players');
  const playersStatLabel = document.getElementById('stat-players-label');

  const statusBox = document.getElementById('server-status-box');
  const statusBoxText = document.getElementById('server-status-text');
  const statusBoxPlayers = document.getElementById('server-status-players');
  const onlineStaffList = document.getElementById('online-staff-list');

  //SERVER ME KON ONLINE HAIN DIKHAYEGA
  const STAFF_ROSTER = [
    { name: 'NOVO_YT', role: 'OWNER', cls: 'staff-owner' },
    { name: 'N30YT', role: 'DEVELOPER', cls: 'staff-developer' },
    { name: 'koala_rated', role: 'ADMIN', cls: 'staff-sr-admin' },
    { name: '.toxicgod2004', role: 'MANAGER', cls: 'staff-sr-admin' },
    { name: 'Hamburger_Pro_', role: 'MOD', cls: 'staff-sr-admin' },
    { name: '.VAIBHAV_XD_YT', role: 'JR. ADMIN', cls: 'staff-lime' },
  ];

  const updateOnlineStaff = (playerList) => {
    if (!onlineStaffList) return;
    const onlineNames = new Set(
      (playerList || [])
        .map((p) => (typeof p === 'string' ? p : p.name_clean || p.name_raw || p.name || ''))
        .filter(Boolean)
        .map((n) => n.toLowerCase())
    );

    const activeStaff = STAFF_ROSTER.filter((s) => onlineNames.has(s.name.toLowerCase()));
    onlineStaffList.innerHTML = '';

    if (!activeStaff.length) {
      const li = document.createElement('li');
      li.className = 'online-staff-empty';
      li.textContent = 'No staff online right now';
      onlineStaffList.appendChild(li);
      return;
    }

    activeStaff.forEach((member) => {
      const li = document.createElement('li');
      li.className = `online-staff-item ${member.cls}`;
      li.innerHTML = `
        <span class="online-staff-user">
          <img src="https://mc-heads.net/avatar/${encodeURIComponent(member.name)}/24" alt="${member.name}" class="online-staff-head" loading="lazy">
          <span class="online-staff-name"></span>
        </span>
        <span class="online-staff-role"></span>
      `;
      li.querySelector('.online-staff-name').textContent = member.name;
      li.querySelector('.online-staff-role').textContent = member.role;
      onlineStaffList.appendChild(li);
    });
  };
  const heroLeftStack = document.querySelector('.hero-left-stack');
  const heroStatusPill = document.querySelector('.hero-content .status-pill');

  if (statusBox && heroLeftStack && heroStatusPill) {
    const placeStatusBox = () => {
      if (window.innerWidth <= 960) {
        if (statusBox.previousElementSibling !== heroStatusPill) {
          heroStatusPill.insertAdjacentElement('afterend', statusBox);
        }
      } else if (statusBox.parentElement !== heroLeftStack) {
        heroLeftStack.appendChild(statusBox);
      }
    };
    placeStatusBox();
    window.addEventListener('resize', placeStatusBox, { passive: true });
  }

  const setStatusBox = (state, label, playersText) => {
    if (!statusBox || !statusBoxText) return;
    statusBox.classList.remove('is-online', 'is-maintenance');
    if (state === 'online') statusBox.classList.add('is-online');
    if (state === 'maintenance') statusBox.classList.add('is-maintenance');
    statusBoxText.textContent = label;
    if (statusBoxPlayers && playersText !== undefined) {
      statusBoxPlayers.textContent = playersText;
    }
  };

  if (statusDot && statusText) {
    // Top pill: fixed text, never changed by server status
    statusText.textContent = 'Java & Bedrock';
    if (statusMeta) statusMeta.textContent = '1.21.11+';

    const applyServerStatus = (online, playersOnline, playersMax, motdText, playerList) => {
      statusDot.classList.remove('online', 'offline');
      if (online) {
        const isMaintenance = FORCE_MAINTENANCE || motdText.includes('maintenance') || motdText.includes('whitelist');
        const playersLabel = playersMax ? `${playersOnline} / ${playersMax} Players Online` : `${playersOnline} Players Online`;
        statusDot.classList.add('online');
        if (playersStat) playersStat.textContent = `${playersOnline}`;
        if (playersStatLabel) playersStatLabel.textContent = 'Players Online';
        // Status box: FORCE_MAINTENANCE alone decides maintenance
        setStatusBox(FORCE_MAINTENANCE ? 'maintenance' : 'online', FORCE_MAINTENANCE ? 'MAINTENANCE' : 'ONLINE', playersLabel);
        updateOnlineStaff(playerList);
      } else {
        statusDot.classList.add('offline');
        setStatusBox(FORCE_MAINTENANCE ? 'maintenance' : 'offline', FORCE_MAINTENANCE ? 'MAINTENANCE' : 'OFFLINE', '0 Players Online');
        updateOnlineStaff([]);
      }
    };

    const checkServerStatus = async () => {
      try {
        const res = await fetch(`https://api.mcstatus.io/v2/status/java/${SERVER_IP}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.online) {
            const motd = (data.motd?.clean || '').toLowerCase();
            applyServerStatus(true, data.players?.online ?? 0, data.players?.max ?? 0, motd, data.players?.list || []);
            return;
          }
        }
      } catch {
        // Fallback to mcsrvstat.us
      }

      try {
        const res2 = await fetch(`https://api.mcsrvstat.us/3/${SERVER_IP}`);
        if (res2.ok) {
          const data2 = await res2.json();
          if (data2 && data2.online) {
            const motd2 = (data2.motd?.clean || []).join(' ').toLowerCase();
            applyServerStatus(true, data2.players?.online ?? 0, data2.players?.max ?? 0, motd2, data2.players?.list || []);
            return;
          }
        }
      } catch {
        // Keep offline state
      }

      applyServerStatus(false, 0, 0, '', []);
    };

    checkServerStatus();
    setInterval(checkServerStatus, 60000);
  }

  /* ---------- Daily Vote Progress Tracker (vote.html) ---------- */
  const voteCards = document.querySelectorAll('[data-vote-id]');
  const voteBarFill = document.getElementById('vote-bar-fill');
  const voteCountEl = document.getElementById('vote-count');
  const resetVotesBtn = document.getElementById('reset-votes');

  if (voteCards.length) {
    const todayKey = () => new Date().toISOString().slice(0, 10);

    const loadVotes = () => {
      try {
        const raw = localStorage.getItem(VOTE_STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (parsed.date !== todayKey()) return {};
        return parsed.ids || {};
      } catch {
        return {};
      }
    };

    const saveVotes = (ids) => {
      try {
        localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify({ date: todayKey(), ids }));
      } catch {
        // Ignore storage errors
      }
    };

    const renderVotes = (ids) => {
      const total = voteCards.length;
      let done = 0;
      voteCards.forEach((card) => {
        const id = card.getAttribute('data-vote-id');
        const chip = card.querySelector('.vote-status-chip');
        const actionLabel = card.querySelector('.vote-action-label');
        const isVoted = Boolean(ids[id]);
        card.classList.toggle('voted', isVoted);
        if (chip) chip.textContent = isVoted ? 'Voted ✓' : 'Available';
        if (actionLabel) actionLabel.textContent = isVoted ? 'Vote Again' : 'Open Vote Site';
        if (isVoted) done += 1;
      });
      if (voteBarFill) voteBarFill.style.width = `${(done / total) * 100}%`;
      if (voteCountEl) voteCountEl.textContent = `${done} / ${total} completed`;
    };

    let state = loadVotes();
    renderVotes(state);

    voteCards.forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-vote-id');
        state[id] = true;
        saveVotes(state);
        renderVotes(state);
        showToast(`Opened Vote Site #${id} — progress updated!`);
      });
    });

    if (resetVotesBtn) {
      resetVotesBtn.addEventListener('click', () => {
        state = {};
        saveVotes(state);
        renderVotes(state);
        showToast('Daily vote tracker reset');
      });
    }
  }
})();