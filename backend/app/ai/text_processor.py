import re
from typing import Dict, Optional, Tuple

def clean_text(text: str) -> str:
    """Clean raw extracted text by removing extra spaces and invisible control characters."""
    if not text:
        return ""
    text = re.sub(r'[\r\n\t]+', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def extract_contact_info(text: str) -> Tuple[Optional[str], Optional[str], Optional[str]]:
    """Extract candidate email, phone number, and estimated name from text."""
    if not text:
        return None, None, None

    # Email extraction regex
    email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
    email_match = re.search(email_pattern, text)
    email = email_match.group(0) if email_match else None

    # Phone extraction regex
    phone_pattern = r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
    phone_match = re.search(phone_pattern, text)
    phone = phone_match.group(0) if phone_match else None

    # Name heuristic: grab the first line or first 2-3 capitalized words
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    name = None
    if lines:
        first_line = lines[0]
        # Ignore lines starting with common header words
        if not re.match(r'^(resume|curriculum|cv|profile|contact|summary)', first_line, re.IGNORECASE):
            words = first_line.split()
            if 1 <= len(words) <= 4:
                name = first_line

    if not name and email:
        name = email.split('@')[0].replace('.', ' ').replace('_', ' ').title()

    return name, email, phone

def detect_sections(text: str) -> Dict[str, str]:
    """Segment resume text into logical sections based on common headings."""
    sections = {
        "summary": "",
        "skills": "",
        "education": "",
        "experience": "",
        "projects": "",
        "certifications": ""
    }

    if not text:
        return sections

    patterns = {
        "summary": r'(?:summary|profile|about me|objective)',
        "skills": r'(?:skills|technical skills|core competencies|technologies)',
        "education": r'(?:education|academic background|qualifications)',
        "experience": r'(?:experience|work history|employment|professional experience)',
        "projects": r'(?:projects|personal projects|key projects)',
        "certifications": r'(?:certifications|licenses|courses|awards)'
    }

    # Normalize newlines for section detection
    lines = text.split('\n')
    current_section = "summary"
    section_content = {k: [] for k in sections.keys()}

    for line in lines:
        line_clean = line.strip()
        if not line_clean:
            continue

        matched_new_section = False
        for sec_key, sec_regex in patterns.items():
            if re.match(r'^\s*(?:' + sec_regex + r')\s*:?$', line_clean, re.IGNORECASE):
                current_section = sec_key
                matched_new_section = True
                break

        if not matched_new_section:
            section_content[current_section].append(line_clean)

    for k, v in section_content.items():
        sections[k] = " ".join(v)

    return sections
