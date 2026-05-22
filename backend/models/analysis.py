class AnalysisBreakdown:
    def __init__(self, skill_match_score, keyword_match_score, structure_score, relevance_score):
        self.skill_match_score = round(float(skill_match_score), 1)
        self.keyword_match_score = round(float(keyword_match_score), 1)
        self.structure_score = round(float(structure_score), 1)
        self.relevance_score = round(float(relevance_score), 1)

    def to_dict(self):
        return {
            "skill_match_score": self.skill_match_score,
            "keyword_match_score": self.keyword_match_score,
            "structure_score": self.structure_score,
            "relevance_score": self.relevance_score
        }

class AnalysisResult:
    def __init__(self, ats_score, match_percentage, skill_match_percentage, 
                 matched_skills, missing_skills, resume_skills, suggestions, 
                 breakdown, ai_features=None):
        self.ats_score = int(ats_score)
        self.match_percentage = int(match_percentage)
        self.skill_match_percentage = int(skill_match_percentage)
        self.matched_skills = list(matched_skills)
        self.missing_skills = list(missing_skills)
        self.resume_skills = list(resume_skills)
        self.suggestions = list(suggestions)
        self.breakdown = breakdown if isinstance(breakdown, AnalysisBreakdown) else AnalysisBreakdown(**breakdown)
        self.ai_features = ai_features or {}

    def to_dict(self):
        return {
            "ats_score": self.ats_score,
            "match_percentage": self.match_percentage,
            "skill_match_percentage": self.skill_match_percentage,
            "matched_skills": self.matched_skills,
            "missing_skills": self.missing_skills,
            "resume_skills": self.resume_skills,
            "suggestions": self.suggestions,
            "breakdown": self.breakdown.to_dict(),
            "ai_features": self.ai_features
        }
