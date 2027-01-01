import { registry, records } from "./studio";

export const shellCommands = [
  "ls",
  "cat",
  "pwd",
  "whoami",
  "uname",
  "echo",
  "neofetch",
];
export function shell(line: string): string | undefined {
  const [command, ...args] = line.trim().split(/\s+/);
  const arg = args.join(" ");
  const files: Record<string, string> = {};
  for (const [name, content] of Object.entries(registry(-1))) {
    if (content) files[name + ".txt"] = content;
  }
  for (const p of records)
    files["projects/" + p.slug + ".txt"] = [
      p.title,
      p.summary,
      p.problem,
      p.body,
      p.stack,
    ].join("\n\n");
  const path = arg.replace(/^\.\//, "").replace(/\/$/, "");
  switch (command.toLowerCase()) {
    case "pwd":
      return "/home/visitor/portfolio";
    case "whoami":
      return "visitor";
    case "uname":
      return "Portfolio browser shell (Ubuntu-inspired interface)";
    case "neofetch":
      return "Ubuntu-inspired Portfolio\nOwner: Sandesh Kumar\nShell: browser portfolio explorer\nExplore: ls, cat about.txt, projects, resume\nThis shell reads public portfolio content; it does not run system programs.";
    case "echo":
      return arg;
    case "ls":
      return !path || path === "."
        ? [
            ...Object.keys(files).filter((x) => !x.includes("/")),
            "projects/",
          ].join("  ")
        : path === "projects"
          ? records.map((p) => p.slug + ".txt").join("  ")
          : "ls: directory not found: " + arg;
    case "cat":
      return Object.hasOwn(files, path)
        ? files[path]
        : "cat: file not found. Try ls or ls projects.";
    default:
      return undefined;
  }
}
