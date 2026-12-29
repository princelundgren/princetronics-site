import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, Flip);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const cards = [...document.querySelectorAll<HTMLElement>('[data-topics]')];
// Entrances are only for what has not been on screen: nothing already painted is hidden again.
const isBelowWindow = (element: Element) => element.getBoundingClientRect().top > window.innerHeight;
let cardEntrances: ScrollTrigger[] = [];

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const waiting = cards.filter(isBelowWindow);
  gsap.set(waiting, { y: 44, opacity: 0 });
  cardEntrances = ScrollTrigger.batch(waiting, {
    start: 'clamp(top 95%)',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out', overwrite: true }),
  });

  const about = document.querySelector('[data-about]');
  if (about && isBelowWindow(about)) {
    gsap.from(about.children, {
      y: 40,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: { trigger: about, start: 'clamp(top 85%)', once: true },
    });
  }
});

const filters = document.querySelector<HTMLElement>('[data-filters]');
if (filters) {
  const buttons = [...filters.querySelectorAll('button')];
  const which = document.querySelector('[data-which]')!;
  const count = document.querySelector('[data-count]')!;

  const show = (pressed: HTMLButtonElement) => {
    const topic = pressed.dataset.filter!;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button === pressed));
    which.textContent = topic === 'all' ? 'All posts' : `${pressed.textContent!.trim()} posts`;

    for (const entrance of cardEntrances) entrance.kill();
    cardEntrances = [];
    gsap.killTweensOf(cards);
    gsap.set(cards, { clearProps: 'transform,opacity' });

    const before = Flip.getState(cards);
    for (const card of cards) card.hidden = topic !== 'all' && !card.dataset.topics!.split(' ').includes(topic);
    const shown = cards.filter((card) => !card.hidden);
    for (const card of cards) card.classList.toggle('wide', shown.indexOf(card) === 0 || shown.indexOf(card) === 1);
    count.textContent = String(shown.length);

    if (!reducedMotion.matches) {
      Flip.from(before, {
        duration: 0.55,
        ease: 'power3.inOut',
        scale: true,
        onEnter: (entered) =>
          gsap.fromTo(entered, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4, delay: 0.12 }),
      });
    }
    ScrollTrigger.refresh();
  };

  for (const button of buttons) button.addEventListener('click', () => show(button));
  filters.hidden = false;
}

// The dots beside the tour: they mark the stop in view and glide to the one pressed.
for (const dot of document.querySelectorAll<HTMLAnchorElement>('[data-rail] a')) {
  const stop = document.querySelector<HTMLElement>(dot.hash)!;
  ScrollTrigger.create({
    trigger: stop,
    start: 'top center',
    end: 'bottom center',
    onToggle: ({ isActive }) =>
      isActive ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current'),
  });
  dot.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    stop.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    stop.focus({ preventScroll: true });
    history.replaceState(null, '', dot.hash);
  });
}
