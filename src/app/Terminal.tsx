import { useState } from "react";
import { sections, pdf } from "../data/resume";
export function Terminal() {
  const [result, set] = useState("help");
  const valid = Object.hasOwn(sections, result);
  return (
    <>
      <small>Portfolio terminal</small>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          set(
            String(new FormData(e.currentTarget).get("cmd"))
              .trim()
              .toLowerCase(),
          );
          e.currentTarget.reset();
        }}
      >
        <input
          name="cmd"
          aria-label="Command"
          placeholder="Type help"
          autoComplete="off"
        />
      </form>
      <div aria-live="polite" className="font-mono">
        {result === "help" ? (
          [...Object.keys(sections), "resume", "clear"].map((k) => (
            <button key={k} onClick={() => set(k)}>
              {k}
            </button>
          ))
        ) : result === "resume" ? (
          <a href={pdf} download>
            Download resume ↓
          </a>
        ) : valid ? (
          sections[result].map((e) => (
            <p key={e.title}>
              {e.title}
              <br />
              {e.body}
            </p>
          ))
        ) : result === "clear" ? null : (
          "Unknown command. Type help."
        )}
      </div>
    </>
  );
}
