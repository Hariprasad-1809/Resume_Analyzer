import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const PRINCIPLES = [
  {
    code: "01",
    title: "Explainable scoring over black boxes",
    detail:
      "Every point is tied to a visible formula: 40% required skills, 15% preferred skills, 20% experience alignment, 10% projects, 5% education, 5% structure, and 5% formatting.",
  },
  {
    code: "02",
    title: "Evidence before advice",
    detail:
      "Recommendations cite the extracted sections, missing skills, and project details from your actual document rather than generic templates.",
  },
  {
    code: "03",
    title: "Safe local and API-backed execution",
    detail:
      "Validates PDF headers and size limits before parsing, runs local sentence-transformer models, and falls back cleanly if an external LLM key is absent.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 w-full hero-enter">
      <div className="max-w-2xl mb-12">
        <h1 className="text-3xl sm:text-5xl font-light text-[var(--color-ink)]">
          Why RoleMatch AI exists
        </h1>
        <p className="mt-3 text-base sm:text-[17px] leading-[1.6] text-[var(--color-ink-2)]">
          Automated screeners often reject qualified candidates without explaining why. RoleMatch AI replaces opaque percentages with an auditable breakdown.
        </p>
      </div>

      <div className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
        {PRINCIPLES.map((item) => (
          <div
            key={item.code}
            className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
          >
            <div className="md:col-span-1 num text-sm text-[var(--color-accent)]">
              {item.code}
            </div>
            <h2 className="md:col-span-4 text-lg font-medium text-[var(--color-ink)]">
              {item.title}
            </h2>
            <p className="md:col-span-7 text-sm leading-relaxed text-[var(--color-ink-2)]">
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/upload" className="btn-primary">
          <span>Analyze resume</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link href="/features" className="btn-line">
          Inspect capabilities
        </Link>
      </div>
    </div>
  );
}
