/* Gvstang, shared behaviour. Every block is skipped when its markup is absent. */
(() => {
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pad = (n, w = 2) => String(n).padStart(w, '0');

  /* ---------- menu ---------- */
  const siteNav = $('site-nav'), nav = $('nav'), toggle = $('toggle'), panel = $('panel');
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  let hideTimer = 0;

  function openMenu() {
    clearTimeout(hideTimer);
    panel.hidden = false;
    void panel.offsetHeight;            // start the transition from the closed state
    panel.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
  }
  function closeMenu(returnFocus) {
    if (!isOpen()) return;
    panel.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    if (returnFocus) toggle.focus();
    hideTimer = setTimeout(() => { panel.hidden = true; }, calm.matches ? 0 : 150);
  }

  if (siteNav && nav && toggle && panel) {
    toggle.addEventListener('click', () => (isOpen() ? closeMenu(true) : openMenu()));
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) closeMenu(true); });
    document.addEventListener('pointerdown', (e) => { if (!nav.contains(e.target)) closeMenu(false); });
    nav.addEventListener('focusout', (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) closeMenu(false); });

    // The bar steps aside while you read down, and returns as soon as you scroll up or tab to it.
    let last = scrollY;
    addEventListener('scroll', () => {
      const y = Math.max(0, scrollY);
      if (Math.abs(y - last) < 6) return;
      siteNav.classList.toggle('is-tucked', y > last && y > 120 && !isOpen());
      last = y;
    }, { passive: true });
    nav.addEventListener('focusin', () => siteNav.classList.remove('is-tucked'));
  }

  /* ---------- keyword shuffle ---------- */
  const WORDS = ['async', 'await', 'function', 'const', 'let', 'var', 'if', 'else', 'return', 'import',
    'from', 'export', 'class', 'extends', 'super', 'this', 'new', 'try', 'catch', 'finally'];
  const KEY = 'gv:keyword';
  const keywords = [...document.querySelectorAll('[data-keyword-text]')];
  if (keywords.length) {
    const write = (word) => keywords.forEach((el) => { el.textContent = word; });
    try {
      const stored = sessionStorage.getItem(KEY);
      if (WORDS.includes(stored)) write(stored);
    } catch { /* storage is blocked: the word just resets per page */ }
    document.querySelectorAll('[data-keyword]').forEach((button) => button.addEventListener('click', () => {
      const options = WORDS.filter((word) => word !== keywords[0].textContent);
      const next = options[Math.floor(Math.random() * options.length)];
      write(next);
      try { sessionStorage.setItem(KEY, next); } catch { /* same as above */ }
    }));
  }

  /* ---------- clock, always Malang time ---------- */
  const time = $('time');
  if (time) {
    const format = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
    const tick = () => {
      const text = format.format(new Date());
      time.textContent = text;
      time.dateTime = `${text}+07:00`;
      setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    tick();
  }

  /* ---------- reticle ---------- */
  const frame = $('frame'), reticle = $('reticle'), readout = $('readout');
  if (frame && reticle && readout && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const rx = reticle.querySelector('.rx'), ry = reticle.querySelector('.ry');
    let x = 0, y = 0, queued = false;
    const draw = () => {
      queued = false;
      rx.style.transform = `translateX(${x}px)`;
      ry.style.transform = `translateY(${y}px)`;
      readout.textContent = `[ X ${pad(x, 4)} / Y ${pad(y, 4)} ]`;
    };
    frame.addEventListener('pointermove', (e) => {
      const box = frame.getBoundingClientRect();
      x = Math.max(0, Math.round(e.clientX - box.left));
      y = Math.max(0, Math.round(e.clientY - box.top));
      reticle.classList.add('is-on');
      if (!queued) { queued = true; requestAnimationFrame(draw); }
    });
    frame.addEventListener('pointerleave', () => reticle.classList.remove('is-on'));
  }

  /* ---------- blog filter ---------- */
  const chips = $('chips'), list = $('posts'), count = $('count');
  if (chips && list && count) {
    const links = [...chips.querySelectorAll('.chip')];
    const rows = [...list.querySelectorAll('.post')];
    const apply = (tag, animate) => {
      const active = links.find((el) => el.dataset.tag === tag) || links[0];
      const shown = rows.filter((row) => {
        const match = !active.dataset.tag || row.dataset.tags.split(' ').includes(active.dataset.tag);
        row.parentElement.hidden = !match;
        return match;
      });
      links.forEach((el) => {
        if (el === active) el.setAttribute('aria-current', 'true');
        else el.removeAttribute('aria-current');
      });
      const total = `${shown.length} ${shown.length === 1 ? 'post' : 'posts'}`;
      count.textContent = active.dataset.tag ? `${total} in ${active.textContent.trim()}` : total;
      if (animate && !calm.matches) {
        shown.forEach((row, n) => row.animate(
          [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
          { duration: 220, delay: n * 40, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' }
        ));
      }
    };
    chips.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      apply(chip.dataset.tag, true);
      try { history.replaceState(null, '', chip.dataset.tag ? `?tag=${chip.dataset.tag}` : location.pathname); } catch { /* the list is already updated */ }
    });
    apply(new URLSearchParams(location.search).get('tag') || '', false);
  }

  /* ---------- table of contents ---------- */
  const tocLinks = [...document.querySelectorAll('.toc a')];
  if (tocLinks.length) {
    const wide = document.querySelector('.toc-wide');
    const compact = document.querySelector('.toc-compact');
    const ids = [...new Set(tocLinks.map((el) => el.hash.slice(1)))];
    const heads = ids.map((id) => $(decodeURIComponent(id))).filter(Boolean);
    let current = null, queued = false;
    const mark = () => {
      queued = false;
      const line = innerHeight * .3;
      let now = null;
      for (const head of heads) {
        if (head.getBoundingClientRect().top > line) break;
        now = head.id;
      }
      if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) now = heads[heads.length - 1].id;
      if (now === current) return;
      current = now;
      tocLinks.forEach((el) => {
        if (now && decodeURIComponent(el.hash.slice(1)) === now) el.setAttribute('aria-current', 'location');
        else el.removeAttribute('aria-current');
      });
      const active = wide && wide.querySelector('[aria-current]');
      if (active && wide.scrollHeight > wide.clientHeight) {
        const a = active.getBoundingClientRect(), b = wide.getBoundingClientRect();
        if (a.top < b.top || a.bottom > b.bottom) wide.scrollTop += a.top - b.top - (wide.clientHeight - a.height) / 2;
      }
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
    if (compact) compact.addEventListener('click', (e) => { if (e.target.closest('a')) compact.open = false; });
  }
})();
