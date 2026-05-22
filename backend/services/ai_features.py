import re
import spacy
from utils.text_cleaner import nlp

def extract_job_title(jd_text):
    """
    Tries to extract the job title from the job description text using spaCy NER or keyword matching.
    """
    doc = nlp(jd_text)
    
    # Common job title patterns
    job_titles_patterns = [
        r'\b(?:senior|junior|lead|principal|staff|associate)?\s*(?:software|frontend|backend|fullstack|full-stack|devops|data|cloud|systems|qa|reliability|machine learning|ai|security)\s*(?:engineer|developer|architect|analyst|scientist|consultant)\b',
        r'\b(?:product|project|program|engineering|scrum)\s*(?:manager|owner|master|lead)\b'
    ]
    
    for pattern in job_titles_patterns:
        matches = re.findall(pattern, jd_text, re.IGNORECASE)
        if matches:
            # Return the most frequent or first matched title, cleaned
            return matches[0].strip().title()
            
    # Fallback to searching spaCy Entities for Job Titles / Roles
    for ent in doc.ents:
        if ent.label_ in ["ROLE", "TITLE"]:
            return ent.text.strip().title()
            
    return "Software/Technical Professional"

def generate_ai_summary(matched_skills, jd_text):
    """
    Generates a tailored, 3-sentence professional summary for the resume,
    incorporating the target job title and top matched technical skills.
    """
    job_title = extract_job_title(jd_text)
    
    skills_list = list(matched_skills)
    s1 = skills_list[0].title() if len(skills_list) > 0 else "Software Development"
    s2 = skills_list[1].title() if len(skills_list) > 1 else "System Architecture"
    s3 = skills_list[2].title() if len(skills_list) > 2 else "Modern Tech Stacks"
    s4 = skills_list[3].title() if len(skills_list) > 3 else "Agile Methodologies"
    
    sentence_1 = f"Highly motivated and analytical {job_title} with a strong foundation in {s1}, {s2}, and {s3}."
    sentence_2 = "Demonstrated track record of designing scalable technical solutions, optimizing codebases, and collaborating in high-performing cross-functional teams to deliver exceptional user experiences."
    sentence_3 = f"Eager to leverage proven expertise in {s1} and {s4} to drive engineering excellence and deliver robust business value as a {job_title}."
    
    return f"{sentence_1} {sentence_2} {sentence_3}"

def generate_bullet_point_improvements(resume_text, matched_skills):
    """
    Analyzes the resume text for weak bullet points or action verbs
    and suggests high-impact, metrics-driven alternatives using the Google X-Y-Z formula.
    """
    improvements = []
    
    # 1. Look for weak action verbs in the resume
    weak_verbs_map = {
        r'\b(?:helped|assisted|worked on)\b': {
            "weak": "Worked on the development of new features.",
            "strong": "Engineered and deployed 5+ critical React frontend features, increasing user engagement by 18%.",
            "context": "React / Frontend development"
        },
        r'\b(?:made|created|wrote)\b': {
            "weak": "Wrote code for database queries and API endpoints.",
            "strong": "Architected and optimized 12+ secure RESTful API endpoints, reducing average response latency by 25%.",
            "context": "Backend APIs / Databases"
        },
        r'\b(?:handled|responsible for)\b': {
            "weak": "Responsible for managing server deployments.",
            "strong": "Orchestrated CI/CD deployment pipelines using Docker and GitHub Actions, cutting build-to-deploy cycles by 40%.",
            "context": "CI/CD / DevOps"
        },
        r'\b(?:did|participated in)\b': {
            "weak": "Participated in agile team standups.",
            "strong": "Collaborated in active sprint planning and agile retrospectives within a 10-person squad, accelerating sprint velocity by 15%.",
            "context": "Agile / Scrum Collaboration"
        }
    }
    
    found_any = False
    for pattern, examples in weak_verbs_map.items():
        if re.search(pattern, resume_text, re.IGNORECASE):
            improvements.append({
                "before": examples["weak"],
                "after": examples["strong"],
                "tip": f"Replace weak verbs with strong action verbs and concrete, quantifiable results ({examples['context']})."
            })
            found_any = True
            
    # 2. Add technical-skill specific improvements if no generic weak verbs were matched, or as additions
    skill_specific = [
        {
            "skill": "python",
            "weak": "Used Python for backend script writing.",
            "after": "Engineered automated Python ETL scripting pipelines, reducing manual data-processing overhead by 30 hours per month.",
            "tip": "Python automation / Data pipelines"
        },
        {
            "skill": "react",
            "weak": "Created UI components using React.",
            "after": "Re-architected core frontend pages into highly reusable React components, accelerating page load speeds by 35%.",
            "tip": "React Performance / Optimization"
        },
        {
            "skill": "sql",
            "weak": "Wrote SQL queries to search the database.",
            "after": "Refactored legacy PostgreSQL queries and established index structures, reducing complex report query execution times by 50%.",
            "tip": "SQL Query Optimization"
        }
    ]
    
    for item in skill_specific:
        if item["skill"] in [s.lower() for s in matched_skills] and len(improvements) < 4:
            improvements.append({
                "before": item["weak"],
                "after": item["after"],
                "tip": f"Quantify your accomplishments related to {item['skill'].upper()} by indicating time, cost, or speed optimization."
            })
            
    # Fallback to standard high-quality suggestions if resume is too empty or short
    if not improvements:
        improvements = [
            {
                "before": "Responsible for website maintenance.",
                "after": "Optimized and maintained modern web platforms, improving core web vitals by 20% and reducing bounce rates.",
                "tip": "Focus on high-level impact and core web metrics."
            },
            {
                "before": "Worked on database tables.",
                "after": "Designed efficient relational database schemas, improving query response speeds across 10M+ records.",
                "tip": "Focus on scale and performance metrics."
            }
        ]
        
    return improvements[:3]  # Limit to top 3 improvements

def generate_smart_keywords(missing_skills, jd_text):
    """
    Extracts key technical or architectural terms from the JD that are missing from the resume
    and categorizes them by high impact vs recommended.
    """
    high_impact = []
    recommended = []
    
    # 1. Missing skills are high impact
    high_impact = [skill.upper() for skill in missing_skills[:5]]
    
    # 2. Extract architectural or process words from the JD that are not in missing skills
    industry_buzzwords = {
        'microservices': 'Microservices Architecture',
        'scalability': 'System Scalability',
        'ci/cd': 'Continuous Integration (CI/CD)',
        'agile': 'Agile Methodologies',
        'tdd': 'Test-Driven Development (TDD)',
        'rest api': 'RESTful API Design',
        'cloud': 'Cloud Infrastructure',
        'security': 'Application Security',
        'optimization': 'Performance Optimization',
        'containerization': 'Containerization (Docker/K8s)'
    }
    
    jd_lower = jd_text.lower()
    for word, label in industry_buzzwords.items():
        if word in jd_lower and word not in [s.lower() for s in missing_skills]:
            recommended.append(label)
            
    # Fallback default keywords if none extracted
    if not high_impact:
        high_impact = ["SYSTEM DESIGN", "RESTful APIs", "DATA STRUCTURES"]
    if not recommended:
        recommended = ["Agile Collaboration", "Performance Tuning", "Automated Testing"]
        
    return {
        "high_impact": high_impact,
        "recommended": recommended[:5]
    }

def get_ai_enhancements(resume_text, job_description, matched_skills, missing_skills):
    """
    Orchestrates and compiles all AI enhancements.
    """
    return {
        "summary_generator": generate_ai_summary(matched_skills, job_description),
        "bullet_point_improver": generate_bullet_point_improvements(resume_text, matched_skills),
        "keyword_suggestions": generate_smart_keywords(missing_skills, job_description)
    }
