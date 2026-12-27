// Replace the start click with one outcome per document, including across scene remounts.
// Only count horizontal travel after the physics controller resolves collisions.
export function createFirstWalk(report: () => void) {
  let remaining = 0;
  let reported = false;
  return {
    begin() {
      if (!reported) remaining = 1;
    },
    step(x: number, z: number) {
      if (remaining <= 0) return;
      const distance = Math.hypot(x, z);
      if (!Number.isFinite(distance)) return;
      remaining -= distance;
      if (remaining > 0) return;
      reported = true;
      try {
        report();
      } catch {
        // Optional analytics must never interrupt the frame loop.
      }
    },
  };
}

export const firstWalk = createFirstWalk(() => {
  if (window.navigator.webdriver) return;
  const query = new URLSearchParams(window.location.search);
  if (['fleet_qa', 'fleet_internal'].some((flag) => query.getAll(flag).includes('1'))) return;
  const client = (window as Window & { appHealth?: { track(name: string): void } }).appHealth;
  client?.track('game.first_walk');
});
