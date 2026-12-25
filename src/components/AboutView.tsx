import { ArrowRight, ArrowUpRight, Mail, MapPin, Sparkles, Trophy } from 'lucide-react';
import GithubIcon from './GithubIcon';
import mePhoto from '../../assets/images/me.jpg';
import { profile } from '@/data/profile';
import { projects, selectedProjects } from '@/data/projects';
import { timeline } from '@/data/timeline';

interface Props {
  onOpenProjects: () => void;
  onSelectProject: (id: string) => void;
  onOpenCertificates: () => void;
  onSelectCertificate: (id: string) => void;
  onOpenContact: () => void;
}

export default function AboutView({
  onOpenProjects,
  onSelectProject,
  onOpenCertificates,
  onSelectCertificate,
  onOpenContact,
}: Props) {
  return (
    <div className="ag-app-shell ag-about-page ag-scroll ag-view-enter h-full overflow-y-auto overscroll-contain">
      <div className="ag-about-bar">
        <span className="ag-font-mono ag-text-accent inline-flex items-center gap-2 text-[11px] font-medium tracking-wide uppercase">
          <Sparkles size={12} aria-hidden="true" />
          About Me
        </span>
        <span className="ag-text-muted inline-flex items-center gap-1.5 text-[11.5px]">
          <MapPin size={12} className="ag-text-accent-2" aria-hidden="true" />
          {profile.location}
        </span>
      </div>

      {/* Primary Hero — Crisp Portrait + Balanced Display Hierarchy */}
      <section className="ag-profile-hero" aria-labelledby="profile-name">
        <figure className="ag-profile-photo">
          <div className="ag-photo-frame">
            <img
              src={mePhoto}
              alt={`Portrait of ${profile.fullName}`}
              decoding="async"
              className="ag-photo-img"
            />
            <span aria-hidden="true" className="ag-photo-vignette" />
          </div>
          <figcaption className="ag-photo-caption">
            <span className="ag-text-accent-2">CIT-U CS</span>
            <span className="ag-photo-caption-sub ag-text-dim">CEBU, PH</span>
          </figcaption>
        </figure>

        <div className="ag-profile-identity">
          <p className="ag-eyebrow-label">{profile.fullName}</p>
          <h1 id="profile-name" className="ag-hero-title">
            {profile.name}
            <span className="ag-text-accent">.</span>
          </h1>
          <p className="ag-hero-role">{profile.role}</p>
        </div>

        <div className="ag-profile-body">
          <p className="ag-hero-lead">{profile.intro[0]}</p>
          <p className="ag-hero-sub">{profile.intro[1]}</p>

          {/* Primary CTA Row */}
          <div className="ag-cta-row">
            <button type="button" onClick={onOpenProjects} className="ag-btn ag-btn-primary group">
              <span>Explore {projects.length} projects</span>
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
            <a href={profile.links[0].url} target="_blank" rel="noreferrer" className="ag-btn">
              <GithubIcon size={13} aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
            <button type="button" onClick={onOpenContact} className="ag-btn">
              <Mail size={13} aria-hidden="true" />
              <span>Contact</span>
            </button>
          </div>

          {/* Inline dot-separated stack — zero pill soup */}
          <p className="ag-stack-line">
            <span className="ag-stack-prefix">Stack:</span>{' '}
            {profile.skills.join(' · ')}
          </p>
        </div>
      </section>

      {/* 01 / Selected Work */}
      <section className="ag-section" aria-labelledby="selected-heading">
        <div className="ag-section-head">
          <h2 id="selected-heading">
            <span className="ag-font-mono ag-text-accent mr-2 text-[13px] font-semibold">
              01 /
            </span>
            Selected Work
          </h2>
          <button type="button" onClick={onOpenProjects} className="ag-link-subtle">
            <span>All Projects ({projects.length})</span>
            <ArrowRight size={12} aria-hidden="true" />
          </button>
        </div>

        <div className="ag-list">
          {selectedProjects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project.id)}
              className="ag-row group"
            >
              <span className="ag-row-idx">0{index + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="ag-row-title">
                  <span>{project.name}</span>
                  {project.award && (
                    <span className="ag-font-mono ag-text-warn inline-flex items-center gap-1 text-[10.5px] font-semibold tracking-wider uppercase">
                      <Trophy size={11} aria-hidden="true" /> 1st Place
                    </span>
                  )}
                </span>
                <span className="ag-row-desc">{project.tagline}</span>
              </span>
              <span className="ag-font-mono ag-text-dim hidden shrink-0 text-[11px] sm:inline">
                {project.language}
              </span>
              <ArrowUpRight size={15} className="ag-row-arrow" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      {/* 02 / Timeline */}
      <section className="ag-section" aria-labelledby="timeline-heading">
        <div className="ag-section-head">
          <h2 id="timeline-heading">
            <span className="ag-font-mono ag-text-accent mr-2 text-[13px] font-semibold">
              02 /
            </span>
            Timeline
          </h2>
          <span className="ag-font-mono ag-text-dim text-[11px]">
            Milestones &amp; Releases
          </span>
        </div>

        <ol className="ag-timeline">
          {timeline.map((item, i) => {
            const clickable = Boolean(item.target);
            const openTarget = () => {
              if (!item.target) return;
              if (item.target.kind === 'project' && item.target.itemId) {
                onSelectProject(item.target.itemId);
              } else if (item.target.kind === 'certificate' && item.target.itemId) {
                onSelectCertificate(item.target.itemId);
              }
            };
            return (
              <li
                key={item.hash}
                className="ag-timeline-row"
                data-highlight={item.highlight ? 'true' : 'false'}
              >
                <span className="ag-timeline-rail" aria-hidden="true">
                  <span className="ag-timeline-node" />
                  {i < timeline.length - 1 && <span className="ag-timeline-line" />}
                </span>
                <span className="ag-timeline-date">{item.date}</span>
                <div className="min-w-0 flex-1">
                  {clickable ? (
                    <button type="button" onClick={openTarget} className="ag-timeline-title group">
                      <span>{item.title}</span>
                      <ArrowUpRight
                        size={12}
                        aria-hidden="true"
                        className="shrink-0 opacity-55 transition-opacity group-hover:opacity-100"
                      />
                    </button>
                  ) : (
                    <p className="ag-timeline-title">{item.title}</p>
                  )}
                  <p className="ag-timeline-detail">{item.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 03 / Verified Credentials */}
      <section className="ag-section" aria-labelledby="cert-heading">
        <div className="ag-section-head">
          <h2 id="cert-heading">
            <span className="ag-font-mono ag-text-accent mr-2 text-[13px] font-semibold">
              03 /
            </span>
            Verified Credentials
          </h2>
          <button type="button" onClick={onOpenCertificates} className="ag-link-subtle">
            <span>All Certificates ({profile.certificates.length})</span>
            <ArrowRight size={12} aria-hidden="true" />
          </button>
        </div>

        <ul className="ag-list">
          {profile.certificates.map((cert) => (
            <li key={cert.id}>
              <button
                type="button"
                onClick={() => onSelectCertificate(cert.id)}
                className="ag-row ag-row-compact group"
              >
                <span className="min-w-0 flex-1">
                  <span className="ag-row-title text-[13px]">{cert.name}</span>
                  <span className="ag-row-desc">{cert.issuer}</span>
                </span>
                {cert.score && (
                  <span className="ag-font-mono ag-text-success hidden text-[11px] sm:inline">
                    {cert.score}
                  </span>
                )}
                <span className="ag-font-mono ag-text-dim shrink-0 text-[11px] tabular-nums">
                  {cert.date}
                </span>
                <ArrowUpRight size={14} className="ag-row-arrow" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Minimal Signoff */}
      <footer className="ag-about-foot">
        <button type="button" onClick={onOpenContact} className="ag-foot-mail">
          <Mail size={13} aria-hidden="true" />
          <span>{profile.email}</span>
        </button>
        <span className="ag-font-mono ag-text-dim text-[10.5px]">
          Ctrl+K Quick Search · ? Shortcuts
        </span>
      </footer>
    </div>
  );
}
