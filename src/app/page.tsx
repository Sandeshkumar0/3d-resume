"use client";
import { Walk, scrollToPosition } from "./Walk";
import { at, end, stop } from "../data/walk";
import "./walk.css";
import { identity } from "../data/identity";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { create } from "zustand";
import { names, topics, role } from "../data/resume";
import { Panels } from "./Panels";
const Water = dynamic(() => import("../three/Water"), { ssr: false });
const Door = dynamic(() => import("../three/Door"), { ssr: false });
const useTour = create(() => ({ room: 0, visited: [0], panel: "" }));
function go(i: number) {
  const next = "#" + names[(i + 9) % 9].replaceAll(" ", "-");
  if (location.hash === next)
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  else location.hash = next;
  openPanel("");
}
function openPanel(panel: string) {
  useTour.setState({ panel });
}
const icons = {
  arrow: "M3 12h18m-7-7 7 7-7 7",
  file: "M5 2h9l5 5v15H5z M13 2v6h6 M9 12h6m-6 4h5",
  map: "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17m6-14v17",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  terminal: "M4 5l7 7-7 7m9 0h8",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
};
function Icon({ id }: { id: keyof typeof icons }) {
  return (
    <svg
      aria-hidden
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={icons[id]} />
    </svg>
  );
}
export default function Home() {
  const { room, visited, panel } = useTour();
  const [motion, setMotion] = useState(false),
    [enter, setEnter] = useState(false),
    [day, setDay] = useState(false);
  const [position, setPosition] = useState(0);
  const view = at(position);
  const walking = room !== 0;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const check = () =>
      setMotion(!mq.matches && !!window.WebGL2RenderingContext);
    let current = 0,
      frame = 0,
      setting = false;
    history.scrollRestoration = "manual";
    let last = 0;
    function draw(now: number) {
      const dt = last ? Math.min(200, now - last) : 16;
      last = now;
      frame = 0;
      if (setting || !useTour.getState().room) return;
      const length = document.documentElement.scrollHeight - innerHeight;
      if (length <= 0) return;
      const target = Math.min(end, Math.max(0, (scrollY / length) * end));
      current =
        mq.matches || Math.abs(target - current) < 0.002
          ? target
          : current + (target - current) * (1 - Math.exp(-dt / 82));
      setPosition(current);
      const next = at(current).room;
      if (next !== useTour.getState().room) {
        useTour.setState((s) => ({
          room: next,
          visited: Array.from(new Set([...s.visited, next])),
        }));
        history.replaceState(
          history.state,
          "",
          "#" + names[next].replaceAll(" ", "-"),
        );
      }
      if (current !== target) frame = requestAnimationFrame(draw);
      else last = 0;
    }
    function scroll() {
      if (!frame && !setting) frame = requestAnimationFrame(draw);
    }
    function align() {
      setting = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        window.scrollTo({
          top:
            (current / end) *
            (document.documentElement.scrollHeight - innerHeight),
          behavior: "instant",
        });
        frame = 0;
        setting = false;
      });
    }
    window.addEventListener("scroll", scroll);
    window.addEventListener("resize", align);
    const sync = () => {
      const ground = location.hash === "#Ground-Floor";
      const i = ground
        ? 1
        : Math.max(
            0,
            names.findIndex(
              (n) => n.replaceAll(" ", "-") === location.hash.slice(1),
            ),
          );
      current = i && !ground ? stop(i) : 0;
      setPosition(current);
      align();
      useTour.setState((s) => ({
        room: i,
        panel: "",
        visited: Array.from(new Set([...s.visited, i])),
      }));
      setEnter(false);
    };
    const keys = (e: KeyboardEvent) => {
      const { panel, room } = useTour.getState();
      if (panel) return;
      if (e.key === "ArrowRight") go(room + 1);
      if (e.key === "ArrowLeft") go(room - 1);
      if (e.key === "Escape") setEnter(false);
    };
    check();
    sync();
    mq.addEventListener("change", check);
    window.addEventListener("hashchange", sync);
    window.addEventListener("keydown", keys);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", align);
      mq.removeEventListener("change", check);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    if (enter) {
      const t = setTimeout(() => {
        location.hash = "Ground-Floor";
      }, 5500);
      return () => clearTimeout(t);
    }
  }, [enter]);
  return (
    <>
      {walking && (
        <div
          aria-hidden
          style={{ height: "calc(100vh + " + end * 85 + "svh)" }}
        />
      )}
      <main
        className={
          "tour " + (room ? "inside walking " : "") + (day ? "day" : "")
        }
        data-stage={
          walking
            ? view.scope > 0.5
              ? "telescope"
              : view.inside
                ? "room"
                : "hall"
            : "entrance"
        }
      >
        <div
          key={room}
          className="plate"
          role="img"
          aria-label={room ? names[room] : identity.description}
          style={{
            backgroundImage: room
              ? undefined
              : "url(" + identity.first + "), url(/images/house.webp)",
          }}
        />
        {!room && motion && !enter && <Water />}
        <div className="shade" />
        <header>
          <button className="brand" onClick={() => go(0)} aria-label="Entrance">
            <svg
              viewBox="0 0 44 48"
              width="42"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <path d="M22 2 41 13v22L22 46 3 35V13zM3 13l19 11 19-11M22 24v22M12 18l19-11M12 18v11l10 6m10-16v11l9 5" />
            </svg>
            Sandesh Kumar
          </button>
          <nav>
            {[0, 1, 3, 8].map((i) => (
              <button
                key={i}
                aria-current={room === i ? "page" : undefined}
                onClick={() => go(i)}
              >
                {i === 1 ? "About" : topics[i]}
              </button>
            ))}
          </nav>
          <div className="tools">
            <button
              title="Terminal"
              aria-label="Terminal"
              onClick={() => openPanel("Terminal")}
            >
              <Icon id="terminal" />
            </button>
            <button
              aria-label="Switch lighting"
              title="Switch lighting"
              aria-pressed={day}
              onClick={() => setDay(!day)}
            >
              <Icon id="sun" />
            </button>
            <button className="plan" onClick={() => openPanel("Floor plan")}>
              <Icon id="map" />
              Floor Plan
            </button>
          </div>
        </header>
        {room ? (
          <>
            {view.travel > 0.55 && (
              <div
                className="room-layer"
                inert={!view.inside || view.scope > 0.5}
                style={{
                  opacity: motion
                    ? Math.min(1, Math.max(0, (view.travel - 0.76) / 0.16))
                    : Number(view.inside),
                }}
              >
                <Panels
                  motion={motion}
                  focus={panel}
                  {...{ room, go }}
                  openPanel={(label) =>
                    room === 8 && label === "Future"
                      ? scrollToPosition(end)
                      : openPanel(label)
                  }
                />
              </div>
            )}
            <Walk position={position} motion={motion} go={go} />
          </>
        ) : (
          <section className="intro">
            <small>Sandesh Kumar</small>
            <h1>
              The Architecture
              <br />
              of <em>Me.</em>
            </h1>
            <h3>{role.replace("|", "  /  ")}</h3>
            <p>
              A collection of everything I have learned,
              <br /> built and experienced.
            </p>
            <div className="actions">
              <button
                className="primary"
                onClick={() =>
                  motion && !document.querySelector("canvas[data-unavailable]")
                    ? setEnter(true)
                    : go(1)
                }
              >
                Explore My World <Icon id="arrow" />
              </button>
              <Link prefetch={false} href="/resume">
                <Icon id="file" />
                Quick Resume
              </Link>
            </div>
          </section>
        )}
        <footer>
          <span>
            <Icon id="pin" />
            Bhubaneswar, India
          </span>
          <div className="step">
            <button aria-label="Previous room" onClick={() => go(room - 1)}>
              <Icon id="arrow" />
            </button>
            <b>0{room + 1}</b>
            <i
              style={{
                background:
                  "linear-gradient(to right,var(--gold) " +
                  ((room + 1) * 100) / 9 +
                  "%,#ffffff52 0)",
              }}
            />
            09
            <button aria-label="Next room" onClick={() => go(room + 1)}>
              <Icon id="arrow" />
            </button>
          </div>
        </footer>
        {enter && (
          <div className="entry">
            <Door
              done={() => {
                location.hash = "Ground-Floor";
              }}
            />
            <button autoFocus onClick={() => go(1)}>
              Skip →
            </button>
          </div>
        )}
        <dialog ref={dialog} onCancel={() => openPanel("")}>
          <button
            aria-label="Close"
            className="close"
            onClick={() => openPanel("")}
          >
            ×
          </button>
          {panel && (
            <Panels key={panel} {...{ room, visited, panel, openPanel, go }} />
          )}
        </dialog>
      </main>
    </>
  );
}
