// All site copy lives here so it is easy to edit in one place.

export const site = {
  name: "Sandra Ravishankar",
  email: "sandra.ravishankar@gmail.com",
  linkedin: "https://www.linkedin.com/in/sandra-ravishankar",
  pyrovue: "https://pyrovue.com",
  role: "Computer science and AI at Duke.",
};

export const nature = (name: string) => `/images/nature/${name}.jpg`;
export const thumb = (name: string) => `/images/thumbs/${name}.jpg`;

export const heroImages = [
  "turquoise-alpine-lake",
  "misty-forest-aerial",
  "pink-peaks-above-clouds",
  "glacier-lagoon",
  "redwood-fog",
  "night-lake-reflection",
  "white-dunes",
  "fjord",
  "foggy-rocky-coast",
  "mint-glacial-lake",
  "golden-hills-trail",
  "black-sand-beach",
  "sunbeam-pine-forest",
  "storm-peaks",
];

export const statement =
  "I study computer science at Duke with a focus on AI and machine learning. I build systems that hold up on real data, from a 150M record pipeline at Visa to research on learning-augmented algorithms.";

export type Card = {
  num: string;
  title: string;
  org: string;
  when: string;
  sub: string;
  body: string;
  list: string[];
  image: string;
  link: { label: string; href: string; external?: boolean };
  theme: "cream" | "blue" | "green" | "coral" | "dark";
};

export const cards: Card[] = [
  {
    num: "01",
    title: "Transaction enrichment at Visa",
    org: "Visa",
    when: "Summer 2026",
    sub: "Software Engineering Intern",
    body: "Built an agentic AI pipeline that repairs corrupted and incomplete transaction data across 150M+ records.",
    list: [
      "Semantic similarity scoring at scale",
      "Clustering and nearest-neighbor retrieval",
      "9% higher match precision in production",
      "$26M projected savings over 3 years",
    ],
    image: "ridge-above-clouds",
    link: { label: "See experience", href: "/experience" },
    theme: "cream",
  },
  {
    num: "02",
    title: "Learning-augmented algorithms",
    org: "Duke Computer Science",
    when: "Summer 2025",
    sub: "Student Researcher with Prof. Debmalya Panigrahi",
    body: "Studied how ML predictions can beat worst-case bounds on classic online problems like ski rental.",
    list: [
      "PAC learning and black-box models",
      "Online optimization with predictions",
      "Regression outputs as advice",
      "Noise-tolerant decision making",
    ],
    image: "blue-misty-valley",
    link: { label: "See experience", href: "/experience" },
    theme: "blue",
  },
  {
    num: "03",
    title: "Teaching machine learning",
    org: "Duke University",
    when: "Fall 2025",
    sub: "Teaching Assistant, CS 371",
    body: "Helped students through Introduction to Machine Learning, from theory to working code.",
    list: [
      "Decision forests and SVMs",
      "Weekly office hours",
      "Implementation help",
      "Grading with real feedback",
    ],
    image: "misty-ridge-trail",
    link: { label: "See experience", href: "/experience" },
    theme: "green",
  },
  {
    num: "04",
    title: "Knowledge-graph RAG",
    org: "Nobias Therapeutics",
    when: "Summer 2024",
    sub: "Software Engineering Intern",
    body: "Extended a research chatbot with retrieval so it could render 2D DNA structures for rare pediatric drug discovery.",
    list: [
      "Retrieval augmented generation",
      "2D molecular renderings",
      "10x tool access with Toolformer",
      "About 30% fewer hallucinated links",
    ],
    image: "pastel-shoreline",
    link: { label: "See experience", href: "/experience" },
    theme: "coral",
  },
  {
    num: "05",
    title: "Pyrovue",
    org: "Founder project",
    when: "Live",
    sub: "Run any repo from one link",
    body: "A cloud platform that runs any GitHub or GitLab repo with no setup file. Used by about 150 people.",
    list: [
      "13 parsers and 34 auto-repair rules",
      "Multiplayer coding with live cursors",
      "gVisor isolated containers",
      "$5K Microsoft for Startups grant",
    ],
    image: "milky-way-peak",
    link: { label: "Visit Pyrovue", href: "https://pyrovue.com", external: true },
    theme: "dark",
  },
];

export const principles = [
  {
    word: "Curiosity",
    quote: "Ask why the data looks wrong.",
    desc: "Most bugs in a pipeline start as a strange row. I follow it until it makes sense.",
  },
  {
    word: "Rigor",
    quote: "Beat the worst case.",
    desc: "Research taught me to prove what a model can promise, not just what it did once.",
  },
  {
    word: "Retrieval",
    quote: "Find the closest match first.",
    desc: "Good answers come from good context. Search well, then let the model reason.",
  },
  {
    word: "Teaching",
    quote: "Explain it twice, two ways.",
    desc: "If I can explain an SVM in office hours, I understand it well enough to ship it.",
  },
  {
    word: "Shipping",
    quote: "Put it in front of people.",
    desc: "Pyrovue went live early. Real users found the edge cases faster than any test.",
  },
];

export const manifesto = [
  "Ask the better question.",
  "Find the closest match.",
  "Prove it holds.",
  "Ship it. Learn. Repeat.",
];

export type TimelineItem = {
  year: string;
  title: string;
  org: string;
  when: string;
  place: string;
  points: string[];
  image: string;
  logo?: string;
};

export const timeline: TimelineItem[] = [
  {
    year: "2026",
    title: "Software Engineering Intern",
    org: "Visa",
    when: "May to Jul 2026",
    place: "Foster City, CA",
    points: [
      "Built an agentic AI pipeline that enriches 150M+ transaction records.",
      "Added clustering and nearest-neighbor retrieval. Match precision went up 9%.",
      "Modeled the downstream impact: $26M projected savings over 3 years.",
    ],
    image: "ridge-above-clouds",
    logo: "visa",
  },
  {
    year: "2025",
    title: "Teaching Assistant, CS 371",
    org: "Duke University",
    when: "Aug to Dec 2025",
    place: "Durham, NC",
    points: [
      "Ran office hours for Introduction to Machine Learning.",
      "Covered decision forests, SVMs and implementation help.",
      "Graded exams and assignments with feedback on concepts and code.",
    ],
    image: "misty-ridge-trail",
    logo: "duke",
  },
  {
    year: "2025",
    title: "Student Researcher",
    org: "Duke Computer Science",
    when: "May to Aug 2025",
    place: "Remote",
    points: [
      "Worked with Prof. Debmalya Panigrahi on online algorithms with ML predictions.",
      "Evaluated PAC learning and black-box models on problems like ski rental.",
      "Designed noise-tolerant frameworks that use regression outputs as advice.",
    ],
    image: "blue-misty-valley",
    logo: "duke",
  },
  {
    year: "2024",
    title: "Software Engineering Intern",
    org: "Nobias Therapeutics",
    when: "Jun to Aug 2024",
    place: "Mountain View, CA",
    points: [
      "Added RAG to a Discord research chatbot to render 2D DNA structures.",
      "Supported drug discovery research into rare pediatric conditions.",
      "Cut link hallucination by about 30% by expanding tool access 10x with Toolformer.",
    ],
    image: "pastel-shoreline",
    logo: "nobias",
  },
  {
    year: "2023",
    title: "B.S. Computer Science, AI and ML",
    org: "Duke University",
    when: "Aug 2023 to May 2027",
    place: "Durham, NC",
    points: [
      "GPA 3.95.",
      "DTech Scholars, Women in Technology, Duke Outing Club.",
    ],
    image: "aspen-grove",
    logo: "duke",
  },
];

export const stats = [
  { value: "150M+", label: "records in the Visa pipeline" },
  { value: "9%", label: "higher match precision" },
  { value: "$26M", label: "projected savings" },
  { value: "~150", label: "people using Pyrovue" },
];

export const projects = [
  {
    name: "Pyrovue",
    href: "https://pyrovue.com",
    stack: "TypeScript, React, Docker, gVisor, Azure, Cloudflare, Stripe",
    points: [
      "Runs any GitHub or GitLab repo from one link, no setup file needed.",
      "Fastify and SQLite backend with WebSockets, SSE and Caddy.",
      "Multiplayer coding with live cursors and an in-browser terminal.",
      "Won a $5K Microsoft for Startups grant and moved to Azure.",
    ],
    image: "milky-way-peak",
  },
  {
    name: "JonasEASE",
    stack: "React Native, PostgreSQL, Python, FastAPI",
    points: [
      "Patient app for a prescription start-up.",
      "Scan prescriptions, get refill alerts and compare prices.",
      "Shows warning labels and allergens from medical APIs.",
    ],
    image: "mint-glacial-lake",
  },
  {
    name: "Duke Course Assistant",
    stack: "PyTorch, ChromaDB, Python, HTML/JS",
    points: [
      "RAG chatbot over Duke Course API data.",
      "Helps students pick and schedule classes.",
      "Better answers through instruction fine-tuning and few-shot prompts.",
    ],
    image: "forest-footbridge",
  },
];

export const coursework = [
  "Intro to Deep Learning",
  "Elements of ML",
  "Intro to NLP",
  "Intro to AI",
  "Algorithms",
  "Databases",
];

export const skills = [
  { group: "Languages", items: ["Python", "Java", "TypeScript", "JavaScript", "SQL", "C", "OCaml", "HTML/CSS"] },
  {
    group: "Frameworks",
    items: ["PyTorch", "TensorFlow", "Hugging Face", "LangChain", "React", "React Native", "Node.js", "Flask", "FastAPI", "SwiftUI"],
  },
  {
    group: "Infrastructure",
    items: ["Git", "Docker", "AWS", "Azure", "Cloudflare", "Linux", "PostgreSQL", "MongoDB", "ChromaDB", "Airflow"],
  },
  { group: "Concepts", items: ["Machine Learning", "Deep Learning", "NLP", "LLMs", "REST APIs", "CI/CD"] },
];

export const honors = [
  { title: "National Merit Finalist", when: "Jan 2023", note: "" },
  {
    title: "Modeling the Future Challenge, Semi-Finalist",
    when: "Jan 2022",
    note: "Built a heart disease prevention model by analyzing risk factors.",
  },
];

export const certification = {
  title: "AWS Cloud Technical Essentials",
  issuer: "Amazon Web Services",
  when: "Feb 2025",
  id: "6HEW416G5RFW",
};

export const languages = [
  { name: "English", level: "Native" },
  { name: "Spanish", level: "Limited working" },
];
