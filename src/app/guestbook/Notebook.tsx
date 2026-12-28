"use client";
import { email } from "../../data/resume";
import { useState, useEffect } from "react";
import {
  type Note,
  type Stats,
  Signature,
  inks,
  faces,
  Mascot,
  request,
} from "./ink";
import "./paper.css";
const empty = {
  visitor_name: "",
  professional_role: "",
  country: "",
  message: "",
  avatar_id: 0,
  ink_color: 0,
  is_anonymous: false,
  website: "",
};
export default function Notebook({
  sound,
  selected,
  close,
}: {
  sound?: () => void;
  selected?: Note;
  close?: () => void;
}) {
  const [paused, pause] = useState(false);
  const [form, set] = useState(empty),
    [page, turn] = useState(1),
    [notes, show] = useState<Note[]>([]),
    [stats, count] = useState<Stats>(),
    [more, next] = useState(false),
    [error, fail] = useState(""),
    [pending, wait] = useState(false),
    [stamp, stampAt] = useState(""),
    [preview, see] = useState(false),
    [loading, load] = useState(true);
  useEffect(() => {
    let alive = true;
    Promise.all([
      request("/api/guestbook?page=" + page),
      request("/api/guestbook/stats"),
    ])
      .then(([data, s]) => {
        if (alive) {
          show(data.items);
          next(data.more);
          pause(!!s.paused);
          count(s.paused ? undefined : s);
          load(false);
        }
      })
      .catch(() => {
        if (alive) {
          fail("Unable to read the guestbook. Please reload.");
          load(false);
        }
      });
    return () => {
      alive = false;
    };
  }, [page]);
  const signature = {
    ...form,
    id: "",
    featured: 0,
    created_at: stamp,
    visitor_name: form.is_anonymous ? "Anonymous" : form.visitor_name,
    professional_role: form.is_anonymous ? "" : form.professional_role,
    country: form.is_anonymous ? "" : form.country,
  };
  return (
    <main className="folio">
      <div className="binding">
        <section key={page}>
          <div className="ribbon">Sandesh Kumar　 /　 Visitor book</div>
          <h1>Leave Your Mark</h1>
          {close ? (
            <button onClick={close}>Close book</button>
          ) : (
            <a href="/house?book">Visit the 3D desk ↗</a>
          )}
          {stats && (
            <div className="ledger">
              {stats.total} signatures · {stats.countries} countries{" "}
              {stats.latest && " · Latest " + stats.latest.slice(0, 10)}
            </div>
          )}
          {selected && <Signature note={selected} />}
          {paused
            ? "Guestbook signing is currently closed."
            : loading
              ? "Turning pages…"
              : !notes.length && page === 1
                ? "Be the first to leave a note."
                : notes
                    .filter((n) => n.id !== selected?.id)
                    .map((n) => <Signature key={n.id} note={n} />)}
          <div>
            <button
              disabled={page === 1 || loading}
              onClick={() => {
                load(true);
                turn(page - 1);
              }}
            >
              Previous
            </button>{" "}
            {page}{" "}
            <button
              disabled={!more || loading}
              onClick={() => {
                load(true);
                turn(page + 1);
              }}
            >
              Next
            </button>
          </div>
          {stats && stats.recent.length > 0 && (
            <details>
              <summary>Latest signatures</summary>
              {stats.recent.map((n) => (
                <Signature key={n.id} note={n} />
              ))}
            </details>
          )}
        </section>
        <section>
          <h2>{stamp ? "Signed in ink" : "A page for you"}</h2>
          {paused ? (
            <>
              <div className="hand">
                Thanks for visiting. I’d love to hear from you.
              </div>
              <a href={"mailto:" + email}>Email Sandesh</a>
            </>
          ) : stamp ? (
            <div className="written">
              <Signature writing note={signature} />
              <div role="status">
                Thank you. Your message is awaiting approval.
              </div>
              <button
                onClick={() => {
                  stampAt("");
                  set(empty);
                  see(false);
                }}
              >
                New page
              </button>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (pending || loading) return;
                wait(true);
                fail("");
                try {
                  const result = await request("/api/guestbook", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(form),
                  });
                  stampAt(result.created_at);
                  sound?.();
                } catch (err) {
                  fail((err as Error).message);
                } finally {
                  wait(false);
                }
              }}
            >
              <fieldset disabled={pending}>
                <label>
                  <input
                    type="checkbox"
                    checked={form.is_anonymous}
                    onChange={(e) =>
                      set({ ...form, is_anonymous: e.target.checked })
                    }
                  />{" "}
                  Sign anonymously
                </label>
                {!form.is_anonymous &&
                  (
                    ["visitor_name", "professional_role", "country"] as const
                  ).map((k, i) => (
                    <label key={k}>
                      {
                        [
                          "Name or nickname",
                          "Role (optional)",
                          "Country (optional)",
                        ][i]
                      }
                      <input
                        required={!i}
                        maxLength={[60, 70, 56][i]}
                        value={form[k]}
                        onChange={(e) => set({ ...form, [k]: e.target.value })}
                      />
                    </label>
                  ))}
                <input
                  hidden
                  tabIndex={-1}
                  autoComplete="off"
                  name="website"
                  value={form.website}
                  onChange={(e) => set({ ...form, website: e.target.value })}
                />
                <label>
                  Your message · {form.message.length}/500
                  <textarea
                    className="hand"
                    rows={3}
                    required
                    maxLength={500}
                    value={form.message}
                    onChange={(e) => set({ ...form, message: e.target.value })}
                  />
                </label>
                <label>
                  Ink{" "}
                  <select
                    value={form.ink_color}
                    onChange={(e) =>
                      set({ ...form, ink_color: +e.target.value })
                    }
                  >
                    {inks.map((c, i) => (
                      <option key={c} value={i}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="faces">
                  {faces.map((f, i) => (
                    <button
                      type="button"
                      key={f}
                      aria-label={f}
                      title={f}
                      aria-pressed={form.avatar_id === i}
                      onClick={() => set({ ...form, avatar_id: i })}
                    >
                      {i ? <Mascot id={i} /> : "None"}
                    </button>
                  ))}
                </div>
                <div>Public after review. Leave out private details.</div>
                <button type="button" onClick={() => see(!preview)}>
                  Preview signature
                </button>
                <button type="submit" disabled={loading || pending}>
                  {loading
                    ? "Loading guestbook…"
                    : pending
                      ? "Sending…"
                      : "Sign guestbook"}
                </button>
                {preview && <Signature note={signature} />}
              </fieldset>
            </form>
          )}
          <div role="alert">{error}</div>
          <a href="/house?exit">Say goodbye →</a>　<a href="/resume">Résumé</a>
        </section>
      </div>
    </main>
  );
}
