import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const post = document.querySelector('.post-frame');
  if (!post) return;

  gsap.to('[data-reading-progress]', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { trigger: post, start: 'top 60px', end: 'bottom bottom', scrub: 0.2 },
  });

  for (const table of post.querySelectorAll('table[data-wiring]')) {
    // A wire already on screen, or above it, stays drawn.
    if (table.getBoundingClientRect().top <= window.innerHeight) continue;
    gsap.fromTo(
      table.querySelectorAll('td:first-child'),
      { '--wire-drawn': 0 },
      {
        '--wire-drawn': 1,
        duration: 0.7,
        stagger: 0.28,
        ease: 'power2.inOut',
        scrollTrigger: { trigger: table, start: 'clamp(top 85%)', once: true },
      },
    );
  }

  // Lazy photos and the parts list move what is below them after the triggers were measured.
  const moved = new ResizeObserver(() => ScrollTrigger.refresh(true));
  moved.observe(post);
  return () => moved.disconnect();
});
