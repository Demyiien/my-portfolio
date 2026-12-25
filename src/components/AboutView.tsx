import { ArrowRight, ArrowUpRight, Mail, MapPin, Trophy } from 'lucide-react';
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
    <div className="profile-page terminal-scroll tk-view-enter h-full overflow-y-auto overscroll-contain">
      <div className="profile-eyebrow">
        <span>
          <span className="text-tk-red">$</span> cat ~/about_me.txt
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin size={11} aria-hidden="true" /> {profile.location}
        </span>
      </div>

      {/* Primary Hero — Highest Visual Hierarchy */}
      <section className="profile-hero" aria-labelledby="profile-name">
        <figure className="profile-photo">
          <div className="profile-photo-frame">
            <img src={mePhoto} alt={`Portrait of ${profile.fullName}`} decoding="async" />
            <span aria-hidden="true" className="photo-corner photo-corner-tl" />
            <span aria-hidden="true" className="photo-corner photo-corner-br" />
          </div>
          <figcaption>
            <span>me.jpg</span>
            <span className="inline-flex items-center gap-1 text-tk-green">
              <span className="status-dot" aria-hidden="true" /> online
            </span>
          </figcaption>
        </figure>

        <div className="profile-details">
          <p className="section-label">{profile.fullName.toUpperCase()}</p>
          <h1 id="profile-name">
            {profile.name}
            <span className="text-tk-red">.</span>
          </h1>
          <p className="profile-role">{profile.role}</p>

          <p className="profile-lead">{profile.intro[0]}</p>
          <p className="profile-subcopy">{profile.intro[1]}</p>

          {/* Primary CTA Row — flat, clear focal hierarchy */}
          <div className="profile-cta-row">
            <button type="button" onClick={onOpenProjects} className="lx-btn lx-btn-primary group">
              <span>Explore {projects.length} projects</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
            <a href={profile.links[0].url} target="_blank" rel="noreferrer" className="lx-btn">
              <GithubIcon size={13} aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
            <button type="button" onClick={onOpenContact} className="lx-btn">
              <Mail size={13} aria-hidden="true" />
              <span>contact.sh</span>
            </button>
          </div>

          {/* Flat typographic tech list — no pill clouds */}
          <p className="profile-stack-line">
            <span className="text-tk-dim">stack: </span>
            {profile.skills.join(' · ')}
          </p>
        </div>
      </section>

      {/* 01 / Highlighted Work — Flat hairline rows directly on canvas */}
      <section className="lx-section" aria-labelledby="selected-heading">
        <div className="lx-section-head">
          <h2 id="selected-heading">
            <span className="text-tk-red">01 /</span> Selected Work
          </h2>
          <button type="button" onClick={onOpenProjects} className="lx-link-subtle">
            ls ~/projects ({projects.length}) →
          </button>
        </div>

        <div className="lx-list">
          {selectedProjects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project.id)}
              className="lx-row group"
            >
              <span className="lx-row-idx">0{index + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="lx-row-title">
                  <span>{project.name}</span>
                  {project.award && (
                    <span className="ml-2.5 inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-tk-amber uppercase">
                      <Trophy size={11} aria-hidden="true" /> 1st Place
                    </span>
                  )}
                </span>
                <span className="lx-row-desc">{project.tagline}</span>
              </span>
              <span className="hidden shrink-0 text-[10px] text-tk-dim sm:inline">{project.language}</span>
              <ArrowUpRight
                size={15}
                className="shrink-0 text-tk-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-tk-red"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </section>

      {/* 02 / Git Log Timeline */}
      <section className="lx-section" aria-labelledby="timeline-heading">
        <div className="lx-section-head">
          <h2 id="timeline-heading">
            <span className="text-tk-red">02 /</span> Timeline
          </h2>
          <span className="text-[10px] text-tk-dim">git log --graph --oneline</span>
        </div>

        <ol className="lx-gitlog">
          {timeline.map((item, i) => {
            const clickable = Boolean(item.target);
            const openTarget = () => {
              if (!item.target) return;
              if (item.target.kind === 'project' && item.target.itemId) onSelectProject(item.target.itemId);
              else if (item.target.kind === 'certificate' && item.target.itemId) onSelectCertificate(item.target.itemId);
            };
            return (
              <li key={item.hash} className="lx-git-row" data-highlight={item.highlight ? 'true' : 'false'}>
                <span className="lx-git-graph" aria-hidden="true">
                  <span className={item.highlight ? 'text-tk-red' : 'text-tk-dim'}>*</span>
                  {i < timeline.length - 1 && <span className="lx-git-line" />}
                </span>
                <span className="lx-git-meta">
                  <span className="text-tk-amber">{item.hash}</span>
                  <span className="text-tk-dim">{item.date}</span>
                </span>
                <div className="min-w-0 flex-1">
                  {clickable ? (
                    <button type="button" onClick={openTarget} className="lx-git-title group">
                      {item.branch && <span className="mr-2 text-[10px] text-tk-green">({item.branch})</span>}
                      <span>{item.title}</span>
                      <ArrowUpRight
                        size={12}
                        aria-hidden="true"
                        className="ml-1 inline opacity-50 transition-opacity group-hover:opacity-100"
                      />
                    </button>
                  ) : (
                    <p className="lx-git-title">{item.title}</p>
                  )}
                  <p className="lx-git-detail">{item.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 03 / Verified Credentials — Clean flat table */}
      <section className="lx-section" aria-labelledby="cert-heading">
        <div className="lx-section-head">
          <h2 id="cert-heading">
            <span className="text-tk-red">03 /</span> Credentials
          </h2>
          <button type="button" onClick={onOpenCertificates} className="lx-link-subtle">
            open ~/certificates ({profile.certificates.length}) →
          </button>
        </div>

        <ul className="lx-list">
          {profile.certificates.map((cert) => (
            <li key={cert.id}>
              <button
                type="button"
                onClick={() => onSelectCertificate(cert.id)}
                className="lx-row lx-row-compact group"
              >
                <span className="min-w-0 flex-1">
                  <span className="lx-row-title text-[12px]">{cert.name}</span>
                  <span className="lx-row-desc">{cert.issuer}</span>
                </span>
                {cert.score && <span className="hidden text-[10px] text-tk-green sm:inline">{cert.score}</span>}
                <span className="shrink-0 text-[10px] text-tk-dim tabular-nums">{cert.date}</span>
                <ArrowUpRight size={13} className="shrink-0 text-tk-dim group-hover:text-tk-red" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Minimal Signoff / Contact line */}
      <footer className="lx-about-foot">
        <button type="button" onClick={onOpenContact} className="lx-foot-mail">
          <Mail size={13} aria-hidden="true" /> {profile.email}
        </button>
        <span className="text-[10px] text-tk-dim">
          Ctrl+K launcher · ? keybindings
        </span>
      </footer>
    </div>
  );
}
