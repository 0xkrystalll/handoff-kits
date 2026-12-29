// Page motion: starts the 3D scene, reveals text and cards, drives the pinned steps.

import { startScene } from './scene.js';

export function startMotion() {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add(still ? 'still' : 'moving');

  let scene = null;
  try {
    const path = (id) => document.querySelector(`#${id} path`).getAttribute('d');
    scene = startScene($('scene'), { hero: $('hero'), story: $('how'), paths: [path('l-gpt'), path('l-claude')], still });
  } catch (error) {
    console.warn('3D scene is off:', error);
  }
  if (!scene) root.classList.add('flat'); // shows the plain logos instead

  addEventListener('scroll', () => $('top').classList.toggle('solid', scrollY > innerHeight * .7), { passive: true });
  if (still) return;

  /* Headlines come into focus word by word */
  for (const title of document.querySelectorAll('[data-split]')) {
    const words = title.textContent.trim().split(/\s+/);
    title.replaceChildren(...words.flatMap((word, i) => {
      const span = document.createElement('span');
      span.className = 'word';
      span.textContent = word;
      span.style.setProperty('--w', i);
      return i ? [' ', span] : [span];
    }));
  }
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      seen.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-split], [data-in], .card').forEach((node) => seen.observe(node));

  /* Pinned steps */
  const story = $('how'), steps = [...$('steps').children];
  const onScroll = () => {
    const box = story.getBoundingClientRect();
    if (box.top > innerHeight || box.bottom < 0) return;
    const run = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
    $('progress').style.transform = `scaleY(${run})`;
    const now = Math.min(steps.length - 1, Math.floor(run * steps.length));
    steps.forEach((step, i) => { step.classList.toggle('on', i === now); step.classList.toggle('past', i < now); });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Light that follows the pointer on cards, and the ring in the hero */
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  $('grid').addEventListener('pointermove', (event) => {
    const card = event.target.closest('.card');
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', `${event.clientX - box.left}px`);
    card.style.setProperty('--y', `${event.clientY - box.top}px`);
  });
  if (!scene) return;
  const ring = $('ring');
  let x = 0, y = 0, tx = 0, ty = 0, moving = false;
  const step = () => {
    x += (tx - x) * .16; y += (ty - y) * .16;
    ring.style.translate = `${x}px ${y}px`;
    moving = Math.abs(tx - x) + Math.abs(ty - y) > .3;
    if (moving) requestAnimationFrame(step);
  };
  addEventListener('pointermove', (event) => {
    tx = event.clientX; ty = event.clientY;
    const over = event.target instanceof Element ? event.target : null;
    ring.classList.toggle('on', Boolean(over?.closest('.hero, .story')) && !over.closest('a, button'));
    if (!moving) { moving = true; requestAnimationFrame(step); }
  }, { passive: true });
  root.addEventListener('pointerleave', () => ring.classList.remove('on'));
}
