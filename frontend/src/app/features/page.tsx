import React from "react";
import Link from "next/link";
import { FileText, Cpu, Layers, CheckCircle2, ShieldCheck, Compass, ArrowRight } from "lucide-react";

const CAPABILITIES = [
  {
    icon: FileText,
    title: "PDF text and layout parsing",
    desc: "Extracts text with PyMuPDF, verifies the %PDF header signature, and flags page-count or font-size issues.",
  },
  {
    icon: Cpu,
    title: "Sentence-transformer embeddings",
    desc: "Encodes experience and project sections with all-MiniLM-L6-v2 to compute cosine similarity against target roles.",
  },
  {
    icon: Layers,
    title: "Normalized skill gap matching",
    desc: "Combines canonical skill normalization with RapidFuzz matching to separate required gaps from preferred tools.",
  },
  {
    icon: CheckCircle2,
    title: "Section boundary detection",
    desc: "Detects summary, education, experience, projects, skills, certifications, and achievements with confidence scores.",
  },
  {
    icon: Compass,
    title: "Structured action roadmap",
    desc: "Generates prioritized cards, a top-10 action plan, and a 7/30/60/90-day skill roadmap backed by resume evidence.",
  },
  {
    icon: ShieldCheck,
    title: "Validated PDF processing",
    desc: "Verifies PDF magic headers and 5 MB size limits before extracting text and formatting metrics.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 w-full hero-enter">
      <div className="max-w-2xl mb-12">
        <h1 className="text-3xl sm:text-5xl font-light text-[var(--color-ink)]">
          Analysis capabilities
        </h1>
        <p className="mt-3 text-base sm:text-[17px] leading-[1.6] text-[var(--color-ink-2)]">
          Built around deterministic PDF parsing, local embedding similarity, and transparent scoring rules.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CAPABILITIES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="ticks bg-[var(--color-paper-2)] p-6 rounded-[var(--radius-card)] space-y-3"
            >
              <div className="h-10 w-10 rounded-md bg-[var(--color-paper-3)] border border-[var(--color-rule)] flex items-center justify-center text-[var(--color-accent)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-medium text-[var(--color-ink)]">{item.title}</h2>
              <p className="text-sm leading-relaxed text-[var(--color-ink-2)]">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-14 pt-10 border-t border-[var(--color-rule)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="text-sm text-[var(--color-muted)]">
          Test these checks on your own PDF resume.
        </p>
        <Link href="/upload" className="btn-primary">
          <span>Analyze resume</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
