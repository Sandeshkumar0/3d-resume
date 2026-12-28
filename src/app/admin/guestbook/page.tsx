"use client";
import { useState } from "react";
import { type Note, type Stats, Signature, request } from "../../guestbook/ink";
import "../../guestbook/paper.css";
export default function Admin() {
  const [token, key] = useState(""),
    [items, set] = useState<Note[]>([]),
    [page, num] = useState(1),
    [more, next] = useState(false),
    [stats, count] = useState<Stats>(),
    [error, fail] = useState(""),
    [filter, change] = useState({ q: "", date: "", status: "PENDING" });
  const base = "/api/admin/guestbook";
  const headers = {
    Authorization: "Bearer " + token,
    "Content-Type": "application/json",
  };
  async function act(p: number, n?: Note, status?: string, featured = false) {
    fail("");
    try {
      if (n) {
        if (!status && !confirm("Delete this signature permanently?")) return;
        await request(base + "/" + n.id, {
          method: status ? "PATCH" : "DELETE",
          headers,
          body: JSON.stringify({ status, featured }),
        });
      }
      const data = await request(
        base + "?" + new URLSearchParams({ ...filter, page: String(p) }),
        { headers },
      );
      set(data.items);
      next(data.more);
      num(p);
      count(await request("/api/guestbook/stats"));
    } catch (e) {
      set([]);
      count(undefined);
      fail((e as Error).message);
    }
  }
  return (
    <main className="folio">
      <div className="binding">
        <section>
          <h1>Review signatures</h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              act(1);
            }}
          >
            <label>
              Administrator key
              <input
                type="password"
                autoComplete="off"
                required
                value={token}
                onChange={(e) => key(e.target.value)}
              />
            </label>
            <label>
              Search
              <input
                value={filter.q}
                onChange={(e) => change({ ...filter, q: e.target.value })}
              />
            </label>
            <label>
              UTC date
              <input
                type="date"
                value={filter.date}
                onChange={(e) => change({ ...filter, date: e.target.value })}
              />
            </label>
            <select
              aria-label="Status"
              value={filter.status}
              onChange={(e) => change({ ...filter, status: e.target.value })}
            >
              <option value="">All</option>
              <option>PENDING</option>
              <option>APPROVED</option>
              <option>REJECTED</option>
            </select>
            <button type="submit">Load entries</button>
          </form>
          {stats && (
            <>
              <div>
                {stats.total} approved · {stats.countries} countries ·{" "}
                {stats.latest?.slice(0, 10)}
              </div>
              <button
                onClick={async () => {
                  try {
                    const data = await request(base + "?export", { headers });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(
                      new Blob([JSON.stringify(data, null, 2)], {
                        type: "application/json",
                      }),
                    );
                    a.download = "signatures.json";
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                  } catch {
                    fail("Export failed");
                  }
                }}
              >
                Export approved JSON
              </button>
              <button onClick={() => location.reload()}>Lock</button>
            </>
          )}
          <div role="alert">{error}</div>
        </section>
        <section>
          {items.map((n) => (
            <div key={n.id}>
              {n.moderation_status} {n.flagged ? " · Check language" : ""}
              <Signature note={n} />
              <button onClick={() => act(page, n, "APPROVED")}>Approve</button>
              <button onClick={() => act(page, n, "REJECTED")}>Reject</button>
              {n.moderation_status === "APPROVED" && (
                <button onClick={() => act(page, n, "APPROVED", !n.featured)}>
                  {n.featured ? "Unfeature" : "Feature"}
                </button>
              )}
              <button onClick={() => act(page, n)}>Delete</button>
            </div>
          ))}
          {stats && (
            <>
              <button disabled={page === 1} onClick={() => act(page - 1)}>
                Previous
              </button>
              {page}
              <button disabled={!more} onClick={() => act(page + 1)}>
                Next
              </button>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
