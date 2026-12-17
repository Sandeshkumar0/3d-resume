import { github } from "../../data/resume";
import Link from "next/link";
import { role, sections } from "../../data/resume";
import { Links } from "../links";
export default function Resume() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <Link prefetch={false} href="/">
        ← Entrance
      </Link>
      <h1 className="text-5xl mt-10">Sandesh Kumar</h1>
      <p>{role}</p>
      <Links />
      <nav className="flex gap-5 flex-wrap capitalize">
        {Object.keys(sections).map((k) => (
          <a key={k} href={"#" + k}>
            {k}
          </a>
        ))}
      </nav>
      {Object.entries(sections).map(([k, entries]) => (
        <section id={k} key={k} className="mt-10 border-t border-white/20 py-6">
          <small>{k}</small>
          {entries.map((e) => (
            <article key={e.title}>
              <h2>{e.title}</h2>
              <p>{e.body}</p>
              {e.repo && <a href={github + "/" + e.repo}>Source ↗</a>}
              {e.demo && <a href={e.demo}>Live demo ↗</a>}
            </article>
          ))}
        </section>
      ))}
      <Links />
    </main>
  );
}
