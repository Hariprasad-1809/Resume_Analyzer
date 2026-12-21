from app.core.database import SessionLocal, engine, Base
from app.models.job_profile import JobProfile

def seed_data():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        profiles = [
        {
            "title": "Software Engineer",
            "required_skills": ["python", "javascript", "git", "sql", "data structures", "algorithms", "agile"],
            "preferred_skills": ["docker", "aws", "system design", "ci/cd"],
            "description": "Generalist software engineer responsible for building scalable web platforms, APIs, and backend systems.",
            "min_experience_years": 2
        },
        {
            "title": "Frontend Developer",
            "required_skills": ["javascript", "typescript", "react", "next.js", "html", "css", "tailwind", "git"],
            "preferred_skills": ["redux", "webpack", "jest", "graphql"],
            "description": "Frontend specialist focused on building responsive, highly visual user interfaces and modern web applications.",
            "min_experience_years": 3
        },
        {
            "title": "Backend Developer",
            "required_skills": ["python", "fastapi", "django", "postgresql", "redis", "docker", "git", "rest api"],
            "preferred_skills": ["kubernetes", "aws", "graphql", "gcp"],
            "description": "Backend specialist focused on building highly performant REST APIs, microservices, and managing databases.",
            "min_experience_years": 3
        },
        {
            "title": "Full Stack Developer",
            "required_skills": ["javascript", "typescript", "react", "next.js", "python", "fastapi", "postgresql", "docker", "git"],
            "preferred_skills": ["tailwind", "redis", "aws", "ci/cd"],
            "description": "Generalist engineer working across frontend interfaces, backend APIs, and systems infrastructure.",
            "min_experience_years": 4
        },
        {
            "title": "Data Scientist",
            "required_skills": ["python", "pytorch", "tensorflow", "scikit-learn", "pandas", "numpy", "sql", "machine learning"],
            "preferred_skills": ["deep learning", "nlp", "docker", "git"],
            "description": "Data professional focused on building ML pipelines, exploratory analyses, training models, and generating insights.",
            "min_experience_years": 3
        },
        {
            "title": "DevOps Engineer",
            "required_skills": ["docker", "kubernetes", "aws", "git", "ci/cd", "terraform", "ansible", "linux", "bash"],
            "preferred_skills": ["prometheus", "grafana", "nginx", "azure"],
            "description": "Infrastructure and systems engineer responsible for scaling operations, pipeline automation, and cloud deployments.",
            "min_experience_years": 4
        },
        {
            "title": "AI Engineer",
            "required_skills": ["python", "pytorch", "tensorflow", "machine learning", "deep learning", "nlp", "fastapi", "docker", "git"],
            "preferred_skills": ["aws", "kubernetes", "rest api", "ci/cd"],
            "description": "AI engineer building LLM applications, RAG pipelines, inference APIs, and production machine learning systems.",
            "min_experience_years": 2
        },
        {
            "title": "Machine Learning Engineer",
            "required_skills": ["python", "pytorch", "scikit-learn", "machine learning", "deep learning", "docker", "sql", "git"],
            "preferred_skills": ["tensorflow", "kubernetes", "aws", "ci/cd"],
            "description": "Machine learning engineer focused on training, evaluating, deploying, and monitoring predictive models at scale.",
            "min_experience_years": 3
        },
        {
            "title": "Data Engineer",
            "required_skills": ["python", "sql", "postgresql", "docker", "aws", "git", "linux"],
            "preferred_skills": ["kubernetes", "ci/cd", "mongodb", "redis"],
            "description": "Data engineer designing reliable ETL/ELT pipelines, data warehouses, and distributed data processing workflows.",
            "min_experience_years": 3
        },
        {
            "title": "Cloud Engineer",
            "required_skills": ["aws", "azure", "gcp", "docker", "kubernetes", "terraform", "linux", "git"],
            "preferred_skills": ["ansible", "ci/cd", "bash", "nginx"],
            "description": "Cloud infrastructure engineer architecting secure, resilient, multi-region cloud environments and IaC automation.",
            "min_experience_years": 3
        },
        {
            "title": "Site Reliability Engineer",
            "required_skills": ["linux", "docker", "kubernetes", "aws", "prometheus", "grafana", "ci/cd", "python", "bash"],
            "preferred_skills": ["terraform", "ansible", "go", "nginx"],
            "description": "SRE focused on service reliability, observability, incident response, SLOs, and automated infrastructure.",
            "min_experience_years": 3
        },
        {
            "title": "Cybersecurity Engineer",
            "required_skills": ["linux", "python", "bash", "git", "docker", "aws"],
            "preferred_skills": ["kubernetes", "ci/cd", "nginx", "sql"],
            "description": "Security engineer securing cloud infrastructure, application APIs, identity controls, and vulnerability pipelines.",
            "min_experience_years": 3
        },
        {
            "title": "Mobile App Developer",
            "required_skills": ["react native", "flutter", "typescript", "javascript", "git", "rest api"],
            "preferred_skills": ["swift", "kotlin", "firebase", "graphql"],
            "description": "Mobile developer building cross-platform iOS and Android applications with smooth offline and API integration.",
            "min_experience_years": 2
        },
        {
            "title": "QA Automation Engineer",
            "required_skills": ["python", "javascript", "typescript", "unit testing", "tdd", "git", "ci/cd", "rest api"],
            "preferred_skills": ["docker", "sql", "agile", "scrum"],
            "description": "Quality assurance engineer building automated end-to-end, API, and regression test suites in CI/CD pipelines.",
            "min_experience_years": 2
        },
        {
            "title": "UI/UX Designer",
            "required_skills": ["html", "css", "tailwind", "agile"],
            "preferred_skills": ["javascript", "react", "git"],
            "description": "Product designer crafting accessible user flows, design systems, wireframes, and interactive web prototypes.",
            "min_experience_years": 2
        },
        {
            "title": "Product Manager",
            "required_skills": ["agile", "scrum", "sql", "system design"],
            "preferred_skills": ["git", "rest api", "machine learning"],
            "description": "Technical product manager defining roadmaps, user requirements, metrics, and cross-functional delivery.",
            "min_experience_years": 3
        }
    ]

        for p_data in profiles:
            existing = db.query(JobProfile).filter(JobProfile.title == p_data["title"]).first()
            if not existing:
                profile = JobProfile(
                    title=p_data["title"],
                    required_skills=p_data["required_skills"],
                    preferred_skills=p_data["preferred_skills"],
                    description=p_data["description"],
                    min_experience_years=p_data["min_experience_years"]
                )
                db.add(profile)

        db.commit()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
