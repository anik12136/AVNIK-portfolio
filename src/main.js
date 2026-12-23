import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { applyLang, getLang, t } from './i18n.js';
import { WHATSAPP, WEB3FORMS_KEY, WORK, SERVICES } from './config.js';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);

/* ---------- Cards ---------- */
function makeCard(item, extraClass = '') {
  const el = document.createElement('figure');
  el.className = `card ${extraClass}`.trim();
  el.style.setProperty('--h', item.hue);
  const media = item.thumb
    ? `<img class="card__img" src="${item.thumb}" alt="" loading="lazy" />`
    : `<div class="card__art"><span class="card__play"></span></div>`;
  el.innerHTML = `${media}
    ${item.thumb ? '' : '<span class="card__tag" data-i18n="card.sample"></span>'}
    <figcaption class="card__label"><span data-en="${item.en}" data-bn="${item.bn}">${item.en}</span><small>${item.len}</small></figcaption>`;
  return el;
}

/* ---------- Services (built from SERVICES in config.js) ---------- */
const ICONS = {
  megaphone: 'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a3 3 0 0 1 0 6M18 6a7 7 0 0 1 0 12',
  film: 'M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 8l2-4h14l-2 4M10 4L8 8M15 4l-2 4M10 11.5v5l4.5-2.5z',
  layout: 'M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 9h18M7 13h6M7 16h4M15 13h3v4h-3z',
  camera: 'M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7',
  palette: 'M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 2-1.5H17a4 4 0 0 0 4-4c0-4.4-4-8.5-9-8.5zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01',
  code: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14',
  chart: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',
  sparkles: 'M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8zM19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8z',
  phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M5 12h14M13 6l6 6-6 6',
};
const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name] || ICONS.sparkles}"/></svg>`;
const esc = (str) => String(str).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

function renderServices(lang) {
  const grid = document.getElementById('servicesGrid');
  const cards = SERVICES.map((sv) => {
    const tx = sv[lang] || sv.en;
    return `<article class="svc" style="--a:${sv.hue}">
      ${icon(sv.icon, 'svc__mark')}
      <div class="svc__icon">${icon(sv.icon)}</div>
      <h3 class="svc__title">${esc(tx.title)}</h3>
      <p class="svc__desc">${esc(tx.desc)}</p>
      <ul class="svc__tags">${(tx.items || []).map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
      <a class="svc__cta" href="#contact" data-service="${esc(sv.en.title)}">${esc(t('services.ask', lang))}${icon('arrow')}</a>
    </article>`;
  });
  cards.push(`<article class="svc svc--more" style="--a:262">
      <div class="svc__icon">${icon('plus')}</div>
      <h3 class="svc__title">${esc(t('services.more.t', lang))}</h3>
      <p class="svc__desc">${esc(t('services.more.d', lang))}</p>
      <a class="svc__cta" href="#contact" data-service="Not sure yet">${esc(t('services.more.cta', lang))}${icon('arrow')}</a>
    </article>`);
  grid.innerHTML = cards.join('');

  /* Contact form options: one chip per service, plus "Not sure yet". Ticks survive a language switch. */
  const chips = document.getElementById('serviceChips');
  const picked = new Set([...chips.querySelectorAll('input:checked')].map((i) => i.value));
  const opts = SERVICES.map((sv) => ({ value: sv.en.title, label: (sv[lang] || sv.en).title }));
  opts.push({ value: 'Not sure yet', label: t('form.unsure', lang) });
  chips.innerHTML = opts.map((o) => `<label class="chip"><input type="checkbox" name="service" value="${esc(o.value)}"${picked.has(o.value) ? ' checked' : ''} /><span>${esc(o.label)}</span></label>`).join('');
}


/* Card light follows the cursor */
document.getElementById('servicesGrid').addEventListener('pointermove', (e) => {
  const card = e.target.closest('.svc');
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${e.clientX - r.left}px`);
  card.style.setProperty('--my', `${e.clientY - r.top}px`);
});
/* "Ask about this service": remember it for the message, then go to the form */
document.getElementById('servicesGrid').addEventListener('click', (e) => {
  const cta = e.target.closest('.svc__cta');
  if (!cta) return;
  e.preventDefault();
  const chip = [...document.querySelectorAll('#serviceChips input')].find((i) => i.value === cta.dataset.service);
  if (chip) chip.checked = true;
  const contact = document.getElementById('contact');
  if (lenisRef) lenisRef.scrollTo(contact, { offset: -20, duration: 1.4, easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) }); else contact.scrollIntoView({ behavior: 'smooth' });
});

/* ---------- Work video player ---------- */
const player = document.getElementById('player');
const playerVideo = document.getElementById('playerVideo');
const playerTitle = document.getElementById('playerTitle');
let lenisRef = null;
function openPlayer(item) {
  const lang = document.documentElement.lang;
  playerTitle.textContent = item[lang] || item.en;
  playerVideo.src = item.video;
  if (item.thumb) playerVideo.poster = item.thumb; else playerVideo.removeAttribute('poster');
  player.showModal();
  lenisRef?.stop();
  playerVideo.muted = false;
  // If the browser blocks sound, play muted; the visitor can unmute from the controls
  playerVideo.play().catch(() => { playerVideo.muted = true; playerVideo.play().catch(() => {}); });
}
function closePlayer() {
  if (player.open) player.close();
}
player.addEventListener('close', () => {
  playerVideo.pause();
  playerVideo.removeAttribute('src');
  playerVideo.load();
  lenisRef?.start();
});
document.getElementById('playerClose').addEventListener('click', closePlayer);
/* Click on the dark backdrop (outside the video box) closes it */
player.addEventListener('click', (e) => { if (e.target === player) closePlayer(); });

function refreshCardLabels(lang) {
  document.querySelectorAll('.card__label span[data-en]').forEach((s) => {
    s.textContent = s.dataset[lang];
  });
  document.querySelectorAll('.card--playable').forEach((c) => {
    const name = c.querySelector('.card__label span').textContent;
    c.setAttribute('aria-label', `${t('player.play', lang)}: ${name}`);
  });
}

const heroDeck = $('#heroDeck');
const heroPick = [2, 0];
const heroCards = heroPick.map((i) => heroDeck.appendChild(makeCard(WORK[i])));

const stage = $('#wheelStage');
const wheelItems = WORK.slice(0, 6);
const wheelCards = wheelItems.map((w) => stage.appendChild(makeCard(w, 'card--wheel')));

/* Wheel cards open their video in the player */
wheelCards.forEach((card, i) => {
  if (!wheelItems[i].video) return;
  card.classList.add('card--playable');
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  const open = () => openPlayer(wheelItems[i]);
  card.addEventListener('click', open);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
});

/* Hover / keyboard focus: the card grows smoothly in place.
   GSAP owns each card's transform (position on the wheel), so the zoom is a GSAP scale tween, not CSS. */
const liftDur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.5;
wheelCards.forEach((card) => {
  let base = 1;
  const lift = () => {
    if (card.classList.contains('is-lift')) return;
    base = gsap.getProperty(card, 'scale');
    card.classList.add('is-lift');
    gsap.to(card, { scale: base * 1.12, duration: liftDur, ease: 'power3.out', overwrite: false });
  };
  const drop = () => {
    if (!card.classList.contains('is-lift')) return;
    card.classList.remove('is-lift');
    gsap.to(card, { scale: base, duration: liftDur, ease: 'power3.out', overwrite: false });
  };
  card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') lift(); });
  card.addEventListener('pointerleave', drop);
  card.addEventListener('focus', () => { if (card.matches(':focus-visible')) lift(); });
  card.addEventListener('blur', drop);
});

const floatWrap = $('#statementFloat');
const floatCards = [4, 3, 5, 7, 1].map((i, n) => floatWrap.appendChild(makeCard(WORK[i], `card--float f${n}`)));

/* ---------- Language ---------- */
let lang = getLang();
function setLang(next) {
  lang = next;
  applyLang(lang);
  renderServices(lang);
  refreshCardLabels(lang);
  splitStatement();
  ScrollTrigger.refresh();
}
$('#langToggle').addEventListener('click', () => setLang(lang === 'en' ? 'bn' : 'en'));

/* ---------- WhatsApp buttons ---------- */
const toast = document.createElement('div');
toast.className = 'toast';
toast.setAttribute('role', 'status');
document.body.appendChild(toast);
let toastTimer;
document.querySelectorAll('.js-wa').forEach((a) => {
  if (WHATSAPP) {
    a.href = `https://wa.me/${WHATSAPP}`;
    a.target = '_blank';
    a.rel = 'noopener';
  } else {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      toast.textContent = t('wa.demo', lang);
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
    });
  }
});

/* ---------- Statement word split ---------- */
const statement = $('#statementText');
let words = [];
function splitStatement() {
  const text = t('statement', lang);
  statement.setAttribute('aria-label', text);
  statement.innerHTML = text
    .split(' ')
    .map((w) => `<span class="w" aria-hidden="true">${w}</span>`)
    .join(' ');
  words = [...statement.querySelectorAll('.w')];
  if (reduceMotion) words.forEach((w) => w.classList.add('on'));
}

setLang(lang);

/* ---------- Geometry for the wheel ---------- */
function geo() {
  const h = wheelCards[0].offsetHeight;
  const w = wheelCards[0].offsetWidth;
  // Far enough out that neighbouring cards never touch at their inner corners
  return { w, h, ring: w * 1.55 };
}
const n = wheelCards.length;
const stackPos = (i) => ({ x: (i - n / 2) * 3, y: 40 - i * 2, rotation: (i - n / 2) * 2.5, scale: 0.92 });
const fanPos = (i) => {
  const { ring } = geo();
  const a = (-62 + (124 / (n - 1)) * i) * (Math.PI / 180);
  const r = ring * 1.35;
  return { x: r * Math.sin(a), y: r * 0.95 - r * Math.cos(a), rotation: (a * 180) / Math.PI, scale: 0.95 };
};
const ringPos = (i) => {
  const { ring } = geo();
  const a = ((360 / n) * i) * (Math.PI / 180);
  return { x: ring * Math.sin(a), y: -ring * Math.cos(a), rotation: (a * 180) / Math.PI, scale: 1 };
};

/* ---------- Reduced motion: static final layout ---------- */
if (reduceMotion) {
  const place = () => wheelCards.forEach((c, i) => gsap.set(c, ringPos(i)));
  place();
  window.addEventListener('resize', place);
  gsap.set('.wheel__hub', { scale: 1, opacity: 1 });
  document.documentElement.classList.add('static');
  $('#processBody').style.setProperty('--p', 1);
  document.querySelectorAll('.step').forEach((st) => st.classList.add('on'));
} else {
  /* ---------- Smooth scroll ---------- */
  const lenis = new Lenis({ lerp: 0.1 });
  lenisRef = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2 || a.classList.contains('js-wa') || a.classList.contains('svc__cta')) return;
      const target = id === '#top' ? 0 : document.querySelector(id); // #top is the fixed nav, so go to 0
      if (target === null) return;
      e.preventDefault();
      // Eased glide: longer jumps take a little longer (0.9s to 1.8s), never a sudden jump
      const to = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY;
      const distance = Math.abs(to - window.scrollY);
      lenis.scrollTo(target, {
        offset: target === 0 ? 0 : -20,
        duration: Math.min(1.8, Math.max(0.9, distance / 3000)),
        easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
      });
    });
  });

  /* ---------- Page load: the one orchestrated moment ---------- */
  const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
  intro
    .from('.hero__title .line > span', { yPercent: 110, duration: 1.1, stagger: 0.12 })
    .from('#heroFrame', { y: 90, scale: 0.9, opacity: 0, duration: 1.2 }, 0.15)
    .from(heroCards, { y: 160, opacity: 0, duration: 1, stagger: 0.12, ease: 'back.out(1.3)' }, 0.45)
    .from('.hero__facts li, .hero__sub, .hero__cta', { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, 0.6)
    .from('.nav', { opacity: 0, y: -20, duration: 0.8 }, 0.2);

  /* Hero video and cards drift as you leave the hero */
  gsap.to('#heroMedia', {
    yPercent: 30, rotation: -6, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  /* Drip grows down into the light section */
  gsap.fromTo('#drip', { scaleY: 0.45 }, {
    scaleY: 1.6, ease: 'none', transformOrigin: '50% 0%',
    scrollTrigger: { trigger: '.wheel', start: 'top bottom', end: 'top top', scrub: true },
  });

  /* Wheel: stack -> fan -> ring, pinned */
  wheelCards.forEach((c, i) => gsap.set(c, stackPos(i)));
  gsap.set('.wheel__hub', { scale: 0, opacity: 0 });
  const wheelTl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      // shorter on phones, so the wheel finishes without a long empty scroll
      trigger: '.wheel', start: 'top top', end: () => (innerWidth <= 560 ? '+=160%' : '+=220%'), scrub: 0.8, pin: '.wheel__pin',
      invalidateOnRefresh: true,
    },
  });
  // On phones the title is already on screen when the section arrives; on wider screens it rises in
  if (!matchMedia('(max-width: 560px)').matches) {
    wheelTl
      .from('.wheel__title', { yPercent: 60, opacity: 0, duration: 0.5 })
      .from('.wheel__side', { opacity: 0, duration: 0.4 }, '<');
  }
  wheelTl
    .to(wheelCards, { x: (i) => fanPos(i).x, y: (i) => fanPos(i).y, rotation: (i) => fanPos(i).rotation, scale: 0.95, duration: 1, stagger: 0.03 })
    .to(wheelCards, { x: (i) => ringPos(i).x, y: (i) => ringPos(i).y, rotation: (i) => ringPos(i).rotation, scale: 1, duration: 1.2, stagger: 0.03 })
    .to('.wheel__hub', { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }, '-=0.5')
    .to(stage, { rotation: 22, duration: 1, ease: 'none' })
    .to('.wheel__hub', { rotation: -22, duration: 1, ease: 'none' }, '<')
    .from('.wheel__note', { opacity: 0, duration: 0.3 }, '<');

  /* Compare: rows light up in turn, mark turns */
  const rows = [...document.querySelectorAll('#compareRows tr')];
  ScrollTrigger.create({
    trigger: '.compare', start: 'top 60%', end: 'bottom 60%',
    onUpdate: (self) => {
      const active = Math.min(rows.length - 1, Math.floor(self.progress * rows.length));
      rows.forEach((r, i) => r.classList.toggle('active', i === active));
    },
  });
  gsap.fromTo('#compareMark', { rotationY: -35, rotation: -12, y: 40 }, {
    rotationY: 35, rotation: 10, y: -40, ease: 'none',
    scrollTrigger: { trigger: '.compare', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  /* Statement: words fill in as you scroll, cards float past */
  const stTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.statement', start: 'top top', end: '+=160%', scrub: 0.5, pin: '.statement__pin',
      onUpdate: (self) => {
        const lit = Math.round(self.progress * 1.15 * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < lit));
      },
    },
  });
  floatCards.forEach((c, i) => {
    stTl.fromTo(c, { y: 320 + i * 60, rotation: i % 2 ? 8 : -8 }, { y: -380 - i * 40, rotation: i % 2 ? -6 : 6, ease: 'none', duration: 1 }, 0);
  });

  /* Process: a line runs through the steps; each step lights up as the line reaches it */
  const procBody = $('#processBody');
  const steps = [...document.querySelectorAll('.step')];
  const paintProcess = (p) => {
    procBody.style.setProperty('--p', p.toFixed(4));
    steps.forEach((st, i) => st.classList.toggle('on', p >= (i / steps.length) + 0.02));
  };
  const mm = gsap.matchMedia();
  mm.add('(min-width: 961px)', () => {
    ScrollTrigger.create({
      trigger: '.process__pin', start: 'top top', end: '+=140%', pin: true, scrub: true,
      onUpdate: (self) => paintProcess(Math.min(1, self.progress * 1.1)),
    });
  });
  mm.add('(max-width: 960px)', () => {
    ScrollTrigger.create({
      trigger: procBody, start: 'top 75%', end: 'bottom 55%', scrub: true,
      onUpdate: (self) => paintProcess(self.progress),
    });
  });

  /* Service cards rise in together when the grid comes into view */
  gsap.from('#servicesGrid .svc', {
    y: 60, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: '#servicesGrid', start: 'top 80%' },
  });

  /* Section titles reveal on entry (one simple pattern, used for headings only) */
  gsap.utils.toArray('.h2').forEach((h) => {
    gsap.from(h, { yPercent: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
}

/* ---------- Hero intro video ----------
   Silent background loop: always muted, not clickable, no controls. */
const heroVideo = $('#heroVideo');
heroVideo.muted = true;
if (!reduceMotion) heroVideo.play().catch(() => {}); else heroVideo.removeAttribute('autoplay');
/* Pause the muted loop while it is off screen, to save battery and data */
new IntersectionObserver(([entry]) => {
  if (reduceMotion) return;
  if (entry.isIntersecting) heroVideo.play().catch(() => {}); else heroVideo.pause();
}).observe(heroVideo);

/* ---------- Contact form ----------
   Sent through Web3Forms straight to avnikdigital@gmail.com (key in config.js).
   Without a key it opens the visitor's WhatsApp or email app with the message filled in. */
const form = $('#contactForm');
const status = $('#formStatus');
function showErr(input, key) {
  const err = $(`#${input.id}-err`);
  input.setAttribute('aria-invalid', key ? 'true' : 'false');
  if (key) input.setAttribute('aria-describedby', err.id); else input.removeAttribute('aria-describedby');
  err.dataset.err = key || err.dataset.err;
  err.textContent = key ? t(key, lang) : '';
  err.classList.toggle('show', Boolean(key));
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = form.elements;
  const name = f.name.value.trim();
  const email = f.email.value.trim();
  const phone = f.phone.value.trim();
  const message = f.message.value.trim();
  const services = [...form.querySelectorAll('input[name="service"]:checked')].map((i) => i.value);
  showErr(f.name, name ? '' : 'form.err.name');
  showErr(f.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'form.err.email');
  showErr(f.phone, phone.replace(/\D/g, '').length >= 7 ? '' : 'form.err.phone');
  showErr(f.message, message ? '' : 'form.err.msg');
  const firstBad = form.querySelector('[aria-invalid="true"]');
  if (firstBad) { firstBad.focus(); status.textContent = ''; return; }

  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone/WhatsApp: ${phone}`,
    services.length && `Needs: ${services.join(', ')}`,
    '',
    message,
  ].filter((line) => line !== 0).join('\n');

  status.classList.remove('ok', 'bad');
  if (WEB3FORMS_KEY) {
    if (form.elements.botcheck.checked) return; // honeypot: only bots tick the hidden box
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = t('form.sending', lang);
    status.textContent = '';
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `New enquiry from ${name} (AVNIK website)`,
          from_name: 'AVNIK Solution website',
          replyto: email,
          name, email, phone,
          services: services.join(', ') || '-',
          message,
          language: lang,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || res.status);
      form.reset();
      status.textContent = t('form.ok.sent', lang);
      status.classList.add('ok');
    } catch (err) {
      status.textContent = t('form.err.send', lang);
      status.classList.add('bad');
    } finally {
      btn.disabled = false;
      btn.textContent = t('form.send', lang);
    }
    return;
  }
  if (WHATSAPP) {
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
    status.textContent = t('form.ok.wa', lang);
  } else {
    const subject = `Project enquiry from ${name}`;
    window.location.href = `mailto:avnikdigital@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = t('form.ok.mail', lang);
  }
  status.classList.add('ok');
});
['name', 'email', 'phone', 'message'].forEach((n) => {
  const input = form.elements[n];
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') showErr(input, '');
  });
});

/* Nav: the link of the section on screen gets the glass pill */
const navLinks = [...document.querySelectorAll('.nav__links a')];
const navPill = $('.nav__pill');
const navSections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
let navCurrent = null;
function placePill() {
  const link = navLinks.find((a) => a.hash === `#${navCurrent}`);
  if (!link) { navPill.classList.remove('on'); return; }
  const appearing = !navPill.classList.contains('on');
  if (appearing) navPill.classList.add('snap'); // first show: fade in at the link, don't slide from the left edge
  navPill.style.setProperty('--x', `${link.offsetLeft}px`);
  navPill.style.setProperty('--w', `${link.offsetWidth}px`);
  if (appearing) { void navPill.offsetWidth; navPill.classList.remove('snap'); navPill.classList.add('on'); }
}
function updateActiveNav() {
  const line = innerHeight * 0.45;
  const hit = navSections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= line && r.bottom > line; });
  const id = hit ? hit.id : null;
  if (id === navCurrent) return;
  navCurrent = id;
  navLinks.forEach((a) => (a.hash === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  placePill();
}
let navTick = false;
window.addEventListener('scroll', () => {
  if (navTick) return;
  navTick = true;
  requestAnimationFrame(() => { navTick = false; updateActiveNav(); });
}, { passive: true });
// link widths change with the language, the web font and the window size
new ResizeObserver(placePill).observe($('.nav__links'));
navLinks.forEach((a) => new ResizeObserver(placePill).observe(a));
updateActiveNav();
// Below 961px the links leave the top bar and become a tab bar at the bottom of the screen.
// The element is moved out of the header because the header's blur/transform would trap a fixed child.
const navLinksEl = $('.nav__links');
const navActionsEl = $('.nav__actions');
const dockQuery = matchMedia('(max-width: 960px)');
function dockNav() {
  if (dockQuery.matches) { document.body.appendChild(navLinksEl); navLinksEl.classList.add('dock'); }
  else { navActionsEl.before(navLinksEl); navLinksEl.classList.remove('dock'); }
  placePill();
}
dockQuery.addEventListener('change', dockNav);
dockNav();

/* Nav turns solid after the hero */
ScrollTrigger.create({
  trigger: '.hero', start: 'bottom top+=80',
  onEnter: () => $('.nav').classList.add('solid'),
  onLeaveBack: () => $('.nav').classList.remove('solid'),
});
