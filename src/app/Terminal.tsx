import { useEffect, useRef, useState } from "react";
import { sections, pdf } from "../data/resume";
const commands = [...Object.keys(sections), "resume", "help", "clear"];
function Prompt() {
  return (
    <span className="prompt">
      sandesh@portfolio<span>:~/resume</span> ${" "}
    </span>
  );
}
export function Terminal() {
  const [history, set] = useState(["help"]);
  const input = useRef<HTMLInputElement>(null);
  const cursor = useRef(1);
  useEffect(() => {
    input.current?.focus({ preventScroll: true });
    input.current?.scrollIntoView({ block: "nearest" });
  }, [history]);
  function run(value: string) {
    const cmd = value.trim().toLowerCase().replace(/^\//, "");
    if (!cmd) return;
    const next = cmd === "clear" ? [] : [...history.slice(-29), cmd];
    cursor.current = next.length;
    set(next);
    if (input.current) input.current.value = "";
  }
  return (
    <div className="shell">
      <div className="bar">
        ● <span>●</span> <b>●</b>　sandesh@portfolio: ~/resume
      </div>
      <div className="session">
        <div role="log">
          {history.map((cmd, i) => (
            <div key={i}>
              <Prompt />/{cmd}
              {cmd === "help" ? (
                <div className="commands">
                  {commands.map((c) => (
                    <button key={c} onClick={() => run(c)}>
                      /{c}
                    </button>
                  ))}
                </div>
              ) : cmd === "resume" ? (
                <p>
                  <a href={pdf} download>
                    Download résumé ↓
                  </a>
                </p>
              ) : Object.hasOwn(sections, cmd) ? (
                sections[cmd].map((e) => (
                  <p key={e.title}>
                    <b>{e.title}</b>
                    <br />
                    {e.body}
                  </p>
                ))
              ) : (
                <p className="error">Command not found. Try /help.</p>
              )}
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(input.current!.value);
          }}
        >
          <Prompt />
          <input
            ref={input}
            aria-label="Command"
            autoComplete="off"
            placeholder="/help"
            spellCheck={false}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                cursor.current = Math.min(
                  history.length,
                  Math.max(0, cursor.current + (e.key === "ArrowUp" ? -1 : 1)),
                );
                e.currentTarget.value = history[cursor.current]
                  ? "/" + history[cursor.current]
                  : "";
              }
            }}
          />
        </form>
      </div>
    </div>
  );
}
