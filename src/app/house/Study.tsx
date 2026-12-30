import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  awards,
  github,
  projects,
  sections,
  goals,
  school,
} from "../../data/resume";
import { chapter, chapters, exhibits, last, titles } from "../../data/journey";

import Console from "./Console";
import Demo from "./Demo";
import { records, type Sessions } from "../../data/studio";
export default function Study({
  i,
  h,
  show,
  display,
  sessions,
  close,
}: {
  i: number;
  h: number;
  show: (i: number, h?: number) => void;
  sessions: Sessions;
  display: (text: string) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    const viewport = window.visualViewport;
    function fit() {
      if (!viewport) return;
      d.style.maxHeight = Math.floor(viewport.height * 0.94) + "px";
      d.style.top = viewport.offsetTop + "px";
      d.style.bottom =
        Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) +
        "px";
    }
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      d.close();
    };
  }, []);
  useEffect(() => {
    dialog.current!.scrollTop = 0;
  }, [i, h]);
  const p = projects[i - 3],
    e = p && exhibits[p.title],
    c = chapter(i);
  const list =
    sections[
      [
        "",
        "about",
        "skills",
        "projects",
        "experience",
        "achievements",
        "education",
      ][c]
    ];
  const [page, setPage] = useState(0);
  const terminal = h === -2;
  const frames = i === last + 1;
  const cards = p
    ? [
        { title: p.title, body: e.summary },
        { title: "The problem", body: e.problem },
        {
          title: e.kind === "cube" ? "How it works" : "What I built",
          body: p.body,
        },
        ...(p.flow?.length
          ? [{ title: "Architecture & tools", body: p.flow.join("  →  ") }]
          : []),
      ]
    : frames
      ? awards
      : i === 1
        ? [...list, school, goals]
        : (list ?? []);
  const index = frames ? h : page;
  const card = cards[index];
  function turn(dir: number) {
    // Keep arrow navigation active when the focused sheet is replaced.
    if (dialog.current?.querySelector(".sheet:focus-within")) {
      dialog.current.focus({ preventScroll: true });
    }
    const next = (index + dir + cards.length) % cards.length;
    if (frames) show(i, next);
    else setPage(next);
  }
  return (
    <dialog
      ref={dialog}
      className={
        "studio " +
        (terminal ? "consoleCase" : p ? "folioDeck caseStudy" : "folioDeck")
      }
      aria-label={terminal ? "Terminal" : titles[i]}
      onCancel={(ev) => {
        ev.preventDefault();
        close();
      }}
      onKeyDown={(ev) => {
        if (terminal) return;
        if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
          ev.preventDefault();
          turn(ev.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      {terminal ? (
        <Console
          id={p ? i - 3 : -1}
          sessions={sessions}
          go={(n) => show(n < 0 ? 0 : n + 3, -2)}
          exit={() => (p ? show(0, -2) : close())}
          close={close}
          display={display}
          details={() => show(i)}
        />
      ) : (
        <>
          <header>
            <button onClick={close}>← Return to tour</button>
            <button onClick={() => show(p ? i : 0, -2)}>
              {p ? "Project " : ""}Terminal
            </button>
          </header>
          <div className="paperStack">
            <div className="sheet" tabIndex={0} key={index}>
              {p && (
                <aside>
                  {e.image !== undefined && (
                    <Image
                      unoptimized
                      src={"/exhibits/" + e.image + ".webp"}
                      alt={p.title + " interface"}
                      width={1080}
                      height={720}
                    />
                  )}
                  <Demo id={i - 3} />
                </aside>
              )}
              <article
                key={index}
                onClick={(ev) => {
                  if (
                    !(ev.target as HTMLElement).closest("button,a") &&
                    !window.getSelection()?.toString()
                  )
                    turn(1);
                }}
              >
                <small>
                  {chapters[c]} {p && records[i - 3].category}{" "}
                  {p && String(i - 2).padStart(2, "0")}　 /　 {index + 1} of{" "}
                  {cards.length}
                </small>
                {i === 2 && (
                  <div className="files">
                    {list.map((item, j) => (
                      <button
                        key={item.title}
                        aria-pressed={index === j}
                        onClick={() => setPage(j)}
                      >
                        {item.title}
                      </button>
                    ))}
                  </div>
                )}
                <h2>{card.title}</h2>
                <p>{card.body}</p>
                {i === 2 && index === 0 && (
                  <pre>
                    <code>
                      {
                        '// eUdyaan · app.js\napp.use(helmet());\napp.use("/api", apiLimiter);\napp.use("/api", apiRoutes);'
                      }
                    </code>
                  </pre>
                )}
                {p && (
                  <>
                    <p className="stack">{records[i - 3].stack}</p>
                    {p.repo && (
                      <a
                        href={github + "/" + p.repo}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View source code ↗
                      </a>
                    )}
                    {p.demo && (
                      <a href={p.demo} target="_blank" rel="noreferrer">
                        Live demo ↗
                      </a>
                    )}
                  </>
                )}
                {"related" in card && typeof card.related === "number" && (
                  <button onClick={() => show(3 + Number(card.related))}>
                    Explore {projects[card.related].title} →
                  </button>
                )}
              </article>
            </div>
            <footer>
              <button onClick={() => turn(-1)} aria-label="Previous card">
                ←
              </button>
              <button onClick={() => turn(1)}>
                {frames
                  ? "Next frame"
                  : index === cards.length - 1
                    ? "First card"
                    : "Next card"}{" "}
                →
              </button>

              {p && (
                <nav>
                  <button onClick={() => show(i === 3 ? last - 1 : i - 1)}>
                    ← Previous project
                  </button>
                  <button onClick={() => show(i === last - 1 ? 3 : i + 1)}>
                    Next project →
                  </button>
                </nav>
              )}
            </footer>
          </div>
        </>
      )}
    </dialog>
  );
}
