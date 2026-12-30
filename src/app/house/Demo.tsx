import { useState } from "react";
import { records } from "../../data/studio";

export default function Demo({ id }: { id: number }) {
  const { steps, kind } = records[id],
    keys = Object.keys(steps);
  const [n, set] = useState(0);
  const [playing, play] = useState(false);
  const rental = kind === "car" || kind === "booking";
  return (
    <div className="sample">
      <small>Interactive illustration</small>
      {rental ? (
        <>
          <p>Reserved 10–12 · Try a two-day rental</p>
          {[8, 9, 10, 11, 12, 13].map((d, j) => (
            <button key={d} aria-pressed={n === j} onClick={() => set(j)}>
              {d}
            </button>
          ))}
          <p>
            {8 + n}–{10 + n} ·{" "}
            {(kind === "car" ? n <= 4 : n > 0 && n < 4)
              ? "Conflict"
              : "Available"}
          </p>
        </>
      ) : kind === "market" ? (
        <>
          <svg viewBox="0 0 300 90">
            <polyline
              points="0,77 24,55 60,70 92,32 130,48 170,20 220,43 265,13 300,19"
              fill="none"
              stroke="#88dcbc"
              strokeWidth="3"
            />
          </svg>
          <p>
            Virtual balance {1000 - 50 * n} · {n} shares
          </p>
          <button disabled={n >= 20} onClick={() => set(n + 1)}>
            Buy $50
          </button>
          <button disabled={!n} onClick={() => set(n - 1)}>
            Sell $50
          </button>
        </>
      ) : kind === "agents" ? (
        <>
          <svg viewBox="0 0 300 150">
            <defs>
              <pattern
                id="grid"
                width="25"
                height="25"
                patternUnits="userSpaceOnUse"
              >
                <path d="M25 0H0V25" fill="none" stroke="#89978f" />
              </pattern>
            </defs>
            <rect width="300" height="150" fill="url(#grid)" />
            <path d="M75 50h50v25H75zM175 100h25v50h-25z" fill="#5f8079" />
            <circle cx={13 + n * 25} cy={38} r="9" fill="#ffeac3" />
            <circle cx={13 + n * 22} cy={88} r="9" fill="#82dcff" />
            <circle cx={288 - n * 11} cy={113} r="9" fill="#fd7856" />
          </svg>
          <p>Ivory human · Blue bomber · Red zombie</p>
          <button onClick={() => play(!playing)}>
            {playing ? "Pause" : "Play"}
          </button>
          <button onClick={() => set((n + 1) % 12)}>Step</button>
          <button
            onClick={() => {
              set(0);
              play(false);
            }}
          >
            Reset
          </button>
          {playing && <Timer tick={() => set((n + 1) % 12)} />}
        </>
      ) : kind === "cube" ? (
        <>
          <p>Clear the outside block first</p>
          {[0, 1, 2].map((j) => (
            <button key={j} disabled={j !== 2 - n} onClick={() => set(n + 1)}>
              {j > 2 - n ? "✓" : "→"}
            </button>
          ))}
          <button disabled={!n} onClick={() => set(n - 1)}>
            Undo
          </button>
        </>
      ) : (
        <>
          {keys.map((key, j) => (
            <button aria-pressed={j === n} key={key} onClick={() => set(j)}>
              {j + 1} · {key}
            </button>
          ))}
          <p>{steps[keys[n]]}</p>
        </>
      )}
    </div>
  );
}
import { useEffect } from "react";
function Timer({ tick }: { tick: () => void }) {
  useEffect(() => {
    const t = setTimeout(tick, 550);
    return () => clearTimeout(t);
  }, [tick]);
  return null;
}
