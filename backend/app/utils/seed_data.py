import json
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.resume import Resume, ParsedProfile
from app.models.job import JobDescription
from app.models.analysis import AnalysisResult
from app.utils.auth import get_password_hash
from app.ai.analyzer import calculate_fit_score

def seed_demo_data(db: Session):
    # 1. Check if demo users exist
    student = db.query(User).filter(User.email == "student@demo.com").first()
    if not student:
        student = User(
            name="Likhith Guthula",
            email="student@demo.com",
            password_hash=get_password_hash("password123"),
            role="student"
        )
        db.add(student)

    recruiter = db.query(User).filter(User.email == "recruiter@demo.com").first()
    if not recruiter:
        recruiter = User(
            name="Tech Recruiter",
            email="recruiter@demo.com",
            password_hash=get_password_hash("password123"),
            role="recruiter"
        )
        db.add(recruiter)

    admin = db.query(User).filter(User.email == "admin@demo.com").first()
    if not admin:
        admin = User(
            name="System Admin",
            email="admin@demo.com",
            password_hash=get_password_hash("password123"),
            role="admin"
        )
        db.add(admin)

    db.commit()
    db.refresh(student)
    db.refresh(recruiter)

    # 2. Check if demo jobs exist
    job = db.query(JobDescription).filter(JobDescription.user_id == recruiter.id).first()
    if not job:
        job_skills = ["Python", "FastAPI", "React", "JavaScript", "SQL", "PostgreSQL", "Docker", "AWS", "Git"]
        job = JobDescription(
            user_id=recruiter.id,
            title="Senior Full-Stack Developer",
            description="""We are looking for a Senior Full-Stack Developer proficient in Python, FastAPI, React, JavaScript, SQL, PostgreSQL, Docker, AWS, and Git. The ideal candidate will build scalable REST APIs, craft responsive frontend user interfaces, and deploy cloud infrastructure.""",
            extracted_skills=json.dumps(job_skills)
        )
        db.add(job)
        db.commit()
        db.refresh(job)

    # 3. Check if sample student resume exists
    sample_resume_text = """Likhith Guthula
Software Engineer | Full Stack Developer
Email: student@demo.com | Phone: +1-555-019-2831
GitHub: github.com/likhith | Location: India

SUMMARY
Passionate Full-Stack Developer with 3+ years of experience engineering high-performance web apps using Python, FastAPI, React, JavaScript, SQL, MySQL, and Git.

TECHNICAL SKILLS
Languages: Python, JavaScript, HTML, CSS, SQL
Frontend: React, Redux, Tailwind, Bootstrap
Backend: FastAPI, Flask, Node.js, Express, REST API
Databases: PostgreSQL, MySQL, SQLite
Tools & DevOps: Git, GitHub, Linux, VS Code

EXPERIENCE
Software Developer | Tech Solutions (2024 - Present)
- Developed scalable web services with Python, FastAPI, and PostgreSQL serving 10,000+ daily active users.
- Built dynamic UI dashboards using React, Redux, and Tailwind CSS.
- Optimized SQL database queries reducing latency by 35%.

EDUCATION
Bachelor of Technology in Computer Science (2020 - 2024)
CGPA: 8.8 / 10

PROJECTS
AI Resume Analyzer & Job Fit Scorer: Built end-to-end web app using FastAPI, React, and scikit-learn for TF-IDF similarity calculation.
"""

    resume = db.query(Resume).filter(Resume.user_id == student.id).first()
    if not resume:
        resume = Resume(
            user_id=student.id,
            filename="Likhith_Guthula_Resume.pdf",
            file_path="./uploads/sample_demo_resume.pdf",
            extracted_text=sample_resume_text
        )
        db.add(resume)
        db.commit()
        db.refresh(resume)

        profile = ParsedProfile(
            resume_id=resume.id,
            name="Likhith Guthula",
            email="student@demo.com",
            phone="+1-555-019-2831",
            skills=json.dumps(["Python", "JavaScript", "HTML", "CSS", "SQL", "React", "Redux", "Tailwind", "FastAPI", "Flask", "Node.js", "Express", "REST API", "PostgreSQL", "MySQL", "SQLite", "Git", "GitHub", "Linux"]),
            education="B.Tech in Computer Science",
            experience="Software Developer at Tech Solutions (2024 - Present)",
            projects="AI Resume Analyzer & Job Fit Scorer",
            certifications="Certified Full Stack Web Developer"
        )
        db.add(profile)
        db.commit()

        # Generate seed analysis result
        res = calculate_fit_score(sample_resume_text, job.description)
        analysis = AnalysisResult(
            resume_id=resume.id,
            job_description_id=job.id,
            fit_score=res["fit_score"],
            matched_skills=json.dumps(res["matched_skills"]),
            missing_skills=json.dumps(res["missing_skills"]),
            skill_score=res["skill_score"],
            semantic_score=res["semantic_score"],
            experience_score=res["experience_score"],
            education_score=res["education_score"],
            ats_score=res["ats_score"],
            formatting_issues=json.dumps(res["formatting_issues"]),
            recommendations=json.dumps(res["recommendations"]),
            explanation=res["explanation"]
        )
        db.add(analysis)
        db.commit()

    print("Demo data seeded successfully!")
