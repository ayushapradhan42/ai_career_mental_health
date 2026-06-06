import base64
import io
import re
from collections import Counter

try:
    import PyPDF2
    PDF_AVAILABLE = True
except ImportError:
    PDF_AVAILABLE = False

try:
    from docx import Document as DocxDocument
    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False

# Skill taxonomy
SKILLS_DB = {
    'programming': ['python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'go', 'rust', 'kotlin', 'swift', 'r', 'matlab', 'scala', 'php', 'ruby'],
    'web': ['react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'fastapi', 'html', 'css', 'tailwind', 'bootstrap', 'nextjs', 'graphql', 'rest', 'api'],
    'data': ['machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'pandas', 'numpy', 'data analysis', 'sql', 'mongodb', 'postgresql', 'tableau', 'power bi', 'hadoop', 'spark', 'nlp'],
    'cloud': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'ci/cd', 'devops', 'linux', 'terraform', 'ansible'],
    'soft': ['leadership', 'communication', 'teamwork', 'problem solving', 'project management', 'agile', 'scrum', 'time management', 'critical thinking'],
    'design': ['figma', 'adobe xd', 'photoshop', 'illustrator', 'ui/ux', 'wireframing', 'prototyping'],
}

CAREER_PATHS = [
    {
        'title': 'Full Stack Developer',
        'requiredSkills': ['javascript', 'react', 'node.js', 'html', 'css', 'sql'],
        'description': 'Build end-to-end web applications, handling both frontend and backend systems.',
    },
    {
        'title': 'Data Scientist',
        'requiredSkills': ['python', 'machine learning', 'pandas', 'numpy', 'sql', 'tensorflow'],
        'description': 'Analyze complex data, build predictive models, and extract actionable insights.',
    },
    {
        'title': 'ML Engineer',
        'requiredSkills': ['python', 'tensorflow', 'pytorch', 'scikit-learn', 'docker', 'aws'],
        'description': 'Design, train, and deploy machine learning models into production systems.',
    },
    {
        'title': 'DevOps Engineer',
        'requiredSkills': ['docker', 'kubernetes', 'aws', 'ci/cd', 'linux', 'terraform'],
        'description': 'Bridge development and operations, automate pipelines, and manage cloud infra.',
    },
    {
        'title': 'UI/UX Designer',
        'requiredSkills': ['figma', 'adobe xd', 'ui/ux', 'wireframing', 'css', 'prototyping'],
        'description': 'Create intuitive, beautiful user experiences for web and mobile products.',
    },
    {
        'title': 'Cloud Architect',
        'requiredSkills': ['aws', 'azure', 'gcp', 'kubernetes', 'terraform', 'docker'],
        'description': 'Design scalable, secure cloud infrastructure for enterprise applications.',
    },
    {
        'title': 'Data Analyst',
        'requiredSkills': ['sql', 'python', 'tableau', 'power bi', 'data analysis', 'pandas'],
        'description': 'Translate business questions into data queries and visual dashboards.',
    },
    {
        'title': 'Backend Developer',
        'requiredSkills': ['python', 'java', 'node.js', 'sql', 'rest', 'docker'],
        'description': 'Build robust server-side logic, APIs, and database architectures.',
    },
]

class ResumeService:
    def analyze(self, content: str, filename: str, mimetype: str) -> dict:
        raw_text = self._extract_text(content, filename, mimetype)
        text_lower = raw_text.lower()

        skills = self._extract_skills(text_lower)
        experience = self._extract_experience(raw_text)
        education = self._extract_education(raw_text)
        careers = self._suggest_careers(skills)

        return {
            'rawText': raw_text[:2000],
            'skills': skills,
            'experience': experience,
            'education': education,
            'suggestedCareers': careers,
        }

    def _extract_text(self, content_b64: str, filename: str, mimetype: str) -> str:
        try:
            file_bytes = base64.b64decode(content_b64)
            if 'pdf' in mimetype or filename.endswith('.pdf'):
                return self._read_pdf(file_bytes)
            elif filename.endswith(('.docx', '.doc')):
                return self._read_docx(file_bytes)
            return file_bytes.decode('utf-8', errors='ignore')
        except Exception as e:
            return f"[Text extraction error: {str(e)}]"

    def _read_pdf(self, data: bytes) -> str:
        if not PDF_AVAILABLE:
            return "[PyPDF2 not installed]"
        reader = PyPDF2.PdfReader(io.BytesIO(data))
        return '\n'.join(page.extract_text() or '' for page in reader.pages)

    def _read_docx(self, data: bytes) -> str:
        if not DOCX_AVAILABLE:
            return "[python-docx not installed]"
        doc = DocxDocument(io.BytesIO(data))
        return '\n'.join(p.text for p in doc.paragraphs)

    def _extract_skills(self, text: str) -> list:
        found = []
        for category, skills in SKILLS_DB.items():
            for skill in skills:
                if skill in text:
                    found.append(skill)
        return list(set(found))

    def _extract_experience(self, text: str) -> list:
        experience = []
        patterns = [
            r'(?i)(software engineer|developer|intern|analyst|manager|designer|lead)[^\n]*\n[^\n]*(pvt|ltd|inc|llc|corp|technologies|solutions|systems)[^\n]*',
            r'(?i)\b(20\d{2})\s*[-–]\s*(20\d{2}|present)\b',
        ]
        for line in text.split('\n'):
            line = line.strip()
            if re.search(r'(?i)(engineer|developer|intern|analyst|manager|designer)', line) and len(line) < 120:
                experience.append({'title': line, 'company': '', 'duration': ''})
        return experience[:5]

    def _extract_education(self, text: str) -> list:
        education = []
        degree_keywords = ['b.tech', 'b.e', 'm.tech', 'mba', 'bsc', 'msc', 'phd', 'bachelor', 'master', 'diploma']
        for line in text.split('\n'):
            lower = line.lower().strip()
            if any(kw in lower for kw in degree_keywords) and len(line) < 150:
                year_match = re.search(r'20\d{2}', line)
                education.append({
                    'degree': line.strip(),
                    'institution': '',
                    'year': int(year_match.group()) if year_match else None,
                })
        return education[:3]

    def _suggest_careers(self, user_skills: list) -> list:
        user_set = set(s.lower() for s in user_skills)
        results = []
        for career in CAREER_PATHS:
            required = set(career['requiredSkills'])
            matched = user_set & required
            score = round(len(matched) / len(required), 2) if required else 0
            results.append({
                'title': career['title'],
                'matchScore': score,
                'description': career['description'],
                'requiredSkills': career['requiredSkills'],
                'matchedSkills': list(matched),
            })
        results.sort(key=lambda x: x['matchScore'], reverse=True)
        return results[:5]
