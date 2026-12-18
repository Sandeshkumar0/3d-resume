import dynamic from "next/dynamic";
import { Request } from "./Request";
import { Wall } from "./Wall";
import { Terminal } from "./Terminal";
import { useState } from "react";
import Link from "next/link";
import {
  names,
  topics,
  projects,
  email,
  github,
  type Entry,
} from "../data/resume";
import { rooms } from "../data/rooms";
import { Links } from "./links";
const RoomView = dynamic(() => import("../three/RoomView"), { ssr: false });
function Detail({ item }: { item: Entry }) {
  const [step, set] = useState(-1);
  return (
    <article>
      <h2>{item.title}</h2>
      <p>{item.body}</p>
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
function Exhibits({ entries }: { entries: Entry[] }) {
  const [i, set] = useState(0);
  return (
    <>
      {entries.length > 1 && (
        <div className="mt-6">
          {entries.map((e, j) => (
            <button key={e.title} aria-pressed={i === j} onClick={() => set(j)}>
              {e.title}
            </button>
          ))}
        </div>
      )}
      {entries[i] && <Detail key={i} item={entries[i]} />}
    </>
  );
}
export function Panels({
  room,
  motion = false,
  focus = "",
  visited = [],
  panel,
  openPanel,
  go,
}: {
  room: number;
  motion?: boolean;
  focus?: string;
  visited?: number[];
  panel?: string;
  openPanel: (s: string) => void;
  go: (i: number) => void;
}) {
  const spots = rooms[room];
  if (!panel)
    return (
      <>
        <div className="pan" key={room}>
          <div
            className="spots"
            style={{ backgroundImage: "url(/images/" + room + ".webp)" }}
          >
            {motion && <RoomView room={room} focus={focus} />}
            {spots.map(([x, y, label]) => (
              <button
                key={label}
                className="mark"
                style={{ left: x + "%", top: y + "%" }}
                aria-label={label}
                onClick={() => openPanel(label)}
              >
                +<span>{label}</span>
              </button>
            ))}
          </div>
        </div>
        <section className="room" aria-live="polite">
          <small>
            0{room} / {topics[room]}
          </small>
          <h1>{names[room]}</h1>
          <button onClick={() => openPanel("Room guide")}>
            View objects ↗
          </button>
        </section>
        <Link prefetch={false} className="quick" href="/resume">
          Quick Resume ↗
        </Link>
      </>
    );
  if (panel === "Terminal") return <Terminal />;
  if (panel === "Floor plan")
    return (
      <>
        <small>Floor plan · ✓ visited</small>
        <div className="map">
          {names.map((n, i) => (
            <button
              key={n}
              aria-current={i === room ? "location" : undefined}
              onClick={() => go(i)}
            >
              0{i} {n} {visited.includes(i) ? "✓" : ""}
              <br />
              {topics[i]}
            </button>
          ))}
        </div>
        <Link href="/resume">Quick Resume ↗</Link>
      </>
    );
  if (panel === "Room guide")
    return (
      <>
        <small>{names[room]}</small>
        <div className="mt-5">
          {spots.map((s) => (
            <button key={s[2]} onClick={() => openPanel(s[2])}>
              {s[2]}
            </button>
          ))}
        </div>
      </>
    );
  return (
    <>
      <small>{panel}</small>
      {panel === "GitHub" && <Wall />}
      {room === 5 && <Request />}
      <Exhibits entries={spots.find((s) => s[2] === panel)?.[3] ?? []} />
      {panel === "Contact" && (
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
      )}
      <Links />
    </>
  );
}
