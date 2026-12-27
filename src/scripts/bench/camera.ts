import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PerspectiveCamera } from 'three';
import type { PartId } from '../../lib/bench-parts';
import { createStopPicker } from './stop-picker';

gsap.registerPlugin(ScrollTrigger);

interface View {
  x: number;
  y: number;
  z: number;
  /** Where the camera looks. */
  tx: number;
  ty: number;
  tz: number;
  /** How far the picture is shifted right and up, as parts of the canvas. */
  ox: number;
  oy: number;
  zoom: number;
}

/** Each part's middle and how far the camera stands from it. */
const STOPS: Record<PartId, [x: number, y: number, z: number, distance: number]> = {
  led: [-4.3, 1.4, 1.6, 9.5],
  dice: [-1.5, 1.3, 1, 10],
  buzzer: [1.75, 1.3, 1, 9.5],
  sound: [6.9, 1.2, 2.2, 14],
  radio: [5.9, 1.9, -0.35, 12.5],
};

/*
 * The opening keeps the same width of bench in view for any canvas up to the widest shape, and no more than that shape
 * shows beyond it. `Workbench.astro` sizes and places the still pictures by the same numbers: `shape` is their
 * `width / height` zoomed by `zoom = aspect / shape`, `widest` their cap, `ox` and `oy` their offsets.
 */
const WIDE = { shape: 1920 / 1120, widest: 2.3 };
const TALL = { shape: 0.585, widest: 0.62 };
const openingZoom = (aspect: number, { shape, widest }: typeof WIDE) => Math.min(aspect, widest) / shape;

const isNarrow = () => window.matchMedia('(max-width: 900px)').matches;

function viewOf(part: PartId | undefined, aspect: number): View {
  const narrow = isNarrow();
  if (!part) {
    return narrow
      ? { x: 2.4, y: 45, z: 41, tx: 1.5, ty: 0, tz: -2, ox: 0, oy: 0.25, zoom: openingZoom(aspect, TALL) }
      : { x: 5.8, y: 23.5, z: 29, tx: 1, ty: 0, tz: -1.4, ox: 0.215, oy: 0.03, zoom: openingZoom(aspect, WIDE) };
  }
  const [x, y, z, near] = STOPS[part];
  const distance = narrow ? near * 1.5 : near * Math.max(1, 1.7 / aspect);
  return {
    x: x + distance * 0.22,
    y: y + distance * 0.62,
    z: z + distance * 0.76,
    tx: x,
    ty: y,
    tz: z,
    ox: narrow ? 0 : 0.24,
    oy: narrow ? 0.21 : 0,
    zoom: 1,
  };
}

/**
 * Moves the camera: the tour between stops as the page scrolls, the lean towards a pressed part while in the opening
 * view, and the drift after the pointer. With reduced motion it stays in the opening view. Call `resize` before the
 * first `apply`.
 */
export function createCameraRig(camera: PerspectiveCamera, reduced: boolean, invalidate: () => void) {
  let width = 1;
  let height = 1;
  const at = viewOf(undefined, WIDE.shape);
  const lean = { k: 0, to: { ...at } };
  const drift = { x: 0, y: 0 };
  const driftX = gsap.quickTo(drift, 'x', { duration: 1.1, ease: 'power3' });
  const driftY = gsap.quickTo(drift, 'y', { duration: 1.1, ease: 'power3' });
  let leaning: gsap.core.Animation | undefined;
  let tour: gsap.core.Timeline | undefined;
  let stops: HTMLElement[] = [];
  const triggers: ScrollTrigger[] = [];
  let picker: ReturnType<typeof createStopPicker> | undefined;

  const partOf = (stop: HTMLElement) => stop.dataset.stop as PartId;
  const release = () => {
    if (!lean.k) return;
    leaning?.kill();
    leaning = gsap.to(lean, { k: 0, duration: 0.5, ease: 'power2.out', onUpdate: invalidate });
  };
  const killTour = () => {
    tour?.scrollTrigger?.kill();
    tour?.kill();
    tour = undefined;
  };
  const buildTour = () => {
    killTour();
    Object.assign(at, viewOf(undefined, width / height));
    if (!stops.length) return;
    tour = gsap.timeline({
      defaults: { ease: 'power2.inOut', duration: 1 },
      scrollTrigger: {
        trigger: stops[0]!.parentElement,
        start: 'top top+=60',
        end: 'bottom bottom',
        scrub: 0.7,
        onUpdate: () => {
          release();
          invalidate();
        },
      },
    });
    stops.forEach((stop, i) =>
      tour!.to(at, { ...viewOf(partOf(stop), width / height), onUpdate: invalidate }, i),
    );
    // Snap the rebuilt tour to the current scroll position so a resize never flashes the opening view.
    tour.scrollTrigger?.update();
    tour.scrollTrigger?.getTween()?.progress(1);
  };

  return {
    resize(toWidth: number, toHeight: number) {
      width = toWidth;
      height = toHeight;
      buildTour();
    },
    startTour(toStops: HTMLElement[], onStop: (part: PartId) => void) {
      if (reduced) return;
      stops = toStops;
      buildTour();
      picker = createStopPicker(onStop);
      for (const stop of stops) {
        triggers.push(
          ScrollTrigger.create({
            trigger: stop,
            start: 'top 45%',
            end: 'bottom 45%',
            // A jump toggles past stops on the way, leaving them inactive; leaving cancels a waiting one.
            onToggle: ({ isActive }) => (isActive ? picker!.enter(partOf(stop)) : picker!.leave(partOf(stop))),
          }),
        );
      }
    },
    leanTo(part: PartId) {
      // Only from the opening view: a stop already looks at its part.
      if (reduced || Math.abs(at.y - viewOf(undefined, width / height).y) > 0.5) return;
      leaning?.kill();
      const to = viewOf(part, width / height);
      const narrow = isNarrow();
      if (narrow) to.oy = 0.31;
      if (lean.k < 0.01) Object.assign(lean.to, to);
      else gsap.to(lean.to, { ...to, duration: 0.7, ease: 'power3.out', overwrite: true });
      leaning = gsap
        .timeline({ onUpdate: invalidate })
        .to(lean, { k: narrow ? 0.7 : 0.3, duration: 0.8, ease: 'power3.out' })
        .to(lean, { k: 0, duration: 1.2, ease: 'power2.inOut' }, '+=2');
    },
    drift(clientX: number, clientY: number) {
      if (reduced) return;
      driftX((clientX / window.innerWidth - 0.5) * 1.6);
      driftY((0.5 - clientY / window.innerHeight) * 0.9);
    },
    apply() {
      const eye = { ...at };
      for (const key of Object.keys(eye) as (keyof View)[]) eye[key] += (lean.to[key] - at[key]) * lean.k;
      camera.aspect = width / height;
      camera.zoom = eye.zoom;
      camera.position.set(eye.x + drift.x, eye.y + drift.y, eye.z);
      camera.lookAt(eye.tx, eye.ty, eye.tz);
      // Updates the projection matrix too.
      camera.setViewOffset(width, height, -width * eye.ox, height * eye.oy, width, height);
    },
    dispose() {
      leaning?.kill();
      picker?.cancel();
      killTour();
      for (const trigger of triggers) trigger.kill();
    },
  };
}
