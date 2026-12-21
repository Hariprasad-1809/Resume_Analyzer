"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Check, X } from "lucide-react";

type RoleKey = "backend" | "frontend" | "devops";

const ROLE_PREVIEWS: Record<
  RoleKey,
  {
    label: string;
    score: string;
    matched: string[];
    missing: string[];
    breakdown: { label: string; pts: string; max: string }[];
  }
> = {
  backend: {
    label: "Backend Developer",
    score: "84.5",
    matched: ["Python", "FastAPI", "PostgreSQL", "Docker", "Git", "REST API"],
    missing: ["Redis", "Kubernetes"],
    breakdown: [
      { label: "Required skills", pts: "35.0", max: "40" },
      { label: "Preferred skills", pts: "10.0", max: "15" },
      { label: "Experience fit", pts: "17.5", max: "20" },
      { label: "Projects & layout", pts: "22.0", max: "25" },
    ],
  },
  frontend: {
    label: "Frontend Developer",
    score: "78.0",
    matched: ["TypeScript", "React", "Next.js", "HTML", "CSS", "Tailwind"],
    missing: ["Jest", "GraphQL"],
    breakdown: [
      { label: "Required skills", pts: "32.0", max: "40" },
      { label: "Preferred skills", pts: "9.0", max: "15" },
      { label: "Experience fit", pts: "16.0", max: "20" },
      { label: "Projects & layout", pts: "21.0", max: "25" },
    ],
  },
  devops: {
    label: "DevOps Engineer",
    score: "71.5",
    matched: ["Docker", "Linux", "Git", "CI/CD", "AWS"],
    missing: ["Terraform", "Kubernetes", "Ansible"],
    breakdown: [
      { label: "Required skills", pts: "26.5", max: "40" },
      { label: "Preferred skills", pts: "11.0", max: "15" },
      { label: "Experience fit", pts: "14.0", max: "20" },
      { label: "Projects & layout", pts: "20.0", max: "25" },
    ],
  },
};

const SCORING_LEDGER = [
  {
    code: "01",
    title: "Required and preferred skills",
    weight: "55 pts",
    detail:
      "Fuzzy and normalized matching against target role requirements, separating core gaps from nice-to-have tools.",
  },
  {
    code: "02",
    title: "Experience alignment",
    weight: "20 pts",
    detail:
      "Sentence-transformer cosine similarity between your experience bullets and the role description, weighted with years.",
  },
  {
    code: "03",
    title: "Project and education relevance",
    weight: "15 pts",
    detail:
      "Semantic comparison of extracted project descriptions against target responsibilities, plus academic credentials.",
  },
  {
    code: "04",
    title: "Structure and formatting audit",
    weight: "10 pts",
    detail:
      "PyMuPDF inspection of section completeness, page count, average font size, and professional typography.",
  },
];

const FAQS = [
  {
    q: "Does this calculate an arbitrary ATS score?",
    a: "No. Every point in the 100-point match score comes from an explainable breakdown: skills overlap, semantic similarity via all-MiniLM-L6-v2 embeddings, experience duration, and PDF layout checks.",
  },
  {
    q: "What happens to my uploaded PDF?",
    a: "The backend validates the PDF magic header and 5 MB limit, extracts text and layout metrics using PyMuPDF, and generates a structured report for your session.",
  },
  {
    q: "Can I evaluate against a custom job title?",
    a: "Yes. Choose one of the seeded profiles or enter any custom role title. The matcher maps it to the closest semantic profile or constructs role-specific skill criteria.",
  },
  {
    q: "How are the improvement recommendations generated?",
    a: "When an OpenRouter API key is configured, an LLM generates evidence-backed feedback from your parsed resume snapshot; otherwise, a deterministic rule engine builds the full 13-part report.",
  },
];

export default function LandingPage() {
  const [activeRole, setActiveRole] = useState<RoleKey>("backend");
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const preview = ROLE_PREVIEWS[activeRole];

  return (
    <div className="w-full">
      {/* Hero — Stage posture, fits cleanly within 1280x800 */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20 hero-enter">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-[2.5rem] sm:text-[3.25rem] font-light leading-[1.04] text-[var(--color-ink)]">
              Measure how your resume fits the role.
            </h1>
            <p className="text-base sm:text-[17px] leading-[1.6] text-[var(--color-ink-2)] max-w-lg">
              Semantic skill matching, section auditing, and evidence-backed recruiter feedback from your PDF.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/upload" className="btn-primary">
                <span>Analyze resume</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/features" className="btn-line">
                View features
              </Link>
            </div>
          </div>

          {/* Signature: interactive scoring frame */}
          <div className="lg:col-span-6 min-w-0">
            <div className="ticks bg-[var(--color-paper-2)] p-5 sm:p-6 rounded-[var(--radius-card)]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--color-rule)]">
                <span className="text-sm font-medium text-[var(--color-ink)]">
                  Sample evaluation preview
                </span>
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Sample target roles">
                  {(["backend", "frontend", "devops"] as RoleKey[]).map((key) => {
                    const selected = activeRole === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveRole(key)}
                        className={`min-h-[34px] px-3 rounded-full text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          selected
                            ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                            : "bg-[var(--color-paper-3)] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                        }`}
                      >
                        {key === "backend" ? "Backend" : key === "frontend" ? "Frontend" : "DevOps"}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="py-5 flex items-baseline justify-between gap-4 border-b border-[var(--color-rule)]">
                <div>
                  <div className="text-xs text-[var(--color-muted)]">Target role</div>
                  <div className="text-lg font-medium text-[var(--color-ink)] mt-0.5">
                    {preview.label}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[var(--color-muted)]">Match score</div>
                  <div className="num text-3xl sm:text-4xl font-light text-[var(--color-accent)] leading-none mt-1">
                    {preview.score}
                    <span className="text-base text-[var(--color-muted)] ml-0.5">%</span>
                  </div>
                </div>
              </div>

              <div className="py-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-[var(--color-rule)]">
                {preview.breakdown.map((item) => (
                  <div key={item.label}>
                    <div className="text-xs text-[var(--color-muted)]">{item.label}</div>
                    <div className="num text-sm font-medium text-[var(--color-ink)] mt-0.5">
                      {item.pts}
                      <span className="text-[var(--color-muted)] font-normal"> / {item.max}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-[var(--color-muted)] mb-2">Matched skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {preview.matched.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-[var(--color-paper-3)] text-[var(--color-ink)] border border-[var(--color-rule)]"
                      >
                        <Check className="h-3 w-3 text-[var(--color-accent)]" aria-hidden="true" />
                        <span>{skill}</span>
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--color-muted)] mb-2">Missing skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {preview.missing.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-[var(--color-paper-3)] text-[var(--color-muted)] border border-[var(--color-rule)]"
                      >
                        <X className="h-3 w-3 text-[var(--color-danger)]" aria-hidden="true" />
                        <span>{skill}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 — Scoring Formula Ledger */}
      <section className="border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-light text-[var(--color-ink)]">
              Transparent 100-point scoring
            </h2>
            <p className="mt-2 text-base text-[var(--color-muted)]">
              Every evaluation decomposes into four weighted components with plain-language explanations.
            </p>
          </div>

          <div className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
            {SCORING_LEDGER.map((row) => (
              <div
                key={row.code}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
              >
                <div className="md:col-span-1 num text-sm text-[var(--color-muted)]">
                  {row.code}
                </div>
                <div className="md:col-span-4 text-base font-medium text-[var(--color-ink)]">
                  {row.title}
                </div>
                <div className="md:col-span-2 num text-sm font-medium text-[var(--color-accent)]">
                  {row.weight}
                </div>
                <div className="md:col-span-5 text-sm leading-relaxed text-[var(--color-ink-2)]">
                  {row.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3 — Three-part workflow */}
      <section className="border-t border-[var(--color-rule)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-light text-[var(--color-ink)]">
              From PDF to action plan
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="ticks bg-[var(--color-paper-2)] p-6 rounded-[var(--radius-card)] space-y-2">
              <span className="num text-sm text-[var(--color-accent)]">Step 1</span>
              <h3 className="text-lg font-medium text-[var(--color-ink)]">Upload a PDF resume</h3>
              <p className="text-sm leading-relaxed text-[var(--color-ink-2)]">
                Magic-header verification, 5 MB size check, page count check, and font readability audit.
              </p>
            </div>
            <div className="ticks bg-[var(--color-paper-2)] p-6 rounded-[var(--radius-card)] space-y-2">
              <span className="num text-sm text-[var(--color-accent)]">Step 2</span>
              <h3 className="text-lg font-medium text-[var(--color-ink)]">Select target role</h3>
              <p className="text-sm leading-relaxed text-[var(--color-ink-2)]">
                Pick a seeded engineering role or enter any custom title for semantic profile matching.
              </p>
            </div>
            <div className="ticks bg-[var(--color-paper-2)] p-6 rounded-[var(--radius-card)] space-y-2">
              <span className="num text-sm text-[var(--color-accent)]">Step 3</span>
              <h3 className="text-lg font-medium text-[var(--color-ink)]">Inspect the report</h3>
              <p className="text-sm leading-relaxed text-[var(--color-ink-2)]">
                Review skill gaps, project audits, interview prep topics, and a 7-to-90 day roadmap.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4 — FAQ */}
      <section className="border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <h2 className="text-2xl sm:text-3xl font-light text-[var(--color-ink)]">
                Common questions
              </h2>
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                How parsing, embeddings, and storage work under the hood.
              </p>
            </div>
            <div className="lg:col-span-8 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
              {FAQS.map((faq, idx) => {
                const isOpen = faqOpen === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setFaqOpen(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left text-base font-medium text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors duration-150 cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-5 text-sm leading-relaxed text-[var(--color-ink-2)]">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 5 — Closing action */}
      <section className="border-t border-[var(--color-rule)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-light text-[var(--color-ink)]">
              Ready to test your resume?
            </h2>
            <p className="mt-1.5 text-sm text-[var(--color-muted)]">
              Upload a PDF and get your role match breakdown in seconds.
            </p>
          </div>
          <Link href="/upload" className="btn-primary shrink-0">
            <span>Analyze resume</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
