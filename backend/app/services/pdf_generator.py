import io
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from typing import Any, Dict

def generate_pdf_report(analysis_data: Dict[str, Any]) -> io.BytesIO:
    """Generate a PDF report for a given resume analysis result."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    story = []
    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=22,
        leading=26,
        textColor=colors.HexColor("#1e293b"),
        spaceAfter=6
    )
    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontSize=11,
        leading=14,
        textColor=colors.HexColor("#64748b"),
        spaceAfter=15
    )
    heading2_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontSize=14,
        leading=18,
        textColor=colors.HexColor("#0f172a"),
        spaceBefore=12,
        spaceAfter=8
    )
    body_style = ParagraphStyle(
        'BodyText',
        parent=styles['Normal'],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#334155")
    )

    candidate_name = analysis_data.get("candidate_name", "Candidate")
    target_role = analysis_data.get("target_role", "Software Role")
    fit_score = analysis_data.get("fit_score", 0.0)

    # Header
    story.append(Paragraph("ResumeIQ — Candidate Analysis Report", title_style))
    story.append(Paragraph(f"Candidate: <b>{candidate_name}</b> | Role: <b>{target_role}</b>", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#e2e8f0"), spaceAfter=15))

    # Score Banner Table
    score_color = "#16a34a" if fit_score >= 75 else ("#ca8a04" if fit_score >= 60 else "#dc2626")
    banner_data = [
        [
            Paragraph(f"<font size=28 color='{score_color}'><b>{fit_score}/100</b></font><br/><font size=10 color='#64748b'>Overall Fit Score</font>", body_style),
            Paragraph(f"<b>Explanation:</b><br/>{analysis_data.get('explanation', '')}", body_style)
        ]
    ]
    banner_table = Table(banner_data, colWidths=[140, 380])
    banner_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f8fafc")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('PADDING', (0,0), (-1,-1), 10),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#cbd5e1")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#e2e8f0")),
    ]))
    story.append(banner_table)
    story.append(Spacer(1, 15))

    # Breakdown Table
    story.append(Paragraph("Score Breakdown", heading2_style))
    breakdown_data = [
        ["Category", "Weight", "Score"],
        ["Skills Match", "50%", f"{analysis_data.get('skill_score', 0)} / 100"],
        ["Semantic Similarity", "20%", f"{analysis_data.get('semantic_score', 0)} / 100"],
        ["Experience", "15%", f"{analysis_data.get('experience_score', 0)} / 100"],
        ["Education", "5%", f"{analysis_data.get('education_score', 0)} / 100"],
        ["ATS Quality", "10%", f"{analysis_data.get('ats_score', 0)} / 100"],
    ]
    bd_table = Table(breakdown_data, colWidths=[240, 140, 140])
    bd_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0f172a")),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('PADDING', (0,0), (-1,-1), 6),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
    ]))
    story.append(bd_table)
    story.append(Spacer(1, 15))

    # Matched & Missing Skills
    matched = analysis_data.get("matched_skills", [])
    missing = analysis_data.get("missing_skills", [])

    story.append(Paragraph("Matched Skills", heading2_style))
    story.append(Paragraph(f"✓ {', '.join(matched)}" if matched else "None detected", body_style))
    story.append(Spacer(1, 10))

    story.append(Paragraph("Missing Skills (Not detected in resume)", heading2_style))
    story.append(Paragraph(f"✗ {', '.join(missing)}" if missing else "No major missing skills", body_style))
    story.append(Spacer(1, 15))

    # Formatting Issues & Recommendations
    issues = analysis_data.get("formatting_issues", [])
    recs = analysis_data.get("recommendations", [])

    if issues:
        story.append(Paragraph("ATS & Formatting Checks", heading2_style))
        for issue in issues:
            story.append(Paragraph(f"• {issue}", body_style))
        story.append(Spacer(1, 10))

    if recs:
        story.append(Paragraph("Actionable Recommendations", heading2_style))
        for rec in recs:
            story.append(Paragraph(f"• {rec}", body_style))

    doc.build(story)
    buffer.seek(0)
    return buffer
