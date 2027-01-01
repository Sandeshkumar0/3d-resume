import { shell, shellCommands } from "../../data/portfolio-shell";
import { useLayoutEffect, useRef, useState } from "react";
import {
  records,
  registry,
  type Sessions,
  type Session,
} from "../../data/studio";
export default function Console({
  id,
  sessions,
  go,
  exit,
  close,
  display,
  details,
}: {
  id: number;
  sessions: Sessions;
  go: (n: number) => void;
  exit: () => void;
  close: () => void;
  display: (s: string) => void;
  details: () => void;
}) {
  const p = records[id],
    title = p ? "sandesh@" + p.slug + ":~/project" : "sandesh@portfolio:~";
  const commands = registry(id);
  const [state, set] = useState<Session>(
    () =>
      sessions.get(id) ?? {
        history: [],
        output: ["neofetch", "help"],
        draft: "",
        scroll: 0,
      },
  );
  const input = useRef<HTMLInputElement>(null),
    log = useRef<HTMLDivElement>(null),
    cursor = useRef(state.history.length);
  useLayoutEffect(() => {
    input.current?.focus({ preventScroll: true });
    log.current!.scrollTop = state.scroll;
  }, [state.scroll, state.output]);
  useLayoutEffect(() => {
    sessions.set(id, state);
  }, [id, sessions, state]);
  function update(next: Session) {
    sessions.set(id, next);
    set(next);
  }
  function type(draft: string) {
    update({ ...state, draft, scroll: log.current?.scrollTop ?? 0 });
  }
  function run(raw: string) {
    const line = raw.trim().replace(/^\//, "");
    if (!line) return;
    const [cmd, arg] = line.toLowerCase().split(/\s+/);
    const target =
      cmd === "project" && !p ? records.findIndex((r) => r.slug === arg) : -1;
    const history = [...state.history.slice(-99), line];
    cursor.current = history.length;
    const output =
      cmd === "clear"
        ? []
        : target >= 0 || cmd === "exit" || (cmd === "tour" && !p)
          ? state.output
          : [...state.output.slice(-59), line];
    update({
      history,
      output,
      draft: "",
      scroll: output === state.output ? (log.current?.scrollTop ?? 0) : 1e8,
    });
    if (cmd === "exit") exit();
    else if (!p && cmd === "tour") close();
    else if (target >= 0) go(target);
    if (p && cmd === "display" && arg)
      display(line.slice(8).trim().slice(0, 48));
    if (p && cmd === "reset") display("");
  }
  const prefix = state.draft.startsWith("/") ? "/" : "";
  const possibilities = (
    !p && state.draft.replace(/^\//, "").startsWith("project ")
      ? records.map((r) => "project " + r.slug)
      : [...Object.keys(commands), ...shellCommands]
  ).filter((k) => (prefix + k).startsWith(state.draft.toLowerCase()));
  return (
    <>
      <header>
        <strong>Ubuntu · {title}</strong>
        <div>
          {p && <button onClick={details}>View cards</button>}
          {p && <button onClick={() => go(-1)}>Global</button>}
          <button aria-label="Close terminal" onClick={close}>
            ×
          </button>
        </div>
      </header>
      <div
        className="output"
        role="log"
        ref={log}
        onScroll={(e) =>
          sessions.set(id, { ...state, scroll: e.currentTarget.scrollTop })
        }
      >
        {state.output.map((line, j) => {
          const [cmd, arg] = line.toLowerCase().split(/\s+/),
            value = commands[cmd],
            result = shell(line);
          return (
            <section key={j}>
              <b>{title} $ </b>/{line}
              <div>
                {result !== undefined ? (
                  result
                ) : !Object.hasOwn(commands, cmd) ? (
                  <em>
                    Command not found. Try help for portfolio commands or ls for
                    files.
                  </em>
                ) : cmd === "help" ? (
                  <>
                    {p ? p.title : "Sandesh Kumar · Portfolio"}
                    <div>
                      {Object.keys(commands).map((k) => (
                        <button
                          key={k}
                          onClick={() =>
                            k === "display" || k === "project"
                              ? (type("/" + k + " "), input.current?.focus())
                              : run(k)
                          }
                        >
                          /{k}
                        </button>
                      ))}
                    </div>
                    {p && commands.display}
                    <p>
                      Files: ls · ls projects · cat about.txt · pwd · whoami ·
                      neofetch
                    </p>
                  </>
                ) : cmd === "projects" || cmd === "project" ? (
                  <>
                    {cmd === "project" &&
                      (records.find((r) => r.slug === arg)?.title ?? value)}
                    {records.map((r, k) => (
                      <div key={r.slug}>
                        <button onClick={() => run("project " + r.slug)}>
                          /{"project " + r.slug}
                        </button>{" "}
                        {r.title}
                      </div>
                    ))}
                  </>
                ) : cmd === "display" && arg ? (
                  "On the poster · " + line.slice(8).trim().slice(0, 48)
                ) : ["demo", "github", "linkedin", "resume"].includes(cmd) ? (
                  <a href={value} target="_blank" rel="noreferrer">
                    {value} ↗
                  </a>
                ) : (
                  value
                )}
              </div>
            </section>
          );
        })}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(state.draft);
        }}
      >
        {state.draft && (
          <div className="suggest">
            {possibilities.slice(0, 3).map((k) => (
              <button type="button" key={k} onClick={() => run(k)}>
                /{k}
              </button>
            ))}
          </div>
        )}
        <label>
          <b>{title} $</b>
          <input
            aria-label="Command"
            ref={input}
            maxLength={512}
            autoComplete="off"
            spellCheck={false}
            placeholder="help or ls"
            value={state.draft}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Tab" &&
                !e.shiftKey &&
                state.draft &&
                possibilities.length &&
                prefix + possibilities[0] !== state.draft
              ) {
                e.preventDefault();
                type(prefix + possibilities[0]);
                return;
              }
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                cursor.current = Math.max(
                  0,
                  Math.min(
                    state.history.length,
                    cursor.current + (e.key === "ArrowUp" ? -1 : 1),
                  ),
                );
                type(
                  state.history[cursor.current]
                    ? "/" + state.history[cursor.current]
                    : "",
                );
              }
            }}
          />
        </label>
      </form>
    </>
  );
}
