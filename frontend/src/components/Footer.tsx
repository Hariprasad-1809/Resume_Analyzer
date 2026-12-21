import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-muted)] mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-[var(--color-ink)] font-medium text-sm">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
            <span>RoleMatch AI</span>
          </div>
          <p className="text-xs text-[var(--color-muted)]">
            Semantic resume evaluation and layout audit
          </p>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/features" className="hover:text-[var(--color-ink)] transition-colors duration-150">
              Features
            </Link>
            <Link href="/about" className="hover:text-[var(--color-ink)] transition-colors duration-150">
              About
            </Link>
            <Link href="/upload" className="hover:text-[var(--color-ink)] transition-colors duration-150">
              Analyze
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
