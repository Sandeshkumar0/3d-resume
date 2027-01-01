"use client";
import Link from "next/link";
import { useCallback } from "react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { discoveries } from "../../three/house/behavior";
import {
  awards,
  pdf,
  github,
  linkedin,
  email,
  projects,
} from "../../data/resume";
import { request, type Note } from "../guestbook/ink";
import "@fontsource/instrument-serif/latin-400.css";
import type { Sessions } from "../../data/studio";
import "./tour.css";
import "./studio.css";
const House = dynamic(() => import("../../three/house/House"), {
  ssr: false,
  loading: () => <div>Opening the house…</div>,
});
const Notebook = dynamic(() => import("../guestbook/Notebook"));
import {
  chapters,
  chapter,
  end,
  last,
  indexAt,
  stations,
  titles,
} from "../../data/journey";
const Study = dynamic(() => import("./Study"));
function Visit() {
  const q = useSearchParams();
  const start = q.has("book") || q.has("exit") ? end : 0;
  const [stop, arrive] = useState(start),
    [menu, toggle] = useState(""),
    [lite, light] = useState(false),
    [instant, skip] = useState(false),
    [focus, focusOn] = useState(-1),
    [honor, choose] = useState(-1);
  const scroller = useRef<HTMLDivElement>(null),
    progress = useRef(stations[start]),
    intro = useRef<HTMLDivElement>(null),
    returnTo = useRef<HTMLElement | null>(null);
  const [open, unfold] = useState(false),
    [writing, write] = useState(false),
    [notes, set] = useState<Note[]>([]),
    [note, select] = useState<Note>(),
    [hidden, hide] = useState(false),
    [sound, enable] = useState(false),
    [action, change] = useState({ kind: "sit" }),
    [wait, ready] = useState(true);
  const [finds, found] = useState<string[]>([]),
    [returning, welcome] = useState(false);

  const [posters, setPosters] = useState<Record<number, string>>({});
  const [sessions] = useState<Sessions>(() => new Map());
  const locked = focus >= 0 || open;
  useEffect(() => {
    const v = scroller.current!;
    v.scrollTop = progress.current * (v.scrollHeight - v.clientHeight);
    function resize() {
      v.scrollTop = progress.current * (v.scrollHeight - v.clientHeight);
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  function visit(i: number) {
    if (!stop) cue(true);
    const v = scroller.current!;
    const n = Math.min(end, Math.max(0, i));
    v.scrollTop = stations[n] * (v.scrollHeight - v.clientHeight);
    progress.current = stations[n];
    toggle("");
  }
  const show = useCallback(
    (i: number, h = 0) => {
      if (i === 2) h = -2;
      if (focus < 0) {
        returnTo.current = document.activeElement as HTMLElement;
        history.pushState({ ...history.state, study: true }, "", location.href);
      }
      focusOn(i);
      choose(i === last + 1 || h === -2 ? h : -1);
      toggle("");
    },
    [focus],
  );
  function close() {
    if (history.state?.study) history.back();
    else focusOn(-1);
  }
  useEffect(() => {
    function back() {
      focusOn(-1);
      choose(-1);
      requestAnimationFrame(() =>
        (returnTo.current?.isConnected && returnTo.current !== document.body
          ? returnTo.current
          : scroller.current?.querySelector<HTMLButtonElement>(
              ".base div button",
            )
        )?.focus({ preventScroll: true }),
      );
    }
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") {
        toggle("");
        if (open) {
          write(false);
          unfold(false);
        }
        return;
      }
      if (locked || e.altKey || e.metaKey || e.ctrlKey) return;
      const dir = ["ArrowDown", "PageDown", "ArrowRight"].includes(e.key)
        ? 1
        : ["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)
          ? -1
          : 0;
      if (dir) {
        e.preventDefault();
        visit(indexAt(progress.current) + dir);
      }
    }
    window.addEventListener("popstate", back);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("popstate", back);
      window.removeEventListener("keydown", keys);
    };
  });
  useEffect(() => {
    if (open) {
      const id = setTimeout(() => write(true), 1250);
      return () => clearTimeout(id);
    }
  }, [open]);
  const audio = useRef<AudioContext | null>(null),
    hits = useRef(0);
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !document.createElement("canvas").getContext("webgl2")
    ) {
      location.replace(start ? "/guestbook" : "/resume");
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
  }, [start]);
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
    if (kind === "menu") {
      toggle(menu === "cat" ? "" : "cat");
      return;
    }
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

  function read(n?: Note) {
    select(n);
    unfold(true);
    toggle("");
  }
  const c = chapter(stop),
    project = projects[stop - 3];
  return (
    <>
      {focus >= 0 && (
        <Study
          key={focus}
          sessions={sessions}
          display={(text) => setPosters((old) => ({ ...old, [focus]: text }))}
          i={focus}
          h={honor}
          show={show}
          close={close}
        />
      )}
      {writing && (
        <div className="openBook">
          <Notebook
            sound={() => {
              const a = audio.current;
              if (!a || !sound) return;
              const buffer = a.createBuffer(1, a.sampleRate, a.sampleRate);
              const samples = buffer.getChannelData(0);
              for (let i = 0; i < samples.length; i++)
                samples[i] =
                  Math.sin(i * i * 0.51) *
                  0.5 *
                  0.037 *
                  Math.sin((i * 24) / a.sampleRate) ** 4;
              const source = a.createBufferSource(),
                filter = a.createBiquadFilter();
              filter.type = "bandpass";
              filter.frequency.value = 3400;
              source.buffer = buffer;
              source.connect(filter).connect(a.destination);
              source.start();
            }}
            selected={note}
            close={() => {
              unfold(false);
              write(false);
            }}
          />
        </div>
      )}

      <div
        className="journey"
        ref={scroller}
        inert={locked}
        style={{ overflowY: locked ? "hidden" : "auto" }}
        onScroll={(e) => {
          if (locked) return;
          const v = e.currentTarget;
          progress.current = Math.max(
            0,
            Math.min(1, v.scrollTop / (v.scrollHeight - v.clientHeight)),
          );
          if (intro.current)
            intro.current.style.opacity = String(
              Math.max(0, 1 - progress.current / 0.037),
            );
        }}
      >
        <div className="stage">
          {!wait && (
            <House
              {...{
                instant,
                posters,
                progress,
                stop,
                arrive,
                visit,
                focus,
                honor,
                show,
                hidden,
                lite,
                open,
                writing,
                notes,
                read,
                action,
                react,
              }}
            />
          )}
          <div className="mast">
            <a href="/resume" aria-label="Sandesh Kumar · Quick Portfolio">
              <b>SK</b> <span>Sandesh Kumar</span>
            </a>
            <div>
              <button onClick={() => show(0, -2)}>Terminal</button>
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
              <button
                aria-expanded={menu === "nav"}
                onClick={() => toggle(menu === "nav" ? "" : "nav")}
              >
                Menu
              </button>
              <a href={pdf}>Résumé ↗</a>
            </div>
          </div>
          {menu && (
            <nav
              className="drawer"
              aria-label={menu === "nav" ? "Menu" : "Ginger"}
            >
              <button onClick={() => toggle("")}>Close ×</button>
              {menu === "nav" ? (
                <>
                  <a href="/resume">Newspaper</a>
                  <Link href="/">Entrance</Link>
                  <Link href="/resume#projects">Explore Projects ↗</Link>
                  <a href="/guestbook">Text guestbook</a>
                  <button onClick={() => skip(!instant)} aria-pressed={instant}>
                    Skip transitions {instant ? "on" : "off"}
                  </button>
                  <button onClick={() => light(!lite)} aria-pressed={lite}>
                    Lightweight mode {lite ? "on" : "off"}
                  </button>
                  <button onClick={() => hide(!hidden)}>
                    {hidden ? "Show cat" : "Hide cat"}
                  </button>
                  {!hidden && (
                    <button onClick={() => toggle("cat")}>Meet Ginger</button>
                  )}
                  {chapters.map((v, j) =>
                    j === 2 ? null : (
                      <button
                        key={v}
                        onClick={() =>
                          visit(stations.findIndex((_, k) => chapter(k) === j))
                        }
                      >
                        {v}
                      </button>
                    ),
                  )}
                </>
              ) : (
                <>
                  <button onClick={() => react("pet")}>Pet cat</button>
                  <button onClick={() => react("meow")}>Meow</button>
                  {!stop && (
                    <>
                      <span role="status">
                        {finds.length === 3
                          ? "Ginger’s friend"
                          : finds.length + " / 3 discoveries"}
                      </span>
                      {discoveries.map((k, j) => (
                        <button key={k} onClick={() => react(k)}>
                          {["Yarn ball", "Cardboard box", "Food bowl"][j]}
                        </button>
                      ))}
                    </>
                  )}
                </>
              )}
            </nav>
          )}
          <nav className="rail" aria-label="Chapters">
            {chapters.map((name, j) =>
              j === 2 ? null : (
                <button
                  key={name}
                  title={name}
                  aria-label={name}
                  aria-current={c === j ? "step" : undefined}
                  onClick={() =>
                    visit(stations.findIndex((_, k) => chapter(k) === j))
                  }
                >
                  <i />
                </button>
              ),
            )}
          </nav>
          {!stop && (
            <div ref={intro} className="intro">
              <small>{returning ? "Welcome back" : "Welcome home"}</small>
              <h1>Hi, I’m Sandesh.</h1>
              <p>Welcome to my little corner of the internet.</p>
            </div>
          )}
          {stop === end && (
            <div className="farewell">
              <p>Thanks for being a small part of my journey.</p>
              <a href={github}>GitHub</a>
              <a href={linkedin}>LinkedIn</a>
              <a href={"mailto:" + email}>Email</a>
            </div>
          )}
          <nav className="sideNavigation" aria-label="Tour navigation">
            <button
              className="tourPrevious"
              aria-label="Previous"
              disabled={!stop}
              onClick={() => visit(stop - 1)}
            >
              ←
            </button>
            {stop === end ? (
              <Link className="tourNext" href="/">
                Exit
              </Link>
            ) : (
              <button
                className="tourNext"
                aria-label="Next"
                onClick={() => visit(stop + 1)}
              >
                →
              </button>
            )}
          </nav>
          {stop > 0 && (
            <div className="base">
              <div aria-live="polite">
                {stop === 2 ? (
                  <span className="deskActions">
                    <button onClick={() => show(2, -2)}>
                      Open Ubuntu terminal
                    </button>
                    <button onClick={() => visit(3)}>
                      Continue to Projects →
                    </button>
                  </span>
                ) : stop === end ? (
                  <button onClick={() => read()}>Sign the guestbook ↗</button>
                ) : stop === last + 1 ? (
                  <div className="awards">
                    {awards.map((a, j) => (
                      <button
                        key={j}
                        aria-label={a.title.split(" · ")[0]}
                        onClick={() => show(stop, j)}
                      >
                        <span className="awardIndex">{j + 1}</span>
                        <span className="awardName">
                          {a.title.split(" · ")[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <button onClick={() => show(stop)}>
                    {project ? "Explore " + project.title : titles[stop]} ↗
                  </button>
                )}
              </div>
              {project && (
                <button
                  aria-label="Project Terminal"
                  onClick={() => show(stop, -2)}
                >
                  &gt;_
                </button>
              )}
            </div>
          )}
        </div>
        <div style={{ height: "2400svh" }} aria-hidden="true" />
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
