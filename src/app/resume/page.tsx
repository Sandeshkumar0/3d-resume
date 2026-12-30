import Image from "next/image";
import Reader from "./Reader";
import "./edition.css";
import { github } from "../../data/resume";
import Link from "next/link";
import { role, sections } from "../../data/resume";
import { Links } from "../links";
export default function Resume() {
  return (
    <main className="news">
      <div className="edition">
        <Link href="/">← Entrance</Link>
        <Reader />
        <a href="/house">Cat tour →</a>
      </div>
      <div className="masthead">The Sandesh Dispatch</div>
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
          <small>{k === "about" ? "Bhubaneswar  /  Profile" : k}</small>
          {k === "about" && (
            <figure>
              <Image
                src="/portraits/alternative.webp"
                width={960}
                height={540}
                alt="Sandesh at the riverside at sunset"
                priority
              />
              <figcaption>Sandesh Kumar by the water at sunset.</figcaption>
            </figure>
          )}
          {entries.map((e) => (
            <article key={e.title}>
              {k === "about" ? (
                <>
                  <h1>{e.title}</h1>
                  <p className="role">{role}</p>
                </>
              ) : (
                <h2>{e.title}</h2>
              )}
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
