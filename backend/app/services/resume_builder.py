import io
from typing import Any, Dict, List, Optional
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle


def _tailored_summary(target_role: str, matched_skills: List[str], original_summary: Optional[str]) -> str:
    """
    Build a role-focused summary line. This only *reorders/foregrounds* skills
    the candidate's resume already evidenced (matched_skills) — it never
    invents experience, titles, or skills the candidate doesn't have.
    """
    highlight = ", ".join(matched_skills[:6]) if matched_skills else ""
    base = original_summary.strip() if original_summary else ""
    if highlight:
        tailored = f"Candidate for {target_role} with demonstrated experience in {highlight}."
    else:
        tailored = f"Candidate for {target_role}."
    if base:
        tailored += f" {base}"
    return tailored


def build_tailored_resume_data(
    profile: Dict[str, Any],
    target_role: str,
    matched_skills: List[str],
    missing_skills: List[str],
) -> Dict[str, Any]:
    """
    Assemble the tailored-resume content model from the candidate's own
    ParsedProfile data. Skills are reordered to surface job-relevant ones
    first; nothing is fabricated. missing_skills are surfaced separately as
    a "skills to develop" note, never merged into the candidate's skill list.
    """
    existing_skills = profile.get("skills") or []
    # Keep only skills the candidate actually has, just reorder so the ones
    # relevant to this job (matched_skills) appear first.
    matched_set = {s.lower() for s in matched_skills}
    prioritized = [s for s in existing_skills if s.lower() in matched_set]
    remaining = [s for s in existing_skills if s.lower() not in matched_set]
    ordered_skills = prioritized + remaining

    return {
        "name": profile.get("name") or "Candidate",
        "email": profile.get("email") or "",
        "phone": profile.get("phone") or "",
        "target_role": target_role,
        "summary": _tailored_summary(target_role, matched_skills, profile.get("experience")),
        "skills": ordered_skills,
        "experience": profile.get("experience") or "",
        "education": profile.get("education") or "",
        "projects": profile.get("projects") or "",
        "certifications": profile.get("certifications") or "",
        "skill_gaps": [s for s in missing_skills if s.lower() not in {x.lower() for x in existing_skills}],
    }


def generate_tailored_resume_pdf(data: Dict[str, Any]) -> io.BytesIO:
    """
    Render the tailored resume content model as a clean, ATS-friendly PDF.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=42, leftMargin=42, topMargin=42, bottomMargin=42)
    story = []
    styles = getSampleStyleSheet()

    name_style = ParagraphStyle(
        'Name', parent=styles['Heading1'], fontSize=20, leading=24,
        textColor=colors.HexColor("#0f172a"), spaceAfter=2
    )
    contact_style = ParagraphStyle(
        'Contact', parent=styles['Normal'], fontSize=9.5, leading=13,
        textColor=colors.HexColor("#64748b"), spaceAfter=10
    )
    heading_style = ParagraphStyle(
        'Section', parent=styles['Heading2'], fontSize=12.5, leading=16,
        textColor=colors.HexColor("#0f172a"), spaceBefore=12, spaceAfter=6,
        borderColor=colors.HexColor("#cbd5e1"), borderWidth=0
    )
    body_style = ParagraphStyle(
        'Body', parent=styles['Normal'], fontSize=10, leading=14.5,
        textColor=colors.HexColor("#334155")
    )
    note_style = ParagraphStyle(
        'Note', parent=styles['Normal'], fontSize=8.5, leading=12,
        textColor=colors.HexColor("#94a3b8")
    )

    contact_line = " | ".join(filter(None, [data.get("email"), data.get("phone")]))

    story.append(Paragraph(data.get("name", "Candidate"), name_style))
    if contact_line:
        story.append(Paragraph(contact_line, contact_style))
    story.append(Paragraph(f"Tailored for: <b>{data.get('target_role', '')}</b>", contact_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceAfter=10))

    if data.get("summary"):
        story.append(Paragraph("Professional Summary", heading_style))
        story.append(Paragraph(data["summary"], body_style))

    if data.get("skills"):
        story.append(Paragraph("Key Skills", heading_style))
        story.append(Paragraph(", ".join(data["skills"]), body_style))

    if data.get("experience"):
        story.append(Paragraph("Experience", heading_style))
        story.append(Paragraph(data["experience"], body_style))

    if data.get("projects"):
        story.append(Paragraph("Projects", heading_style))
        story.append(Paragraph(data["projects"], body_style))

    if data.get("education"):
        story.append(Paragraph("Education", heading_style))
        story.append(Paragraph(data["education"], body_style))

    if data.get("certifications"):
        story.append(Paragraph("Certifications", heading_style))
        story.append(Paragraph(data["certifications"], body_style))

    if data.get("skill_gaps"):
        story.append(Spacer(1, 12))
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=8))
        story.append(Paragraph(
            "<b>Note:</b> The skills below appear in the target job description but were not found in your "
            "original resume, so they were <b>not</b> added to Key Skills above. Only include them once you "
            "genuinely have that experience.", note_style
        ))
        story.append(Spacer(1, 4))
        story.append(Paragraph(", ".join(data["skill_gaps"]), note_style))

    doc.build(story)
    buffer.seek(0)
    return buffer
