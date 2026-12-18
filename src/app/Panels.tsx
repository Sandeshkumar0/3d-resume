import dynamic from "next/dynamic";
import { Request } from "./Request";
import { Wall } from "./Wall";
import { Terminal } from "./Terminal";
import { useState } from "react";

import {
  names,
  topics,
  projects,
  email,
  github,
  type Entry,
} from "../data/resume";
import { exhibits, frames, pages, quotes } from "../data/frames";
import {
  at,
  ease,
  starts,
  end,
  milestones,
  years,
  captions,
} from "../data/walk";
import { scrollToPosition } from "./Walk";
import { Links } from "./links";
const RoomView = dynamic(() => import("../three/RoomView"), { ssr: false });
function Detail({ item }: { item: Entry }) {
  const [step, set] = useState(-1);
  return (
    <article>
      <h2>{item.title}</h2>
      <p>
        {item.body
          .replace("850+", "at least 850")
          .replace("10+", "at least 10")
          .replace("C++", "C plus plus")
          .replace("+91-", "India (91) ")}
      </p>
      {item.repo && <a href={github + "/" + item.repo}>GitHub source ↗</a>}
      {item.demo && <a href={item.demo}>Open demo ↗</a>}
      {item.flow && (
        <div className="my-6">
          <small>Conceptual flow</small>
          <div>
            {item.flow.map((s, i) => (
              <button key={s} aria-pressed={step === i} onClick={() => set(i)}>
                {i ? "→ " : ""}
                {s}
              </button>
            ))}
          </div>
          {step >= 0 && (
            <p>
              {step + 1} / {item.flow.length} · {item.flow[step]}{" "}
              {item.flow[step + 1]
                ? "feeds " + item.flow[step + 1]
                : "completes this flow."}
            </p>
          )}
        </div>
      )}
      {item.related !== undefined && (
        <details>
          <summary>Related project · {projects[item.related].title}</summary>
          <Detail item={projects[item.related]} />
        </details>
      )}
    </article>
  );
}
export function RoomFrame({
  position,
  motion,
}: {
  position: number;
  motion: boolean;
}) {
  const view = at(position);
  const { room, index, reading, release, local, scope } = view;
  const list = pages[room];
  const focus = motion ? view.focus : Number(view.focus > 0.5);
  const [x, y, w, h] = frames[room];
  const selected = Math.floor(reading * list.length);
  const entry = list[selected];
  const base = starts[index];
  const read = (i: number) =>
    scrollToPosition(
      base + 1.86 + ((release - 1.86) * (i + 0.42)) / list.length,
    );
  const active = focus > 0.74;
  const quote = quotes[room];
  const approach =
    room === 6 ? ease((local - 3.63) / 0.66) : room === 8 ? scope : 0;
  const shift = motion ? approach : 0;
  const label =
    room === 6 ? "Climb stairs" : room === 8 ? "Look through telescope" : "";
  return (
    <div
      className="exhibition"
      data-room={room}
      style={
        {
          "--f": focus,
          "--away": 1 - focus,
          "--sx": x + "%",
          "--sy": y + "%",
          "--wall-y": (y - 50) * 0.56 + "vw",
          "--wall-h": h * 0.56 + "vw",
          "--sw": w + "%",
          "--sh": h + "%",
          "--turn": shift,
        } as React.CSSProperties
      }
    >
      <div
        className="scene-photo"
        style={{ backgroundImage: "url(/images/" + room + ".webp)" }}
      >
        {motion && <RoomView room={room} focus={focus} />}
        {focus < 0.35 &&
          exhibits[room].map(([left, top, width, index, title]) => (
            <button
              key={title}
              className="exhibit"
              style={{
                left: left + "%",
                top: top + "%",
                width: width + "%",
                opacity: 1 - focus / 0.35,
              }}
              onClick={() => read(index)}
            >
              {title}
            </button>
          ))}
        {room === 6 && (
          <div className="wall-dates" style={{ opacity: 1 - focus }}>
            {["2020", "2022", "2023"].map((year, i) => (
              <button
                key={year}
                onClick={() => scrollToPosition(base + 4.6 + i * 1.05)}
              >
                {year}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="vignette" />
      <div className="room-caption" style={{ opacity: 1 - focus }}>
        <small>
          0{room} / {topics[room]}
        </small>
        <h1>{names[room]}</h1>
        {label && (
          <button
            className="destination"
            onClick={() => scrollToPosition(room === 6 ? base + 4.6 : end)}
          >
            {label} ↗
          </button>
        )}
      </div>
      <section
        className="folio"
        style={{ opacity: 1 - shift }}
        aria-label={topics[room]}
        data-reading={active}
      >
        {!active ? (
          <button
            className="inscription"
            aria-label={"Read " + topics[room] + " frame"}
            onClick={() => read(0)}
          >
            <span>{topics[room]}</span>
            <i />
            <strong>{quote}</strong>
          </button>
        ) : (
          <div className="paper">
            <div className="folio-head">
              <small>
                0{room} / {topics[room]}
              </small>
              <button onClick={() => scrollToPosition(base + release + 0.68)}>
                Back to room ↘
              </button>
            </div>
            <blockquote>{quote}</blockquote>
            <div className="print" key={selected} aria-live="polite">
              {room === 6 ? (
                <ol className="years">
                  {milestones.map((m, i) => (
                    <li key={m.title}>
                      <button
                        onClick={() => scrollToPosition(base + 4.6 + i * 1.05)}
                      >
                        <b>{years[i]}</b>
                        <span>
                          {m.title}
                          <em>{captions[i]}</em>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              ) : entry.title === "GitHub" ? (
                <Wall />
              ) : entry.title === "Request flow" ? (
                <Request />
              ) : (
                <Detail item={entry} />
              )}
              {room === 8 && selected === 1 && <Contact />}
            </div>
            {list.length > 1 && (
              <div className="folio-nav">
                <button
                  aria-label="Previous entry"
                  onClick={() =>
                    read((selected + list.length - 1) % list.length)
                  }
                >
                  ←
                </button>
                <select
                  aria-label="Choose entry"
                  value={selected}
                  onChange={(e) => read(Number(e.target.value))}
                >
                  {list.map((item, i) => (
                    <option key={item.title} value={i}>
                      {i + 1} / {list.length} · {item.title}
                    </option>
                  ))}
                </select>
                <button
                  aria-label="Next entry"
                  onClick={() => read((selected + 1) % list.length)}
                >
                  →
                </button>
              </div>
            )}
            <Links />
          </div>
        )}
      </section>
    </div>
  );
}
function Contact() {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        location.href =
          "mailto:" +
          email +
          "?body=" +
          encodeURIComponent(
            String(new FormData(e.currentTarget).get("message")),
          );
      }}
    >
      <input
        name="message"
        required
        placeholder="Your message"
        aria-label="Message"
      />
      <button>Open email app ↗</button>
    </form>
  );
}
export function Panels({
  room,
  visited,
  panel,
  go,
}: {
  room: number;
  visited: number[];
  panel: string;
  go: (i: number) => void;
}) {
  if (panel === "Terminal") return <Terminal />;
  if (panel === "Floor plan")
    return (
      <>
        <h2>Floor plan</h2>
        <div className="dollhouse">
          {names.slice(1).map((n, j) => (
            <button
              key={n}
              aria-label={n}
              aria-current={room === j + 1 ? "location" : undefined}
              onClick={() => go(j + 1)}
              style={{
                backgroundPosition:
                  ((j % 4) * 100) / 3 + "% " + (j < 4 ? "top" : "bottom"),
              }}
            >
              <span>
                0{j + 1} {n}
                {visited.includes(j + 1) ? " ✓" : ""}
              </span>
            </button>
          ))}
        </div>
        <button onClick={() => go(0)}>Entrance</button>
      </>
    );
  return null;
}
