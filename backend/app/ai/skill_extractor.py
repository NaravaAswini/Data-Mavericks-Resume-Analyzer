import re
from typing import List, Set, Dict

# Comprehensive Skill Taxonomy
SKILL_TAXONOMY = {
    # Programming Languages
    "python": "Python",
    "java": "Java",
    "javascript": "JavaScript",
    "js": "JavaScript",
    "typescript": "TypeScript",
    "ts": "TypeScript",
    "c": "C",
    "cpp": "C++",
    "c++": "C++",
    "c#": "C#",
    "csharp": "C#",
    "go": "Go",
    "golang": "Go",
    "php": "PHP",
    "ruby": "Ruby",
    "rust": "Rust",
    "swift": "Swift",
    "kotlin": "Kotlin",

    # Frontend
    "html": "HTML",
    "html5": "HTML",
    "css": "CSS",
    "css3": "CSS",
    "react": "React",
    "reactjs": "React",
    "react.js": "React",
    "angular": "Angular",
    "angularjs": "Angular",
    "vue": "Vue.js",
    "vuejs": "Vue.js",
    "vue.js": "Vue.js",
    "next.js": "Next.js",
    "nextjs": "Next.js",
    "tailwind": "Tailwind",
    "tailwindcss": "Tailwind",
    "bootstrap": "Bootstrap",
    "sass": "SASS",
    "redux": "Redux",

    # Backend
    "node": "Node.js",
    "nodejs": "Node.js",
    "node.js": "Node.js",
    "express": "Express",
    "expressjs": "Express",
    "fastapi": "FastAPI",
    "flask": "Flask",
    "django": "Django",
    "spring": "Spring Boot",
    "spring boot": "Spring Boot",
    "springboot": "Spring Boot",
    "laravel": "Laravel",
    "asp.net": "ASP.NET",
    "graphql": "GraphQL",
    "rest": "REST API",
    "rest api": "REST API",
    "restful": "REST API",

    # Databases
    "mysql": "MySQL",
    "postgresql": "PostgreSQL",
    "postgres": "PostgreSQL",
    "sqlite": "SQLite",
    "mongodb": "MongoDB",
    "mongo": "MongoDB",
    "redis": "Redis",
    "oracle": "Oracle",
    "sql server": "SQL Server",
    "cassandra": "Cassandra",
    "dynamodb": "DynamoDB",
    "elasticsearch": "Elasticsearch",

    # AI / ML / Data Science
    "machine learning": "Machine Learning",
    "ml": "Machine Learning",
    "deep learning": "Deep Learning",
    "dl": "Deep Learning",
    "nlp": "NLP",
    "natural language processing": "NLP",
    "tensorflow": "TensorFlow",
    "pytorch": "PyTorch",
    "scikit-learn": "scikit-learn",
    "sklearn": "scikit-learn",
    "pandas": "pandas",
    "numpy": "NumPy",
    "spacy": "spaCy",
    "nltk": "NLTK",
    "opencv": "OpenCV",
    "computer vision": "Computer Vision",
    "llm": "LLM",
    "generative ai": "Generative AI",

    # Cloud / DevOps
    "aws": "AWS",
    "amazon web services": "AWS",
    "azure": "Azure",
    "gcp": "GCP",
    "google cloud": "GCP",
    "docker": "Docker",
    "kubernetes": "Kubernetes",
    "k8s": "Kubernetes",
    "git": "Git",
    "github": "GitHub",
    "gitlab": "GitLab",
    "ci/cd": "CI/CD",
    "jenkins": "Jenkins",
    "terraform": "Terraform",
    "linux": "Linux",
    "bash": "Bash",

    # Data & Analytics
    "sql": "SQL",
    "power bi": "Power BI",
    "powerbi": "Power BI",
    "tableau": "Tableau",
    "excel": "Excel",
    "data analysis": "Data Analysis",
    "data visualization": "Data Visualization",
    "spark": "Apache Spark",
    "hadoop": "Hadoop",
    "pyspark": "PySpark",
    "etl": "ETL"
}

def extract_skills_from_text(text: str) -> List[str]:
    """Extract and normalize technical skills from raw text using boundary matching."""
    if not text:
        return []

    text_lower = text.lower()
    found_skills: Set[str] = set()

    for term, canonical_name in SKILL_TAXONOMY.items():
        # Escaping special regex characters like c++, c#, .net
        pattern = r'(?:\b|_)' + re.escape(term) + r'(?:\b|_)'
        if re.search(pattern, text_lower):
            found_skills.add(canonical_name)

    return sorted(list(found_skills))
