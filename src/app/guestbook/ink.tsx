export const colors = ["#252728", "#194889", "#22593d", "#882038", "#643784"];
export const inks = [
  "Black",
  "Royal blue",
  "Forest green",
  "Burgundy",
  "Purple",
];
export const faces = [
  "No avatar",
  "Nerd",
  "Hacker",
  "Artist",
  "Explorer",
  "Mischief",
  "Sleepy developer",
  "Gamer",
  "Robot",
  "Ghost",
  "Cat lover",
];
export type Note = {
  id: string;
  visitor_name: string;
  professional_role: string;
  country: string;
  message: string;
  avatar_id: number;
  ink_color: number;
  created_at: string;
  featured: number;
  moderation_status?: string;
  flagged?: number;
};
export type Stats = {
  total: number;
  countries: number;
  latest: string | null;
  recent: Note[];
};
export function Mascot({ id }: { id: number }) {
  if (!id) return null;
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 48 48"
      role="img"
      aria-label={faces[id]}
    >
      <path
        fill={
          [
            "",
            "#ecb440",
            "#4eb89b",
            "#ee8470",
            "#ffbd54",
            "#c584e2",
            "#7caee9",
            "#ec7997",
            "#7fbac2",
            "#dddaf9",
            "#f69042",
          ][id]
        }
        d={
          id === 9
            ? "M5 44V23A19 19 0 1 1 43 23V44L34 38L24 44L15 38Z"
            : id === 10 || id === 5
              ? "M4 6L17 14H31L44 6V29Q44 44 24 44T4 29Z"
              : id % 2
                ? "M3 32Q2 20 15 9T40 17Q54 44 24 44Q3 44 3 32"
                : "M5 17Q5 10 12 10H36Q43 10 43 17V35Q43 43 35 43H13Q5 43 5 35Z"
        }
      />
      <g fill="none" stroke="#282337" strokeWidth="2.5" strokeLinecap="round">
        <path
          d={
            [
              "",
              "M9 24a7 7 0 1 0 14 0a7 7 0 1 0-14 0M25 24a7 7 0 1 0 14 0a7 7 0 1 0-14 0",
              "M9 19H39L35 29H13Z",
              "M9 15Q20 1 39 10L13 15M24 7L27 3",
              "M4 16H44M13 14L18 5H30L36 14",
              "M12 18L20 21M28 21L36 18",
              "M12 24Q16 30 20 24M28 24Q32 30 36 24",
              "M5 28V21A19 19 0 0 1 43 21V28M2 23V31M46 23V31",
              "M24 10V4M22 4H26",
              "M17 15Q24 9 30 15",
              "M3 30L12 31M36 31L45 30",
            ][id]
          }
        />
        {id !== 6 && <path strokeWidth="4" d="M16 24v2M32 24v2" />}
        <path d={id === 5 ? "M19 35Q27 37 30 31" : "M20 34Q24 38 28 34"} />
      </g>
    </svg>
  );
}
export function Signature({
  note: n,
  writing,
}: {
  note: Note;
  writing?: boolean;
}) {
  return (
    <article style={{ color: colors[n.ink_color] }}>
      <Mascot id={n.avatar_id} />
      <div className="hand">
        {writing ? (
          <>
            <span className="sr-only">{n.message}</span>
            <span aria-hidden="true">
              {Array.from(n.message).map((c, i) => (
                <span
                  key={i}
                  className="letter"
                  style={{
                    animationDelay:
                      i * Math.min(38, 2300 / n.message.length) + "ms",
                  }}
                >
                  {c}
                </span>
              ))}
            </span>
          </>
        ) : (
          n.message
        )}
      </div>
      <strong>— {n.visitor_name}</strong>
      <div>{[n.professional_role, n.country].filter(Boolean).join(" · ")}</div>
      <time>{n.created_at.slice(0, 10)}</time>
    </article>
  );
}
export async function request(url: string, options: RequestInit = {}) {
  const res = await fetch(url, { cache: "no-store", ...options });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Please retry.");
  return data;
}
