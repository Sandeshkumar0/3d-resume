import { useState } from "react";
export function Request() {
  const [hit, setHit] = useState(false);
  const [step, set] = useState(0);
  const path = [
    "Client",
    "Load balancer",
    "API",
    "Cache",
    ...(hit ? [] : ["Database"]),
    "Response",
  ];
  const notes = [
    "The browser requests a public catalog item.",
    "A healthy instance receives the request.",
    "The API validates the item key.",
    hit
      ? "A cached value is available. Skip the database."
      : "The key has expired. Fetch the source record.",
    ...(hit ? [] : ["Read the item and refresh the cache."]),
    "Return the item as JSON.",
  ];
  return (
    <>
      <h2>Follow a request</h2>
      <p>Interactive example · no live traffic</p>
      <button
        aria-pressed={hit}
        onClick={() => {
          setHit(!hit);
          set(0);
        }}
      >
        Cache {hit ? "hit" : "miss"} ⇄
      </button>
      <div>
        {path.map((node, i) => (
          <button key={node} aria-pressed={step === i} onClick={() => set(i)}>
            {node}
          </button>
        ))}
      </div>
      <p aria-live="polite">{notes[step]}</p>
      <button onClick={() => set((step + 1) % path.length)}>
        {step === path.length - 1 ? "Restart" : "Next step →"}
      </button>
    </>
  );
}
