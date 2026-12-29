import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BENCH_PARTS, type PartId } from '../lib/bench-parts';
import { benchLoader } from './load-bench';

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

// The 3D bench over the still picture, where the page's head asked for it.
const workbench = document.querySelector<HTMLElement>('[data-workbench]');
if (workbench && document.documentElement.dataset.bench === 'wanted') startBench(workbench);

function startBench(area: HTMLElement) {
  const canvas = area.querySelector('canvas')!;
  const log = area.querySelector('[data-serial] ol')!;
  const tip = area.querySelector<HTMLElement>('[data-tip]')!;
  const status = area.querySelector('[data-status]')!;
  const buttons = [...area.querySelectorAll<HTMLButtonElement>('button[data-run]')];
  const stops = [...area.querySelectorAll<HTMLElement>('[data-stop]')];
  const claimed = stops.map((stop) => stop.dataset.stop as PartId);
  let entrances: gsap.MatchMedia | undefined;
  let unmark = 0;
  let announcing = 0;
  let audio: AudioContext | undefined;
  // Browsers only let audio start during a press, so call this from one.
  const wakeAudio = () => {
    audio ??= new AudioContext();
    void audio.resume();
    return audio;
  };

  const print = (text: string) => {
    const line = document.createElement('li');
    line.textContent = text;
    log.append(line);
    while (log.children.length > 3) log.firstElementChild!.remove();
    if (!reducedMotion.matches) gsap.from(line, { opacity: 0, x: -8, duration: 0.25 });
  };
  // Lights the part's buttons for a moment.
  const mark = (part: PartId) => {
    const set = (marked?: PartId) => {
      for (const button of buttons) button.classList.toggle('on', button.dataset.run === marked);
    };
    window.clearTimeout(unmark);
    set(part);
    unmark = window.setTimeout(set, 1600);
  };
  const announce = (text: string) => {
    window.clearTimeout(announcing);
    if (status.textContent === text) {
      status.textContent = '';
      announcing = window.setTimeout(() => {
        status.textContent = text;
      }, 100);
    } else {
      status.textContent = text;
    }
  };
  const hover = (part: PartId | null, event?: PointerEvent) => {
    area.style.cursor = part ? 'pointer' : '';
    tip.hidden = !part || !event;
    if (!part || !event) return;
    tip.textContent = BENCH_PARTS.find(({ id }) => id === part)!.button;
    tip.style.transform = `translate(${event.clientX + 16}px, ${event.clientY + 18}px)`;
  };
  const revealNotes = () => {
    entrances = gsap.matchMedia();
    entrances.add('(prefers-reduced-motion: no-preference)', () => {
      for (const stop of stops.filter(isBelowWindow)) {
        gsap.from(stop.querySelector('.note')!.children, {
          y: 36,
          opacity: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: { trigger: stop, start: 'top 45%', toggleActions: 'play none none reverse' },
        });
      }
    });
  };

  const loader = benchLoader(
    async () => {
      const { createBench } = await import('./bench');
      // The board's words are drawn once, in the site's font.
      await document.fonts.ready;
      const bench = createBench(canvas, {
        claimed,
        reduced: reducedMotion.matches,
        onLog: print,
        onResult: announce,
        audio: wakeAudio,
        onPick: (part) => {
          tip.hidden = true;
          mark(part);
        },
        onHover: hover,
        onLost: () => loader.lost(),
      });
      try {
        bench.startTour(stops);
      } catch (error) {
        bench.dispose();
        throw error;
      }
      return bench;
    },
    (state) => {
      document.documentElement.dataset.bench = state;
      entrances?.revert();
      tip.hidden = true;
      area.style.cursor = '';
      if (state === 'live') {
        revealNotes();
      } else {
        window.clearTimeout(announcing);
        for (const button of buttons) button.hidden = true;
      }
      ScrollTrigger.refresh();
    },
  );

  for (const button of buttons) {
    const part = button.dataset.run as PartId;
    button.hidden = false;
    // A held Enter would press the button again with every key repeat.
    button.addEventListener('keydown', (event) => {
      if (event.repeat && event.key === 'Enter') event.preventDefault();
    });
    button.addEventListener('click', () => {
      mark(part);
      loader.press(part);
    });
  }
  // The bench reads the setting when it is built.
  reducedMotion.addEventListener('change', () => void loader.reload());
  const load = () => void loader.start();
  if (window.requestIdleCallback) window.requestIdleCallback(load);
  else window.setTimeout(load, 200);
}
