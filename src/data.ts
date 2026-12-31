export const profile = {
  name: "Rana Muhammad Adeel",
  role: "Software Engineer",
  focus: "Full-Stack & AI Developer",
  city: "Lahore, Pakistan",
  email: "ranamuhammadadeel2@gmail.com",
  linkedin: "https://www.linkedin.com/in/rana-muhammad-adeel",
  username: "muhammad-adeel-rana",
  summary:
    "I’m a full-stack engineer at Qubit Labs. My work includes iTapIn, a multi-tenant HR platform, and a search-powered chatbot.",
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
    caption: "From first hire to payday.",
    url: "https://www.qubitlab.net",
    title: "Junior Software Engineer (Full Stack)",
    dates: "Jun 2026 — Present",
    work: [
      "I built iTapIn, a multi-tenant HR platform spanning recruitment, onboarding, shift scheduling, multi-currency payroll and performance reviews.",
      "Rebuilt the company website in Next.js and TypeScript. Lighthouse performance rose from 81 to 96 and time to first byte fell from 537 to 250 ms.",
      "Combined BGE embeddings and BM25 search in a streaming Groq chatbot. I tested retrieval with 23 queries.",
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
    text: "On iTapIn, I built approval flows for hiring, leave and remote work. For payroll, I added support for multiple currencies and an audit trail of approvals.",
    example: "See my work on iTapIn",
    href: "/projects/itapin",
    art: "approval",
  },
  {
    name: "Computer vision",
    text: "For RetinaScout, I connected four segmentation models to a screening portal. Doctors can inspect lesion overlays, manage patient records and document their findings.",
    example: "Explore RetinaScout",
    href: "/projects/retinascout",
    art: "scan",
  },
  {
    name: "Web performance",
    text: "I rebuilt the Qubit Labs site in Next.js. Time to first byte fell from 537 to 250 ms, and the Lighthouse performance score went from 81 to 96.",
    example: "Explore the Qubit Labs rebuild",
    href: "/projects/qubitlab",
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
  solution: string;
  architecture: string;
  repo?: string;
  live?: string;
  image?: string;
  gallery?: { src: string; alt: string; caption: string }[];
  featured: boolean;
  status?: string;
} & (
  | { sections: [string, string][] }
  | {
      problem: string;
      tradeoff: string;
      lesson: string;
      result?: string;
    }
);
export const projects: Project[] = [
  {
    slug: "retinascout",
    image: "/projects/retinascout/overlay.webp",
    name: "RetinaScout",
    category: "AI",
    year: "2026",
    stack: "Angular 21 · FastAPI · PyTorch · MySQL",
    solution:
      "My final-year project brings retinal image analysis and patient records into one ophthalmologist portal. Doctors can upload scans, inspect four types of suspected lesions and write a report for each screening.",
    architecture:
      "Angular 21 handles patient records, image upload, visualization and reports. FastAPI runs authentication, protected file access and PyTorch inference. Four segmentation models process 512 × 512 patches, then combine their predictions into overlays. SQLAlchemy connects to MySQL, with image files stored separately.",
    sections: [
      [
        "From patient record to screening",
        "A doctor registers, verifies their email with a PIN and signs in. They create or open a patient record with recorded consent, upload a JPG or PNG fundus image, and select the left, right or unknown eye. Each screening keeps its images, analysis and report together.",
      ],
      [
        "Four models, one viewer",
        "Doctors can run one lesion model or all four. Hard exudates use a standard U-Net, soft exudates use a U-Net with an EfficientNet-B4 encoder, microaneurysms use U-Net++ with EfficientNet-B3 and scSE attention, and hemorrhages use U-Net with ResNet-34 and scSE attention. The backend stitches predictions from 512 × 512 patches into masks aligned with the original image.",
      ],
      [
        "Inspecting the findings",
        "The viewer places the original scan beside its colored overlays. Doctors can zoom, show or hide lesion types and adjust the image and mask opacity independently. The detection percentage is the share of pixels marked for a lesion. The doctor reviews those areas and enters the clinical assessment.",
      ],
      [
        "Review queues and reports",
        "The dashboard groups screenings into Awaiting analysis, Analyzing, Needs review and Reviewed. It also shows upload statistics and lesion summaries. A doctor can save a report draft, finalize it and print or save it as a PDF. Finalizing makes the report read-only and locks that screening’s analysis against changes through the application.",
      ],
      [
        "Access and recovery",
        "Backend checks restrict patient records, images, overlays and reports to the owning doctor. Protected images require the signed-in doctor’s token. Completed results persist for later visits. If mask storage fails after inference, Retry save resubmits the existing results. Progress tracking and cancellation currently run within a single backend process.",
      ],
      [
        "Training and verification",
        "The training pipelines use IDRiD and cover mask preparation, patch extraction, augmentation, training and evaluation. Application verification includes frontend and backend tests, production builds and a screening workflow using synthetic images and four local checkpoints. Checkpoints must match their inference architectures.",
      ],
      [
        "Project scope",
        "The ophthalmologist portal is the main implemented workflow. Patient and lab technician portals are planned. Further work includes checking the live MySQL and email setup, testing on physical phones, and evaluating the models with the intended screening data and clinical reviewers.",
      ],
    ],
    gallery: [
      {
        src: "/projects/retinascout/overlay.webp",
        alt: "RetinaScout viewer comparing an original fundus image with a green hard-exudate mask.",
        caption:
          "The original scan and analysis appear side by side, with separate image and mask opacity controls. Patient records shown here are demo data.",
      },
      {
        src: "/projects/retinascout/lesions.webp",
        alt: "Retinal scan with green, cyan, purple and violet lesion overlays in the ophthalmologist portal.",
        caption:
          "Each lesion type has its own color and visibility control. Doctors can inspect predictions in the context of the original image.",
      },
      {
        src: "/projects/retinascout/dashboard.webp",
        alt: "Ophthalmologist dashboard with upload statistics, lesion summaries and a screening review queue.",
        caption:
          "The dashboard brings upload statistics and a searchable review queue together. All patient entries and counts in this screenshot are demo data.",
      },
      {
        src: "/projects/retinascout/home.webp",
        alt: "RetinaScout public homepage with retinal illustration and diagnostic tool entry point.",
        caption:
          "The public homepage provides the entry point to the application. Marketing counts and testimonials shown in this project screenshot are placeholders.",
      },
      {
        src: "/projects/retinascout/about.webp",
        alt: "RetinaScout About page introducing the image analysis and patient management project.",
        caption:
          "The public About page introduces the project and its intended screening workflow.",
      },
    ],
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
    slug: "itapin",
    name: "iTapIn",
    category: "Professional",
    year: "2026",
    stack: "Multi-tenant HR · Workforce management",
    status: "· Qubit Labs",
    solution:
      "At Qubit Labs, I built iTapIn, a multi-tenant HR platform that helps teams manage hiring, day-to-day schedules, payroll and performance reviews.",
    architecture:
      "I built role-based access, automated HR letters and emails, and added approval flows for leave, remote work and multi-currency payroll. I also built tools for goals, peer feedback and workforce analytics.",
    sections: [
      [
        "From application to onboarding",
        "I built the careers and recruiting tools that take a candidate from application through hiring approval and onboarding. HR teams can then manage the employee’s record, place them on the org chart and assign access based on their role.",
      ],
      [
        "Employee services",
        "Employees can access benefits, training, shared documents and company announcements in one place. I also automated the letters and emails HR teams send to employees.",
      ],
      [
        "Shifts and time off",
        "Managers can schedule shifts, track breaks and holidays, and review leave and remote-work requests. I added Excel imports so teams can bring in existing attendance records.",
      ],
      [
        "Multi-currency payroll",
        "I added support for paying employees in multiple currencies. Approval controls govern each payroll run, and an audit trail shows who approved it.",
      ],
      [
        "Performance and reporting",
        "Managers and employees can set goals, hold one-on-ones and review progress. I added peer feedback and recognition alongside those reviews, plus workforce reports and analytics for HR teams.",
      ],
    ],
    live: "https://www.itapin.com/product",
    featured: true,
  },
  {
    slug: "qubitlab",
    name: "qubitlab.net",
    category: "Professional",
    year: "2026",
    stack: "Next.js · React · TypeScript · Groq",
    status: "· Qubit Labs",
    solution:
      "I rebuilt the Qubit Labs website and added a chatbot that searches company content. The site’s Lighthouse performance score rose from 81 to 96.",
    problem:
      "The original site took 537 ms to return its first byte. Once the page loaded, they still had to find the right information about the company’s services.",
    architecture:
      "I rebuilt the site with Next.js 16, React 19 and TypeScript. For the chatbot, I combined BM25 keyword search with BGE embeddings, streamed answers through Groq, and added caching and rate limits.",
    tradeoff:
      "Keyword search works well for exact service names. Embeddings help when a visitor describes the same idea in different words. Combining them gave me two sets of results to check, so I tested retrieval with 23 queries.",
    lesson:
      "I tracked both the server response and how quickly the page became visible. They measure different parts of the same wait.",
    result:
      "Time to first byte fell from 537 to 250 ms. Speed Index dropped from 6.9 to 1.8 seconds, and Lighthouse performance improved by 15 points.",
    live: "https://www.qubitlab.net",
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
