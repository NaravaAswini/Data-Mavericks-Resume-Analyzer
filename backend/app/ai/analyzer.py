import re
from typing import Dict, List, Any
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.ai.skill_extractor import extract_skills_from_text
from app.ai.text_processor import clean_text, extract_contact_info, detect_sections

def calculate_fit_score(resume_text: str, job_text: str) -> Dict[str, Any]:
    """
    Core AI/NLP Fit Score Engine:
    Calculates transparent 5-part score breakdown (Skills, Semantic, Experience, Education, ATS Quality),
    clamped to 0-100, along with explainable natural language feedback and ATS check.
    """
    clean_resume = clean_text(resume_text)
    clean_job = clean_text(job_text)

    # 1. Skill Extraction & Matching (50% weight)
    resume_skills = set(extract_skills_from_text(resume_text))
    job_skills = set(extract_skills_from_text(job_text))

    matched_skills = sorted(list(resume_skills.intersection(job_skills)))
    missing_skills = sorted(list(job_skills - resume_skills))

    if job_skills:
        skill_score = (len(matched_skills) / len(job_skills)) * 100.0
    else:
        # Fallback if no specific skills detected in job description
        skill_score = 70.0

    # 2. Semantic Text Similarity via TF-IDF + Cosine Similarity (20% weight)
    try:
        vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
        tfidf_matrix = vectorizer.fit_transform([clean_resume, clean_job])
        similarity_matrix = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])
        semantic_score = float(similarity_matrix[0][0]) * 100.0
    except Exception:
        semantic_score = 50.0

    # 3. Experience Score (15% weight)
    sections = detect_sections(resume_text)
    exp_text = sections.get("experience", "") + " " + resume_text
    years_matches = re.findall(r'(\d+)\+?\s*(?:years?|yrs?)', exp_text, re.IGNORECASE)
    years = [int(y) for y in years_matches if int(y) < 40]
    max_years = max(years) if years else 0

    if max_years >= 5:
        experience_score = 100.0
    elif max_years >= 3:
        experience_score = 85.0
    elif max_years >= 1:
        experience_score = 70.0
    elif len(exp_text.strip()) > 100:
        experience_score = 60.0
    else:
        experience_score = 40.0

    # 4. Education Score (5% weight)
    edu_text = sections.get("education", "") + " " + resume_text
    edu_score = 50.0
    if re.search(r'\b(?:b\.?tech|b\.?e|bachelor|b\.?s|b\.?a)\b', edu_text, re.IGNORECASE):
        edu_score = 85.0
    if re.search(r'\b(?:m\.?tech|master|m\.?s|m\.?a|mba|ph\.?d)\b', edu_text, re.IGNORECASE):
        edu_score = 100.0
    education_score = edu_score

    # 5. ATS & Resume Quality Score (10% weight)
    name, email, phone = extract_contact_info(resume_text)
    formatting_issues = []
    ats_score_val = 100.0

    if not email:
        formatting_issues.append("Missing email address in contact information.")
        ats_score_val -= 20.0
    if not phone:
        formatting_issues.append("Missing phone number in contact details.")
        ats_score_val -= 15.0
    if not sections.get("skills"):
        formatting_issues.append("Missing dedicated Skills section heading.")
        ats_score_val -= 20.0
    if not sections.get("education"):
        formatting_issues.append("Missing explicit Education section.")
        ats_score_val -= 15.0
    if not sections.get("experience"):
        formatting_issues.append("Missing Work Experience or Projects section.")
        ats_score_val -= 15.0
    if len(clean_resume.split()) < 100:
        formatting_issues.append("Resume length is very short (< 100 words).")
        ats_score_val -= 15.0

    ats_score = max(0.0, ats_score_val)

    # 6. Weighted Total Fit Score
    weighted_fit_score = (
        (0.50 * skill_score) +
        (0.20 * semantic_score) +
        (0.15 * experience_score) +
        (0.05 * education_score) +
        (0.10 * ats_score)
    )
    final_fit_score = round(max(0.0, min(100.0, weighted_fit_score)), 1)

    # 7. Actionable Recommendations Generation
    recommendations = []
    if missing_skills:
        top_missing = missing_skills[:3]
        recommendations.append(f"Consider acquiring or highlighting experience in key job skills: {', '.join(top_missing)}.")
    if "Missing dedicated Skills section heading." in formatting_issues:
        recommendations.append("Add a clear 'Technical Skills' section with bullet points for better ATS parsing.")
    if "Missing email address in contact information." in formatting_issues:
        recommendations.append("Ensure your full email address is visibly listed at the top of your resume.")
    if semantic_score < 50.0:
        recommendations.append("Incorporate important action verbs and keywords directly from the target job description.")
    if not recommendations:
        recommendations.append("Your resume aligns well! Tailor your project accomplishments with quantifiable metrics.")

    # 8. Score Explanation Generation
    if final_fit_score >= 85.0:
        match_level = "Excellent Match"
        exp_summary = f"Your resume strongly matches the target role with {len(matched_skills)} key matching skills."
    elif final_fit_score >= 70.0:
        match_level = "Strong Match"
        exp_summary = f"Your resume demonstrates good alignment. Matched skills include {', '.join(matched_skills[:4]) if matched_skills else 'core competencies'}."
    elif final_fit_score >= 55.0:
        match_level = "Moderate Match"
        exp_summary = f"Moderate alignment found. Key missing skill gaps identified in {', '.join(missing_skills[:3]) if missing_skills else 'niche areas'}."
    else:
        match_level = "Weak / Low Match"
        exp_summary = "Significant skill and keyword gaps detected compared to the job criteria."

    if missing_skills:
        exp_summary += f" The primary missing skills to address are: {', '.join(missing_skills[:3])}."

    return {
        "fit_score": final_fit_score,
        "match_level": match_level,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "skill_score": round(skill_score, 1),
        "semantic_score": round(semantic_score, 1),
        "experience_score": round(experience_score, 1),
        "education_score": round(education_score, 1),
        "ats_score": round(ats_score, 1),
        "formatting_issues": formatting_issues,
        "recommendations": recommendations,
        "explanation": exp_summary
    }
