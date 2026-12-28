"use client";
import { Walk, scrollToPosition } from "./Walk";
import { at, end, stop } from "../data/walk";
import "./walk.css";
import "./portrait.css";
import { identity } from "../data/identity";
import { pdf } from "../data/resume";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { create } from "zustand";
import { names, topics } from "../data/resume";
import "./frames.css";
import "./journal.css";
import { Panels, RoomFrame } from "./Panels";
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
  file: "M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6",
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
  const startY = useRef(0);
  useEffect(() => {
    if (!motion || room) return;
    const house = new Image();
    house.src = "/images/house.webp";
    const timer = setTimeout(() => {
      void import("../three/Door");
    }, 350);
    return () => clearTimeout(timer);
  }, [motion, room]);
  const explore = () => {
    if (!room && !enter && !panel) {
      if (motion && !document.querySelector("canvas[data-unavailable]"))
        setEnter(true);
      else go(1);
    }
  };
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
      if (
        panel ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLInputElement
      )
        return;
      if (e.key === "ArrowRight") go(room + 1);
      if (e.key === "ArrowLeft") go(room - 1);
      if (e.key === "Escape") {
        setEnter(false);
        if (room) scrollToPosition(stop(room));
      }
      if (e.key === "ArrowDown" && room === 6 && at(current).stairs > 0.9) {
        e.preventDefault();
        const v = at(current);
        scrollToPosition(
          current - v.local + (v.step < 4 ? 4.6 + (v.step + 1) * 1.05 : 11),
        );
      }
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
      }, 3600);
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
        onWheel={(e) => {
          if (!e.ctrlKey && e.deltaY > 0) explore();
        }}
        onTouchStart={(e) => {
          startY.current = e.touches[0].clientY;
        }}
        onTouchEnd={(e) => {
          if (startY.current - e.changedTouches[0].clientY > 60) explore();
        }}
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
            backgroundImage: room ? undefined : "url(" + identity.first + ")",
          }}
        />
        {!room && motion && !enter && <Water />}
        <div className="shade" />
        <header
          inert={walking && view.focus > 0.7}
          style={{ opacity: walking ? 1 - view.focus : 1 }}
        >
          {!room ? (
            <div className="signature">
              <h1>Sandesh Kumar</h1>
              <p>AI &amp; Backend Engineer</p>
              <div className="lede">
                Every room has a story.
                <br />
                Every project has a purpose.
              </div>
            </div>
          ) : (
            <button
              className="brand"
              onClick={() => go(0)}
              aria-label="Entrance"
            >
              Sandesh
            </button>
          )}
          {room !== 0 && (
            <>
              {" "}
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
              </div>
            </>
          )}
          <div className="shortcuts">
            <a
              href="/house"
              aria-label="3D cat tour and guestbook"
              style={{ width: "auto", padding: "0 12px", fontSize: 13 }}
            >
              Cat tour
            </a>
            <a
              aria-label="Download résumé PDF"
              title="Download résumé PDF"
              href={pdf}
              download
            >
              <Icon id="file" />
            </a>
            <button
              className="plan"
              title="Floor Plan"
              aria-label="Floor Plan"
              onClick={() => openPanel("Floor plan")}
            >
              <Icon id="map" />
              {room !== 0 && "Floor Plan"}
            </button>
          </div>
        </header>
        {room ? (
          <>
            {view.travel > 0.55 && (
              <div
                className="room-layer"
                inert={!view.inside || view.scope > 0.5 || view.stairs > 0.5}
                style={{
                  opacity: motion
                    ? Math.min(1, Math.max(0, (view.travel - 0.76) / 0.16))
                    : Number(view.inside),
                }}
              >
                <RoomFrame key={room} position={position} motion={motion} />
              </div>
            )}
            <Walk position={position} motion={motion} go={go} />
          </>
        ) : (
          <button
            className="enter-portrait"
            aria-label="Explore My World"
            onClick={(e) => {
              if ((e.nativeEvent as PointerEvent).pointerType !== "touch")
                explore();
            }}
          >
            <span className="relief" aria-hidden="true">
              The Architecture
              <br />
              of Me
            </span>
          </button>
        )}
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
        <dialog
          aria-label={panel || undefined}
          className={panel === "Floor plan" ? "plan-sheet" : undefined}
          ref={dialog}
          onCancel={() => openPanel("")}
        >
          <button
            aria-label="Close"
            className="close"
            onClick={() => openPanel("")}
          >
            ×
          </button>
          {panel && <Panels key={panel} {...{ room, visited, panel, go }} />}
        </dialog>
      </main>
    </>
  );
}
