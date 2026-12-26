import { useEffect, useRef } from 'react';

/** Light rain over the background picture. Stops when the app is hidden. */
export default function Rain({ drops }: { drops: number }): React.JSX.Element {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext('2d');
    if (!canvas || !c) return;
    const list = Array.from({ length: drops }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.6 }));
    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (document.hidden || now - last < 32) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      c.clearRect(0, 0, w, h);
      c.lineWidth = 1;
      for (const d of list) {
        d.y += dt * 1.9 * d.z;
        d.x -= dt * 0.12 * d.z;
        if (d.y > 1) { d.y = -0.08; d.x = Math.random() * 1.1; }
        c.strokeStyle = `rgba(190, 200, 255, ${0.2 * d.z})`;
        c.beginPath();
        c.moveTo(d.x * w, d.y * h);
        c.lineTo(d.x * w - 2 * d.z, d.y * h + 20 * d.z);
        c.stroke();
      }
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [drops]);
  return <canvas ref={ref} className="dx-rain" aria-hidden="true" />;
}
