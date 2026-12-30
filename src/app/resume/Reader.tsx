"use client";
import { useState, useEffect, useRef } from "react";
export default function Reader() {
  const [state, set] = useState("Listen to the news");
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  function stop() {
    current.current = null;
    window.speechSynthesis?.cancel();
  }
  useEffect(() => () => stop(), []);
  function toggle() {
    if (current.current) {
      stop();
      set("Listen to the news");
      return;
    }
    if (!window.speechSynthesis) {
      set("Voice unavailable");
      return;
    }
    const lines = [
      "Welcome to The Sandesh Dispatch. Reporting from Bhubaneswar. Today's lead story. Sandesh Kumar, backend developer and AI engineer.",
      ...Array.from(
        document.querySelectorAll(
          ".news section small,.news article h2,.news article p",
        ),
        (el) => el.textContent || "",
      ),
      "That concludes this edition. Follow Ginger for the interactive tour.",
    ];
    function next() {
      const line = lines.shift();
      if (!line) {
        current.current = null;
        set("Listen again");
        return;
      }
      const u = new SpeechSynthesisUtterance(line);
      current.current = u;
      u.lang = "en-IN";
      u.rate = 0.97;
      u.onend = () => {
        if (current.current === u) next();
      };
      u.onerror = () => {
        if (current.current === u) {
          current.current = null;
          set("Voice unavailable · retry");
        }
      };
      window.speechSynthesis.speak(u);
    }
    set("Stop reading");
    next();
  }
  return (
    <button onClick={toggle} aria-live="polite">
      {state === "Stop reading" ? "■ " : "▶ "}
      {state}
    </button>
  );
}
