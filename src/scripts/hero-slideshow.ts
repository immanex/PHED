/**
 * Hero slideshow — progressive enhancement for the home-page hero.
 *
 * The markup ships with all slides stacked; the first is visible via CSS and the
 * rest are hidden. Without JS (or with reduced-motion) the first slide simply
 * stays put — a valid, static hero. This module, loaded as a bundled ES module
 * (CSP-safe under `script-src 'self'`), cross-fades between slides on a timer.
 *
 * Honours `prefers-reduced-motion: reduce` — if the user asks for less motion we
 * don't auto-advance at all, matching the no-JS experience.
 */
export function initHeroSlideshow(root: HTMLElement): void {
  const slides = Array.from(root.querySelectorAll<HTMLElement>('[data-hero-slide]'));
  if (slides.length < 2) return; // nothing to cycle

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduceMotion.matches) return; // respect the user's preference

  const INTERVAL = 6000; // ms each slide is shown
  let current = 0;
  let timer: number | undefined;

  const show = (next: number) => {
    const from = slides[current];
    const to = slides[next];
    if (!from || !to) return;
    from.classList.remove('is-active');
    from.setAttribute('aria-hidden', 'true');
    to.classList.add('is-active');
    to.removeAttribute('aria-hidden');
    current = next;
  };

  const advance = () => show((current + 1) % slides.length);

  const start = () => {
    stop();
    timer = window.setInterval(advance, INTERVAL);
  };
  const stop = () => {
    if (timer !== undefined) window.clearInterval(timer);
    timer = undefined;
  };

  // Pause while the tab is hidden (saves work, avoids a jarring jump on return).
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  // If the user flips on reduced-motion mid-session, stop advancing.
  reduceMotion.addEventListener('change', (e) => {
    if (e.matches) stop();
    else start();
  });

  start();
}
