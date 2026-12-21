import React from 'react';
import type { ProjectVisualSpec } from '../data/profile';

interface ProjectDiagramProps {
  visual: ProjectVisualSpec;
  title: string;
  size?: 'card' | 'modal';
}

const StageChip: React.FC<{ label: string; sub?: string; highlighted?: boolean }> = ({
  label,
  sub,
  highlighted = false,
}) => (
  <div
    className={`rounded-lg border px-1.5 sm:px-2.5 py-2 text-center min-w-0 ${
      highlighted
        ? 'border-[#F5B971]/60 bg-[#F5B971]/12 text-[#FBE0BC]'
        : 'border-white/14 bg-[#090D1F]/80 text-[#F4F8FF]'
    }`}
  >
    <div className="font-tech text-[10px] sm:text-[11px] font-medium leading-tight truncate">{label}</div>
    {sub && <div className="text-[9.5px] sm:text-[10.5px] text-[#B9C4DA] mt-0.5 leading-tight truncate">{sub}</div>}
  </div>
);

export const ProjectVisual: React.FC<ProjectDiagramProps> = ({ visual, title, size = 'card' }) => {
  if (visual.type === 'image' && visual.src) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/14 bg-[#090D1F]">
        <img
          src={visual.src}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover object-top brightness-[0.86] contrast-[1.03] transition duration-500 group-hover:brightness-95 group-hover:scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(9,13,31,0.12) 0%, rgba(9,13,31,0.48) 100%)',
          }}
        />
      </div>
    );
  }

  const containerSize =
    size === 'modal'
      ? 'w-full rounded-2xl p-5 sm:p-7'
      : 'min-h-[196px] sm:aspect-[16/10] w-full rounded-xl p-4';

  return (
    <div
      className={`relative ${containerSize} overflow-hidden border border-white/14 bg-[#0D132B] flex flex-col justify-center`}
    >
      {visual.diagramKey === 'novel-translation' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] font-tech text-[#B9C4DA] uppercase tracking-wider">
            <span>Pipeline 8 Tahap</span>
            <span className="text-[#F5B971]">QC-First</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <StageChip label="scout" sub="katalog" />
            <StageChip label="fetch" sub="SHA256" />
            <StageChip label="split" sub="bab" />
            <StageChip label="import" sub="upsert" />
            <StageChip label="qc" sub="gerbang" highlighted />
            <StageChip label="translate" sub="glosarium" highlighted />
            <StageChip label="promote" sub="RLS SQL" />
            <StageChip label="report" sub="biaya" />
          </div>
          <div className="flex items-center justify-between rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-tech text-[#D5DCEE]">
            <span>1 bab ≈ $0,0214</span>
            <span>27 bab ≈ $0,29</span>
          </div>
        </div>
      )}

      {visual.diagramKey === 'wa-archive' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] font-tech text-[#B9C4DA] uppercase tracking-wider">
            <span>Arsip WhatsApp</span>
            <span className="text-[#F5B971]">Verifikasi 2× MD5</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <StageChip label="Grup WA" sub="kode caption" />
            <StageChip label="Cek Lokal" sub="MIME + MD5" highlighted />
            <StageChip label="Drive" sub="idempoten" />
          </div>
          <div className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 font-tech text-[11px] text-[#D5DCEE] truncate">
            /Kategori/Bulan/Akun/Tanggal_seq.jpg
          </div>
        </div>
      )}

      {visual.diagramKey === 'wa-queue' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] font-tech text-[#B9C4DA] uppercase tracking-wider">
            <span>Worker Antrean</span>
            <span className="text-[#F5B971]">Loop Tunggal</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <StageChip label="Supabase Outbox" sub="antrean pesan" />
            <StageChip label="Cek Socket" sub="wajib terbuka" highlighted />
            <StageChip label="08… → 628…" sub="normalisasi JID" />
            <StageChip label="Kirim & Jeda" sub="jalur requeue" />
          </div>
        </div>
      )}

      {visual.diagramKey === 'intake-form' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] font-tech text-[#B9C4DA] uppercase tracking-wider">
            <span>Satu Sumber Aturan</span>
            <span className="text-[#F5B971]">R1–R10</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-full max-w-[210px]">
              <StageChip label="shared/rules.js" sub="sumber tunggal" highlighted />
            </div>
            <div className="flex w-full gap-2">
              <div className="flex-1"><StageChip label="Browser" sub="sembunyi kode" /></div>
              <div className="flex-1"><StageChip label="Server" sub="validasi tulis" /></div>
            </div>
          </div>
        </div>
      )}

      {visual.diagramKey === 'doc-generator' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] font-tech text-[#B9C4DA] uppercase tracking-wider">
            <span>Generator Dokumen</span>
            <span className="text-[#F5B971]">Permenkomdigi 6/2025</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <StageChip label="YAML" sub="profil proyek" />
            <StageChip label="Korpus" sub="sumber isi" highlighted />
            <StageChip label="DOCX + PDF" sub="teruji pytest" />
          </div>
        </div>
      )}

      {visual.diagramKey === 'skill-demand' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] font-tech text-[#B9C4DA] uppercase tracking-wider">
            <span>Analisis Pasar Kerja</span>
            <span className="text-[#F5B971]">Mingguan</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <StageChip label="112" sub="lowongan" highlighted />
            <StageChip label="Top 30" sub="skill inti" />
            <StageChip label="3 Laporan" sub="Markdown" />
          </div>
          <div className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 font-tech text-[11px] text-[#D5DCEE] text-center">
            Git · Python · Workflow · Automation · RAG
          </div>
        </div>
      )}
    </div>
  );
};
