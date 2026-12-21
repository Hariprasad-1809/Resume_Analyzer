"use client";
import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import { UploadCloud, FileText, AlertCircle, X, Check, ArrowRight } from "lucide-react";
import { getApiBaseUrl } from "@/lib/api";

const PREFLIGHT_CHECKS = [
  "PDF magic-header (%PDF) and 5 MB size validation",
  "Page count, average font size, and typography audit",
  "Section boundary detection with confidence scoring",
  "Semantic role matching and evidence-backed action plan",
];

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [jobTitle, setJobTitle] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await axios.get<string[]>(`${getApiBaseUrl()}/api/v1/resume/roles`);
        setRoles(res.data);
      } catch {
        setRoles([
          "Software Engineer",
          "Frontend Developer",
          "Backend Developer",
          "Full Stack Developer",
          "AI Engineer",
          "Machine Learning Engineer",
          "Data Scientist",
          "Data Engineer",
          "DevOps Engineer",
          "Cloud Engineer",
          "Site Reliability Engineer",
          "Cybersecurity Engineer",
          "Mobile App Developer",
          "QA Automation Engineer",
          "UI/UX Designer",
          "Product Manager",
        ]);
      }
    };
    fetchRoles();
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null);
    if (acceptedFiles.length > 0) {
      const selected = acceptedFiles[0];
      if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
        setError("Only PDF files are supported.");
        return;
      }
      if (selected.size > 5 * 1024 * 1024) {
        setError("File size exceeds 5 MB limit.");
        return;
      }
      setFile(selected);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
  });

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please upload your resume PDF.");
      return;
    }
    const selectedTitle = jobTitle === "other" ? customRole : jobTitle;
    if (!selectedTitle.trim()) {
      setError("Please specify a target job title.");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("job_title", selectedTitle.trim());

    try {
      const res = await axios.post<{ id: string }>(
        `${getApiBaseUrl()}/api/v1/resume/analyze`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      router.push(`/dashboard/${res.data.id}`);
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.detail || "Connection failure or invalid file structure."
        : "Connection failure or invalid file structure.";
      setError(msg);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 w-full hero-enter">
      <div className="max-w-2xl mb-10">
        <h1 className="text-3xl sm:text-5xl font-light text-[var(--color-ink)]">
          Analyze a resume
        </h1>
        <p className="mt-2.5 text-base text-[var(--color-ink-2)]">
          Select a target role and upload a PDF to run semantic matching and layout checks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          <div className="ticks bg-[var(--color-paper-2)] p-6 sm:p-8 rounded-[var(--radius-card)]">
            {loading ? (
              <div className="py-16 flex flex-col items-center text-center space-y-4">
                <div
                  className="h-10 w-10 rounded-full border-2 border-[var(--color-rule-2)] border-t-[var(--color-accent)] animate-spin"
                  aria-hidden="true"
                />
                <h2 className="text-lg font-medium text-[var(--color-ink)]">
                  Running evaluation
                </h2>
                <p className="text-sm text-[var(--color-muted)] max-w-sm">
                  Extracting PDF sections, computing embeddings, and generating recruiter recommendations.
                </p>
              </div>
            ) : (
              <form onSubmit={handleAnalyze} className="space-y-6">
                {error && (
                  <div
                    role="alert"
                    className="p-4 rounded-[var(--radius-card)] border border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10 text-[var(--color-danger)] text-sm flex items-center gap-3"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <label
                    htmlFor="target-role"
                    className="block text-sm font-medium text-[var(--color-ink)]"
                  >
                    Target job title
                  </label>
                  <select
                    id="target-role"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-[var(--radius-card)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] text-[var(--color-ink)] text-sm"
                    required
                  >
                    <option value="">Choose a role</option>
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                    <option value="other">Other (custom title)</option>
                  </select>
                </div>

                {jobTitle === "other" && (
                  <div className="space-y-2">
                    <label
                      htmlFor="custom-role"
                      className="block text-sm font-medium text-[var(--color-ink)]"
                    >
                      Custom job title
                    </label>
                    <input
                      id="custom-role"
                      type="text"
                      value={customRole}
                      onChange={(e) => setCustomRole(e.target.value)}
                      placeholder="e.g. Senior Machine Learning Engineer"
                      className="w-full min-h-[44px] px-3.5 rounded-[var(--radius-card)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] text-sm"
                      required
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <span className="block text-sm font-medium text-[var(--color-ink)]">
                    Resume file (PDF, max 5 MB)
                  </span>
                  <div
                    {...getRootProps()}
                    className={`border border-dashed rounded-[var(--radius-card)] p-8 text-center cursor-pointer transition-colors duration-150 ${
                      isDragActive
                        ? "border-[var(--color-accent)] bg-[var(--color-paper-3)]"
                        : "border-[var(--color-rule-2)] bg-[var(--color-paper)] hover:border-[var(--color-muted)]"
                    }`}
                  >
                    <input {...getInputProps()} aria-label="Upload resume PDF" />
                    <div className="flex flex-col items-center gap-2">
                      <UploadCloud className="h-8 w-8 text-[var(--color-muted)]" aria-hidden="true" />
                      {file ? (
                        <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-accent)]">
                          <FileText className="h-4 w-4" aria-hidden="true" />
                          <span>{file.name}</span>
                          <span className="num text-xs text-[var(--color-muted)]">
                            ({(file.size / 1024).toFixed(0)} KB)
                          </span>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm text-[var(--color-ink)]">
                            Drag and drop your PDF here, or{" "}
                            <span className="text-[var(--color-accent)] underline underline-offset-4">
                              browse files
                            </span>
                          </p>
                          <p className="text-xs text-[var(--color-muted)]">
                            Single PDF document up to 5 MB
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {file && (
                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] pt-1 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove selected file</span>
                    </button>
                  )}
                </div>

                <button type="submit" className="btn-primary w-full">
                  <span>Run role match analysis</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="ticks bg-[var(--color-paper-2)] p-6 rounded-[var(--radius-card)] space-y-4">
            <h2 className="text-base font-medium text-[var(--color-ink)]">
              What gets evaluated
            </h2>
            <ul className="space-y-3">
              {PREFLIGHT_CHECKS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--color-ink-2)]">
                  <Check className="h-4 w-4 text-[var(--color-accent)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
