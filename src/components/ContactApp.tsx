import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Gamepad2, Mail, Send } from 'lucide-react';
import GithubIcon from './GithubIcon';
import { profile } from '@/data/profile';

export default function ContactApp() {
  const [copied, setCopied] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard optional */
    }
  };

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    subject.trim() || 'Hello Josh',
  )}&body=${encodeURIComponent(body.trim())}`;

  return (
    <div className="terminal-scroll tk-view-enter h-full overflow-y-auto overscroll-contain p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-tk-line pb-3.5">
        <div>
          <p className="text-[10px] tracking-[0.18em] text-tk-dim uppercase">$ ./contact.sh</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            Get in touch<span className="text-tk-red">.</span>
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] text-tk-green uppercase">
          <span className="status-dot" aria-hidden="true" /> open to collab
        </span>
      </div>

      {/* Flat key-value channels — no nested cards */}
      <dl className="lx-kv-list mt-2">
        <div className="lx-kv-row">
          <dt className="lx-kv-key">email</dt>
          <dd className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
            <a href={`mailto:${profile.email}`} className="break-all text-xs text-white hover:text-tk-red">
              {profile.email}
            </a>
            <div className="flex shrink-0 items-center gap-3 text-[11px]">
              <button type="button" onClick={copyEmail} className="lx-link-inline text-tk-dim">
                {copied ? <Check size={12} className="text-tk-green" aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                <span>{copied ? 'copied' : 'copy'}</span>
              </button>
              <a href={`mailto:${profile.email}`} className="lx-link-inline text-tk-red">
                <Mail size={12} aria-hidden="true" /> mail
              </a>
            </div>
          </dd>
        </div>

        {profile.links.map((link) => (
          <div key={link.url} className="lx-kv-row">
            <dt className="lx-kv-key">{link.label.toLowerCase().includes('github') ? 'github' : 'itch.io'}</dt>
            <dd className="flex min-w-0 flex-1 items-center justify-between gap-2">
              <a href={link.url} target="_blank" rel="noreferrer" className="lx-link-inline text-white">
                {link.label.toLowerCase().includes('github') ? (
                  <GithubIcon size={13} aria-hidden="true" />
                ) : (
                  <Gamepad2 size={13} aria-hidden="true" />
                )}
                <span>{link.handle}</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            </dd>
          </div>
        ))}

        <div className="lx-kv-row">
          <dt className="lx-kv-key">loc</dt>
          <dd className="text-xs text-[#bdbdbd]">{profile.location} (UTC+8)</dd>
        </div>
      </dl>

      <form
        className="mt-5 space-y-2.5 border-t border-tk-line pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          window.location.href = mailtoHref;
        }}
      >
        <p className="text-[10px] tracking-[0.18em] text-tk-dim uppercase">// quick mailto dispatch</p>
        <label htmlFor="contact-subject" className="sr-only">
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="subject — e.g. Hackathon / Project collab"
          className="os-input"
        />
        <label htmlFor="contact-body" className="sr-only">
          Message
        </label>
        <textarea
          id="contact-body"
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="write a note..."
          className="os-input resize-none"
        />
        <button type="submit" className="lx-btn lx-btn-primary w-full justify-center py-2.5">
          <Send size={13} aria-hidden="true" />
          <span>Open in Mail Client</span>
        </button>
      </form>
    </div>
  );
}
