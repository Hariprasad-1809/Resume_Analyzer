import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex-1 flex items-center justify-center px-4 py-20 hero-enter">
      <div className="ticks bg-[var(--color-paper-2)] p-8 sm:p-10 max-w-md w-full rounded-[var(--radius-card)] space-y-5">
        <div className="num text-4xl font-light text-[var(--color-accent)]">404</div>
        <h1 className="text-2xl font-medium text-[var(--color-ink)]">Page not found</h1>
        <p className="text-sm leading-relaxed text-[var(--color-ink-2)]">
          The page you requested does not exist or has been moved.
        </p>
        <Link href="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>
      </div>
    </div>
  );
}
