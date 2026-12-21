"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { getApiBaseUrl } from "@/lib/api";
import {
  ArrowLeft,
  Check,
  X,
  AlertTriangle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckSquare,
} from "lucide-react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

interface ProjectMatch {
  title: string;
  relevance: string;
  score: number;
  description?: string;
  technologies?: string[];
  business_impact?: string;
  deployment?: string;
  github?: string;
  live_demo?: string;
}

interface ExperienceMatch {
  title: string;
  company: string;
  years: number;
  alignment: string;
  relevance: number;
  duration?: string;
  responsibilities?: string[];
  technologies?: string[];
  achievements?: string[];
}

interface StructureAnalysis {
  sections_found: string[];
  missing_sections: string[];
  score: number;
  feedback: string;
}

interface FormattingAnalysis {
  issues: string[];
  score: number;
  feedback: string;
  rating?: string;
}

interface LearningResource {
  skill: string;
  resource_name: string;
  resource_url: string;
}

interface SectionEvidence {
  content: string;
  confidence: number;
}

interface RecommendationCard {
  id?: string;
  priority: string;
  category: string;
  title: string;
  reason: string;
  resume_evidence?: string;
  evidence?: string;
  recommendation: string;
  expected_benefit: string;
}

interface RecruiterReview {
  feedback: string;
  strengths: string[];
  concerns: string[];
  decision: string;
  readiness: string;
}

interface ProjectReview {
  project_name: string;
  strengths: string;
  weaknesses: string;
  missing_business_impact: string;
  missing_metrics: string;
  deployment_improvements: string;
  architecture_improvements: string;
  testing_improvements: string;
  documentation_improvements: string;
  portfolio_improvements: string;
  security_improvements: string;
  performance_improvements: string;
  priority: string;
}

interface ExperienceReview {
  role: string;
  company: string;
  action_verbs: string;
  quantified_achievements: string;
  technical_wording: string;
  business_impact: string;
  ownership: string;
}

interface SkillRecommendation {
  skill: string;
  learning_priority: string;
  difficulty: string;
  estimated_learning_time: string;
  reason: string;
}

interface TopActionItem {
  priority: string;
  reason: string;
  recommendation: string;
  expected_benefit: string;
  estimated_time: string;
}

interface InterviewPrepItem {
  skill: string;
  recommendations: string[];
}

interface LearningRoadmap {
  plan_7_days: string[];
  plan_30_days: string[];
  plan_60_days: string[];
  plan_90_days: string[];
}

interface ParsedRecommendations {
  recruiter_review?: RecruiterReview;
  projects?: ProjectReview[];
  experience?: ExperienceReview[];
  skills?: SkillRecommendation[];
  interview_preparation?: InterviewPrepItem[];
  learning_roadmap?: LearningRoadmap;
  top_action_plan?: TopActionItem[];
  cards?: RecommendationCard[];
}

interface AnalysisData {
  id: string;
  resume_id: string;
  job_title: string;
  role_match_percentage: number;
  existing_skills: string[];
  missing_skills: string[];
  relevant_projects: ProjectMatch[];
  relevant_experience: ExperienceMatch[];
  strengths: string[];
  weaknesses: string[];
  structure_analysis: StructureAnalysis;
  formatting_analysis: FormattingAnalysis;
  keyword_recommendations: string[];
  improvement_suggestions: string[];
  learning_recommendations: LearningResource[];
  suitable_job_roles: string[];
  explanations?: {
    sections?: Record<string, SectionEvidence>;
    sections_structured?: {
      summary?: { content: string; confidence: number };
      education?: {
        degree: string;
        college: string;
        cgpa: string;
        duration: string;
        location?: string;
        confidence: number;
      };
      experience?: Array<{
        role: string;
        company: string;
        duration: string;
        responsibilities: string[];
        technologies: string[];
        achievements?: string[];
      }>;
      projects?: Array<{
        name: string;
        technologies: string[];
        github: string;
        live_demo: string;
        deployment: string;
        business_impact: string;
        role_relevance: string;
        description: string;
      }>;
      skills?: Record<string, string[]>;
      certifications?: string[];
      achievements?: Array<{
        title: string;
        event: string;
        organization: string;
        prize: string;
        year: string;
      }>;
      languages?: string[];
    };
  } & Record<string, unknown>;
  created_at: string;
}

function getPriorityTone(priority: string): {
  badge: string;
  dot: string;
} {
  const p = (priority || "").toLowerCase();
  if (p.includes("high")) {
    return {
      badge: "border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10 text-[var(--color-danger)]",
      dot: "bg-[var(--color-danger)]",
    };
  }
  if (p.includes("medium")) {
    return {
      badge: "border-[var(--color-warn)]/40 bg-[var(--color-warn)]/10 text-[var(--color-warn)]",
      dot: "bg-[var(--color-warn)]",
    };
  }
  return {
    badge: "border-[var(--color-accent)]/40 bg-[var(--color-accent)]/10 text-[var(--color-accent)]",
    dot: "bg-[var(--color-accent)]",
  };
}

function getFitLabel(pct: number): string {
  if (pct >= 85) return "Outstanding fit";
  if (pct >= 70) return "Strong fit";
  if (pct >= 50) return "Moderate fit";
  return "Needs improvement";
}

export default function DashboardPage() {
  const { id } = useParams();
  const [data, setData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openEvidence, setOpenEvidence] = useState<Record<string, boolean>>({});
  const [cardFilter, setCardFilter] = useState<"All" | "High" | "Medium" | "Low">("All");
  const [expandedProjects, setExpandedProjects] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!id) return;
    const fetchDetail = async () => {
      try {
        const res = await axios.get<AnalysisData>(`${getApiBaseUrl()}/api/v1/resume/analysis/${id}`);
        setData(res.data);
      } catch {
        setError("Failed to load evaluation report.");
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const toggleEvidence = (section: string) => {
    setOpenEvidence((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const toggleProjectExpand = (idx: number) => {
    setExpandedProjects((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const parseRecommendations = (): ParsedRecommendations | null => {
    if (!data?.improvement_suggestions || data.improvement_suggestions.length === 0) {
      return null;
    }
    try {
      const raw = data.improvement_suggestions[0];
      if (typeof raw === "string" && raw.trim().startsWith("{")) {
        return JSON.parse(raw) as ParsedRecommendations;
      }
      if (typeof raw === "object" && raw !== null) {
        return raw as ParsedRecommendations;
      }
    } catch {
      return null;
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh]">
        <div
          className="h-9 w-9 rounded-full border-2 border-[var(--color-rule-2)] border-t-[var(--color-accent)] animate-spin"
          aria-hidden="true"
        />
        <p className="mt-4 text-sm text-[var(--color-muted)]">Loading evaluation report</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center">
        <div className="ticks bg-[var(--color-paper-2)] p-8 rounded-[var(--radius-card)] space-y-4">
          <AlertTriangle className="h-8 w-8 text-[var(--color-danger)] mx-auto" aria-hidden="true" />
          <h1 className="text-xl font-medium text-[var(--color-ink)]">Report unavailable</h1>
          <p className="text-sm text-[var(--color-muted)]">{error || "Evaluation record not found."}</p>
          <Link href="/upload" className="btn-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Analyze another resume</span>
          </Link>
        </div>
      </div>
    );
  }

  const recs = parseRecommendations();

  const radarData = [
    { subject: "Skills", A: Math.min(100, data.existing_skills.length * 10), fullMark: 100 },
    {
      subject: "Experience",
      A: data.relevant_experience.length > 0 ? Math.round(data.relevant_experience[0].relevance) : 40,
      fullMark: 100,
    },
    {
      subject: "Projects",
      A: data.relevant_projects.length > 0 ? Math.round(data.relevant_projects[0].score) : 40,
      fullMark: 100,
    },
    { subject: "Structure", A: data.structure_analysis.score, fullMark: 100 },
    { subject: "Formatting", A: data.formatting_analysis.score, fullMark: 100 },
  ];

  const rawCards: RecommendationCard[] =
    recs?.cards && recs.cards.length > 0
      ? recs.cards
      : [
          {
            id: "rec-0",
            title: "Resume baseline meets criteria",
            category: "General",
            priority: "Low",
            reason: "No major structural or skill issues detected.",
            resume_evidence: "Core sections and skills align with target expectations.",
            recommendation: "Keep adding quantified impact metrics as you ship new work.",
            expected_benefit: "Maintains alignment for senior-level reviews.",
          },
        ];

  const filteredCards =
    cardFilter === "All"
      ? rawCards
      : rawCards.filter((c) => c.priority.toLowerCase() === cardFilter.toLowerCase());
  const displayCards = filteredCards.length > 0 ? filteredCards : rawCards;

  const sectionsList = [
    { key: "summary", label: "Profile summary" },
    { key: "education", label: "Education" },
    { key: "experience", label: "Experience" },
    { key: "projects", label: "Projects" },
    { key: "skills", label: "Technical skills" },
    { key: "certifications", label: "Certifications" },
    { key: "achievements", label: "Achievements" },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-12 hero-enter">
      {/* Header summary */}
      <header className="ticks bg-[var(--color-paper-2)] p-6 sm:p-8 rounded-[var(--radius-card)] flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/upload"
              aria-label="Analyze another resume"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full border border-[var(--color-rule-2)] text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors duration-150"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-[var(--color-paper-3)] border border-[var(--color-rule)] text-[var(--color-ink)]">
              {data.job_title}
            </span>
            <span className="num text-xs text-[var(--color-muted)]">
              Evaluated{" "}
              {new Date(data.created_at).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-light text-[var(--color-ink)]">
            Role match report
          </h1>
        </div>

        <div className="flex items-center gap-5 self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-[var(--color-rule)]">
          <div className="md:text-right">
            <div className="text-xs text-[var(--color-muted)]">Overall match</div>
            <div className="num text-4xl sm:text-5xl font-light text-[var(--color-accent)] leading-none mt-1">
              {data.role_match_percentage}
              <span className="text-lg text-[var(--color-muted)] ml-0.5">%</span>
            </div>
          </div>
          <span className="px-3.5 py-1.5 rounded-full text-xs font-medium border border-[var(--color-accent)]/40 bg-[var(--color-accent)]/10 text-[var(--color-accent)]">
            {getFitLabel(data.role_match_percentage)}
          </span>
        </div>
      </header>

      {/* Recruiter Review */}
      {recs?.recruiter_review && (
        <section className="ticks bg-[var(--color-paper-2)] p-6 sm:p-8 rounded-[var(--radius-card)] space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-[var(--color-rule)]">
            <div>
              <h2 className="text-xl font-medium text-[var(--color-ink)]">Recruiter review</h2>
              <p className="text-sm text-[var(--color-muted)] mt-0.5">
                Candidate fit summary and hiring readiness
              </p>
            </div>
            {recs.recruiter_review.decision && (
              <span className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
                Decision: {recs.recruiter_review.decision}
              </span>
            )}
          </div>

          <p className="text-base leading-relaxed text-[var(--color-ink)]">
            &ldquo;{recs.recruiter_review.feedback}&rdquo;
          </p>

          {recs.recruiter_review.readiness && (
            <p className="text-sm text-[var(--color-ink-2)] border-l-2 border-[var(--color-accent)] pl-3">
              <strong className="font-medium text-[var(--color-ink)]">Interview readiness:</strong>{" "}
              {recs.recruiter_review.readiness}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[var(--color-rule)]">
            <div className="space-y-2.5">
              <h3 className="text-sm font-medium text-[var(--color-ink)]">Strengths</h3>
              <ul className="space-y-2">
                {(recs.recruiter_review.strengths || data.strengths).map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-[var(--color-ink-2)]">
                    <Check className="h-4 w-4 text-[var(--color-accent)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2.5">
              <h3 className="text-sm font-medium text-[var(--color-ink)]">Gaps to address</h3>
              <ul className="space-y-2">
                {(recs.recruiter_review.concerns || data.weaknesses).map((w, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-[var(--color-ink-2)]">
                    <X className="h-4 w-4 text-[var(--color-danger)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Radar & Layout Audit */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 ticks bg-[var(--color-paper-2)] p-6 sm:p-8 rounded-[var(--radius-card)]">
          <h2 className="text-xl font-medium text-[var(--color-ink)] mb-4">
            Dimension alignment
          </h2>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--color-rule-2)" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: "var(--color-muted)", fontSize: 12 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: "var(--color-muted)", fontSize: 10 }}
                />
                <Radar
                  name="Candidate"
                  dataKey="A"
                  stroke="var(--color-accent)"
                  fill="var(--color-accent)"
                  fillOpacity={0.22}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 ticks bg-[var(--color-paper-2)] p-6 sm:p-8 rounded-[var(--radius-card)] flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <h2 className="text-xl font-medium text-[var(--color-ink)]">Structure and layout</h2>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--color-ink-2)]">Section structure</span>
                <span className="num font-medium text-[var(--color-ink)]">
                  {data.structure_analysis.score}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--color-paper-3)] overflow-hidden">
                <div
                  className="h-full bg-[var(--color-accent)]"
                  style={{ width: `${data.structure_analysis.score}%` }}
                />
              </div>
              <p className="text-xs text-[var(--color-muted)]">{data.structure_analysis.feedback}</p>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--color-ink-2)]">
                  Formatting ({data.formatting_analysis.rating || "Good"})
                </span>
                <span className="num font-medium text-[var(--color-ink)]">
                  {data.formatting_analysis.score}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--color-paper-3)] overflow-hidden">
                <div
                  className="h-full bg-[var(--color-ok)]"
                  style={{ width: `${data.formatting_analysis.score}%` }}
                />
              </div>
              <p className="text-xs text-[var(--color-muted)]">{data.formatting_analysis.feedback}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--color-rule)] space-y-2">
            <div className="text-xs text-[var(--color-muted)]">Suitable roles</div>
            <div className="flex flex-wrap gap-1.5">
              {data.suitable_job_roles.map((role) => (
                <span
                  key={role}
                  className="px-2.5 py-1 rounded-full text-xs bg-[var(--color-paper-3)] border border-[var(--color-rule)] text-[var(--color-ink)]"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Actionable Improvement Advice */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-light text-[var(--color-ink)]">
              Actionable recommendations
            </h2>
            <p className="text-sm text-[var(--color-muted)] mt-1">
              Evidence-backed improvements for {data.job_title}
            </p>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
            {(["All", "High", "Medium", "Low"] as const).map((filter) => {
              const active = cardFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setCardFilter(filter)}
                  className={`min-h-[34px] px-3.5 rounded-full text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    active
                      ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          {displayCards.map((card, idx) => {
            const tone = getPriorityTone(card.priority);
            const evidenceText = card.resume_evidence || card.evidence || "Resume details evaluated.";
            return (
              <article
                key={card.id || `card-${idx}`}
                className="ticks bg-[var(--color-paper-2)] p-6 rounded-[var(--radius-card)] space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--color-rule)]">
                  <div>
                    <span className="text-xs text-[var(--color-muted)]">{card.category}</span>
                    <h3 className="text-lg font-medium text-[var(--color-ink)]">{card.title}</h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1 rounded-full text-xs font-medium border ${tone.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
                    <span>{card.priority} priority</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-xs font-medium text-[var(--color-muted)] mb-1">Reason</div>
                    <p className="text-[var(--color-ink-2)] leading-relaxed">{card.reason}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[var(--color-muted)] mb-1">
                      Resume evidence
                    </div>
                    <p className="text-[var(--color-muted)] italic leading-relaxed">
                      &ldquo;{evidenceText}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--color-rule)] grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-xs font-medium text-[var(--color-accent)] mb-1">
                      Recommendation
                    </div>
                    <p className="text-[var(--color-ink)] leading-relaxed">{card.recommendation}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[var(--color-ok)] mb-1">
                      Expected benefit
                    </div>
                    <p className="text-[var(--color-ink-2)] leading-relaxed">
                      {card.expected_benefit}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Top 10 Action Plan */}
      {recs?.top_action_plan && recs.top_action_plan.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-light text-[var(--color-ink)]">Top 10 action plan</h2>
          <div className="border-y border-[var(--color-rule)] divide-y divide-[var(--color-rule)]">
            {recs.top_action_plan.map((item, idx) => {
              const tone = getPriorityTone(item.priority);
              return (
                <div
                  key={idx}
                  className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline"
                >
                  <div className="md:col-span-1 num text-sm text-[var(--color-accent)]">
                    {String(idx + 1).padStart(2, "0")}
                  </div>
                  <div className="md:col-span-2">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${tone.badge}`}
                    >
                      {item.priority}
                    </span>
                  </div>
                  <div className="md:col-span-7 space-y-1">
                    <p className="text-sm font-medium text-[var(--color-ink)]">
                      {item.recommendation}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">{item.expected_benefit}</p>
                  </div>
                  <div className="md:col-span-2 md:text-right inline-flex md:justify-end items-center gap-1.5 num text-xs text-[var(--color-muted)]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.estimated_time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 7 / 30 / 60 / 90 Day Roadmap */}
      {recs?.learning_roadmap && (
        <section className="space-y-4">
          <h2 className="text-2xl font-light text-[var(--color-ink)]">Skill development roadmap</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: "Days 1–7", items: recs.learning_roadmap.plan_7_days || [] },
              { label: "Days 8–30", items: recs.learning_roadmap.plan_30_days || [] },
              { label: "Days 31–60", items: recs.learning_roadmap.plan_60_days || [] },
              { label: "Days 61–90", items: recs.learning_roadmap.plan_90_days || [] },
            ].map((phase) => (
              <div
                key={phase.label}
                className="ticks bg-[var(--color-paper-2)] p-5 rounded-[var(--radius-card)] space-y-3"
              >
                <div className="num text-xs font-medium text-[var(--color-accent)]">
                  {phase.label}
                </div>
                <ul className="space-y-2">
                  {phase.items.map((step, sIdx) => (
                    <li key={sIdx} className="flex items-start gap-2 text-sm text-[var(--color-ink-2)]">
                      <CheckSquare
                        className="h-4 w-4 text-[var(--color-muted)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Technical Interview Preparation */}
      {recs?.interview_preparation && recs.interview_preparation.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-light text-[var(--color-ink)]">
              Technical interview preparation
            </h2>
            <p className="text-sm text-[var(--color-muted)] mt-1">
              Focused topics derived from skills detected in your resume
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recs.interview_preparation.map((item, idx) => (
              <div
                key={idx}
                className="ticks bg-[var(--color-paper-2)] p-5 rounded-[var(--radius-card)] space-y-3"
              >
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--color-paper-3)] border border-[var(--color-rule)] text-[var(--color-accent)]">
                  {item.skill}
                </span>
                <ul className="space-y-2">
                  {item.recommendations.map((topic, tIdx) => (
                    <li key={tIdx} className="flex items-start gap-2 text-sm text-[var(--color-ink-2)]">
                      <Check className="h-4 w-4 text-[var(--color-accent)] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects Recruiter Audit */}
      {recs?.projects && recs.projects.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-light text-[var(--color-ink)]">
            Projects audit ({recs.projects.length})
          </h2>
          <div className="space-y-4">
            {recs.projects.map((proj, idx) => {
              const isExpanded = !!expandedProjects[idx];
              return (
                <div
                  key={idx}
                  className="ticks bg-[var(--color-paper-2)] p-6 rounded-[var(--radius-card)] space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-medium text-[var(--color-ink)]">
                        {proj.project_name}
                      </h3>
                      <p className="text-sm text-[var(--color-ink-2)] mt-1">{proj.strengths}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleProjectExpand(idx)}
                      aria-expanded={isExpanded}
                      className="btn-line text-xs min-h-[36px] px-3.5"
                    >
                      <span>{isExpanded ? "Hide details" : "Full audit"}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm pt-3 border-t border-[var(--color-rule)]">
                    <div>
                      <div className="text-xs text-[var(--color-muted)] mb-1">Business impact</div>
                      <p className="text-[var(--color-ink-2)]">{proj.missing_business_impact}</p>
                    </div>
                    <div>
                      <div className="text-xs text-[var(--color-muted)] mb-1">Metrics to add</div>
                      <p className="text-[var(--color-ink-2)]">{proj.missing_metrics}</p>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-4 border-t border-[var(--color-rule)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      {[
                        { label: "Deployment", value: proj.deployment_improvements },
                        { label: "Architecture", value: proj.architecture_improvements },
                        { label: "Testing", value: proj.testing_improvements },
                        { label: "Documentation", value: proj.documentation_improvements },
                        { label: "Security", value: proj.security_improvements },
                        { label: "Performance", value: proj.performance_improvements },
                      ].map((detail) => (
                        <div key={detail.label}>
                          <div className="text-xs text-[var(--color-accent)] mb-1">
                            {detail.label}
                          </div>
                          <p className="text-[var(--color-ink-2)] text-xs leading-relaxed">
                            {detail.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Experience Audit */}
      {recs?.experience && recs.experience.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-light text-[var(--color-ink)]">
            Experience audit ({recs.experience.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {recs.experience.map((exp, idx) => (
              <div
                key={idx}
                className="ticks bg-[var(--color-paper-2)] p-6 rounded-[var(--radius-card)] space-y-3"
              >
                <div>
                  <h3 className="text-lg font-medium text-[var(--color-ink)]">{exp.role}</h3>
                  <p className="text-sm text-[var(--color-muted)]">{exp.company}</p>
                </div>
                <div className="space-y-2.5 pt-2 border-t border-[var(--color-rule)] text-sm">
                  <div>
                    <div className="text-xs text-[var(--color-accent)]">Action verbs</div>
                    <p className="text-[var(--color-ink-2)]">{exp.action_verbs}</p>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--color-accent)]">Quantified achievements</div>
                    <p className="text-[var(--color-ink-2)]">{exp.quantified_achievements}</p>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--color-accent)]">Impact and ownership</div>
                    <p className="text-[var(--color-ink-2)]">
                      {exp.business_impact} {exp.ownership}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills Gap Matrix */}
      {recs?.skills && recs.skills.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-light text-[var(--color-ink)]">Skills gap matrix</h2>
          <div className="overflow-x-auto border border-[var(--color-rule)] rounded-[var(--radius-card)] bg-[var(--color-paper-2)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-rule)] text-xs font-medium text-[var(--color-muted)]">
                  <th className="py-3.5 px-5">Missing skill</th>
                  <th className="py-3.5 px-5">Priority</th>
                  <th className="py-3.5 px-5">Difficulty</th>
                  <th className="py-3.5 px-5">Est. time</th>
                  <th className="py-3.5 px-5">Rationale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)] text-sm">
                {recs.skills.map((s, idx) => {
                  const tone = getPriorityTone(s.learning_priority);
                  return (
                    <tr key={idx}>
                      <td className="py-3.5 px-5 font-medium text-[var(--color-ink)]">{s.skill}</td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${tone.badge}`}
                        >
                          {s.learning_priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-[var(--color-ink-2)]">{s.difficulty}</td>
                      <td className="py-3.5 px-5 num text-[var(--color-muted)]">
                        {s.estimated_learning_time}
                      </td>
                      <td className="py-3.5 px-5 text-[var(--color-ink-2)]">{s.reason}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Extracted Resume Evidence Drawer */}
      <section className="space-y-4">
        <h2 className="text-2xl font-light text-[var(--color-ink)]">
          Extracted resume evidence
        </h2>
        <div className="border border-[var(--color-rule)] rounded-[var(--radius-card)] bg-[var(--color-paper-2)] divide-y divide-[var(--color-rule)]">
          {sectionsList.map((sec) => {
            const confidence = data.explanations?.sections?.[sec.key]?.confidence || 0;
            const structured = data.explanations?.sections_structured;

            let hasContent = false;
            if (structured) {
              if (sec.key === "summary" && structured.summary?.content) hasContent = true;
              if (sec.key === "education" && structured.education?.degree) hasContent = true;
              if (sec.key === "experience" && structured.experience && structured.experience.length > 0)
                hasContent = true;
              if (sec.key === "projects" && structured.projects && structured.projects.length > 0)
                hasContent = true;
              if (
                sec.key === "skills" &&
                structured.skills &&
                Object.values(structured.skills).some((arr) => arr.length > 0)
              )
                hasContent = true;
              if (
                sec.key === "certifications" &&
                structured.certifications &&
                structured.certifications.length > 0
              )
                hasContent = true;
              if (
                sec.key === "achievements" &&
                structured.achievements &&
                structured.achievements.length > 0
              )
                hasContent = true;
            }

            if (!hasContent) return null;
            const isOpen = !!openEvidence[sec.key];

            return (
              <div key={sec.key}>
                <button
                  type="button"
                  onClick={() => toggleEvidence(sec.key)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex justify-between items-center text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-3)]/50 transition-colors duration-150 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span>{sec.label}</span>
                    <span className="num px-2.5 py-0.5 rounded-full text-xs border border-[var(--color-rule)] bg-[var(--color-paper-3)] text-[var(--color-accent)]">
                      {confidence}% confidence
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-[var(--color-muted)]" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[var(--color-muted)]" aria-hidden="true" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-2 text-sm text-[var(--color-ink-2)]">
                    {sec.key === "summary" && (
                      <p className="leading-relaxed">{structured?.summary?.content}</p>
                    )}
                    {sec.key === "education" && (
                      <p>
                        Degree: <strong className="text-[var(--color-ink)]">{structured?.education?.degree}</strong>{" "}
                        | Institution:{" "}
                        <strong className="text-[var(--color-ink)]">{structured?.education?.college}</strong>{" "}
                        | GPA: <strong className="text-[var(--color-ink)]">{structured?.education?.cgpa}</strong>
                      </p>
                    )}
                    {sec.key === "experience" && (
                      <ul className="list-disc pl-5 space-y-1">
                        {structured?.experience?.map((e, idx: number) => (
                          <li key={idx}>
                            <strong className="text-[var(--color-ink)]">{e.role}</strong> at {e.company} ({e.duration})
                          </li>
                        ))}
                      </ul>
                    )}
                    {sec.key === "projects" && (
                      <ul className="list-disc pl-5 space-y-1">
                        {structured?.projects?.map((p, idx: number) => (
                          <li key={idx}>
                            <strong className="text-[var(--color-ink)]">{p.name}</strong> — {p.description}
                          </li>
                        ))}
                      </ul>
                    )}
                    {sec.key === "skills" && structured?.skills && (
                      <div className="space-y-2">
                        {Object.entries(structured.skills).map(([cat, items]) =>
                          items && items.length > 0 ? (
                            <div key={cat} className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-medium capitalize text-[var(--color-ink)] mr-1">
                                {cat.replace(/_/g, " ")}:
                              </span>
                              {items.map((item, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded-full bg-[var(--color-paper-3)] border border-[var(--color-rule)] text-xs text-[var(--color-ink)]"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          ) : null
                        )}
                      </div>
                    )}
                    {sec.key === "certifications" && (
                      <ul className="list-disc pl-5 space-y-1">
                        {structured?.certifications?.map((c, idx: number) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    )}
                    {sec.key === "achievements" && (
                      <ul className="list-disc pl-5 space-y-1">
                        {structured?.achievements?.map((a, idx: number) => (
                          <li key={idx}>
                            <strong className="text-[var(--color-ink)]">{a.title}</strong> — {a.event} ({a.year})
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Curated Learning Resources */}
      <section className="space-y-4">
        <h2 className="text-2xl font-light text-[var(--color-ink)]">Learning resources</h2>
        {data.learning_recommendations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.learning_recommendations.map((rec, idx) => (
              <a
                key={idx}
                href={rec.resource_url}
                target="_blank"
                rel="noopener noreferrer"
                className="ticks bg-[var(--color-paper-2)] p-5 rounded-[var(--radius-card)] flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform duration-150 group"
              >
                <div>
                  <span className="text-xs text-[var(--color-accent)] block mb-1">{rec.skill}</span>
                  <span className="text-sm font-medium text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors duration-150">
                    {rec.resource_name}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[var(--color-rule)] text-xs text-[var(--color-muted)]">
                  <span>Documentation</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="ticks bg-[var(--color-paper-2)] p-8 text-center rounded-[var(--radius-card)] text-sm text-[var(--color-muted)]">
            Skills coverage matches target expectations.
          </div>
        )}
      </section>
    </div>
  );
}
