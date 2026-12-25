import { useRef, useState } from 'react';
import { ArrowUpRight, Award, Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { certificates, getCertificate } from '@/data/certificates';

interface Props {
  onSelectCertificate: (id: string) => void;
  directOpen?: boolean;
}

export default function CertificatesFolder({ onSelectCertificate, directOpen = false }: Props) {
  const base = import.meta.env.BASE_URL;
  const [previewId, setPreviewId] = useState(certificates[0]?.id ?? '');
  const [pageIdx, setPageIdx] = useState(0);
  const previewRef = useRef<HTMLElement>(null);

  const active = getCertificate(previewId) ?? certificates[0];
  if (!active) return null;

  const safePage = Math.min(pageIdx, active.previewImages.length - 1);

  return (
    <div className="ag-app-shell ag-split ag-cert-split ag-view-enter">
      <div className="ag-split-bar">
        <span className="ag-text inline-flex items-center gap-2 text-[12px] font-semibold">
          <Award size={14} className="ag-text-accent" aria-hidden="true" />
          <span>Certificates</span>
          <span className="ag-font-mono ag-text-muted text-[11px] font-normal">
            {certificates.length} verified
          </span>
        </span>
        <span className="ag-split-hint ag-font-mono ag-text-dim text-[10.5px]">
          Select to inspect · double-click to pop out
        </span>
      </div>

      <div className="ag-split-body">
        <div className="ag-split-list ag-cert-list ag-scroll" role="listbox" aria-label="Certificates">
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
                className="ag-split-item group"
              >
                <span className="ag-split-idx" aria-hidden="true">
                  0{idx + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="ag-split-name">
                    <span className="truncate">{cert.shortName}</span>
                  </span>
                  <span className="ag-split-sub">
                    {cert.issuer} · {cert.date}
                  </span>
                </span>
                <ArrowUpRight
                  size={13}
                  aria-hidden="true"
                  className="ag-text-accent shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                />
              </button>
            );
          })}
        </div>

        {!directOpen && (
          <section
            ref={previewRef}
            className="ag-split-preview ag-cert-preview ag-scroll"
            aria-label={`Preview of ${active.name}`}
          >
            <div className="ag-preview-head">
              <div className="min-w-0">
                <p className="ag-font-mono ag-text-muted text-[10.5px] tracking-[0.14em] uppercase">
                  {active.issuer} · {active.date}
                </p>
                <h2 className="ag-font-display ag-phosphor-heading ag-text mt-0.5 text-xl font-bold tracking-tight">
                  {active.name}
                </h2>
                <p className="ag-text-secondary mt-1 text-[12.5px] leading-relaxed">
                  {active.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectCertificate(active.id)}
                className="ag-btn shrink-0"
                title="Open in full viewer window"
              >
                <span>Open view</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              {active.verifyUrl && (
                <a
                  href={active.verifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ag-btn ag-btn-primary"
                >
                  <ShieldCheck size={13} aria-hidden="true" />
                  <span>{active.verifyLabel ?? 'Verify'}</span>
                  <ExternalLink size={11} aria-hidden="true" />
                </a>
              )}
              {active.pdfFile && (
                <a
                  href={`${base}${active.pdfFile}`}
                  target="_blank"
                  rel="noreferrer"
                  className="ag-link-inline text-[12px]"
                >
                  <Download size={12} aria-hidden="true" />
                  <span>Open PDF</span>
                </a>
              )}
              {active.previewImages.length > 1 && (
                <div className="flex gap-3.5" role="group" aria-label="Document pages">
                  {active.previewImages.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={safePage === i}
                      onClick={() => setPageIdx(i)}
                      className={`ag-tab text-[11.5px] ${safePage === i ? 'ag-tab-active' : ''}`}
                    >
                      Page {i + 1}
                    </button>
                  ))}
                </div>
              )}
              {(active.score || active.credentialId) && (
                <span className="ag-font-mono ag-text-success ml-auto text-[11px]">
                  {active.score ? `Score: ${active.score}` : active.credentialId}
                </span>
              )}
            </div>

            <div className="ag-cert-stage mt-4">
              <img
                src={`${base}${active.previewImages[safePage]}`}
                alt={`${active.name} — page ${safePage + 1}`}
                loading="lazy"
                decoding="async"
                className="ag-cert-doc-img block h-auto w-full"
              />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
