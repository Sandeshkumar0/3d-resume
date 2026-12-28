import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createHash, timingSafeEqual, randomUUID } from "node:crypto";
let connection: DatabaseSync;
function db() {
  if (connection) return connection;
  const path = process.env.BOOK_PATH || "private/book.sqlite";
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const d = new DatabaseSync(path);
  d.exec(`pragma busy_timeout=3000;pragma journal_mode=WAL;
 create table if not exists guestbook(id text primary key,visitor_name text,professional_role text,country text,message text,avatar_id integer,ink_color integer,is_anonymous integer,moderation_status text default 'PENDING',created_at text,updated_at text,featured integer default 0,flagged integer, fingerprint text unique);
 create index if not exists published on guestbook(moderation_status,created_at);
 create table if not exists limits(k text primary key,expires integer,n integer);`);
  return (connection = d);
}
const approved = "moderation_status='APPROVED'";
const fields =
  "id,visitor_name,professional_role,country,message,avatar_id,ink_color,is_anonymous,created_at,featured";
const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
const error = (message: string, status = 400) =>
  json({ error: message }, status);
const hash = (s: string) => createHash("sha256").update(s).digest();
function authorized(r: Request) {
  const key = process.env.BOOK_ADMIN;
  return (
    !!key &&
    key.length >= 32 &&
    timingSafeEqual(
      hash("Bearer " + key),
      hash(r.headers.get("authorization") || ""),
    )
  );
}
export function stats() {
  const d = db();
  return json({
    ...d
      .prepare(
        `select count(*) total,count(distinct lower(nullif(country,''))) countries,max(created_at) latest from guestbook where ${approved}`,
      )
      .get(),
    recent: d
      .prepare(
        `select ${fields} from guestbook where ${approved} order by created_at desc limit 3`,
      )
      .all(),
  });
}
export function list(r: Request, admin = false) {
  if (admin && !authorized(r)) return error("Access denied", 401);
  const q = new URL(r.url).searchParams;
  const page = Math.min(
    100000,
    Math.max(1, Math.floor(Number(q.get("page")) || 1)),
  );
  const where = admin
    ? "(?='' or moderation_status=?) and (?='' or substr(created_at,1,10)=?) and instr(lower(visitor_name||' '||message),lower(?))>0"
    : approved;
  const status = q.get("status") || "",
    date = q.get("date") || "";
  const args = admin
    ? [status, status, date, date, (q.get("q") || "").slice(0, 100)]
    : [];
  const dump = admin && q.has("export");
  const rows = db()
    .prepare(
      `select ${fields}${admin && !dump ? ",moderation_status,flagged" : ""} from guestbook where ${dump ? approved : where} order by ${admin ? "" : "featured desc,"}created_at desc,id ${dump ? "" : "limit 9 offset ?"}`,
    )
    .all(...(dump ? [] : [...args, (page - 1) * 8]));
  return dump
    ? json(rows)
    : json({ items: rows.slice(0, 8), more: rows.length > 8 });
}
export async function moderate(r: Request, id: string) {
  if (!authorized(r)) return error("Access denied", 401);
  if (r.method === "DELETE")
    return db().prepare("delete from guestbook where id=?").run(id).changes
      ? json({ ok: true })
      : error("Missing", 404);
  const data = await r.json().catch(() => null);
  if (!data || !["APPROVED", "REJECTED", "PENDING"].includes(data.status))
    return error("Invalid status");
  return db()
    .prepare(
      "update guestbook set moderation_status=?,featured=?,updated_at=? where id=?",
    )
    .run(
      data.status,
      Number(data.status === "APPROVED" && data.featured === true),
      new Date().toISOString(),
      id,
    ).changes
    ? json({ ok: true })
    : error("Missing", 404);
}
export async function submit(r: Request) {
  if (
    r.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    r.headers.get("sec-fetch-site") === "cross-site"
  )
    return error("Invalid request", 415);
  const d = db(),
    now = Date.now();
  const client =
    process.env.BOOK_TRUST_PROXY === "1" ? r.headers.get("x-real-ip") : null;
  const k = hash(
    (process.env.BOOK_ADMIN || "") + (client || "shared"),
  ).toString("hex");
  d.prepare("delete from limits where expires<=?").run(now);
  const rate = d
    .prepare(
      "insert into limits values(?,?,1) on conflict(k) do update set n=n+1 returning n",
    )
    .get(k, now + 600000)!;
  if (Number(rate.n) > (client ? 5 : 30))
    return error("Please try again in ten minutes.", 429);
  const reader = r.body?.getReader();
  if (!reader) return error("Missing entry");
  let raw = "";
  const decoder = new TextDecoder();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    raw += decoder.decode(value, { stream: true });
    if (raw.length > 6000) {
      await reader.cancel();
      return error("Entry too large", 413);
    }
  }
  try {
    const b = JSON.parse(raw + decoder.decode());
    function field(key: string, max: number) {
      const v = (b[key] ?? "").trim().normalize();
      if (
        v.length > max ||
        /[\u0000-\u0008\u000b-\u001f<>]/u.test(v.replaceAll("\r", ""))
      )
        throw Error();
      return v;
    }
    const anon = b.is_anonymous === true,
      name = anon ? "Anonymous" : field("visitor_name", 60),
      role = anon ? "" : field("professional_role", 70),
      country = anon ? "" : field("country", 56),
      msg = field("message", 500);
    const avatar = b.avatar_id ?? 0,
      ink = b.ink_color ?? 0;
    if (
      !name ||
      !msg ||
      b.website ||
      ![avatar, ink].every((v) => Number.isInteger(v) && v >= 0) ||
      avatar > 10 ||
      ink > 4 ||
      /https?:|www\.|(.)\1{14}/i.test([name, role, country, msg].join(" "))
    )
      return error(
        "Check your signature and message. Links and repeated characters are restricted.",
      );
    const stamp = new Date(now).toISOString();
    const fingerprint = hash(
      [name, msg].join("\n").toLowerCase().replace(/\s+/g, " "),
    ).toString("hex");
    const flagged = Number(
      /\b(fuck|shit|asshole|bitch)\b/i.test(
        [name, msg, role, country].join(" "),
      ),
    );
    const result = d
      .prepare(
        "insert into guestbook(id,visitor_name,professional_role,country,message,avatar_id,ink_color,is_anonymous,created_at,updated_at,flagged,fingerprint) values(?,?,?,?,?,?,?,?,?,?,?,?) on conflict(fingerprint) do nothing",
      )
      .run(
        randomUUID(),
        name,
        role,
        country,
        msg,
        avatar,
        ink,
        Number(anon),
        stamp,
        stamp,
        flagged,
        fingerprint,
      );
    return result.changes
      ? json({ status: "PENDING", created_at: stamp }, 201)
      : error("This signature has already been received.", 409);
  } catch {
    return error(
      "Check the field lengths and remove angle brackets or control characters.",
    );
  }
}
