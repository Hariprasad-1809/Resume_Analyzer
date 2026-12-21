"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, Menu, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: "/features", label: "Features" },
    { href: "/about", label: "About" },
    { href: "/upload", label: "Analyze" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-rule)] bg-[var(--color-paper)]/90 backdrop-blur-md">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[var(--color-ink)] font-medium tracking-tight"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect x="2" y="2" width="20" height="20" rx="4" stroke="var(--color-rule-2)" strokeWidth="1.5" />
              <path d="M7 8h10M7 12h6M7 16h8" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="17.5" cy="12" r="2.2" fill="var(--color-accent)" />
            </svg>
            <span className="text-[15px] font-medium">RoleMatch AI</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm transition-colors duration-150 ${
                    active
                      ? "text-[var(--color-ink)] font-medium"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-[var(--color-rule)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:border-[var(--color-rule-2)] transition-colors duration-150 cursor-pointer"
            >
              {theme === "light" ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
            </button>
            <Link href="/upload" className="hidden sm:inline-flex btn-primary text-sm">
              Analyze resume
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-[var(--color-rule)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)] transition-colors duration-150 cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden pb-5 pt-3 border-t border-[var(--color-rule)] flex flex-col gap-1"
          >
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`min-h-[44px] px-3 flex items-center rounded-md text-sm transition-colors duration-150 ${
                    active
                      ? "bg-[var(--color-paper-2)] text-[var(--color-ink)] font-medium"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/upload"
              onClick={() => setMobileOpen(false)}
              className="mt-2 btn-primary w-full text-sm"
            >
              Analyze resume
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
