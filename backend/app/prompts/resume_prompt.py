import json
from typing import Tuple


class ResumeAnalysisPrompt:
    """Generates structured prompts for resume analysis using OpenRouter."""

    SYSTEM_PROMPT: str = (
        "You are an experienced Technical Recruiter and Senior Engineer with expertise in "
        "skills-gap evaluation and candidate-to-role matching. Your task is to compare structured "
        "resume data against a target job title. Cross-check skills, projects, and work experience "
        "against the role's core required and preferred competencies. Never list a skill as missing "
        "if it or a clear alias is already demonstrated in the resume's skills, projects, or "
        "experience. Never hallucinate or assume information not present in the resume. "
        "Always return valid JSON only."
    )

    ANALYSIS_INSTRUCTIONS: str = (
        "Analyze the resume against the target job role and perform a thorough skills-gap analysis:\n"
        "1. Overall Match Score (0-100) reflecting skill coverage, experience depth, and project alignment\n"
        "2. Candidate Strengths (5-8 concrete strengths backed by resume evidence)\n"
        "3. Weaknesses (specific role-readiness gaps compared to target expectations)\n"
        "4. Missing Skills (critical must-have skills required for the target role that are absent from skills, projects, and experience)\n"
        "5. Recommended Skills (preferred/secondary skills to strengthen seniority and adjacent capabilities)\n"
        "6. Resume Improvements (actionable recommendations to surface existing skills and quantify impact)\n"
        "7. Project Analysis (analyze each project's relevance, demonstrated skills, and impact)\n"
        "8. Experience Analysis (evaluate work history relevance, transferable skills, and achievements)\n"
        "9. Interview Readiness (assessment with specific preparation areas based on demonstrated skills)\n"
        "10. Learning Roadmap (prioritized skill-gap closure plan: high for missing core skills, medium for preferred)\n"
        "11. Suitable Roles (other roles this candidate is well-suited for based on demonstrated skills)"
    )

    OUTPUT_FORMAT: str = (
        "Return ONLY valid JSON without any markdown formatting or extra text. "
        "Use this exact structure:\n"
        "{\n"
        '  "overall_match": <number 0-100>,\n'
        '  "summary": "<brief high-level summary>",\n'
        '  "strengths": [<array of strings>],\n'
        '  "weaknesses": [<array of strings>],\n'
        '  "missing_skills": [<array of strings>],\n'
        '  "recommended_skills": [<array of strings>],\n'
        '  "project_analysis": [\n'
        '    {\n'
        '      "project_name": "<name>",\n'
        '      "relevance": "<high/medium/low>",\n'
        '      "impact": "<description>",\n'
        '      "skills_demonstrated": [<array of skills>],\n'
        '      "improvement_suggestions": [<array of suggestions>]\n'
        "    }\n"
        "  ],\n"
        '  "experience_analysis": [\n'
        '    {\n'
        '      "company": "<name>",\n'
        '      "role": "<title>",\n'
        '      "duration": "<period>",\n'
        '      "relevance": "<high/medium/low>",\n'
        '      "key_achievements": [<array of achievements>],\n'
        '      "transferable_skills": [<array of skills>]\n'
        "    }\n"
        "  ],\n"
        '  "resume_improvements": [<array of actionable suggestions>],\n'
        '  "learning_roadmap": [\n'
        '    {\n'
        '      "skill": "<skill name>",\n'
        '      "priority": "<high/medium/low>",\n'
        '      "timeframe": "<timeframe>",\n'
        '      "resources": [<array of resource suggestions>]\n'
        "    }\n"
        "  ],\n"
        '  "interview_readiness": "<comprehensive assessment>",\n'
        '  "suitable_roles": [<array of role suggestions>]\n'
        "}"
    )

    @staticmethod
    def build_system_prompt() -> str:
        """Build and return the system prompt."""
        return ResumeAnalysisPrompt.SYSTEM_PROMPT

    @staticmethod
    def build_user_prompt(job_title: str, resume_data: dict) -> str:
        """
        Build and return the user prompt with job title and resume data.

        Args:
            job_title: Target job title for analysis
            resume_data: Structured resume data from parser

        Returns:
            Formatted user prompt string
        """
        prompt_parts = [
            "ANALYSIS REQUEST",
            "=" * 50,
            f"Target Job Title: {job_title}\n",
            "Resume Data (JSON):",
            json.dumps(resume_data, indent=2),
            "\n" + "=" * 50,
            ResumeAnalysisPrompt.ANALYSIS_INSTRUCTIONS,
            "\n" + "=" * 50,
            ResumeAnalysisPrompt.OUTPUT_FORMAT,
        ]

        return "\n".join(prompt_parts)

    @staticmethod
    def get_prompts(job_title: str, resume_data: dict) -> Tuple[str, str]:
        """
        Get both system and user prompts.

        Args:
            job_title: Target job title for analysis
            resume_data: Structured resume data from parser

        Returns:
            Tuple of (system_prompt, user_prompt)
        """
        return (
            ResumeAnalysisPrompt.build_system_prompt(),
            ResumeAnalysisPrompt.build_user_prompt(job_title, resume_data),
        )
