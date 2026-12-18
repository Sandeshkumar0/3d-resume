import { stepTop } from "../data/steps";
import dynamic from "next/dynamic";
import {
  at,
  ease,
  end,
  milestones,
  years,
  captions,
  order,
  starts,
} from "../data/walk";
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
  const { index, travel, inside, room, scope, stairs, step, flight } =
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
        </div>
      )}
      {room === 6 && stairs > 0 && travel > 0.76 && (
        <section
          className="stairwell"
          style={{
            opacity: motion ? stairs * ease((travel - 0.76) / 0.18) : 1,
          }}
        >
          <div className="flight">
            {motion && <Stairs progress={flight} />}
            {milestones.map((m, i) => (
              <button
                key={m.title}
                className="riser"
                style={{ top: stepTop(i, motion ? flight : 0) + "%" }}
                aria-current={i === step ? "step" : undefined}
                onClick={() => scrollToPosition(starts[index] + 4.6 + i * 1.05)}
              >
                {years[i]} ·{" "}
                {i < 2
                  ? captions[i]
                  : i === 2
                    ? "KIIT"
                    : m.title.split(" · ")[0]}
              </button>
            ))}
          </div>
          <div className="landing" aria-live="polite">
            <small>
              {years[step]} · {captions[step]}
            </small>
            <h2>{milestones[step].title.split(" · ")[0]}</h2>
            {step >= 2 && <p>{milestones[step].body}</p>}
            <div>
              <button
                onClick={() =>
                  scrollToPosition(
                    starts[index] +
                      (step === 0 ? 3.7 : 4.6 + (step - 1) * 1.05),
                  )
                }
              >
                {step === 0 ? "← Gallery" : "← Earlier"}
              </button>
              <button
                onClick={() =>
                  scrollToPosition(
                    starts[index] + (step === 4 ? 11 : 4.6 + (step + 1) * 1.05),
                  )
                }
              >
                {step === 4 ? "Upper floor ↗" : "Next step ↑"}
              </button>
            </div>
          </div>
        </section>
      )}
      {room === 8 && scope > 0 && (
        <div className="scope" style={{ opacity: scope }}>
          <div
            className="lens"
            style={{
              backgroundSize: (motion ? 160 + 120 * scope : 200) + "% auto",
            }}
          ></div>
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
