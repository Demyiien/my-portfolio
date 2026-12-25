import type { Project } from '@/types';

export const projects: Project[] = [
  {
    id: 'pasko-dash',
    name: 'Pasko Dash',
    repo: 'Demyiien/all-i-want-for-christmas',
    tagline:
      '1st Place Champion at the GDG CTU Main Christmas Game Jam 2026 — a chaotic 16-bit first-person Filipino Christmas Eve supermarket rush game.',
    description:
      'It is Dec 24 at 9:45 PM and your 13th-month pay just dropped. Sprint through Grocery ni Al in a custom zero-dependency 3D DDA raycaster built on Phaser 3 and TypeScript, haul heavy Noche Buena centerpieces, win AGAWAN! tug-of-war duels against AI shoppers, and survive brown-outs, 50% OFF sales, and jammed cashiers in 1P Solo, 2P Local Co-op, or 2P Versus.',
    language: 'TypeScript',
    technologies: ['TypeScript', 'Phaser 3', 'Vite', 'Custom 3D DDA Raycaster', 'HTML5 Canvas', 'Web Audio', 'Local Multiplayer'],
    stack: ['Phaser 3', 'TypeScript', 'Vite', '3D DDA Raycaster', 'HTML5'],
    highlights: [
      '🏆 1st Place Champion — Christmas Game Jam (Google Devs CTU Main, Dec 2026)',
      '🌟 Category Awards: Best in Gameplay, Best in Creativity, Best in Technical Execution',
      'Custom pixelated first-person 3D DDA raycaster with zero 3D engine dependencies',
      '1P Solo Rush, 2P Local Co-op, and 2P Local Versus on one keyboard + 6 core & 8 secret Noche Buena combos',
    ],
    liveUrl: 'https://eliejeli.itch.io/pasko-dash',
    liveLabel: 'Play on itch.io',
    extraLinks: [{ label: 'Game Jam Results', url: 'https://itch.io/jam/xmasjamgdg' }],
    stamp: '1ST PLACE · GAME JAM',
    award:
      'Champion (1st Place) · Best in Gameplay · Best in Creativity · Best in Technical Execution — Christmas Game Jam (Google Devs CTU Main 2026)',
    preferSnapshot: true,
  },
  {
    id: 'flappy-birb',
    name: 'Flappy Birb',
    repo: 'Demyiien/FlappyBird-CSIT227-Capstone-Seratonin',
    tagline: 'Pure Java Swing & JTable cell-based Flappy Bird desktop game built for our CSIT227 OOP Capstone.',
    description:
      'A desktop Flappy Bird game developed in Java 21 using pure Java Swing and a cell-based JTable playfield. Architected around classic OOP design patterns — Singleton (GameInstance), Facade (GameFacade), and Decorator (BirdDecorator for gravity, velocity, and sprite traits) — featuring 6 playable custom birds, custom audio clips, keyboard/mouse controls, and file-persisted leaderboards.',
    language: 'Java',
    technologies: ['Java 21', 'Java Swing', 'JTable', 'AWT', 'Singleton / Facade / Decorator', 'File I/O', 'SoundManager'],
    stack: ['Java 21', 'Java Swing', 'JTable', 'OOP Design Patterns'],
    highlights: [
      'Cell-based JTable game engine with dynamic y-axis sizing and custom sprite rendering',
      'Clean OOP architecture: Singleton, Facade, and Decorator patterns + Mermaid class UML',
      '6 playable birds (including Beibirb, Zhitella, TJ Parrot) with unique stats & select/in-game SFX',
      'Start dialog with player name, bird picker, and persistent file-backed leaderboard (v1.0.0 · 245+ commits)',
    ],
    stamp: 'OOP CAPSTONE',
  },
  {
    id: 'ttsp-newsroom',
    name: 'TTSP-Newsroom',
    repo: 'jairuscolindres/ttsp-newsroom',
    tagline:
      'Internal editorial, scheduling, and publication management platform for The Technologian (CIT-U student media).',
    description:
      'A full-stack collaborative web platform for The Technologian Student Press built with Next.js App Router, TypeScript, Tailwind CSS v4, and Supabase. Manages live newsroom metrics, editorial calendars, post publishing schedules, and role-based staff accounts with Row Level Security.',
    language: 'TypeScript',
    technologies: ['Next.js', 'TypeScript', 'React', 'Tailwind CSS v4', 'Radix UI / shadcn', 'Supabase', 'PostgreSQL', 'RLS'],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS v4', 'Supabase', 'PostgreSQL'],
    highlights: [
      'Built the responsive 7-column Month/Week editorial calendar grid, semantic event chips, and event create/detail modals',
      'Integrated scheduled post publishing directly into the calendar and extended calendar_events with location support',
      'Connected live Supabase newsroom metrics, action queue, and upcoming deadlines to the main dashboard',
      'Implemented the Admin Staff Directory, role management (ADMIN/USER), slide-over Manage drawer, and self-lockout protection',
    ],
    contributions: [
      'Interactive 7-column Month/Week Editorial Calendar grid, event create/detail modals, location schema support, and scheduled post publishing integration',
      'Live Newsroom Dashboard connecting real-time Supabase metrics, editorial action queue, and upcoming deadlines (plus fetch timeout & FK error fixes)',
      'Admin Staff Directory & Role Management (ADMIN vs USER, activation toggles, slide-over Manage drawer, and self-lockout / auth error hardening)',
      'UI & stability fixes: centered sign-in layout, verified profile persistence before success toasts, double-scrollbar fix, and hydration/rebase cleanup (26 commits)',
    ],
    stamp: 'COLLAB · ORG',
    privateRepo: true,
    preferSnapshot: true,
  },
  {
    id: 'ragit',
    name: 'RagIT',
    repo: 'Realwaan/RagIT',
    tagline: 'Document analysis & compliance verification with Retrieval-Augmented Generation.',
    description:
      'An AI document intelligence platform that parses documents into a structured hierarchy, retrieves evidence with hybrid search, and produces answers grounded in the source material.',
    language: 'Python',
    technologies: ['Python', 'FastAPI', 'LanceDB', 'BM25 Hybrid Search', 'OpenAI / Gemini', 'PyPDF', 'JavaScript', 'HTML'],
    stack: ['Python', 'FastAPI', 'RAG', 'Hybrid Search', 'LLMs'],
    highlights: [
      'Hierarchical document parsing & visual extraction',
      'Hybrid semantic + keyword retrieval',
      'Evidence-backed answers with discrepancy scanning',
      'Compliance audits with exportable reports',
    ],
    extraLinks: [
      {
        label: 'Video Demo',
        url: 'https://drive.google.com/file/d/1zEAHLUBQRsciH8jUzL3Y6cntQAPC_rIy/view?usp=sharing',
      },
      { label: 'Slides', url: 'https://ragit-astrag-jit.lovable.app/' },
    ],
    stamp: 'HACKATHON',
  },
  {
    id: 'jee-ply',
    name: 'jee.ply',
    repo: 'Demyiien/jee.ply',
    tagline: 'Cebu jeepney transit finder & fare calculator (Mobile-Only).',
    description:
      'A mobile-first commuter web app tailored for handheld transit navigation across Metro Cebu. Built with Leaflet.js interactive mapping, pin-drop origin/destination routing with detours, official LTFRB fare calculation via Haversine distance, and the Manong AI chathead assistant.',
    language: 'JavaScript',
    technologies: ['JavaScript', 'Leaflet.js', 'OpenStreetMap', 'Haversine GIS', 'CSS', 'HTML', 'PWA / Mobile'],
    stack: ['JavaScript', 'Leaflet.js', 'OpenStreetMap', 'Haversine GIS', 'Mobile Web'],
    highlights: [
      'Exclusively optimized for mobile viewports & touch gestures',
      'Interactive Leaflet.js map bounded to Metro Cebu with waypoint detours',
      'LTFRB regulated fare calculation (₱13 base + ₱1.80/km)',
      'Interactive Manong AI transit chathead for live route guidance',
    ],
    liveUrl: 'https://jee-ply.vercel.app',
    stamp: 'HACKATHON',
  },
  {
    id: 'fconvert',
    name: 'fconvert',
    repo: 'Demyiien/fconvert',
    tagline: 'A command-line converter for audio, video, and images.',
    description:
      'A Windows-friendly CLI (fconvert /help) backed by ffmpeg. It uses a pluggable converter registry, so adding a new file type takes one subclass.',
    language: 'Python',
    technologies: ['Python', 'FFmpeg', 'Pillow', 'Windows CLI', 'Batch'],
    stack: ['Python', 'ffmpeg', 'CLI'],
    highlights: [
      'One converter per file type (audio, video, image)',
      'Extensible BaseConverter + ALL_CONVERTERS registry',
      'Outputs beside the source or to a custom /out',
      'Runs from anywhere once added to PATH',
    ],
    stamp: 'CLI TOOL',
  },
  {
    id: 'mock-publication-folio',
    name: 'mock-publication-folio',
    repo: 'Demyiien/mock-publication-folio',
    tagline: 'A digital literary & artistic folio with a print-inspired editorial layout.',
    description:
      'A curated showcase for prose, poetry, essays, and visual art. It has a magazine-style masthead, a manifesto hero, filterable catalog, and a distraction-free reader modal.',
    language: 'TypeScript',
    technologies: ['TypeScript', 'React', 'Vite', 'CSS', 'HTML', 'Design Tokens'],
    stack: ['React', 'TypeScript', 'Vite', 'Modular CSS'],
    highlights: [
      'Editorial structure: Masthead, HeroManifesto, Colophon',
      'Catalog filtering via a custom useFolioCatalog hook',
      'Reader modal with pull quotes and author bylines',
      'Light / dark themes driven by CSS design tokens',
    ],
    liveUrl: 'https://mock-publication-folio.vercel.app',
    stamp: 'PROPOSAL',
  },
  {
    id: 'the-technologian-system-proposal',
    name: 'the-technologian-system',
    repo: 'Demyiien/the-technologian-system',
    tagline: 'One Newsroom, One Workflow — Full-stack editorial management system proposal for TTSP.',
    description:
      'A digital operations platform proposal for The Technologian Student Press. Manages editorial lifecycles across Newsroom, Writing, Creatives, Online Digital, Tasks, Calendar, and Requests, with an Express.js backend and PostgreSQL relational database.',
    language: 'JavaScript',
    technologies: ['JavaScript', 'Node.js', 'Express.js', 'PostgreSQL', 'HTML5', 'CSS3', 'REST API', 'Vercel'],
    stack: ['Node.js', 'Express.js', 'PostgreSQL', 'Vanilla JS', 'Vercel'],
    highlights: [
      'Multi-desk workflows: Newsroom, Creatives, Writing, and Online Digital',
      'PostgreSQL schema for drafts, staff roles, and task matrices',
      'Express.js serverless REST API deployed on Vercel',
      'Interactive publication schedule calendar and notification stream',
    ],
    liveUrl: 'https://the-technologian-system.vercel.app',
    stamp: 'SYSTEM PROPOSAL',
  },
  {
    id: 'tuo-unesco',
    name: 'TUO-Unesco',
    repo: 'Demyiien/TUO-Unesco',
    tagline: 'A Chrome extension that flags misleading statements on any webpage and shows sources.',
    description:
      'TUO scrapes the page you are reading, sends new text to a local Express backend for an LLM fact-check, and highlights suspicious phrases in place. Hovering a highlight shows related search results and asks for your TRUE / FALSE verdict before revealing the AI verdict and credibility score.',
    language: 'JavaScript',
    technologies: ['JavaScript', 'Chrome Extension (MV3)', 'Node.js', 'Express 5', 'OpenRouter · GPT-4o mini', 'Serper Search API'],
    stack: ['Chrome MV3', 'Node.js', 'Express', 'OpenRouter', 'Serper'],
    highlights: [
      'Content script scans visible text and re-scans on DOM changes (rate-limited)',
      'LLM fact-check with JSON-schema output: phrase, verdict, credibility 0–10',
      'Top 3 Google results attached to every flagged phrase via Serper',
      'In-page highlight tooltip with user TRUE / FALSE vote vs. AI verdict',
    ],
    stamp: 'HACKATHON · EXTENSION',
  },
];

export const getProject = (id: string) => projects.find((p) => p.id === id);

export const selectedProjects = ['pasko-dash', 'ttsp-newsroom', 'flappy-birb', 'ragit'].flatMap((id) =>
  projects.filter((project) => project.id === id),
);
