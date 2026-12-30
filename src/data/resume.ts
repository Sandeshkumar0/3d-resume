export const pdf = "/documents/Sandesh-Kumar.pdf",
  email = "sandeshkr07@gmail.com",
  github = "https://github.com/Sandeshkumar0",
  linkedin = "https://www.linkedin.com/in/sandesh-kumar-b425922ab/",
  role = "Backend Developer | AI/ML Systems";
export type Entry = {
  title: string;
  body: string;
  flow?: string[];
  related?: number;
  repo?: string;
  demo?: string;
};
export const about: Entry = {
  title: "Sandesh Kumar",
  body: "I study computer science at KIIT in Bhubaneswar. My work spans backend APIs, computer vision and reinforcement learning. I’ve built systems for digital prescriptions and mental wellness, and trained agents to cooperate in a survival simulation.",
};
export const schools = [
  { title: "DAV Public School", body: "2020 · Class 10" },
  { title: "Paradise Children Academy", body: "2022 · Class 12" },
];
export const school = {
  title: "Kalinga Institute of Industrial Technology (KIIT)",
  body: "Aug 2023 – Jul 2027 · B.Tech in Computer Science and Engineering · CGPA 8.96/10",
};
export const experience = [
  {
    title: "Tata Steel · AI/ML Developer Intern",
    body: "May – Jul 2025 · Image Processing for Industries. I trained a CNN to classify seven facial expressions with 89% accuracy. Changes to preprocessing and training cut training time by 35%. Webcam inference with OpenCV ran at about 30 FPS.",
  },
  {
    title: "Emesys Consultancy · AI Full Stack Developer Intern",
    body: "Feb – Apr 2026 · I built React interfaces and connected Express APIs to MongoDB for a Smart Health System. I worked on pharmacy maps and a voice-oriented prescription workflow using basic NLP.",
  },
];
export const awards = [
  {
    title: "Domain Coordinator · Youth Red Cross, KIIT",
    body: "I coordinated over 25 volunteers and contributed to more than 35 community events, including blood and clothing drives, AIDS awareness programmes and anti-drug campaigns.",
  },
  {
    title: "Smart India Hackathon",
    body: "Qualified for the national round among 850+ competing teams.",
  },
  {
    title: "NSS & Youth Red Cross",
    body: "I led and participated in 10+ street plays about mental health.",
  },
];
export const projects: Entry[] = [
  {
    title: "eUdyaan",
    repo: "eUdyaan-Backend",
    body: "Mental wellness backend · I built APIs for doctor discovery, appointment slots, mood journals, discussions, notifications and chat. I combined password hashing, JWT, Helmet, CORS allowlisting, rate limits and schema validation. Python classifies support topics and flags crisis language for human review. I added automated tests and a Docker setup for PostgreSQL.",
    flow: [
      "REST request",
      "Node.js · JWT and schema validation",
      "PostgreSQL · application data",
    ],
  },
  {
    title: "Cooperative Multi-Agent Reinforcement Learning",
    repo: "reinforcement_learning",
    body: "Python simulation · Humans learn to escape while bombers learn to protect them against A*-controlled zombies. I implemented staged PPO training, checkpoint recovery, seeded baseline evaluation and regression tests.",
    flow: ["Gymnasium environment", "PPO training", "Seeded evaluation"],
  },
  {
    title: "AeroDrive",
    repo: "aerodrive_rental",
    demo: "https://aerodrive-app.vercel.app/",
    body: "Car rental prototype · I implemented fleet browsing, date-based bookings, cancellations, document uploads and admin workflows. Authentication uses JWT and hashed OTP checks. I integrated Django ORM and configured Nginx.",
    flow: ["React", "Django · booking workflows", "PostgreSQL"],
  },
  {
    title: "Cubenikal",
    repo: "Cubenikal",
    demo: "https://cubenikal.vercel.app/",
    body: "Fork of Snehan23051630/Cubenikal · A dependency-free 3D block puzzle with procedural generation, perspective rendering, drag controls, undo and scoring.",
    flow: ["JavaScript", "Perspective projection", "HTML Canvas"],
  },
];
projects.push(
  {
    title: "Stock Trading Simulation Platform",
    body: "I designed a Java and Spring Boot platform to simulate stock trades, portfolio management and virtual transactions.",
    flow: ["Simulated trade", "Spring Boot", "Virtual portfolio"],
  },
  {
    title: "Multi-Agent Research System",
    body: "I used LangChain and LangGraph to automate information gathering and report generation.",
    flow: ["Research question", "LangGraph coordination", "Report"],
    demo: "https://multiagent-system-mxzgilfgrgh8rqzgewmpug.streamlit.app/",
  },
  {
    title: "Car Rental Management System",
    body: "I built authentication, vehicle management and booking management in Django with REST API integration.",
    repo: "car-rental-django",
    flow: ["REST request", "Django", "Vehicle booking"],
  },
  {
    title: "VendorLink",
    body: "I built a platform for managing vendors, purchase orders and invoices.",
    flow: ["Node.js", "Express.js", "MongoDB"],
  },
);
export const goals = {
  title: "The next chapter",
  body: "I want to build reliable backend systems and AI applications that improve accessibility. I’m especially interested in distributed systems, automation and the impact software can have on communities.",
};
export const skills: Entry[] = [
  {
    title: "Backend",
    body: "Node.js, Express.js, REST APIs, Django, JWT, authentication and rate limiting. I secured eUdyaan’s endpoints and implemented booking workflows for AeroDrive.",
    related: 0,
  },
  {
    title: "Frontend",
    body: "React, Next.js, TypeScript and Tailwind CSS. I used React at Emesys and in AeroDrive.",
    related: 2,
  },
  {
    title: "Databases",
    body: "PostgreSQL for eUdyaan and MongoDB at Emesys. Also Redis, SQL, Sequelize and Mongoose.",
    related: 0,
  },
  {
    title: "DevOps",
    body: "Docker Compose, Nginx, Git and GitHub Actions. I configured Nginx for AeroDrive.",
    related: 2,
  },
  {
    title: "AI / ML",
    body: "LangChain, TensorFlow, CNN, OpenCV, reinforcement learning, multi-agent systems and PPO. I used PPO to train cooperating agents.",
    related: 1,
  },
  {
    title: "Core CS",
    body: "Data structures and algorithms, OOP, DBMS, operating systems and networks. Languages include Python, JavaScript, Java, C++ and SQL.",
    related: 3,
  },
];
export const books = [
  "Computer science",
  "Data structures & algorithms",
  "Operating systems",
  "Database management",
  "Computer networks",
  "Software engineering",
  "System design",
  "Artificial intelligence",
  "Machine learning",
].map((title, i) => ({
  title,
  body: [
    skills[5].body,
    "A* controls the opponents in my survival simulation.",
    "Operating systems are part of my core CS background.",
    skills[2].body,
    "Computer networks are part of my core CS background.",
    "I wrote regression tests for the multi-agent simulation.",
    projects[0].body,
    skills[4].body,
    experience[0].body,
  ][i],
}));
export const sections: Record<string, Entry[]> = {
  about: [about],
  experience: [...experience].reverse(),
  projects,
  skills,
  education: [school, ...schools.slice().reverse()],
  achievements: awards,
  contact: [{ title: email, body: "Bhubaneswar, India · +91-9682962562" }],
};
export const names = [
  "Entrance",
  "Living Room",
  "Library",
  "Engineering Lab",
  "Trophy Room",
  "Server Room",
  "Memory Gallery",
  "Garage",
  "Rooftop",
];
export const topics = [
  "Home",
  "About me",
  "Education",
  "Projects",
  "Achievements",
  "Skills",
  "Timeline",
  "Experiments",
  "Contact",
];
