import { projects, sections, github, linkedin, pdf } from "./resume";
import { exhibits } from "./journey";
export const catalog: Record<
  string,
  {
    slug: string;
    category: string;
    stack: string;
    steps: Record<string, string>;
  }
> = {
  garden: {
    slug: "eudyaan",
    category: "Mental wellness",
    stack: "Node.js · JWT · PostgreSQL · Python · Docker",
    steps: {
      api: "Express routes sit behind the /api rate limiter.",
      database: "PostgreSQL stores application records.",
      discovery: "Browse doctors and appointment slots.",
      journal: "Record moods in a personal journal.",
      support:
        "Python classifies topics and flags crisis language for human review.",
      auth: "JWT, password hashing, rate limits and schema validation protect the API.",
    },
  },
  agents: {
    slug: "reinforcement-learning",
    category: "Cooperative AI",
    stack: "Python · Gymnasium · PPO",
    steps: {
      rewards:
        "Human rewards reflect danger and escape. Bomber rewards depend on threats removed and human outcomes.",
      environment: "Humans need to escape A* opponents.",
      agents: "Bombers protect humans during the escape.",
      training: "Staged PPO training supports recovery from checkpoints.",
      evaluation: "Seeded evaluations compare policies with a baseline.",
    },
  },
  car: {
    slug: "aerodrive",
    category: "Rental prototype",
    stack: "React · Django ORM · PostgreSQL · Nginx",
    steps: {
      availability:
        "Pending, reserved, active and servicing periods include both endpoints.",
      concurrency:
        "A transaction writes to the car before checking conflicts. Overlaps return HTTP 409.",
      authentication: "SimpleJWT authenticates API requests.",
      database: "PostgreSQL demo, SQLite locally.",
      fleet: "Browse the vehicle fleet.",
      booking: "Select rental dates and submit a booking.",
      documents: "Upload supporting documents.",
      otp: "Authentication uses JWT and hashed one-time codes.",
      cancellation: "Rental bookings can be cancelled.",
    },
  },
  cube: {
    slug: "cubenikal",
    category: "Spatial puzzle",
    stack: "JavaScript · HTML Canvas",
    steps: {
      rotation: "Drag to rotate the view.",
      algorithm:
        "Blocks slide along their arrow until stopped or clear of the board.",
      cube: "Generate the puzzle procedurally.",
      projection:
        "Project 3D coordinates onto the canvas without a rendering library.",
      controls: "Use drag controls to manipulate the puzzle.",
      undo: "Undo a move while solving the puzzle.",
    },
  },
  market: {
    slug: "stock-trading",
    category: "Trading simulation",
    stack: "Java · Spring Boot",
    steps: {
      trade: "Enter a simulated stock trade.",
      transaction: "Track virtual transactions without real funds.",
      portfolio: "Manage a portfolio of simulated holdings.",
    },
  },
  research: {
    slug: "research-system",
    category: "Agent orchestration",
    stack: "LangChain · LangGraph",
    steps: {
      agents:
        "Research and report generation are coordinated through LangGraph.",
      tools: "LangChain and LangGraph",
      question: "Start with a research question.",
      research: "Automate information gathering with LangChain and LangGraph.",
      orchestration: "Coordinate the research workflow with LangGraph.",
      report: "Generate a report from the information gathered.",
    },
  },
  booking: {
    slug: "car-rental",
    category: "Reservation management",
    stack: "Django · REST",
    steps: {
      auth: "Authenticate users of the rental management system.",
      vehicles: "Manage vehicles in Django.",
      booking: "Manage bookings with REST API integration.",
    },
  },
  supply: {
    slug: "vendorlink",
    category: "Purchasing",
    stack: "Node.js · Express.js · MongoDB",
    steps: {
      vendors: "Maintain vendor records.",
      "purchase-orders": "Manage purchase orders for vendors.",
      invoices: "Keep invoices alongside purchasing records.",
    },
  },
};
export const records = projects.map((p) => ({
  ...p,
  ...exhibits[p.title],
  ...catalog[exhibits[p.title].kind],
}));
export function registry(index: number) {
  const p = records[index];
  const commands: Record<string, string> = { help: "" };
  if (!p) {
    for (const [name, entries] of Object.entries(sections))
      commands[name] = entries.map((x) => x.title + "\n" + x.body).join("\n\n");
    Object.assign(commands, {
      projects: "",
      project: "Choose a project with /project <slug>.",
      resume: pdf,
      github,
      linkedin,
      tour: "",
    });
  } else {
    Object.assign(commands, {
      overview: p.summary,
      problem: p.problem,
      solution: p.body,
      features: Object.values(p.steps).join("\n"),
      stack: p.stack,
      architecture: p.flow?.join(" → ") ?? p.stack,
      workflow: Object.keys(p.steps).join(" → "),
      ...p.steps,
      display:
        "Use /display followed by up to 48 characters to change this poster.",
      reset: "Artwork restored.",
    });
    if (p.repo) commands.github = github + "/" + p.repo;
    if (p.demo) commands.demo = p.demo;
  }
  return { ...commands, clear: "", exit: "" } as Record<string, string>;
}
export type Session = {
  history: string[];
  output: string[];
  draft: string;
  scroll: number;
};
export type Sessions = Map<number, Session>;
