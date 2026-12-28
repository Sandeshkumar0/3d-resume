import Image from "next/image";
import { useEffect, useRef } from "react";
import {
  awards,
  github,
  projects,
  sections,
  goals,
  school,
} from "../../data/resume";
import { chapter, chapters, exhibits, last, titles } from "../../data/journey";

export default function Study({
  i,
  h,
  show,
  close,
}: {
  i: number;
  h: number;
  show: (i: number, h?: number) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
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
  return (
    <dialog
      className="study"
      ref={dialog}
      aria-label={titles[i]}
      onCancel={(ev) => {
        ev.preventDefault();
        close();
      }}
    >
      <button className="return" onClick={close}>
        ← Return to tour
      </button>
      <article key={i + ":" + h}>
        <small>
          {chapters[c]} {p && " / " + (i - 2) + " of " + projects.length}
        </small>
        {p ? (
          <>
            <h2>{p.title}</h2>
            <p>{e?.summary}</p>
            <div className="sources">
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
            </div>
            {e?.image !== undefined ? (
              <Image
                unoptimized
                src={"/exhibits/" + e.image + ".webp"}
                alt={p.title + " interface"}
                width={1080}
                height={720}
              />
            ) : (
              <p className="legend">
                Concept model{" "}
                {e?.kind === "market" ? "· illustrative prices only" : ""}
              </p>
            )}
            <h3>The problem</h3>
            <p>{e?.problem}</p>
            <h3>What I built</h3>
            <p>{p.body}</p>
            {p.flow && (
              <details>
                <summary>Architecture & tools</summary>
                <ol>
                  {p.flow.map((v, k) => (
                    <li key={v}>
                      0{k + 1}　{v}
                    </li>
                  ))}
                </ol>
              </details>
            )}
            <div className="pager">
              <button onClick={() => show(i === 3 ? last - 1 : i - 1)}>
                ← Previous project
              </button>
              <button onClick={() => show(i === last - 1 ? 3 : i + 1)}>
                Next project →
              </button>
            </div>
          </>
        ) : i === last + 1 ? (
          <>
            <h2>{awards[h].title}</h2>
            <p>{awards[h].body}</p>
            <button onClick={() => show(i, (h + 1) % awards.length)}>
              Next frame →
            </button>
          </>
        ) : (
          <>
            <h2>{titles[i]}</h2>
            {i === 1
              ? [...list, school, goals].map((x) => (
                  <section key={x.title}>
                    <h3>{x.title}</h3>
                    <p>{x.body}</p>
                  </section>
                ))
              : list.map((x, j) => (
                  <details key={x.title} open={j === 0}>
                    <summary>{x.title}</summary>
                    <p>{x.body}</p>
                    {x.related !== undefined && (
                      <button onClick={() => show(3 + x.related!)}>
                        Explore {projects[x.related].title} →
                      </button>
                    )}
                  </details>
                ))}
          </>
        )}
      </article>
    </dialog>
  );
}
