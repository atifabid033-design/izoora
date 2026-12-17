/* izoora v3 motion: intro, split headlines, scroll reveals, parallax, cursor, magnetic buttons, card tilt, page curtain */
(function () {
  const root = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let first = true;
  try { first = !sessionStorage.getItem('izIntro'); sessionStorage.setItem('izIntro', '1'); } catch (e) {}
  function finish() { root.classList.remove('iz-intro'); const l = $('#izIntro'); if (l) l.remove(); }
  if (!window.gsap || reduce) { finish(); return; }
  const ST = window.ScrollTrigger; if (ST) gsap.registerPlugin(ST);
  root.classList.add('iz-js'); if (fine) root.classList.add('iz-fine');
  setTimeout(finish, 9000);
  setTimeout(() => $$('[data-izr]').forEach(e => { if (+getComputedStyle(e).opacity < .99) gsap.set(e, { opacity: 1, y: 0 }); }), 12000);

  const wait = (test, ms) => new Promise(res => { const t0 = performance.now(); (function tick() { let ok = false; try { ok = test(); } catch (e) {} if (ok || performance.now() - t0 > (ms || 2500)) res(ok); else requestAnimationFrame(tick); })(); });
  const esc = w => w.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function split(el) {
    if (el.dataset.izs || el.children.length || !el.textContent.trim()) return false;
    el.dataset.izs = 1; const t = el.textContent.trim(); el.setAttribute('aria-label', t);
    el.innerHTML = t.split(/\s+/).map(w => '<span class="iz-w" aria-hidden="true"><i>' + esc(w) + '</i></span>').join(' ');
    return true;
  }

  function intro() {
    return new Promise(resolve => {
      const el = document.createElement('div'); el.id = 'izIntro';
      el.innerHTML = '<div class="iz-half top"></div><div class="iz-half bot"></div><div class="iz-center"><svg viewBox="0 0 40 52"><path pathLength="1" d="M20 2 C20 2 36 22 36 34 a16 16 0 0 1 -32 0 C4 22 20 2 20 2 Z"/></svg><div class="iz-word">' + [...'izoora'].map(c => '<span>' + c + '</span>').join('') + '</div><div class="iz-line"></div></div>';
      document.body.appendChild(el); root.classList.remove('iz-intro');
      const path = el.querySelector('path'); gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.timeline({ onComplete: finish })
        .to(path, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' })
        .to(path, { fill: 'rgba(227,163,67,1)', duration: .45 }, '-=.1')
        .from('.iz-word span', { yPercent: 120, duration: .7, stagger: .06, ease: 'power4.out' }, '-=.55')
        .from('.iz-line', { scaleX: 0, duration: .7, ease: 'power3.inOut' }, '-=.5')
        .to('.iz-center', { opacity: 0, y: -12, duration: .35, ease: 'power2.in' }, '+=.25')
        .to('#izIntro .top', { yPercent: -100, duration: 1, ease: 'power4.inOut' })
        .to('#izIntro .bot', { yPercent: 100, duration: 1, ease: 'power4.inOut' }, '<')
        .add(resolve, '-=.55');
    });
  }

  /* hero headline: words rise on every slide change */
  function heroText(s) { const h = $('h1', s); if (!h) return; split(h); gsap.fromTo($$('.iz-w i', h), { yPercent: 115, rotate: 5 }, { yPercent: 0, rotate: 0, duration: 1.05, stagger: .08, ease: 'power4.out', delay: .2, overwrite: true }); }
  function heroPrep() {
    $$('#heroSlider .hero-slide').forEach(s => {
      const h = $('h1', s); if (h && split(h)) gsap.set($$('.iz-w i', h), { yPercent: 115 });
      new MutationObserver(() => { if (s.classList.contains('active')) heroText(s); }).observe(s, { attributes: true, attributeFilter: ['class'] });
    });
  }

  /* nav: amber indicator slides between links */
  function setInd(nav, a, anim) {
    let i = $('.iz-ind', nav); if (!i) { i = document.createElement('i'); i.className = 'iz-ind'; nav.prepend(i); }
    a = a || $('a.active', nav); $$('a', nav).forEach(x => x.classList.toggle('iz-on', x === a));
    if (!a) { gsap.set(i, { opacity: 0 }); return; }
    const v = { x: a.offsetLeft, width: a.offsetWidth, opacity: 1 };
    anim ? gsap.to(i, { ...v, duration: .5, ease: 'power3.out' }) : gsap.set(i, v);
  }
  document.addEventListener('mouseover', e => { const a = e.target.closest && e.target.closest('nav.mainnav a'); if (a) setInd(a.parentElement, a, true); });
  document.addEventListener('mouseout', e => { const n = e.target.closest && e.target.closest('nav.mainnav'); if (n && !n.contains(e.relatedTarget)) setInd(n, null, true); });
  addEventListener('resize', () => $$('nav.mainnav').forEach(n => setInd(n)));

  /* everything that can appear after render(): idempotent */
  function enhance() {
    $$('nav.mainnav').forEach(n => { if (!$('.iz-ind', n)) setInd(n); });
    $$('main h1,main h2,.page-banner h1,.towel-hero-content h2').forEach(h => {
      if (h.closest('.hero,.admin-shell') || !split(h)) return;
      const ins = $$('.iz-w i', h);
      if (!ST) return;
      gsap.set(ins, { yPercent: 115 });
      ST.create({ trigger: h, start: 'top 92%', once: true, onEnter: () => gsap.to(ins, { yPercent: 0, duration: .9, stagger: .06, ease: 'power4.out' }) });
    });
    const els = $$('.card-product,.service-feature-item,.panel,.form-card,.review-card,.faq-item,.iz-list li,.foot-grid>div,.filter-bar,.pdp-visual')
      .filter(e => !e.dataset.izr && !e.closest('.carousel-track,.admin-shell,.modal-overlay'));
    els.forEach(e => { e.dataset.izr = 1; });
    if (els.length && ST) {
      gsap.set(els, { opacity: 0, y: 48 });
      ST.batch(els, { start: 'top 93%', once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .9, stagger: .09, ease: 'power3.out', overwrite: true }) });
    }
    if (!ST) return;
    $$('.towel-hero-bg:not([data-izp])').forEach(i => { i.dataset.izp = 1; gsap.to(i, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: i.parentElement, scrub: true, start: 'top bottom', end: 'bottom top' } }); });
    $$('.bathrobe-feature-image img:not([data-izp])').forEach(i => { i.dataset.izp = 1; gsap.fromTo(i, { clipPath: 'inset(0 0 100% 0)', scale: 1.25 }, { clipPath: 'inset(0 0 0% 0)', scale: 1, duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: i, start: 'top 88%', once: true } }); });
  }

  /* one-time global motion */
  function globals() {
    const prog = document.createElement('div'); prog.id = 'izProg'; document.body.appendChild(prog);
    if (ST) {
      ST.create({ start: 0, end: 'max', onUpdate: s => root.style.setProperty('--p', s.progress) });
      ST.create({ start: 0, end: 'max', onUpdate: s => gsap.to('header', { yPercent: s.direction === 1 && s.scroll() > 240 ? -150 : 0, duration: .45, ease: 'power3.out', overwrite: true }) });
      const mq = $$('.iz-mq-skew'); let t;
      if (mq.length) ST.create({ onUpdate: s => { gsap.to(mq, { skewX: gsap.utils.clamp(-10, 10, s.getVelocity() / -250), duration: .2, overwrite: true }); clearTimeout(t); t = setTimeout(() => gsap.to(mq, { skewX: 0, duration: .7, ease: 'power3.out' }), 120); } });
    }
    if (!fine) return;
    const c = document.createElement('div'); c.id = 'izCur'; c.innerHTML = '<span></span>'; document.body.appendChild(c); gsap.set(c, { autoAlpha: 0 });
    const xT = gsap.quickTo(c, 'x', { duration: .35, ease: 'power3' }), yT = gsap.quickTo(c, 'y', { duration: .35, ease: 'power3' });
    let mag = null, tilt = null;
    document.addEventListener('pointermove', e => {
      gsap.to(c, { autoAlpha: 1, duration: .2, overwrite: 'auto' }); xT(e.clientX); yT(e.clientY);
      const t = e.target.closest ? e.target : document.body;
      c.dataset.s = t.closest('.card-product') ? 'view' : t.closest('a,button,.icon-btn,.chip,.pdp-thumb,.faq-q,input,textarea,select') ? 'link' : '';
      const m = t.closest('.btn,.towel-hero-btn,.icon-btn');
      if (mag && mag !== m) { gsap.to(mag, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }); mag = null; }
      if (m) { mag = m; const r = m.getBoundingClientRect(); gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3 }); }
      const k = t.closest('.card-product');
      if (tilt && tilt !== k) { gsap.to(tilt, { rotationX: 0, rotationY: 0, y: 0, duration: .7, ease: 'power3.out' }); tilt = null; }
      if (k) { tilt = k; const r = k.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; gsap.to(k, { rotationY: px * 9, rotationX: -py * 9, y: -6, transformPerspective: 900, duration: .4, overwrite: 'auto' }); }
    });
    document.addEventListener('mouseleave', () => gsap.to(c, { autoAlpha: 0, duration: .2 }));
  }

  /* page curtain between pages */
  function curtain() {
    const cu = document.createElement('div'); cu.id = 'izCurtain'; document.body.appendChild(cu); gsap.set(cu, { yPercent: 100 });
    let flag = false; try { flag = sessionStorage.getItem('izLeave'); sessionStorage.removeItem('izLeave'); } catch (e) {}
    if (flag && !first) { gsap.set(cu, { yPercent: 0 }); gsap.to(cu, { yPercent: -100, duration: .9, delay: .1, ease: 'power4.inOut' }); }
    addEventListener('pageshow', e => { if (e.persisted) gsap.set(cu, { yPercent: 100 }); });
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      let u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      e.preventDefault(); try { sessionStorage.setItem('izLeave', '1'); } catch (x) {}
      gsap.to(cu, { yPercent: 0, duration: .7, ease: 'power4.inOut', onComplete: () => { location.href = a.href; } });
    });
  }

  async function boot() {
    try {
      heroPrep();
      await wait(() => $('#mainContent') && $('#mainContent').children.length, 3000);
      if (first) await intro(); else finish();
      globals(); curtain(); enhance();
      const act = $('#heroSlider .hero-slide.active'); if (act) heroText(act);
      let d; new MutationObserver(() => { clearTimeout(d); d = setTimeout(() => { enhance(); if (ST) ST.refresh(); }, 120); }).observe(document.body, { childList: true, subtree: true });
      if (document.fonts) document.fonts.ready.then(() => { $$('nav.mainnav').forEach(n => setInd(n)); if (ST) ST.refresh(); });
    } catch (e) { finish(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
