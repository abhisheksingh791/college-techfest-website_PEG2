/*
 * Responsive navigation bar — College TechFest
 * Task: Build a responsive navigation bar (Devraj Suman, PE G-2)
 *
 * - Mobile hamburger menu (opens/closes, animated icon, backdrop)
 * - Keeps aria-expanded / aria-label in sync for screen readers
 * - Keyboard support: Escape closes and returns focus to the button,
 *   Tab/Shift+Tab cycle through the button and links while the menu is open
 * - Closes on link click, outside click, and when resizing to desktop
 * - Active link state (scroll-spy) using .active + aria-current
 * - Works with links to other pages (e.g. faq.html) as well as #sections
 */
(() => {
  'use strict';

  const MOBILE_QUERY = '(max-width: 850px)'; // matches the breakpoint in style.css

  function init() {
    const header = document.querySelector('.topbar');
    const nav = document.getElementById('site-nav');
    const btn = document.querySelector('.menu-btn');
    if (!header || !nav) return;

    const links = [...nav.querySelectorAll('a')];
    const mq = window.matchMedia(MOBILE_QUERY);

    /* ---------- Mobile menu ---------- */
    const backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(backdrop);

    const isOpen = () => nav.classList.contains('open');

    function setOpen(open, { focusTarget = null } = {}) {
      if (!btn) return;
      nav.classList.toggle('open', open);
      header.classList.toggle('menu-open', open);
      backdrop.classList.toggle('show', open);
      document.body.classList.toggle('nav-locked', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (focusTarget) focusTarget.focus();
    }

    if (btn) {
      // Focus stays on the button (disclosure pattern); Tab then moves into the links
      btn.addEventListener('click', () => setOpen(!isOpen()));
    }

    links.forEach((a) => a.addEventListener('click', () => { if (isOpen()) setOpen(false); }));
    backdrop.addEventListener('click', () => setOpen(false));

    document.addEventListener('click', (e) => {
      if (isOpen() && !header.contains(e.target)) setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false, { focusTarget: btn });
        return;
      }

      // Keep Tab focus inside the open menu: button -> links -> button
      if (e.key === 'Tab') {
        const items = [btn, ...links.filter((a) => a.offsetParent !== null)];
        const i = items.indexOf(document.activeElement);
        let next = null;
        if (e.shiftKey) next = i <= 0 ? items[items.length - 1] : items[i - 1];
        else next = i === -1 || i === items.length - 1 ? items[0] : items[i + 1];
        e.preventDefault();
        next.focus();
      }
    });

    const onBreakpoint = () => { if (!mq.matches && isOpen()) setOpen(false); };
    if (mq.addEventListener) mq.addEventListener('change', onBreakpoint);
    else mq.addListener(onBreakpoint); // older Safari

    /* ---------- Header shadow after scrolling ---------- */
    const onScrollHeader = () => header.classList.toggle('scrolled', window.scrollY > 8);

    /* ---------- Active link state ---------- */
    function setActive(link) {
      links.forEach((a) => {
        if (a.getAttribute('aria-current') === 'page') return; // current-page link stays marked
        const on = a === link;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }

    // Links to other pages: mark the current page
    const here = location.pathname.replace(/\/index\.html$/, '/');
    links.forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (href.startsWith('#')) return;
      const url = new URL(href, location.href);
      const path = url.pathname.replace(/\/index\.html$/, '/');
      if (url.origin === location.origin && path === here && !url.hash) {
        a.setAttribute('aria-current', 'page');
        a.classList.add('active');
      }
    });

    // Same-page #section links: scroll-spy
    const spy = links
      .filter((a) => !a.classList.contains('nav-cta'))
      .map((a) => {
        const href = a.getAttribute('href') || '';
        const url = new URL(href, location.href);
        const samePage = href.startsWith('#') ||
          (url.pathname === location.pathname && url.hash);
        const target = samePage && url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
        return target ? { link: a, target } : null;
      })
      .filter(Boolean);

    // Every top-level section counts, so sections without a nav link
    // (e.g. #register) clear the highlight instead of keeping an old one.
    const sections = [...document.querySelectorAll('main > section[id]')];

    function updateSpy() {
      if (!spy.length) return;
      const line = header.offsetHeight + window.innerHeight * 0.3;
      let current = null;
      sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s; });
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) current = sections[sections.length - 1] || current;
      const match = spy.find((x) => x.target === current);
      setActive(match ? match.link : null);
    }

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { onScrollHeader(); updateSpy(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', updateSpy);

    onScrollHeader();
    updateSpy();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
