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
    <div className="ag-app-shell ag-scroll ag-view-enter h-full overflow-y-auto overscroll-contain p-5 md:p-7">
      <div className="ag-border-b flex flex-wrap items-baseline justify-between gap-2 pb-4">
        <div>
          <p className="ag-font-mono ag-text-accent text-[10.5px] font-medium tracking-[0.16em] uppercase">
            Contact
          </p>
          <h1 className="ag-font-display ag-phosphor-heading ag-text mt-1 text-2xl font-bold tracking-tight">
            Get in touch<span className="ag-text-accent">.</span>
          </h1>
        </div>
        <span className="ag-font-mono ag-text-accent-2 text-[10.5px] tracking-[0.12em] uppercase">
          Open to collaborate
        </span>
      </div>

      {/* Flat key-value channels — zero nested boxes */}
      <dl className="ag-kv-list mt-2">
        <div className="ag-kv-row">
          <dt className="ag-kv-key">Email</dt>
          <dd className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
            <a
              href={`mailto:${profile.email}`}
              className="ag-text ag-hover-accent break-all text-[13px] font-medium"
            >
              {profile.email}
            </a>
            <div className="flex shrink-0 items-center gap-3.5 text-[12px]">
              <button
                type="button"
                onClick={copyEmail}
                className="ag-link-inline ag-text-muted"
              >
                {copied ? (
                  <Check size={13} className="ag-text-success" aria-hidden="true" />
                ) : (
                  <Copy size={12} aria-hidden="true" />
                )}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <a href={`mailto:${profile.email}`} className="ag-link-inline">
                <Mail size={12} aria-hidden="true" />
                <span>Mail</span>
              </a>
            </div>
          </dd>
        </div>

        {profile.links.map((link) => {
          const isGithub = link.label.toLowerCase().includes('github');
          return (
            <div key={link.url} className="ag-kv-row">
              <dt className="ag-kv-key">{isGithub ? 'GitHub' : 'itch.io'}</dt>
              <dd className="flex min-w-0 flex-1 items-center justify-between gap-2">
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ag-link-inline ag-text text-[13px]"
                >
                  {isGithub ? (
                    <GithubIcon size={13} aria-hidden="true" />
                  ) : (
                    <Gamepad2 size={13} aria-hidden="true" />
                  )}
                  <span>{link.handle}</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </dd>
            </div>
          );
        })}

        <div className="ag-kv-row">
          <dt className="ag-kv-key">Location</dt>
          <dd className="ag-text-secondary text-[13px]">
            {profile.location} (UTC+8)
          </dd>
        </div>
      </dl>

      <form
        className="ag-border-t mt-5 space-y-3 pt-5"
        onSubmit={(e) => {
          e.preventDefault();
          window.location.href = mailtoHref;
        }}
      >
        <p className="ag-font-mono ag-text-muted text-[10.5px] font-medium tracking-[0.16em] uppercase">
          Quick Message
        </p>
        <label htmlFor="contact-subject" className="sr-only">
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject — e.g. Hackathon or Project collaboration"
          className="ag-input"
        />
        <label htmlFor="contact-body" className="sr-only">
          Message
        </label>
        <textarea
          id="contact-body"
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a note..."
          className="ag-input resize-none"
        />
        <button type="submit" className="ag-btn ag-btn-primary w-full justify-center py-2.5">
          <Send size={13} aria-hidden="true" />
          <span>Open in Mail Client</span>
        </button>
      </form>
    </div>
  );
}
