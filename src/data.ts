export const profile = {
  name: "Rana Muhammad Adeel",
  role: "Software Engineer",
  focus: "Full-Stack & AI Developer",
  city: "Lahore, Pakistan",
  email: "ranamuhammadadeel2@gmail.com",
  linkedin: "https://www.linkedin.com/in/rana-muhammad-adeel",
  username: "muhammad-adeel-rana",
  summary:
    "I build web apps and AI tools. Lately, I’ve been working on payroll approvals and a search-powered chatbot.",
  availability: "",
};
export const github = "https://github.com/" + profile.username;
export const skills = [
  ["Languages", "JavaScript, TypeScript, Python, C#, C++"],
  ["Frontend", "React, Next.js, Angular, Tailwind CSS"],
  ["Backend", "Node.js, Express, FastAPI, ASP.NET Core, REST, JWT"],
  ["Data", "MongoDB, SQL Server, PostgreSQL, MySQL"],
  ["AI & vision", "PyTorch, OpenCV, LangChain, Transformers.js, RAG, BM25"],
  ["Tools & deployment", "Git, GitHub, Azure, Vercel, CI/CD, Docker, Linux"],
];
export type Job = {
  company: string;
  art?: "payroll" | "search";
  caption?: string;
  title: string;
  dates: string;
  work: string[];
  url?: string;
  employmentType?: string;
  location?: string;
  technologies?: string[];
};
export const jobs: Job[] = [
  {
    company: "Qubit Labs",
    art: "payroll",
    caption: "Two clicks, one payment.",
    url: "https://www.qubitlab.net",
    title: "Junior Software Engineer (Full Stack)",
    dates: "Jun 2026 — Present",
    work: [
      "Rebuilt the company website in Next.js and TypeScript. Lighthouse performance rose from 81 to 96 and time to first byte fell from 537 to 250 ms.",
      "Combined BGE embeddings and BM25 search in a streaming Groq chatbot. I tested retrieval with 23 queries.",
      "On iTapIn, I built payroll approvals, safeguards against duplicate payments, attendance tools and peer feedback.",
    ],
  },
  {
    company: "Speridian Technologies",
    art: "search",
    caption: "From query to screen.",
    title: "Software Engineering Intern",
    dates: "Jul — Sep 2025",
    work: [
      "At Speridian I followed a filter all the way through the stack. A selection in Angular became a request to an ASP.NET Core API, then a query against SQL Server.",
    ],
  },
];
export const education = [
  [
    "BS in Computer Science",
    "Namal University, Mianwali",
    "2022 — 2026 · 3.28/4.00",
  ],
  ["AI Full Stack Engineering Fellowship", "Dev Weekends", "Jun — Sep 2026"],
];
export const courses = [
  "Intermediate Python",
  "Introduction to APIs in Python",
  "Building Applications with OOP",
  "Case Study: Building Software in Python",
  "Intermediate Object-Oriented Programming in Python",
].map((title, i) => [title, "DataCamp", i < 2 ? "Jun 2026" : "May 2026"]);
export const certifications: string[][] = [];
export const services = [
  {
    name: "Full-stack web apps",
    text: "I built a meal tracker with React and Express. WhichFood suggests what to eat next based on what you’ve logged and any allergies you’ve listed.",
    example: "Explore WhichFood",
    href: "/projects/whichfood",
    art: "browser",
  },
  {
    name: "Backend workflows",
    text: "What if someone clicks Approve twice? I built safeguards into iTapIn’s payroll workflow to prevent duplicate payments.",
    example: "See my work on iTapIn",
    href: "/#experience",
    art: "approval",
  },
  {
    name: "Computer vision",
    text: "For RetinaScout, I built a viewer that overlays four types of suspected lesions on retinal scans. Reviewers can inspect each prediction in context.",
    example: "Explore RetinaScout",
    href: "/projects/retinascout",
    art: "scan",
  },
  {
    name: "Web performance",
    text: "I rebuilt the Qubit Labs site in Next.js. Time to first byte fell from 537 to 250 ms, and the Lighthouse performance score went from 81 to 96.",
    example: "Visit Qubit Labs",
    href: "https://www.qubitlab.net",
    art: "speed",
  },
] as const;
export const testimonials: {
  quote: string;
  name: string;
  role: string;
  company: string;
  image?: string;
  context?: string;
  url?: string;
}[] = [];
export type Project = {
  slug: string;
  name: string;
  category: string;
  year: string;
  stack: string;
  problem: string;
  solution: string;
  architecture: string;
  tradeoff: string;
  lesson: string;
  result?: string;
  repo?: string;
  live?: string;
  image?: string;
  featured: boolean;
  status?: string;
};
export const projects: Project[] = [
  {
    slug: "retinascout",
    name: "RetinaScout",
    category: "AI",
    year: "2026",
    stack: "Angular · FastAPI · Python",
    problem:
      "A disease label alone leaves a reviewer guessing which part of a retinal scan influenced the prediction.",
    solution:
      "My final-year project highlights suspected lesions directly on retinal scans so a reviewer can inspect each prediction.",
    architecture:
      "An Angular interface sends the image to a FastAPI inference service. Separate pipelines segment hard and soft exudates, microaneurysms and hemorrhages. Their masks become a color overlay.",
    tradeoff:
      "Four pipelines allow each lesion type to be handled separately. The interface has to keep their outputs aligned with the same scan.",
    lesson:
      "For segmentation, showing where a prediction lands is as important as reporting overlap scores.",
    result:
      "Dice 0.78 · IoU 0.65. Selected among the top 250 of 800+ entries at Innovative Pakistan 2026.",
    repo: github + "/RetinaScout",
    featured: true,
  },
  {
    slug: "aethertalk",
    name: "AetherTalk",
    category: "Web",
    year: "2026",
    stack: "Peer-to-peer · End-to-end encryption",
    problem:
      "Private conversations often include more than text. Groups also need to exchange files.",
    solution:
      "A messenger for encrypted conversations and file sharing over direct peer connections.",
    architecture:
      "Participants exchange messages directly. End-to-end encryption protects conversation content, with group chat and file sharing in the same interface.",
    tradeoff:
      "Direct delivery depends on peer connectivity. Group conversations add more connections to coordinate.",
    lesson:
      "A useful chat interface needs to make connection state clear to both sides.",
    live: "https://aether-talk-kappa.vercel.app",
    repo: github + "/AetherTalk",
    featured: true,
  },
  {
    slug: "deblurring",
    name: "Blind Image Deblurring",
    category: "AI",
    year: "2026",
    stack: "Python · NAFNet · Restormer",
    problem:
      "Camera movement and missed focus can produce similar-looking blur but call for different restoration methods.",
    solution:
      "A joint project with Muhammad Sarmad Sultan that identifies blur before choosing a restoration method.",
    architecture:
      "A convolutional classifier separates motion from defocus. The pipeline estimates blur and supports classical filters alongside NAFNet for motion and Restormer for defocus.",
    tradeoff:
      "Specialized models introduce a new failure mode. An incorrect classification can send the image down the wrong path.",
    lesson:
      "Keeping classical filters available gives the learned methods a baseline for comparison.",
    repo: github + "/blind-image-deblurring",
    featured: true,
  },
  {
    slug: "whichfood",
    name: "WhichFood",
    category: "Web",
    year: "2025",
    stack: "React · Express · MongoDB",
    problem:
      "A meal log can show what someone ate while leaving them unsure what to choose next.",
    solution:
      "A nutrition tracker that suggests foods based on logged meals, dietary restrictions and allergies.",
    architecture:
      "React handles meal logging and trend views. An Express API connects MongoDB profiles and meal histories with nutrition data from Edamam.",
    tradeoff:
      "A food can fill a nutritional gap and still conflict with a dietary restriction. Both inputs matter when narrowing suggestions.",
    lesson:
      "Profile settings and daily meal records serve different purposes in the recommendation flow.",
    repo: github + "/whichFood",
    featured: false,
  },
];

export const technologies = [
  "TypeScript",
  "Next.js",
  "React",
  "Node.js",
  "Python",
  "FastAPI",
  "PyTorch",
  "MongoDB",
  "LangChain",
  "Angular",
  "SQL Server",
];
