import re
from utils.text_cleaner import clean_text, extract_keywords, calculate_similarity
from services.ai_features import get_ai_enhancements
from models.analysis import AnalysisResult, AnalysisBreakdown

# Comprehensive list of technical skills
TECH_SKILLS = set([
    'python', 'java', 'c++', 'c#', 'javascript', 'typescript', 'react', 'angular', 'vue', 
    'node.js', 'express', 'django', 'flask', 'spring', 'fastapi', 'ruby', 'php', 'swift', 
    'kotlin', 'go', 'rust', 'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'cassandra',
    'oracle', 'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git', 'github', 
    'gitlab', 'html', 'css', 'sass', 'tailwind', 'bootstrap', 'machine learning', 'deep learning',
    'tensorflow', 'keras', 'pytorch', 'scikit-learn', 'nlp', 'computer vision', 'data structures',
    'algorithms', 'linux', 'unix', 'bash', 'powershell', 'agile', 'scrum', 'jira', 'confluence',
    'rest api', 'graphql', 'grpc', 'microservices', 'ci/cd', 'terraform', 'ansible', 'hadoop',
    'spark', 'kafka', 'airflow', 'tableau', 'power bi', 'excel', 'pandas', 'numpy', 'matplotlib',
    'seaborn', 'spacy', 'nltk', 'opencv', 'cuda', 'react native', 'flutter', 'dart', 'artificial intelligence', 'ai', 'data science'
])

def extract_skills(text):
    text_lower = text.lower()
    found_skills = []
    
    for skill in TECH_SKILLS:
        # Use word boundaries to match exact skills
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            found_skills.append(skill)
            
    return found_skills

def analyze_resume(resume_text, job_description):
    cleaned_resume = clean_text(resume_text)
    cleaned_jd = clean_text(job_description)
    
    # 1. Similarity Score (Keyword Match) -> 30% of total score
    # CALIBRATION: Raw Cosine Similarity of TF-IDF vectors is rarely > 0.4 in practice.
    # We apply a calibration factor of 2.2 so that a highly compatible 0.45+ overlap scores 100%.
    raw_similarity = calculate_similarity(cleaned_resume, cleaned_jd)
    calibrated_similarity = min(raw_similarity * 2.2 * 100, 100)
    keyword_score = calibrated_similarity * 0.30
    
    # 2. Skill Match -> 40% of total score
    resume_skills = set(extract_skills(cleaned_resume))
    jd_skills = set(extract_skills(cleaned_jd))
    
    if len(jd_skills) > 0:
        matched_skills = resume_skills.intersection(jd_skills)
        skill_match_percentage = len(matched_skills) / len(jd_skills)
    else:
        # If JD has no specific technical skills identified, give partial credit based on similarity
        matched_skills = set()
        skill_match_percentage = raw_similarity
        
    skill_score = min(skill_match_percentage * 100, 100) * 0.40
    missing_skills = list(jd_skills - resume_skills)
    
    # 3. Resume Structure & Quality -> 15% of total score
    structure_score = 0
    if len(resume_text.split()) > 200:
        structure_score += 5 # Length is decent
    
    # Flexible Section Checking with Synonyms
    found_sections = []
    if any(term in cleaned_resume for term in ['education', 'academic', 'degree', 'university', 'college']):
        found_sections.append('education')
    if any(term in cleaned_resume for term in ['experience', 'history', 'employment', 'work', 'career', 'professional']):
        found_sections.append('experience')
    if any(term in cleaned_resume for term in ['projects', 'portfolio', 'personal projects', 'contributions']):
        found_sections.append('projects')
    if any(term in cleaned_resume for term in ['skills', 'technologies', 'expertise', 'abilities', 'tools']):
        found_sections.append('skills')
    if any(term in cleaned_resume for term in ['summary', 'profile', 'objective', 'about me']):
        found_sections.append('summary')
        
    structure_score += min(len(found_sections) * 2, 10) # Max 10 points for sections
    
    # 4. Experience/Project Relevance -> 15% of total score
    # Count action verbs, measurable outcomes (numbers/%)
    action_verbs = [
        'developed', 'led', 'managed', 'created', 'designed', 'implemented', 
        'improved', 'increased', 'reduced', 'engineered', 'architected', 
        'optimized', 'built', 'delivered', 'orchestrated', 'streamlined'
    ]
    verb_count = sum(1 for verb in action_verbs if verb in cleaned_resume)
    number_count = len(re.findall(r'\b\d+%\b|\b\d+\b', resume_text))
    
    relevance_score = min(verb_count * 1.5 + number_count * 1, 15)
    
    # Calculate Total ATS Score (precisely out of 100)
    total_ats_score = round(keyword_score + skill_score + structure_score + relevance_score)
    
    # Determine suggestions
    suggestions = []
    if total_ats_score < 70:
        if skill_match_percentage < 0.6:
            suggestions.append("Your resume is missing key technical skills mentioned in the job description.")
        if raw_similarity < 0.2:
            suggestions.append("Try incorporating more keywords directly from the job description.")
        if number_count < 3:
            suggestions.append("Add more measurable achievements (metrics, percentages, numbers) to your experience/projects.")
        if len(found_sections) < 4:
            suggestions.append("Ensure your resume has clearly defined sections (Experience, Education, Projects, Skills).")
    else:
        suggestions.append("Great resume! Keep tailoring it slightly for each specific role.")
        if missing_skills:
            suggestions.append("Consider adding some of the missing skills if you have experience with them.")
 
    # Generate the Advanced AI enhancements
    ai_enhancements = get_ai_enhancements(resume_text, job_description, matched_skills, missing_skills)
 
    # Construct standard Breakdown model
    breakdown = AnalysisBreakdown(
        skill_match_score=skill_score,
        keyword_match_score=keyword_score,
        structure_score=structure_score,
        relevance_score=relevance_score
    )
 
    # Instantiate the structured Result model
    result_obj = AnalysisResult(
        ats_score=total_ats_score,
        match_percentage=round(raw_similarity * 100),
        skill_match_percentage=round(skill_match_percentage * 100),
        matched_skills=list(matched_skills),
        missing_skills=missing_skills,
        resume_skills=list(resume_skills),
        suggestions=suggestions,
        breakdown=breakdown,
        ai_features=ai_enhancements
    )
    
    return result_obj.to_dict()
