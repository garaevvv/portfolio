'use strict';

/* ===== Год в подвале ===== */
document.getElementById('year').textContent = new Date().getFullYear();

/* ===== Тема (тёмная / светлая) ===== */
const root = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');
const savedTheme = (() => { try { return localStorage.getItem('theme'); } catch (e) { return null; } })();
if (savedTheme) root.setAttribute('data-theme', savedTheme);
const syncThemeIcon = () => { themeBtn.textContent = root.getAttribute('data-theme') === 'light' ? '☀️' : '🌙'; };
syncThemeIcon();
themeBtn.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('theme', next); } catch (e) {}
  syncThemeIcon();
});

/* ===== Мобильное меню ===== */
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  nav.classList.toggle('open');
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  burger.classList.remove('open');
  nav.classList.remove('open');
}));

/* ===== Шапка, прогресс-бар, активный пункт меню ===== */
const header = document.getElementById('header');
const progress = document.querySelector('.progress');
const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...nav.querySelectorAll('a')];
function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 40);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
  let current = '';
  sections.forEach(s => { if (y + 140 >= s.offsetTop) current = s.id; });
  navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ===== Эффект печати ===== */
const phrases = ['Full-stack разработчик', 'Frontend-энтузиаст', 'Создатель ботов', 'Open-source контрибьютор'];
const typingEl = document.getElementById('typing');
let pi = 0, ci = 0, deleting = false;
function type() {
  const word = phrases[pi];
  typingEl.textContent = word.slice(0, ci);
  let delay = deleting ? 40 : 90;
  if (!deleting && ci === word.length) { deleting = true; delay = 1600; }
  else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 400; }
  else { ci += deleting ? -1 : 1; }
  setTimeout(type, delay);
}
type();

/* ===== Появление при прокрутке + счётчики + шкалы навыков ===== */
function animateCount(el) {
  const target = +el.dataset.target;
  const duration = 1600;
  const start = performance.now();
  (function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target);
    if (p < 1) requestAnimationFrame(tick); else el.textContent = target + (target >= 100 ? '+' : '');
  })(start);
}
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    el.classList.add('visible');
    el.querySelectorAll('.count').forEach(animateCount);
    el.querySelectorAll('.bar i').forEach(b => { b.style.width = b.dataset.level + '%'; });
    io.unobserve(el);
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 0.08 + 's';
  io.observe(el);
});

/* ===== Фильтр проектов ===== */
const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('.card');
filters.forEach(btn => btn.addEventListener('click', () => {
  filters.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const f = btn.dataset.filter;
  cards.forEach(card => {
    const show = f === 'all' || card.dataset.category === f;
    card.classList.toggle('hide', !show);
    card.classList.remove('pop');
    if (show) { void card.offsetWidth; card.classList.add('pop'); card.classList.add('visible'); }
  });
}));

/* ===== 3D-наклон карточек ===== */
if (window.matchMedia('(hover: hover)').matches) {
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

/* ===== Свечение за курсором ===== */
const glow = document.querySelector('.cursor-glow');
window.addEventListener('mousemove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });

/* ===== Фон: анимированные частицы ===== */
(function particles() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, pts = [];
  const mouse = { x: -999, y: -999 };
  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const n = Math.min(Math.floor((w * h) / 16000), 110);
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 2 + 0.8
    }));
  }
  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  resize();
  function frame() {
    ctx.clearRect(0, 0, w, h);
    const light = root.getAttribute('data-theme') === 'light';
    const rgb = light ? '90,70,220' : '140,170,255';
    pts.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb},0.7)`;
      ctx.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
        if (d < 120) {
          ctx.strokeStyle = `rgba(${rgb},${0.18 * (1 - d / 120)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (md < 150) {
        ctx.strokeStyle = `rgba(0,212,255,${0.4 * (1 - md / 150)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    });
    requestAnimationFrame(frame);
  }
  frame();
})();

/* ===== Форма: открывает почтовый клиент ===== */
document.getElementById('contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('f-name').value.trim();
  const email = document.getElementById('f-email').value.trim();
  const msg = document.getElementById('f-msg').value.trim();
  const subject = encodeURIComponent('Сообщение с портфолио от ' + name);
  const body = encodeURIComponent(msg + '\n\n— ' + name + ' (' + email + ')');
  window.location.href = `mailto:ivan@example.com?subject=${subject}&body=${body}`;
});
