// Настройки студии — меняются здесь
const PHONE_WA = '79092226600';

(() => {
  const body = document.body;
  const intro = document.getElementById('intro');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- заставка ---------- */
  document.querySelectorAll('.intro__word span').forEach((s, i) => {
    s.style.animationDelay = (2.35 + i * 0.09) + 's';
  });
  const dust = document.getElementById('dust');
  for (let i = 0; i < 16; i++) {
    const d = document.createElement('i');
    d.style.left = Math.random() * 100 + '%';
    d.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    d.style.animationDuration = (5 + Math.random() * 6) + 's';
    d.style.animationDelay = (Math.random() * 5) + 's';
    const sz = 1 + Math.random() * 2.5;
    d.style.width = d.style.height = sz + 'px';
    dust.appendChild(d);
  }

  let done = false;
  const finish = () => {
    if (done) return; done = true;
    intro.classList.add('is-out');
    body.classList.remove('is-loading');
    setTimeout(revealVisible, 250);
    setTimeout(() => intro.classList.add('is-gone'), 1400);
    try { sessionStorage.setItem('ls-intro', '1'); } catch (e) {}
  };
  let seen = false;
  try { seen = sessionStorage.getItem('ls-intro') === '1'; } catch (e) {}
  if (reduce || seen) {
    intro.classList.add('is-gone'); done = true; body.classList.remove('is-loading');
  } else {
    // конец — через 0.8 с после последнего шага анимации (а не от загрузки скрипта)
    document.querySelector('.intro__sub').addEventListener('animationend', () => setTimeout(finish, 800));
    setTimeout(finish, 9000);
    document.getElementById('skip').addEventListener('click', finish);
    intro.addEventListener('click', finish);
    addEventListener('keydown', finish, { once: true });
  }

  /* ---------- шапка и меню ---------- */
  const header = document.getElementById('header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- появление при прокрутке ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !body.classList.contains('is-loading')) {
        e.target.classList.add('is-in'); io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  const items = document.querySelectorAll('.reveal');
  items.forEach(el => {
    // лёгкая задержка для соседей в одной группе
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.transitionDelay = Math.min(sib.indexOf(el), 5) * 0.08 + 's';
    io.observe(el);
  });
  function revealVisible() {
    items.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) { el.classList.add('is-in'); io.unobserve(el); }
    });
  }
  if (done) revealVisible();

  /* ---------- параллакс фона цитаты ---------- */
  const moodBg = document.querySelector('.mood__bg');
  if (moodBg && !reduce) {
    let ticking = false;
    const par = () => {
      ticking = false;
      const r = moodBg.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      moodBg.style.transform = `translate3d(0,${((r.top + r.height / 2 - innerHeight / 2) * -0.15).toFixed(1)}px,0)`;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true });
    par();
  }

  /* ---------- галерея ---------- */
  const lb = document.getElementById('lightbox');
  const lbImg = lb.querySelector('img');
  document.querySelectorAll('.g').forEach(g => g.addEventListener('click', () => {
    lbImg.src = g.dataset.src; lbImg.alt = g.querySelector('img').alt; lb.hidden = false;
  }));
  lb.addEventListener('click', () => { lb.hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

  /* ---------- запись в WhatsApp ---------- */
  document.getElementById('form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const name = f.name.value.trim();
    if (!name) { f.name.classList.add('is-error'); f.name.focus(); return; }
    f.name.classList.remove('is-error');
    let msg = `Здравствуйте! Меня зовут ${name}. Хочу записаться: ${f.dir.value}.`;
    if (f.time.value.trim()) msg += ` Удобное время: ${f.time.value.trim()}.`;
    window.open(`https://wa.me/${PHONE_WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
