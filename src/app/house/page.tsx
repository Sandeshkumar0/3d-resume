"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { discoveries, rooms, stops } from "../../three/house/behavior";
import { names, sections } from "../../data/resume";
import { request, type Note } from "../guestbook/ink";
import "./tour.css";
const House = dynamic(() => import("../../three/house/House"), {
  ssr: false,
  loading: () => <div>Opening the house…</div>,
});
const Notebook = dynamic(() => import("../guestbook/Notebook"));
function Visit() {
  const q = useSearchParams();
  const start = q.has("book") || q.has("exit") ? 8 : 0;
  const [stop, move] = useState(q.has("exit") ? 9 : start),
    [here, arrive] = useState(-1),
    [open, unfold] = useState(false),
    [writing, write] = useState(false),
    [notes, set] = useState<Note[]>([]),
    [note, select] = useState<Note>(),
    [hidden, hide] = useState(false),
    [sound, enable] = useState(false),
    [action, change] = useState({ kind: "sit" }),
    [wait, ready] = useState(true);
  const [finds, found] = useState<string[]>([]),
    [returning, welcome] = useState(false);
  const busy = useRef(0);
  const audio = useRef<AudioContext | null>(null),
    hits = useRef(0);
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !document.createElement("canvas").getContext("webgl2")
    ) {
      location.replace(q.has("exit") ? "/#Entrance" : "/guestbook");
      return;
    }
    const frame = requestAnimationFrame(() => {
      ready(false);
      try {
        welcome(localStorage.getItem("ginger:seen") === "1");
        localStorage.setItem("ginger:seen", "1");
        const saved = JSON.parse(localStorage.getItem("ginger:finds") || "[]");
        if (Array.isArray(saved))
          found(discoveries.filter((k) => saved.includes(k)));
      } catch {
        /* Tour also works with storage blocked. */
      }
    });
    request("/api/guestbook")
      .then((data) => set(data.items))
      .catch(() => set([]));
    return () => cancelAnimationFrame(frame);
  }, [q]);
  function cue(knock = false) {
    const a = audio.current;
    if (!sound || !a) return;
    const o = a.createOscillator(),
      g = a.createGain(),
      t = a.currentTime;
    o.type = knock ? "triangle" : "sine";
    o.frequency.setValueAtTime(knock ? 159 : 535, t);
    o.frequency.exponentialRampToValueAtTime(knock ? 62 : 830, t + 0.13);
    o.frequency.exponentialRampToValueAtTime(knock ? 55 : 437, t + 0.46);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.075, t + 0.024);
    g.gain.exponentialRampToValueAtTime(0.001, t + (knock ? 0.16 : 0.51));
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(t + 0.53);
  }
  function react(kind: string) {
    if (kind === "look" && performance.now() < busy.current) return;
    if (kind !== "look") busy.current = performance.now() + 3400;
    if (discoveries.includes(kind) && !finds.includes(kind)) {
      const next = [...finds, kind];
      found(next);
      try {
        localStorage.setItem("ginger:finds", JSON.stringify(next));
      } catch {}
    }
    if (kind === "meow") {
      cue();
      if (++hits.current % 3 === 0) kind = "play";
    }
    change({ kind });
  }
  function visit(i: number) {
    if (!stop) cue(true);
    move(i);
    unfold(false);
    write(false);
  }
  function read(n?: Note) {
    select(n);
    move(8);
    unfold(true);
  }
  const room = rooms[stop];
  const entries =
    sections[
      [
        "",
        "about",
        "education",
        "projects",
        "experience",
        "skills",
        "achievements",
        "contact",
      ][stop]
    ];
  return (
    <>
      {writing && (
        <div className="openBook">
          <Notebook
            selected={note}
            close={() => {
              unfold(false);
              write(false);
            }}
          />
        </div>
      )}
      <div className="visit" inert={writing}>
        {!wait && (
          <House
            {...{
              start,
              here,
              stop,
              hidden,
              notes,
              action,
              react,
              visit,
              read,
              arrive,
              open,
            }}
            finished={() => write(true)}
          />
        )}
        <div className="visitTop">
          <Link href="/#Ground-Floor">Explore independently</Link>
          <a href="/resume">Résumé</a>
          <a href="/guestbook">Text guestbook</a>
          <button onClick={() => hide(!hidden)}>
            {hidden ? "Show cat" : "Hide cat"}
          </button>
          <button
            aria-pressed={sound}
            onClick={() => {
              if (!audio.current) audio.current = new AudioContext();
              audio.current.resume();
              enable(!sound);
            }}
          >
            Sound {sound ? "on" : "off"}
          </button>
        </div>
        <div className="visitTitle" aria-live="polite">
          {here !== stop
            ? "Following the path…"
            : stop === 9
              ? "Thanks for being a small part of my journey."
              : stop === 1
                ? "Welcome to my world."
                : stop === 8
                  ? "Leave Your Mark"
                  : stop === 0
                    ? returning
                      ? "Welcome back."
                      : "Meet Ginger."
                    : stops[stop]}
        </div>
        {entries && here === stop && (
          <details key={stop} className="exhibit">
            <summary>{stops[stop]} · Read here</summary>
            {entries.map((entry) => (
              <article key={entry.title}>
                <h2>{entry.title}</h2>
                <p>{entry.body}</p>
              </article>
            ))}
          </details>
        )}
        {!stop && !hidden && (
          <div className="finds">
            <span role="status">
              {finds.length === 3
                ? "✦ Ginger’s friend"
                : finds.length + " / 3 discoveries"}
            </span>
            {discoveries.map((k, i) => (
              <button
                key={k}
                data-found={finds.includes(k)}
                onClick={() => react(k)}
              >
                {["Yarn ball", "Cardboard box", "Food bowl"][i]}
              </button>
            ))}
          </div>
        )}
        <div className="visitFoot">
          {!stop ? (
            <button onClick={() => visit(1)}>Knock to enter</button>
          ) : (
            <>
              <select
                aria-label="Guide me to"
                value={stop}
                onChange={(e) => visit(+e.target.value)}
              >
                {stops.slice(1).map((v, i) => (
                  <option value={i + 1} key={v}>
                    {v}
                  </option>
                ))}
              </select>
              {!!room && (
                <a href={"/#" + names[room].replaceAll(" ", "-")}>
                  Explore {stops[stop]} ↗
                </a>
              )}
              {stop === 8 ? (
                <button disabled={open} onClick={() => read()}>
                  {open ? "Opening…" : "Open guestbook"}
                </button>
              ) : stop === 9 ? (
                <Link href="/#Entrance">Exit</Link>
              ) : (
                <button onClick={() => visit(8)}>Guestbook →</button>
              )}
            </>
          )}
          {!hidden && (
            <>
              <button onClick={() => react("pet")}>Pet cat</button>
              <button onClick={() => react("meow")}>Meow</button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
export default function Page() {
  return (
    <Suspense>
      <Visit />
    </Suspense>
  );
}
