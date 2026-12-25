import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { certificates } from '@/data/certificates';
import type { Certificate } from '@/types';

interface Props {
  certificate: Certificate;
  onSelect: (id: string) => void;
}

export default function CertificateViewer({ certificate, onSelect }: Props) {
  const [pageIdx, setPageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const base = import.meta.env.BASE_URL;
  const idx = certificates.findIndex((c) => c.id === certificate.id);
  const safeIdx = idx >= 0 ? idx : 0;
  const prev = certificates[(safeIdx - 1 + certificates.length) % certificates.length];
  const next = certificates[(safeIdx + 1) % certificates.length];
  const safePage = Math.min(pageIdx, certificate.previewImages.length - 1);
  const activeImg = `${base}${certificate.previewImages[safePage]}`;

  return (
    <article
      className="ag-app-shell ag-cert-view ag-scroll ag-view-enter flex h-full min-h-0 flex-col"
      tabIndex={0}
      aria-label={`${certificate.name} credential details`}
    >
      <header className="ag-border-b shrink-0 px-5 pt-4 pb-4 md:px-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="ag-font-mono ag-text-muted text-[10.5px] tracking-[0.14em] uppercase">
              {certificate.issuer} · {certificate.date}
            </p>
            <h1 className="ag-font-display ag-phosphor-heading ag-text mt-1 text-xl font-bold tracking-tight md:text-2xl">
              {certificate.name}
            </h1>
          </div>
          {certificate.badgeImage && (
            <img
              src={`${base}${certificate.badgeImage}`}
              alt=""
              decoding="async"
              className="ag-badge-img h-11 w-11 shrink-0 object-cover"
            />
          )}
        </div>

        <p className="ag-text-secondary mt-2 max-w-2xl text-[13px] leading-relaxed">
          {certificate.summary}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          {certificate.verifyUrl && (
            <a
              href={certificate.verifyUrl}
              target="_blank"
              rel="noreferrer"
              className="ag-btn ag-btn-primary"
            >
              <ShieldCheck size={13} aria-hidden="true" />
              <span>{certificate.verifyLabel ?? 'Verify Credential'}</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          )}
          {certificate.pdfFile && (
            <a
              href={`${base}${certificate.pdfFile}`}
              target="_blank"
              rel="noreferrer"
              className="ag-link-inline text-[12px]"
            >
              <Download size={12} aria-hidden="true" />
              <span>Open PDF</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-pressed={zoomed}
            className="ag-link-inline ag-text-muted text-[12px]"
          >
            {zoomed ? <ZoomOut size={13} aria-hidden="true" /> : <ZoomIn size={13} aria-hidden="true" />}
            <span>{zoomed ? 'Fit to view' : 'Zoom 145%'}</span>
          </button>

          {certificate.previewImages.length > 1 && (
            <div role="group" aria-label="Certificate pages" className="flex gap-3.5">
              {certificate.previewImages.map((_, i) => (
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

          {(certificate.score || certificate.credentialId) && (
            <span className="ag-font-mono ag-text-success ml-auto text-[11px]">
              {certificate.score ? `Score: ${certificate.score}` : certificate.credentialId}
            </span>
          )}
        </div>
      </header>

      <div
        className="ag-bg-sidebar flex-1 p-3.5 md:p-5"
        role="region"
        aria-label={`${certificate.name} document preview`}
      >
        <div className={zoomed ? 'ag-scroll overflow-x-auto' : undefined}>
          <div
            className={`mx-auto flex justify-center ${
              zoomed ? 'w-[145%] min-w-[820px]' : 'max-w-4xl'
            }`}
          >
            <div className="ag-cert-stage w-full">
              <img
                src={activeImg}
                alt={`${certificate.name} — page ${safePage + 1}`}
                decoding="async"
                className="ag-cert-doc-img block h-auto w-full"
              />
            </div>
          </div>
        </div>
      </div>

      <footer className="ag-border-t mt-auto flex shrink-0 items-center justify-between gap-2 px-5 py-3 text-[12px] md:px-7">
        <button
          type="button"
          onClick={() => {
            setPageIdx(0);
            setZoomed(false);
            onSelect(prev.id);
          }}
          className="ag-text-muted ag-hover-accent flex min-w-0 items-center gap-1"
        >
          <ChevronLeft size={14} className="shrink-0" aria-hidden="true" />
          <span className="truncate">{prev.shortName}</span>
        </button>
        <span className="ag-font-mono ag-text-dim shrink-0 text-[11px] tabular-nums">
          {safeIdx + 1} / {certificates.length}
        </span>
        <button
          type="button"
          onClick={() => {
            setPageIdx(0);
            setZoomed(false);
            onSelect(next.id);
          }}
          className="ag-text-muted ag-hover-accent flex min-w-0 items-center gap-1"
        >
          <span className="truncate">{next.shortName}</span>
          <ChevronRight size={14} className="shrink-0" aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}
