import dynamic from "next/dynamic";
import { at, ease, end, honors, milestones, order, starts } from "../data/walk";
import { names, topics, goals } from "../data/resume";
import Link from "next/link";
const Stairs = dynamic(() => import("../three/Stairs"), { ssr: false });
const centers = [19.8, 41.1, 62.3, 83.75];
export function scrollToPosition(p: number) {
  const height = document.documentElement.scrollHeight - innerHeight;
  scrollTo({
    top: (p / end) * height,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}
export function Walk({
  position,
  motion,
  go,
}: {
  position: number;
  motion: boolean;
  go: (n: number) => void;
}) {
  const { index, travel, inside, room, scope, chapter, progress } =
    at(position);
  const slot = index % 4,
    center = centers[slot];
  const approach = motion ? ease((travel - 0.05) / 0.81) : 0;
  const open = motion ? ease((travel - 0.36) / 0.33) : 0;
  const zoom =
    1 + 1.5 * approach + 4.65 * (motion ? ease((travel - 0.63) / 0.33) : 0);
  const slide = 1 - 1 / zoom;
  const offset = (50 - center) * slide * 1.16;
  const floor = index < 4 ? 0 : 4;
  const stories = room === 4 ? honors : room === 6 ? milestones : [];
  const story = stories[Math.floor(chapter * stories.length)];
  const viewing = scope > 0.5;
  const show = inside || travel > 0.8;
  return (
    <>
      {!inside && (
        <div
          className="foyer"
          style={{ opacity: motion ? 1 - ease((travel - 0.79) / 0.15) : 1 }}
        >
          <div
            className="corridor"
            style={{
              transform:
                "scale(" +
                zoom +
                ") translate(" +
                offset +
                "%," +
                -4 * slide +
                "%)",
            }}
          >
            {centers.map((x, i) => {
              const id = order[floor + i];
              return (
                <button
                  className="portal"
                  key={id}
                  style={{ left: x + "%" }}
                  onClick={() => scrollToPosition(starts[floor + i] + 1.12)}
                  aria-label={"Enter " + names[id]}
                >
                  {slot === i && open > 0 && (
                    <span
                      className="beyond"
                      style={{
                        backgroundImage: "url(/images/" + id + ".webp)",
                      }}
                    >
                      {[0, 1].map((side) => (
                        <i
                          key={side}
                          style={{
                            backgroundPosition:
                              (x - 7.2 + side * 7.2) / 0.928 + "% 57.8%",
                            transform:
                              "rotateY(" + (side ? -1 : 1) * open * 94 + "deg)",
                          }}
                        />
                      ))}
                    </span>
                  )}
                  <span
                    className="plaque"
                    style={{ opacity: 1 - ease(travel / 0.38) }}
                  >
                    {names[id]}
                  </span>
                </button>
              );
            })}
          </div>
          <div
            className="hall-title"
            style={{ opacity: 1 - ease(travel / 0.52) }}
          >
            <small>{floor ? "Level 02" : "Level 01"}</small>
            <h2>{floor ? "Upper floor" : "Ground floor"}</h2>
          </div>
          <div className="directions">↓ Scroll to enter {names[room]}</div>
        </div>
      )}
      {room === 6 && chapter > 0.06 && travel > 0.76 && (
        <div
          className="stairwell"
          style={{
            opacity: motion
              ? ease((chapter - 0.06) / 0.18) * ease((travel - 0.76) / 0.18)
              : 1,
          }}
        >
          {motion && <Stairs progress={progress} />}
        </div>
      )}
      {show && story && (
        <section className="chapter" key={story.title}>
          <small>
            {room === 6 ? "Staircase" : "Achievements"} ·{" "}
            {Math.floor(chapter * stories.length) + 1} / {stories.length}
          </small>
          <h2>{story.title}</h2>
          <p>{story.body}</p>
        </section>
      )}
      {room === 6 && inside && (
        <div
          aria-hidden
          className="ascent"
          style={{ height: progress * 42 + "vh" }}
        />
      )}
      {room === 8 && scope > 0 && (
        <div className="scope" style={{ opacity: scope }}>
          <div
            className="lens"
            style={{
              backgroundSize: (motion ? 160 + 120 * scope : 200) + "% auto",
            }}
          >
            <span>+</span>
          </div>
          <section>
            <small>Telescope · Future goals</small>
            <h2>{goals.title}</h2>
            <p>{goals.body}</p>
            <button onClick={() => scrollToPosition(starts[7] + 1.1)}>
              ← Back to terrace
            </button>
            <button onClick={() => go(0)}>Entrance ↑</button>
          </section>
        </div>
      )}
      {inside && !viewing && (
        <button
          className="continue"
          onClick={() =>
            scrollToPosition(
              stories.length && chapter < 1 - 1 / stories.length
                ? starts[index] +
                    1 +
                    ((Math.floor(chapter * stories.length) + 1.2) *
                      (room === 4 ? 4 : 3)) /
                      stories.length
                : room === 8
                  ? end
                  : starts[index + 1] + 1.1,
            )
          }
        >
          {room === 8
            ? "Look through telescope"
            : room === 6
              ? "Climb the stairs"
              : room === 4
                ? "Explore achievements"
                : "Scroll to continue"}{" "}
          ↓
        </button>
      )}
      {!inside && (
        <Link className="hall-resume" prefetch={false} href="/resume">
          Quick Resume ↗
        </Link>
      )}
      <div className="walk-progress" aria-hidden>
        <i style={{ width: (position / end) * 100 + "%" }} />
      </div>
      <span className="sr-only">{topics[room]}</span>
    </>
  );
}
