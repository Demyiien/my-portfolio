import { useState } from 'react';
import { ChevronLeft, ChevronRight, Download, ExternalLink, ShieldCheck, ZoomIn, ZoomOut } from 'lucide-react';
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
  const prev = certificates[(idx - 1 + certificates.length) % certificates.length];
  const next = certificates[(idx + 1) % certificates.length];
  const safePage = Math.min(pageIdx, certificate.previewImages.length - 1);
  const activeImg = `${base}${certificate.previewImages[safePage]}`;

  return (
    <article className="tk-view-enter flex h-full min-h-0 flex-col overflow-hidden">
      <header className="shrink-0 border-b border-tk-line px-5 pt-4 pb-3.5 md:px-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.16em] text-tk-dim uppercase">
              {certificate.issuer} · {certificate.date}
            </p>
            <h1 className="mt-1 font-display text-xl font-bold text-white md:text-2xl">{certificate.name}</h1>
          </div>
          {certificate.badgeImage && (
            <img
              src={`${base}${certificate.badgeImage}`}
              alt=""
              className="h-11 w-11 shrink-0 border border-tk-line object-cover"
            />
          )}
        </div>

        <p className="mt-2 max-w-2xl text-[12px] leading-relaxed text-[#bdbdbd]">{certificate.summary}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          {certificate.verifyUrl && (
            <a href={certificate.verifyUrl} target="_blank" rel="noreferrer" className="lx-btn lx-btn-primary">
              <ShieldCheck size={13} aria-hidden="true" />
              <span>{certificate.verifyLabel ?? 'Verify Credential'}</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          )}
          {certificate.pdfFile && (
            <a href={`${base}${certificate.pdfFile}`} target="_blank" rel="noreferrer" className="lx-link-inline">
              <Download size={12} aria-hidden="true" /> Open PDF
            </a>
          )}
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-pressed={zoomed}
            className="lx-link-inline text-tk-dim"
          >
            {zoomed ? <ZoomOut size={12} aria-hidden="true" /> : <ZoomIn size={12} aria-hidden="true" />}
            <span>{zoomed ? 'Fit' : 'Zoom 145%'}</span>
          </button>

          {certificate.previewImages.length > 1 && (
            <div role="group" aria-label="Certificate pages" className="flex gap-3 text-[11px]">
              {certificate.previewImages.map((_, i) => (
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

          {(certificate.score || certificate.credentialId) && (
            <span className="ml-auto text-[11px] text-tk-green">
              {certificate.score ? `Score: ${certificate.score}` : certificate.credentialId}
            </span>
          )}
        </div>
      </header>

      <div
        className="terminal-scroll min-h-0 flex-1 overflow-auto overscroll-contain bg-[#060606] p-4 md:p-6"
        role="region"
        aria-label={`${certificate.name} document preview`}
        tabIndex={0}
      >
        <div className={`mx-auto flex justify-center ${zoomed ? 'w-[145%] min-w-[780px]' : 'max-w-3xl'}`}>
          <img
            src={activeImg}
            alt={`${certificate.name} — page ${safePage + 1}`}
            className="h-auto w-full border border-tk-line bg-white"
          />
        </div>
      </div>

      <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-tk-line px-5 py-3 text-[11px] md:px-7">
        <button
          type="button"
          onClick={() => {
            setPageIdx(0);
            setZoomed(false);
            onSelect(prev.id);
          }}
          className="flex min-w-0 items-center gap-1 text-tk-dim hover:text-tk-red"
        >
          <ChevronLeft size={14} className="shrink-0" aria-hidden="true" />
          <span className="truncate">{prev.shortName}</span>
        </button>
        <span className="shrink-0 text-[#555]">
          {idx + 1} / {certificates.length}
        </span>
        <button
          type="button"
          onClick={() => {
            setPageIdx(0);
            setZoomed(false);
            onSelect(next.id);
          }}
          className="flex min-w-0 items-center gap-1 text-tk-dim hover:text-tk-red"
        >
          <span className="truncate">{next.shortName}</span>
          <ChevronRight size={14} className="shrink-0" aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}
