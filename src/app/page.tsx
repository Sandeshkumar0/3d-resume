"use client";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { identity } from "../data/identity";
import { pdf } from "../data/resume";
import "./portrait.css";
const Water = dynamic(() => import("../three/Water"), { ssr: false });
export default function Entrance() {
  const router = useRouter();
  const enter = useCallback(() => router.push("/house"), [router]);
  const start = useRef(0);
  const [water, enable] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      enable(
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
          !!document.createElement("canvas").getContext("webgl2"),
      ),
    );
    function key(e: KeyboardEvent) {
      if (["ArrowDown", "PageDown"].includes(e.key)) enter();
    }
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", key);
    };
  }, [enter]);
  return (
    <main
      className="tour"
      data-stage="entrance"
      style={{ touchAction: "pan-x pinch-zoom" }}
      onWheel={(e) => {
        if (!e.ctrlKey && e.deltaY > 0) enter();
      }}
      onTouchStart={(e) => {
        start.current = e.touches[0].clientY;
      }}
      onTouchEnd={(e) => {
        if (start.current - e.changedTouches[0].clientY > 55) enter();
      }}
    >
      <div
        className="plate"
        role="img"
        aria-label={identity.description}
        style={{ backgroundImage: "url(" + identity.first + ")" }}
      />
      {water && <Water />}
      <div className="shade" />
      <header>
        <div className="signature">
          <h1>Sandesh Kumar</h1>
          <p>AI &amp; Backend Engineer</p>
          <div className="lede">
            Every room has a story.
            <br />
            Every project has a purpose.
          </div>
        </div>
        <div className="shortcuts">
          {[
            ["/resume", "Newspaper"],
            ["/house", "Cat tour"],
            [pdf, "PDF ↓"],
          ].map(([href, label]) => (
            <a
              key={label}
              href={href}
              download={href === pdf}
              style={{
                fontSize: 14,
                width: "auto",
                padding: "0 14px",
                borderRadius: 32,
              }}
            >
              {label}
            </a>
          ))}
        </div>
      </header>
      <button
        className="enter-portrait"
        aria-label="Explore My World"
        onClick={enter}
      >
        <span className="relief">
          The Architecture
          <br />
          of Me
        </span>
        <span
          style={{
            position: "absolute",
            bottom: "6vh",
            right: "5vw",
            fontSize: 14,
            background: "#101010b8",
            borderRadius: 28,
            padding: "12px 16px",
          }}
        >
          Scroll to follow Ginger ↓
        </span>
      </button>
    </main>
  );
}
