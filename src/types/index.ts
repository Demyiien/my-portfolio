export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  /** URL-safe id, also the README snapshot filename in /public/readmes */
  id: string;
  /** Display name */
  name: string;
  /** owner/repo on GitHub */
  repo: string;
  tagline: string;
  description: string;
  language: string;
  technologies: string[];
  stack: string[];
  highlights: string[];
  liveUrl?: string;
  liveLabel?: string;
  extraLinks?: ProjectLink[];
  /** Short label stamped on the project header */
  stamp: string;
  /** Optional award callout banner (e.g. 1st Place Game Jam) */
  award?: string;
  /** Optional bulleted list of personal contributions in a collaborative repo */
  contributions?: string[];
  /** True when the GitHub repository is private */
  privateRepo?: boolean;
  /** Keep the bundled portfolio README snapshot as authoritative */
  preferSnapshot?: boolean;
}

export interface Certificate {
  id: string;
  name: string;
  shortName: string;
  issuer: string;
  date: string;
  credentialId?: string;
  score?: string;
  verifyUrl?: string;
  verifyLabel?: string;
  pdfFile?: string;
  previewImages: string[];
  badgeImage?: string;
  summary: string;
  tags: string[];
}

export interface TimelineItem {
  hash: string;
  date: string;
  branch?: string;
  title: string;
  detail: string;
  highlight?: boolean;
  target?: { kind: WindowKind; itemId?: string };
}

export type WorkspaceId = 1 | 2 | 3;

export type LayoutMode = 'float' | 'tile';

export type WindowKind =
  | 'about'
  | 'projects'
  | 'project'
  | 'certificates'
  | 'certificate'
  | 'contact'
  | 'terminal';

export type WindowPhase = 'opening' | 'open' | 'minimizing' | 'closing';

export interface OSWindowState {
  id: string;
  kind: WindowKind;
  itemId?: string;
  title: string;
  path: string;
  workspace: WorkspaceId;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  phase: WindowPhase;
  animSeq: number;
}

export interface StageSize {
  width: number;
  height: number;
}

export type ReadmeSource = 'live' | 'snapshot';

export interface ReadmeState {
  status: 'loading' | 'ready' | 'error';
  content: string;
  source: ReadmeSource | null;
}
