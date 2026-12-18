import { useEffect, useRef } from "react";
import { topics } from "../data/resume";
import { quotes } from "../data/frames";

// A compass rose drawn with the same ink as the chapter headings.
export function Compass() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth=".8"
    >
      <circle cx="50" cy="50" r="38" />
      <circle cx="50" cy="50" r="34" />
      {Array.from({ length: 32 }, (_, i) => (
        <path
          key={i}
          d={i % 2 ? "M50 12v3" : "M50 9v6"}
          transform={"rotate(" + i * 11.25 + " 50 50)"}
        />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={"rotate(" + i * 45 + " 50 50)"}>
          <path
            d={"M50 " + (i % 2 ? 22 : 2) + " L44 44 50 50 56 44Z"}
            fill="#efdcb6"
          />
          <path
            d={"M50 " + (i % 2 ? 22 : 2) + " L44 44 50 50Z"}
            fill="currentColor"
          />
        </g>
      ))}
      <circle cx="50" cy="50" r="4" fill="#f5e4c3" />
    </svg>
  );
}
export function Frontispiece({ room }: { room: number }) {
  const portrait = room === 1;
  return (
    <div className="frontispiece">
      <div className="mount" data-portrait={portrait}>
        <div
          role="img"
          aria-label={
            portrait
              ? "Sandesh Kumar by the lake"
              : topics[room] + " room illustration"
          }
          style={{
            backgroundImage: portrait
              ? "url(/portraits/alternative.webp)"
              : "url(/images/" + room + ".webp)",
          }}
        />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="legend">
        <div className="rule">
          <Compass />
        </div>
        <h2>{topics[room]}</h2>
        <blockquote>{quotes[room]}</blockquote>
      </div>
    </div>
  );
}

// Integrate the local tangent along the paper. Each strip starts on the
// previous strip's edge, so the free side can curl behind the binding.
const count = 32;
export function Turn({ page }: { page: number }) {
  const leaf = useRef<HTMLDivElement>(null);
  const previous = useRef(page);
  useEffect(() => {
    const node = leaf.current!;
    const last = previous.current;
    previous.current = page;
    if (last === page || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const reverse = page < last;
    const strips = Array.from(node.children) as HTMLElement[];
    const width = node.clientWidth / count;
    const start = performance.now();
    let handle = 0;
    function bend(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 600));
      const progress = (1 - Math.cos(Math.PI * t)) / 2;
      const phase = reverse ? 1 - progress : progress;
      let x = 0,
        z = 0;
      strips.forEach((strip, i) => {
        const angle =
          Math.PI * phase -
          0.51 * Math.sin(Math.PI * phase) * (i / count - 0.5);
        strip.style.transform =
          "translate3d(" + x + "px,0," + z + "px) rotateY(" + -angle + "rad)";
        strip.style.backgroundColor =
          "hsl(39 65% " +
          (88 - 14 * Math.sin(angle) + 4 * Math.cos(angle * 3 + i / count)) +
          "%)";
        x += width * Math.cos(angle);
        z += width * Math.sin(angle);
      });
      node.style.opacity = String(Math.min(1, 10 * t, 8 * (1 - t)));
      if (t < 1) handle = requestAnimationFrame(bend);
    }
    handle = requestAnimationFrame(bend);
    return () => {
      cancelAnimationFrame(handle);
      node.style.opacity = "0";
    };
  }, [page]);
  return (
    <div className="turn" ref={leaf} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ width: 100 / count + "%" }} />
      ))}
    </div>
  );
}
