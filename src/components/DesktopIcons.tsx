import { useRef } from 'react';
import { ArrowUpRight, Award, FolderKanban, Mail, MapPin, Sparkles, Terminal, Trophy, UserRound } from 'lucide-react';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';
import type { OSWindowState, WindowKind } from '@/types';

interface Props {
  windows: OSWindowState[];
  activeWindowId: string | null;
  obscured?: boolean;
  clock: { time: string; shortTime: string; date: string };
  onOpen: (kind: WindowKind, itemId?: string) => void;
  registerOrigin: (key: string, el: HTMLElement | null) => void;
}

export interface DesktopShortcut {
  kind: WindowKind;
  label: string;
  meta: string;
  badge?: string;
  accent: 'emerald' | 'cyan' | 'gold' | 'mint' | 'slate';
}

export const DESKTOP_SHORTCUTS: DesktopShortcut[] = [
  { kind: 'about', label: 'About Me', meta: 'Profile', accent: 'emerald' },
  {
    kind: 'projects',
    label: 'Projects',
    meta: `${projects.length} builds`,
    badge: String(projects.length).padStart(2, '0'),
    accent: 'cyan',
  },
  {
    kind: 'certificates',
    label: 'Certificates',
    meta: `${certificates.length} verified`,
    badge: String(certificates.length).padStart(2, '0'),
    accent: 'gold',
  },
  { kind: 'contact', label: 'Contact', meta: 'Connect', accent: 'mint' },
  { kind: 'terminal', label: 'Console', meta: 'Interactive', accent: 'slate' },
];

export function AppGlyph({ kind, size = 18 }: { kind: WindowKind; size?: number }) {
  switch (kind) {
    case 'about':
      return <UserRound size={size} strokeWidth={1.75} aria-hidden="true" />;
    case 'projects':
    case 'project':
      return <FolderKanban size={size} strokeWidth={1.75} aria-hidden="true" />;
    case 'certificates':
    case 'certificate':
      return <Award size={size} strokeWidth={1.75} aria-hidden="true" />;
    case 'contact':
      return <Mail size={size} strokeWidth={1.75} aria-hidden="true" />;
    case 'terminal':
      return <Terminal size={size} strokeWidth={1.75} aria-hidden="true" />;
  }
}

function greetingForHour(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function TabletAppTile({
  item,
  isOpen,
  isFocused,
  onOpen,
  registerOrigin,
}: {
  item: DesktopShortcut;
  isOpen: boolean;
  isFocused: boolean;
  onOpen: () => void;
  registerOrigin: (key: string, el: HTMLElement | null) => void;
}) {
  const frameRef = useRef<HTMLSpanElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = frameRef.current;
    if (!el || e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    const rx = (-ny * 14).toFixed(2);
    const ry = (nx * 14).toFixed(2);
    el.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px) scale(1.04)`;
  };

  const handlePointerLeave = () => {
    const el = frameRef.current;
    if (el) el.style.transform = '';
  };

  return (
    <button
      ref={(el) => registerOrigin(`icon:${item.kind}`, el)}
      type="button"
      onClick={onOpen}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-open={isOpen}
      data-focused={isFocused}
      className={`os-tablet-tile os-icon-accent-${item.accent}`}
    >
      <span ref={frameRef} className="os-tablet-squircle">
        <AppGlyph kind={item.kind} size={26} />
        {item.badge && (
          <span className="os-tablet-badge" aria-hidden="true">
            {item.badge}
          </span>
        )}
      </span>
      <span className="os-tablet-label">{item.label}</span>
      <span className="os-tablet-meta">{item.meta}</span>
      <span className="os-tablet-bar" aria-hidden="true" />
    </button>
  );
}

export default function DesktopIcons({
  windows,
  activeWindowId,
  obscured = false,
  clock,
  onOpen,
  registerOrigin,
}: Props) {
  const hour = Number.parseInt(clock.shortTime.split(':')[0] ?? '12', 10);
  const greeting = greetingForHour(Number.isFinite(hour) ? hour : 12);

  return (
    <aside aria-label="Home screen" inert={obscured} className="os-desktop-icons">
      <div className="os-tablet-canvas">
        {/* Top Glanceable Widget Row */}
        <section className="os-widget-grid" aria-label="Dashboard overview">
          {/* Live Clock + Identity Card */}
          <div className="os-widget-card os-widget-hero">
            <div className="os-widget-top">
              <span className="os-widget-kicker">{greeting}</span>
              <span className="os-widget-loc">
                <MapPin size={11} aria-hidden="true" />
                <span>{profile.location}</span>
              </span>
            </div>

            <div className="os-widget-clock-row">
              <time className="os-widget-time tabular-nums">{clock.shortTime}</time>
              <div className="os-widget-id">
                <p className="os-widget-name">
                  {profile.name}
                  <span className="text-ag-accent">.</span>
                </p>
                <p className="os-widget-role">{profile.role}</p>
              </div>
            </div>

            <div className="os-widget-foot">
              <span className="os-widget-stat">
                <Sparkles size={11} className="text-ag-accent" aria-hidden="true" />
                <span>
                  {clock.date} · {projects.length} projects · {certificates.length} certs
                </span>
              </span>
              <button type="button" onClick={() => onOpen('about')} className="os-widget-cta">
                <span>Open Profile</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Latest Project / Featured Highlight Widget */}
          <button
            type="button"
            onClick={() => onOpen('project', 'pasko-dash')}
            className="os-widget-card os-widget-featured group"
          >
            <div className="os-widget-top">
              <span className="os-award-tag">
                <Trophy size={11} aria-hidden="true" />
                <span>LATEST PROJECT · FEATURED HIGHLIGHT</span>
              </span>
              <ArrowUpRight
                size={15}
                className="text-ag-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ag-warn"
                aria-hidden="true"
              />
            </div>

            <div className="os-widget-feat-body">
              <h2 className="os-widget-feat-title">Pasko Dash</h2>
              <p className="os-widget-feat-desc">
                1st Place Champion — GDG CTU Main Christmas Game Jam 2026. Holiday arcade runner built with Phaser 3
                &amp; Vite.
              </p>
            </div>

            <div className="os-widget-foot">
              <span className="os-widget-feat-meta">1st Place Award · Phaser 3 · Live Playable</span>
              <span className="os-widget-feat-action">Launch →</span>
            </div>
          </button>
        </section>

        {/* Centered Tablet App Grid */}
        <section className="os-tablet-apps-wrap" aria-label="Applications">
          <div className="os-tablet-grid">
            {DESKTOP_SHORTCUTS.map((item) => {
              const isOpen = windows.some(
                (w) =>
                  w.phase !== 'closing' &&
                  (w.kind === item.kind ||
                    (item.kind === 'projects' && w.kind === 'project') ||
                    (item.kind === 'certificates' && w.kind === 'certificate')),
              );
              const isFocused =
                activeWindowId === item.kind ||
                (item.kind === 'projects' && Boolean(activeWindowId?.startsWith('project:'))) ||
                (item.kind === 'certificates' && Boolean(activeWindowId?.startsWith('certificate:')));

              return (
                <TabletAppTile
                  key={item.kind}
                  item={item}
                  isOpen={isOpen}
                  isFocused={isFocused}
                  onOpen={() => onOpen(item.kind)}
                  registerOrigin={registerOrigin}
                />
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
