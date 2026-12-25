import { useEffect, useRef, useState } from 'react';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';
import { timeline } from '@/data/timeline';
import type { LayoutMode, WindowKind, WorkspaceId } from '@/types';

interface Props {
  onOpen: (kind: WindowKind, itemId?: string) => void;
  soundEnabled: boolean;
  onSetSound: (enabled: boolean) => void;
  layoutMode: LayoutMode;
  onSetLayout: (mode: LayoutMode) => void;
  onSelectWorkspace: (ws: WorkspaceId) => void;
  onOpenKeybinds: () => void;
  onReboot: () => void;
}

interface Entry {
  id: number;
  cmd?: string;
  lines: { text: string; tone?: 'dim' | 'accent' | 'ok' | 'err' }[];
}

const QUICK_COMMANDS = ['help', 'neofetch', 'ls projects', 'git log', 'open pasko-dash'];

const INITIAL_ENTRIES: Entry[] = [
  {
    id: 0,
    lines: [
      { text: 'dsh — demyiien@linux (GNU/Linux 6.12.6-arch1-cebu)', tone: 'accent' },
      { text: 'Type "help" for commands. Press Ctrl+K for Rofi or ? for keybindings.', tone: 'dim' },
    ],
  },
];

export default function TerminalApp({
  onOpen,
  soundEnabled,
  onSetSound,
  layoutMode,
  onSetLayout,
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
        { text: 'Commands:', tone: 'accent' },
        { text: '  whoami                 Developer summary' },
        { text: '  neofetch               System & portfolio specs' },
        { text: '  ls [projects|certs]    List files, repositories, or credentials' },
        { text: '  open <target>          Open any app, project, or certificate' },
        { text: '  git log | timeline     Show chronological milestone log' },
        { text: '  cat about_me.txt       Print bio & tech stack' },
        { text: '  tile | float           Switch window manager layout' },
        { text: '  ws <1|2|3>             Switch virtual workspace' },
        { text: '  man keys               Open keybindings cheat sheet' },
        { text: '  sound [on|off] | date | uname | clear | reboot' },
      ];
    } else if (verb === 'whoami') {
      lines = [
        { text: `${profile.fullName} (${profile.name})`, tone: 'ok' },
        { text: `${profile.role} · ${profile.location}` },
        { text: `mail: ${profile.email}`, tone: 'dim' },
      ];
    } else if (verb === 'neofetch') {
      lines = [
        { text: '      /\\         demyiien@linux', tone: 'accent' },
        { text: '     /  \\        ──────────────────────────────' },
        { text: '    /\\   \\       Kernel:  6.12.6-arch1-cebu' },
        { text: `   /  ..  \\      WM:      custom (${layoutMode})` },
        { text: `  /  /  \\  \\     Repos:   ${projects.length} (Pasko Dash — 1st Place)` },
        { text: ` /__/    \\__\\    Certs:   ${certificates.length} verified`, tone: 'ok' },
      ];
    } else if (verb === 'ls' || verb === 'dir') {
      if (!argLower || argLower === '~' || argLower === 'desktop' || argLower === '-la') {
        lines = [
          { text: '-rw-r--r--  about_me.txt', tone: 'ok' },
          { text: `drwxr-xr-x  projects/      (${projects.length} items)` },
          { text: `drwxr-xr-x  certificates/  (${certificates.length} items)` },
          { text: '-rwxr-xr-x  contact.sh' },
          { text: '-rwxr-xr-x  terminal' },
        ];
      } else if (argLower.includes('project')) {
        lines = projects.map((p) => ({
          text: `  ${p.id.padEnd(34)} ${p.stamp}`,
          tone: p.award ? 'accent' : undefined,
        }));
      } else if (argLower.includes('cert')) {
        lines = certificates.map((c) => ({
          text: `  ${c.id.padEnd(26)} ${c.shortName} (${c.date})`,
          tone: 'ok',
        }));
      } else {
        lines = [{ text: `ls: cannot access '${arg}': No such file or directory`, tone: 'err' }];
      }
    } else if (verb === 'timeline' || (verb === 'git' && argLower.startsWith('log'))) {
      lines = timeline.map((t) => ({
        text: `* ${t.hash} [${t.date}] ${t.title}`,
        tone: t.highlight ? 'accent' : undefined,
      }));
    } else if (verb === 'tile') {
      onSetLayout('tile');
      lines = [{ text: 'wm: layout set to TILE', tone: 'ok' }];
    } else if (verb === 'float') {
      onSetLayout('float');
      lines = [{ text: 'wm: layout set to FLOAT', tone: 'ok' }];
    } else if (verb === 'ws') {
      const n = Number(argLower);
      if (n === 1 || n === 2 || n === 3) {
        onSelectWorkspace(n);
        lines = [{ text: `wm: switched to workspace ${n}`, tone: 'ok' }];
      } else {
        lines = [{ text: 'usage: ws <1|2|3>', tone: 'err' }];
      }
    } else if (verb === 'man' || verb === 'keys') {
      onOpenKeybinds();
      lines = [{ text: 'Opened keybindings manual.', tone: 'ok' }];
    } else if (verb === 'cat') {
      if (argLower === 'about_me.txt' || argLower === 'about') {
        lines = [
          ...profile.intro.map((p) => ({ text: p })),
          { text: `stack: ${profile.skills.join(' · ')}`, tone: 'ok' },
        ];
      } else {
        lines = [{ text: 'cat: try "cat about_me.txt" or "open <project-id>"', tone: 'dim' }];
      }
    } else if (verb === 'open' || verb === 'cd') {
      const target = argLower.replace(/^~?\/?/, '').replace(/\/$/, '');
      if (!target || target === 'about' || target === 'about_me.txt' || target === 'about_me') {
        onOpen('about');
        lines = [{ text: 'Opened about_me.txt', tone: 'ok' }];
      } else if (target === 'projects') {
        onOpen('projects');
        lines = [{ text: 'Opened projects/', tone: 'ok' }];
      } else if (target === 'certificates' || target === 'certs') {
        onOpen('certificates');
        lines = [{ text: 'Opened certificates/', tone: 'ok' }];
      } else if (target === 'contact' || target === 'contact.sh' || target === 'contact.exe') {
        onOpen('contact');
        lines = [{ text: 'Opened contact.sh', tone: 'ok' }];
      } else {
        const proj = projects.find(
          (p) => p.id.toLowerCase() === target || p.name.toLowerCase() === target || p.id.includes(target),
        );
        const cert = certificates.find(
          (c) => c.id.toLowerCase() === target || c.shortName.toLowerCase().includes(target),
        );
        if (proj) {
          onOpen('project', proj.id);
          lines = [{ text: `Opened ~/projects/${proj.id}`, tone: 'ok' }];
        } else if (cert) {
          onOpen('certificate', cert.id);
          lines = [{ text: `Opened ~/certificates/${cert.id}`, tone: 'ok' }];
        } else {
          lines = [{ text: `open: '${arg}' not found. Run "ls projects" or "ls certs".`, tone: 'err' }];
        }
      }
    } else if (verb === 'sound') {
      if (argLower === 'on') {
        onSetSound(true);
        lines = [{ text: 'audio: ON', tone: 'ok' }];
      } else if (argLower === 'off' || argLower === 'mute') {
        onSetSound(false);
        lines = [{ text: 'audio: MUTED', tone: 'dim' }];
      } else {
        lines = [{ text: `audio is ${soundEnabled ? 'ON' : 'MUTED'}. Use "sound on|off".` }];
      }
    } else if (verb === 'date') {
      lines = [{ text: new Date().toString() }];
    } else if (verb === 'uname') {
      lines = [{ text: 'Linux demyiien 6.12.6-arch1-cebu x86_64 GNU/Linux' }];
    } else if (verb === 'reboot') {
      lines = [{ text: 'Rebooting session...', tone: 'accent' }];
      window.setTimeout(onReboot, 260);
    } else {
      lines = [{ text: `dsh: command not found: ${verb}. Type "help".`, tone: 'err' }];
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
          'about_me.txt',
          'projects',
          'certificates',
          'contact.sh',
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
      className="flex h-full min-h-0 flex-col bg-[#060606]/95 text-[12px]"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="terminal-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 font-mono">
        {entries.map((entry) => (
          <div key={entry.id} className="mb-3">
            {entry.cmd && (
              <div className="flex gap-2 text-white">
                <span className="shrink-0 text-tk-red">demyiien@linux:~$</span>
                <span className="break-all">{entry.cmd}</span>
              </div>
            )}
            <div className="mt-1 space-y-0.5">
              {entry.lines.map((l, i) => (
                <pre
                  key={i}
                  className={`m-0 whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed ${
                    l.tone === 'accent'
                      ? 'text-tk-red'
                      : l.tone === 'ok'
                        ? 'text-tk-green'
                        : l.tone === 'err'
                          ? 'text-tk-amber'
                          : l.tone === 'dim'
                            ? 'text-tk-dim'
                            : 'text-[#d4d4d4]'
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
          <label htmlFor="dsh-input" className="shrink-0 text-tk-red">
            demyiien@linux:~$
          </label>
          <input
            ref={inputRef}
            id="dsh-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            spellCheck={false}
            placeholder="type a command..."
            className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-[#555]"
          />
        </form>
        <div ref={endRef} />
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-tk-line bg-[#0a0a0a] px-4 py-2 text-[10px]">
        <span className="text-[#555]">quick:</span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runCommand(cmd);
            }}
            className="text-tk-dim transition-colors hover:text-tk-red"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
