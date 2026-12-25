import type { Certificate } from '@/types';

export const certificates: Certificate[] = [
  {
    id: 'ibm-ai-fundamentals',
    name: 'Artificial Intelligence Fundamentals',
    shortName: 'IBM AI Fundamentals',
    issuer: 'IBM SkillsBuild',
    date: 'Dec 13, 2026',
    verifyUrl: 'https://www.credly.com/badges/336ae813-7776-4341-b569-861d8ffda867',
    verifyLabel: 'Verify on Credly',
    pdfFile: 'certificates/ibm-ai-fundamentals.pdf',
    previewImages: ['certificates/ibm-ai-fundamentals.png'],
    badgeImage: 'certificates/ibm-ai-badge.png',
    summary:
      'Completed the IBM SkillsBuild Artificial Intelligence Fundamentals credential covering AI concepts, machine learning workflows, deep learning, NLP, and AI ethics.',
    tags: ['AI', 'IBM SkillsBuild', 'Machine Learning', 'Credly'],
  },
  {
    id: 'ai-ready-asean',
    name: 'AI Ready ASEAN — Youth AI Learning Modules (12 hrs)',
    shortName: 'AI Ready ASEAN',
    issuer: 'ASEAN Foundation · AVPN · Google.org · ADB',
    date: 'Nov 27, 2026',
    credentialId: 'AIClassASEAN.org · 15 Modules',
    pdfFile: 'certificates/ai-ready-asean.pdf',
    previewImages: ['certificates/ai-ready-asean-p1.png', 'certificates/ai-ready-asean-p2.png'],
    summary:
      'Completed all 15 Youth AI learning modules (12 hours) covering Generative AI fundamentals, prompt engineering, AI safety & data privacy, combating misinformation, and building simple AI-based tools.',
    tags: ['AI', 'Generative AI', 'Prompting', 'ASEAN Foundation'],
  },
  {
    id: 'google-genai-accelerator',
    name: 'Google Generative AI Accelerator Program – Philippines',
    shortName: 'Google GenAI Accelerator',
    issuer: 'SmartBridge · SkillWallet',
    date: 'Nov 4, 2026',
    credentialId: 'SW-GGAAP-2026-000144',
    previewImages: ['certificates/google-genai-accelerator.png'],
    summary:
      'Completed the Google Generative AI Accelerator Program – Philippines (Oct 24, 2026) focusing on Generative AI fundamentals, Gemini & Google’s AI ecosystem, prompt design, and prompt engineering.',
    tags: ['Google AI', 'Gemini', 'Prompt Engineering', 'GenAI'],
  },
  {
    id: 'codechum-c-2',
    name: 'C Programming 2 (CSIT122)',
    shortName: 'CodeChum C Prog 2',
    issuer: 'CodeChum × CIT-U',
    date: 'May 21, 2026',
    score: '932 / 950',
    verifyUrl: 'https://citu.codechum.com/certificates/27005',
    verifyLabel: 'Verify on CodeChum',
    pdfFile: 'certificates/codechum-c-2.pdf',
    previewImages: ['certificates/codechum-c-2.png'],
    summary:
      'Completed CSIT122F3_2025_2026 C Programming 2 on CodeChum with a total score of 932/950, covering pointers, dynamic memory, structs, file handling, and intermediate C problem solving.',
    tags: ['C', 'CSIT122', 'CodeChum', 'CIT-U'],
  },
  {
    id: 'codechum-c-1',
    name: 'C Programming 1 (CSIT121)',
    shortName: 'CodeChum C Prog 1',
    issuer: 'CodeChum × CIT-U',
    date: 'Dec 13, 2025',
    score: '1581 / 1605',
    verifyUrl: 'https://citu.codechum.com/certificates/19564',
    verifyLabel: 'Verify on CodeChum',
    pdfFile: 'certificates/codechum-c-1.pdf',
    previewImages: ['certificates/codechum-c-1.png'],
    summary:
      'Completed CSIT121F1_2025_2026 C Programming 1 on CodeChum with a total score of 1581/1605, covering structured programming, control flow, functions, arrays, and foundational algorithms.',
    tags: ['C', 'CSIT121', 'CodeChum', 'CIT-U'],
  },
  {
    id: 'cit-ai-higher-ed',
    name: 'AI and Beyond: AI for Higher Education',
    shortName: 'CIT-U × MIT AI Seminar',
    issuer: 'CIT-U · UNILAB Education (MIT Speakers)',
    date: 'Feb 28, 2025',
    credentialId: 'Certificate of Attendance',
    pdfFile: 'certificates/cit-ai-higher-ed.pdf',
    previewImages: ['certificates/cit-ai-higher-ed.png'],
    summary:
      'Attended the seminar "AI and Beyond: Artificial Intelligence and the Future of Learning and Work — AI for Higher Education" at Cebu Institute of Technology – University, featuring interactive sessions and workshops led by experts from MIT.',
    tags: ['AI', 'MIT Speakers', 'Seminar', 'CIT-U'],
  },
];

export const getCertificate = (id: string) => certificates.find((c) => c.id === id);
