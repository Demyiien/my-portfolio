import { useEffect, useRef, useState } from 'react';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';
import { timeline } from '@/data/timeline';
import type { WindowKind, WorkspaceId } from '@/types';

interface Props {
  onOpen: (kind: WindowKind, itemId?: string) => void;
  soundEnabled: boolean;
  onSetSound: (enabled: boolean) => void;
  onSelectWorkspace?: (ws: WorkspaceId) => void;
  onOpenKeybinds?: () => void;
  onReboot: () => void;
}

interface Entry {
  id: number;
  cmd?: string;
  lines: { text: string; tone?: 'dim' | 'accent' | 'ok' | 'warn' | 'err' }[];
}

const QUICK_COMMANDS = [
  'help',
  'sysinfo',
  'projects',
  'certs',
  'timeline',
  'open pasko-dash',
];

const INITIAL_ENTRIES: Entry[] = [
  {
    id: 0,
    lines: [
      { text: 'Demyiien Console — CRT Interactive Desk', tone: 'accent' },
      {
        text: 'Type "help" for commands. Press Ctrl+K for Quick Search or ? for shortcuts.',
        tone: 'dim',
      },
    ],
  },
];

export default function TerminalApp({
  onOpen,
  soundEnabled,
  onSetSound,
  onSelectWorkspace,
  onOpenKeybinds,
  onReboot,
}: Props) {
  const [entries, setEntries] = useState<Entry[]>(INITIAL_ENTRIES);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [entries]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setHistory((h) => [trimmed, ...h].slice(0, 40));
    setHistIdx(-1);

    const [verbRaw, ...rest] = trimmed.split(/\s+/);
    const verb = verbRaw.toLowerCase();
    const arg = rest.join(' ').trim();
    const argLower = arg.toLowerCase();

    if (verb === 'clear' || verb === 'cls') {
      setEntries([]);
      return;
    }

    let lines: Entry['lines'] = [];

    if (verb === 'help') {
      lines = [
        { text: 'Available commands:', tone: 'accent' },
        { text: '  whoami                 Developer summary' },
        { text: '  sysinfo | neofetch     Desk & portfolio specs' },
        { text: '  ls [projects|certs]    List apps, projects, or verified certificates' },
        { text: '  projects | certs       Quick list of projects or certificates' },
        { text: '  open <target>          Launch any app, project, or certificate' },
        { text: '  timeline               Show chronological milestones' },
        { text: '  about                  Print bio & tech stack' },
        ...(onSelectWorkspace ? [{ text: '  ws <1|2|3>             Switch workspace' }] : []),
        ...(onOpenKeybinds ? [{ text: '  keys                   Open keyboard shortcuts' }] : []),
        { text: '  sound [on|off] | date | version | clear | reboot' },
      ];
    } else if (verb === 'whoami') {
      lines = [
        { text: `${profile.fullName} (${profile.name})`, tone: 'ok' },
        { text: `${profile.role} · ${profile.location}` },
        { text: `Email: ${profile.email}`, tone: 'dim' },
      ];
    } else if (verb === 'sysinfo' || verb === 'neofetch') {
      lines = [
        { text: '    ┌────────────┐    demyiien · Interactive Desk', tone: 'accent' },
        { text: '    │ ┌────────┐ │    ────────────────────────────────' },
        { text: '    │ │ CRT-88 │ │    Display:   Phosphor CRT Monitor' },
        { text: '    │ └────────┘ │    Palette:   Stark HUD Emerald' },
        { text: `    └───┬────┬───┘    Projects:  ${projects.length} (Pasko Dash — 1st Place)` },
        { text: `        └────┘        Certs:     ${certificates.length} verified`, tone: 'ok' },
      ];
    } else if (verb === 'projects') {
      lines = projects.map((p) => ({
        text: `  ${p.id.padEnd(34)} ${p.stamp}`,
        tone: p.award ? 'warn' : undefined,
      }));
    } else if (verb === 'certs' || verb === 'certificates') {
      lines = certificates.map((c) => ({
        text: `  ${c.id.padEnd(28)} ${c.shortName} (${c.date})`,
        tone: 'ok',
      }));
    } else if (verb === 'ls' || verb === 'dir') {
      if (!argLower || argLower === '~' || argLower === 'desktop' || argLower === '-la') {
        lines = [
          { text: '  About Me                 Developer profile & timeline', tone: 'ok' },
          { text: `  Projects/                ${projects.length} items` },
          { text: `  Certificates/            ${certificates.length} verified` },
          { text: '  Contact                  Email, GitHub & itch.io' },
          { text: '  Console                  Interactive desk command console' },
        ];
      } else if (argLower.includes('project')) {
        lines = projects.map((p) => ({
          text: `  ${p.id.padEnd(34)} ${p.stamp}`,
          tone: p.award ? 'warn' : undefined,
        }));
      } else if (argLower.includes('cert')) {
        lines = certificates.map((c) => ({
          text: `  ${c.id.padEnd(28)} ${c.shortName} (${c.date})`,
          tone: 'ok',
        }));
      } else {
        lines = [{ text: `ls: '${arg}' not found. Try "ls projects" or "ls certs".`, tone: 'err' }];
      }
    } else if (verb === 'timeline' || (verb === 'git' && argLower.startsWith('log'))) {
      lines = timeline.map((t) => ({
        text: `▪ [${t.date}] ${t.title}`,
        tone: t.highlight ? 'accent' : undefined,
      }));
    } else if (verb === 'ws' && onSelectWorkspace) {
      const n = Number(argLower);
      if (n === 1 || n === 2 || n === 3) {
        onSelectWorkspace(n);
        lines = [{ text: `Switched to workspace ${n}.`, tone: 'ok' }];
      } else {
        lines = [{ text: 'Usage: ws <1|2|3>', tone: 'err' }];
      }
    } else if ((verb === 'man' || verb === 'keys' || verb === 'shortcuts') && onOpenKeybinds) {
      onOpenKeybinds();
      lines = [{ text: 'Opened keyboard shortcuts.', tone: 'ok' }];
    } else if (verb === 'about' || verb === 'cat') {
      if (verb === 'about' || !argLower || argLower.startsWith('about')) {
        lines = [
          ...profile.intro.map((p) => ({ text: p })),
          { text: `Stack: ${profile.skills.join(' · ')}`, tone: 'ok' },
        ];
      } else {
        lines = [{ text: 'Try "about" or "open <project-id>".', tone: 'dim' }];
      }
    } else if (verb === 'open' || verb === 'cd') {
      const target = argLower.replace(/^~?\/?/, '').replace(/\/$/, '');
      if (!target || target.startsWith('about')) {
        onOpen('about');
        lines = [{ text: 'Opened About Me', tone: 'ok' }];
      } else if (target === 'projects') {
        onOpen('projects');
        lines = [{ text: 'Opened Projects', tone: 'ok' }];
      } else if (target === 'certificates' || target === 'certs') {
        onOpen('certificates');
        lines = [{ text: 'Opened Certificates', tone: 'ok' }];
      } else if (target.startsWith('contact')) {
        onOpen('contact');
        lines = [{ text: 'Opened Contact', tone: 'ok' }];
      } else {
        const proj = projects.find(
          (p) =>
            p.id.toLowerCase() === target ||
            p.name.toLowerCase() === target ||
            p.id.toLowerCase().includes(target),
        );
        const cert = certificates.find(
          (c) =>
            c.id.toLowerCase() === target ||
            c.shortName.toLowerCase().includes(target) ||
            c.name.toLowerCase().includes(target),
        );
        if (proj) {
          onOpen('project', proj.id);
          lines = [{ text: `Opened ${proj.name}`, tone: 'ok' }];
        } else if (cert) {
          onOpen('certificate', cert.id);
          lines = [{ text: `Opened ${cert.shortName}`, tone: 'ok' }];
        } else {
          lines = [
            { text: `open: '${arg}' not found. Run "projects" or "certs".`, tone: 'err' },
          ];
        }
      }
    } else if (verb === 'sound') {
      if (argLower === 'on') {
        onSetSound(true);
        lines = [{ text: 'Audio: ON', tone: 'ok' }];
      } else if (argLower === 'off' || argLower === 'mute') {
        onSetSound(false);
        lines = [{ text: 'Audio: MUTED', tone: 'dim' }];
      } else {
        lines = [{ text: `Audio is ${soundEnabled ? 'ON' : 'MUTED'}. Use "sound on|off".` }];
      }
    } else if (verb === 'date') {
      lines = [{ text: new Date().toString() }];
    } else if (verb === 'version' || verb === 'uname') {
      lines = [{ text: 'Demyiien Interactive Desk · Phosphor CRT · Stark HUD Emerald' }];
    } else if (verb === 'reboot') {
      lines = [{ text: 'Restarting CRT display session...', tone: 'accent' }];
      window.setTimeout(onReboot, 260);
    } else {
      lines = [{ text: `Unknown command: ${verb}. Type "help" to list commands.`, tone: 'err' }];
    }

    setEntries((prev) => [...prev, { id: nextId.current++, cmd: trimmed, lines }]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const next = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const parts = input.split(/\s+/);
      if (parts.length === 2 && parts[0].toLowerCase() === 'open') {
        const needle = parts[1].toLowerCase();
        const pool = [
          'about',
          'projects',
          'certificates',
          'contact',
          ...projects.map((p) => p.id),
          ...certificates.map((c) => c.id),
        ];
        const match = pool.find((item) => item.toLowerCase().startsWith(needle));
        if (match) setInput(`open ${match}`);
      }
    }
  };

  return (
    <div
      className="ag-app-shell ag-bg-sidebar flex h-full min-h-0 flex-col text-[12px]"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="ag-scroll ag-font-mono min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
        {entries.map((entry) => (
          <div key={entry.id} className="mb-3">
            {entry.cmd && (
              <div className="ag-text flex gap-2">
                <span className="ag-text-accent shrink-0 font-semibold">demyiien@desk ›</span>
                <span className="break-all">{entry.cmd}</span>
              </div>
            )}
            <div className="mt-1 space-y-0.5">
              {entry.lines.map((l, i) => (
                <pre
                  key={i}
                  className={`ag-font-mono m-0 whitespace-pre-wrap break-words text-[12px] leading-relaxed ${
                    l.tone === 'accent'
                      ? 'ag-text-accent'
                      : l.tone === 'ok'
                        ? 'ag-text-success'
                        : l.tone === 'warn'
                          ? 'ag-text-warn'
                          : l.tone === 'err'
                            ? 'ag-text-error'
                            : l.tone === 'dim'
                              ? 'ag-text-muted'
                              : 'ag-text-secondary'
                  }`}
                >
                  {l.text}
                </pre>
              ))}
            </div>
          </div>
        ))}

        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
            setInput('');
          }}
        >
          <label htmlFor="ag-console-input" className="ag-text-accent shrink-0 font-semibold">
            demyiien@desk ›
          </label>
          <input
            ref={inputRef}
            id="ag-console-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            spellCheck={false}
            placeholder="type a command..."
            className="ag-console-input ag-text min-w-0 flex-1 bg-transparent outline-none"
          />
        </form>
        <div ref={endRef} />
      </div>

      <div className="ag-font-mono ag-border-t ag-bg-surface flex flex-wrap items-center gap-3 px-4 py-2.5 text-[11px]">
        <span className="ag-text-dim">quick:</span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runCommand(cmd);
            }}
            className="ag-text-muted ag-hover-accent"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
