import fitz  # PyMuPDF
import docx
import os
from typing import Dict, Any
from app.ai.text_processor import clean_text, extract_contact_info, detect_sections
from app.ai.skill_extractor import extract_skills_from_text

def parse_pdf(file_path: str) -> str:
    """Extract text from PDF file using PyMuPDF."""
    text_chunks = []
    try:
        doc = fitz.open(file_path)
        for page in doc:
            page_text = page.get_text()
            if page_text:
                text_chunks.append(page_text)
        doc.close()
    except Exception as e:
        raise ValueError(f"Failed to parse PDF document: {str(e)}")
    return "\n".join(text_chunks)

def parse_docx(file_path: str) -> str:
    """Extract text from DOCX file using python-docx."""
    text_chunks = []
    try:
        doc = docx.Document(file_path)
        for para in doc.paragraphs:
            if para.text.strip():
                text_chunks.append(para.text)
        for table in doc.tables:
            for row in table.rows:
                row_text = " ".join([cell.text.strip() for cell in row.cells if cell.text.strip()])
                if row_text:
                    text_chunks.append(row_text)
    except Exception as e:
        raise ValueError(f"Failed to parse DOCX document: {str(e)}")
    return "\n".join(text_chunks)

def parse_resume_file(file_path: str) -> Dict[str, Any]:
    """
    Parses PDF or DOCX file, extracts text, cleans text, extracts profile sections,
    and returns parsed resume data structure.
    """
    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".pdf":
        raw_text = parse_pdf(file_path)
    elif ext in [".docx", ".doc"]:
        raw_text = parse_docx(file_path)
    else:
        raise ValueError(f"Unsupported file format: {ext}")

    text = clean_text(raw_text)
    if not text:
        raise ValueError("Resume file appears to be empty or contains no extractable text.")

    name, email, phone = extract_contact_info(raw_text)
    skills = extract_skills_from_text(raw_text)
    sections = detect_sections(raw_text)

    return {
        "raw_text": raw_text,
        "clean_text": text,
        "name": name or "Candidate",
        "email": email,
        "phone": phone,
        "skills": skills,
        "education": sections.get("education", ""),
        "experience": sections.get("experience", ""),
        "projects": sections.get("projects", ""),
        "certifications": sections.get("certifications", "")
    }
