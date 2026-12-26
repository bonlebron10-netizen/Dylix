import { INTRO_SECONDS } from './config';

/** Runs a short calculation and returns how many milliseconds it took. */
function measure(): number {
  const started = performance.now();
  let x = 1;
  for (let i = 1; i < 4_000_000; i++) x = (x * 31 + i) % 1000003;
  return performance.now() - started + (x < 0 ? 1 : 0);
}

/** Picks 1:20 or 1:30 on a fast device, and 1:40 or 1:50 on a slower one. */
export function pickVideoSeconds(): number {
  const best = Math.min(measure(), measure());
  const options = best < 45 ? INTRO_SECONDS.video.fast : INTRO_SECONDS.video.slow;
  return options[Math.floor(Math.random() * options.length)];
}
