import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { applyLang, getLang, t } from './i18n.js';
import { WHATSAPP, WORK } from './config.js';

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
  const video = item.video
    ? `<video class="card__video" src="${item.video}" muted loop playsinline preload="none"></video>`
    : '';
  el.innerHTML = `${media}${video}
    ${item.thumb ? '' : '<span class="card__tag" data-i18n="card.sample"></span>'}
    <figcaption class="card__label"><span data-en="${item.en}" data-bn="${item.bn}">${item.en}</span><small>${item.len}</small></figcaption>`;
  if (item.video) {
    const v = el.querySelector('video');
    el.addEventListener('mouseenter', () => v.play().catch(() => {}));
    el.addEventListener('mouseleave', () => v.pause());
  }
  return el;
}

function refreshCardLabels(lang) {
  document.querySelectorAll('.card__label span[data-en]').forEach((s) => {
    s.textContent = s.dataset[lang];
  });
}

const heroDeck = $('#heroDeck');
const heroPick = [2, 0];
const heroCards = heroPick.map((i) => heroDeck.appendChild(makeCard(WORK[i])));

const stage = $('#wheelStage');
const wheelCards = WORK.slice(0, 6).map((w) => stage.appendChild(makeCard(w, 'card--wheel')));

const floatWrap = $('#statementFloat');
const floatCards = [4, 3, 5, 7, 1].map((i, n) => floatWrap.appendChild(makeCard(WORK[i], `card--float f${n}`)));

/* ---------- Language ---------- */
let lang = getLang();
function setLang(next) {
  lang = next;
  applyLang(lang);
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
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2 || a.classList.contains('js-wa')) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -20 });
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
      trigger: '.wheel', start: 'top top', end: '+=220%', scrub: 0.8, pin: '.wheel__pin',
      invalidateOnRefresh: true,
    },
  });
  wheelTl
    .from('.wheel__title', { yPercent: 60, opacity: 0, duration: 0.5 })
    .from('.wheel__side', { opacity: 0, duration: 0.4 }, '<')
    .to(wheelCards, { x: (i) => fanPos(i).x, y: (i) => fanPos(i).y, rotation: (i) => fanPos(i).rotation, scale: 0.95, duration: 1, stagger: 0.03 })
    .to(wheelCards, { x: (i) => ringPos(i).x, y: (i) => ringPos(i).y, rotation: (i) => ringPos(i).rotation, scale: 1, duration: 1.2, stagger: 0.03 })
    .to('.wheel__title', { scale: () => (window.innerWidth < 700 ? 0.9 : 0.62), transformOrigin: '50% 0%', duration: 1 }, '<')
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

  /* Section titles reveal on entry (one simple pattern, used for headings only) */
  gsap.utils.toArray('.h2').forEach((h) => {
    gsap.from(h, { yPercent: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
}

/* ---------- Hero intro video ----------
   Plays muted on a loop. The button restarts it with sound, full screen where the browser allows. */
const heroVideo = $('#heroVideo');
const heroSound = $('#heroSound');
if (!reduceMotion) heroVideo.play().catch(() => {});
const isFull = () => document.fullscreenElement || document.webkitFullscreenElement;
heroSound.addEventListener('click', () => {
  heroVideo.currentTime = 0;
  heroVideo.muted = false;
  // If the browser refuses sound, keep the loop going muted rather than freezing it
  heroVideo.play().catch(() => { heroVideo.muted = true; heroVideo.play().catch(() => {}); });
  if (heroVideo.requestFullscreen) heroVideo.requestFullscreen().catch(() => {});
  else if (heroVideo.webkitEnterFullscreen) heroVideo.webkitEnterFullscreen();
});
const backToMuted = () => {
  if (isFull()) return;
  heroVideo.muted = true;
  if (reduceMotion) heroVideo.pause(); else heroVideo.play().catch(() => {});
};
document.addEventListener('fullscreenchange', backToMuted);
document.addEventListener('webkitfullscreenchange', backToMuted);
heroVideo.addEventListener('webkitendfullscreen', backToMuted);
/* Pause the muted loop while it is off screen, to save battery and data */
new IntersectionObserver(([entry]) => {
  if (!heroVideo.muted || reduceMotion) return;
  if (entry.isIntersecting) heroVideo.play().catch(() => {}); else heroVideo.pause();
}).observe(heroVideo);

/* ---------- Contact form ----------
   No server yet: the form opens the visitor's WhatsApp (if a number is set in config.js)
   or their email app, with everything they typed already filled in. */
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
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = form.elements;
  const name = f.name.value.trim();
  const email = f.email.value.trim();
  const phone = f.phone.value.trim();
  const msg = f.message.value.trim();
  const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const contactOk = (email && emailOk) || phone.replace(/\D/g, '').length >= 7;
  showErr(f.name, name ? '' : 'form.err.name');
  showErr(f.email, contactOk ? '' : 'form.err.contact');
  showErr(f.message, msg ? '' : 'form.err.msg');
  const firstBad = form.querySelector('[aria-invalid="true"]');
  if (firstBad) { firstBad.focus(); status.textContent = ''; return; }

  const services = [...form.querySelectorAll('input[name="service"]:checked')].map((c) => c.value).join(', ');
  const body = [
    `Name: ${name}`,
    f.brand.value.trim() && `Brand: ${f.brand.value.trim()}`,
    email && `Email: ${email}`,
    phone && `Phone: ${phone}`,
    services && `Needs: ${services}`,
    f.budget.value && `Budget: ${f.budget.value}`,
  ].filter(Boolean).join('\n') + `\n\n${msg}`;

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
  form.elements[n].addEventListener('input', () => {
    const input = n === 'phone' ? form.elements.email : form.elements[n];
    if (input.getAttribute('aria-invalid') === 'true') showErr(input, '');
  });
});

/* Nav turns solid after the hero */
ScrollTrigger.create({
  trigger: '.hero', start: 'bottom top+=80',
  onEnter: () => $('.nav').classList.add('solid'),
  onLeaveBack: () => $('.nav').classList.remove('solid'),
});
