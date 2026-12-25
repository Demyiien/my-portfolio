import { useRef, useState } from 'react';
import { ArrowUpRight, Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { certificates, getCertificate } from '@/data/certificates';

interface Props {
  onSelectCertificate: (id: string) => void;
  directOpen?: boolean;
}

export default function CertificatesFolder({ onSelectCertificate, directOpen = false }: Props) {
  const base = import.meta.env.BASE_URL;
  const [previewId, setPreviewId] = useState(certificates[0].id);
  const [pageIdx, setPageIdx] = useState(0);
  const previewRef = useRef<HTMLElement>(null);

  const active = getCertificate(previewId) ?? certificates[0];
  const safePage = Math.min(pageIdx, active.previewImages.length - 1);

  return (
    <div className="lx-ranger tk-view-enter">
      <div className="lx-ranger-bar">
        <span className="text-[11px] text-tk-dim">
          <span className="text-tk-red">$</span> ls -la ~/certificates <span className="text-[#666]">({certificates.length} verified)</span>
        </span>
        <span className="lx-ranger-hint text-[10px] text-tk-dim">select to inspect · double-click to pop out</span>
      </div>

      <div className="lx-ranger-split">
        <div className="lx-ranger-list terminal-scroll" role="listbox" aria-label="Certificates">
          {certificates.map((cert, idx) => {
            const selected = !directOpen && cert.id === active.id;
            return (
              <button
                key={cert.id}
                type="button"
                role="option"
                aria-selected={selected}
                data-selected={selected}
                onClick={() => {
                  const previewHidden =
                    directOpen ||
                    !previewRef.current ||
                    getComputedStyle(previewRef.current).display === 'none';
                  if (previewHidden) onSelectCertificate(cert.id);
                  else {
                    setPreviewId(cert.id);
                    setPageIdx(0);
                  }
                }}
                onDoubleClick={() => onSelectCertificate(cert.id)}
                className="lx-ranger-item group"
              >
                <span className="lx-ranger-perm" aria-hidden="true">
                  0{idx + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="lx-ranger-name">
                    <span className="truncate">{cert.shortName}</span>
                  </span>
                  <span className="lx-ranger-sub">
                    {cert.issuer} · {cert.date}
                  </span>
                </span>
                <ArrowUpRight
                  size={13}
                  aria-hidden="true"
                  className="shrink-0 text-tk-dim opacity-0 transition-opacity group-hover:opacity-100"
                />
              </button>
            );
          })}
        </div>

        {!directOpen && (
          <section ref={previewRef} className="lx-ranger-preview terminal-scroll" aria-label={`Preview of ${active.name}`}>
            <div className="lx-preview-head">
              <div className="min-w-0">
                <p className="text-[10px] tracking-[0.16em] text-tk-dim uppercase">
                  {active.issuer} · {active.date}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-white">{active.name}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#bdbdbd]">{active.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectCertificate(active.id)}
                className="lx-btn shrink-0"
                title="Open in dedicated viewer window"
              >
                <span>Pop out</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
              {active.verifyUrl && (
                <a href={active.verifyUrl} target="_blank" rel="noreferrer" className="lx-btn lx-btn-primary">
                  <ShieldCheck size={13} aria-hidden="true" />
                  <span>{active.verifyLabel ?? 'Verify'}</span>
                  <ExternalLink size={11} aria-hidden="true" />
                </a>
              )}
              {active.pdfFile && (
                <a href={`${base}${active.pdfFile}`} target="_blank" rel="noreferrer" className="lx-link-inline">
                  <Download size={12} aria-hidden="true" /> Open PDF
                </a>
              )}
              {active.previewImages.length > 1 && (
                <div className="flex gap-3 text-[11px]" role="group" aria-label="Document pages">
                  {active.previewImages.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={safePage === i}
                      onClick={() => setPageIdx(i)}
                      className={`lx-tab ${safePage === i ? 'lx-tab-active' : ''}`}
                    >
                      page {i + 1}
                    </button>
                  ))}
                </div>
              )}
              {(active.score || active.credentialId) && (
                <span className="ml-auto text-[11px] text-tk-green">
                  {active.score ? `Score: ${active.score}` : active.credentialId}
                </span>
              )}
            </div>

            <div className="mt-4">
              <img
                src={`${base}${active.previewImages[safePage]}`}
                alt={`${active.name} — page ${safePage + 1}`}
                className="h-auto w-full border border-tk-line bg-white"
              />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
