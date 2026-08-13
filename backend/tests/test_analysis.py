import pytest
from app.ai.skill_extractor import extract_skills_from_text
from app.ai.analyzer import calculate_fit_score

def test_skill_extraction_and_alias_normalization():
    sample_text = "Proficient in Python, JS, ReactJS, Postgres, Machine Learning, AWS, and Docker."
    skills = extract_skills_from_text(sample_text)

    assert "Python" in skills
    assert "JavaScript" in skills
    assert "React" in skills
    assert "PostgreSQL" in skills
    assert "Machine Learning" in skills
    assert "AWS" in skills
    assert "Docker" in skills

def test_fit_score_calculation():
    resume_text = """
    Jane Developer
    Email: jane@example.com | Phone: 123-456-7890
    SKILLS
    Python, FastAPI, React, JavaScript, SQL, PostgreSQL, Git
    EXPERIENCE
    Software Engineer at Tech Corp (3 years)
    Built web APIs with Python and FastAPI. Developed React frontends.
    EDUCATION
    B.Tech in Computer Science
    """

    job_text = """
    Looking for a Developer skilled in Python, FastAPI, React, SQL, and Docker.
    Required experience: 2+ years. Education: B.Tech.
    """

    res = calculate_fit_score(resume_text, job_text)

    assert 0.0 <= res["fit_score"] <= 100.0
    assert "Python" in res["matched_skills"]
    assert "FastAPI" in res["matched_skills"]
    assert "Docker" in res["missing_skills"]
    assert res["ats_score"] > 80.0
    assert len(res["explanation"]) > 10
