import { useState, useEffect } from "react";
type Day = { date: string; contributionCount: number };
function Tiles({ year }: { year: number }) {
  const [days, set] = useState<Day[] | null>(null),
    [selected, pick] = useState<Day>();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/contributions?year=" + year, { signal: controller.signal })
      .then((r) => r.json())
      .then((d) => set(d.days || []))
      .catch(() => {
        if (!controller.signal.aborted) set([]);
      });
    return () => controller.abort();
  }, [year]);
  if (!days) return <p>Reading GitHub…</p>;
  if (!days.length)
    return <p>Contribution data unavailable. Visit GitHub for activity.</p>;
  return (
    <>
      <p aria-live="polite">
        {selected
          ? selected.date +
            " · " +
            selected.contributionCount +
            " contributions"
          : days.reduce((n, d) => n + d.contributionCount, 0) +
            " contributions"}
      </p>
      <div className="tiles">
        {days.map((d) => (
          <button
            key={d.date}
            aria-label={d.date + " · " + d.contributionCount + " contributions"}
            onFocus={() => pick(d)}
            onClick={() => pick(d)}
            style={{
              backgroundColor:
                "rgba(230,182,117," +
                Math.min(1, 0.08 + Math.sqrt(d.contributionCount) * 0.22) +
                ")",
            }}
          />
        ))}
      </div>
    </>
  );
}
export function Wall() {
  const current = new Date().getUTCFullYear(),
    [year, set] = useState(current);
  return (
    <>
      <h2>Contribution wall</h2>
      <select
        className="bg-black p-2"
        aria-label="Year"
        value={year}
        onChange={(e) => set(+e.target.value)}
      >
        {Array.from({ length: current - 2007 }, (_, i) => (
          <option key={i}>{current - i}</option>
        ))}
      </select>
      <Tiles key={year} year={year} />
    </>
  );
}
