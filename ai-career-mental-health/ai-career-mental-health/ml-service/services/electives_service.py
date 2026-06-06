import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

DEFAULT_ELECTIVES = [
    {'id': 'e1',  'title': 'Machine Learning Fundamentals', 'tags': ['ai', 'ml', 'python', 'data'], 'department': 'CSE', 'credits': 3, 'avgRating': 4.8},
    {'id': 'e2',  'title': 'Cloud Computing & AWS',         'tags': ['cloud', 'aws', 'devops'],      'department': 'CSE', 'credits': 3, 'avgRating': 4.5},
    {'id': 'e3',  'title': 'UI/UX Design Principles',       'tags': ['design', 'figma', 'ux'],       'department': 'IT',  'credits': 2, 'avgRating': 4.6},
    {'id': 'e4',  'title': 'Natural Language Processing',   'tags': ['nlp', 'ai', 'python', 'text'], 'department': 'CSE', 'credits': 3, 'avgRating': 4.7},
    {'id': 'e5',  'title': 'Blockchain Technology',         'tags': ['blockchain', 'web3', 'crypto'], 'department': 'CSE', 'credits': 3, 'avgRating': 4.2},
    {'id': 'e6',  'title': 'Data Visualization',            'tags': ['data', 'tableau', 'analytics'],'department': 'IT',  'credits': 2, 'avgRating': 4.4},
    {'id': 'e7',  'title': 'Cyber Security Essentials',     'tags': ['security', 'networking', 'ethics'], 'department': 'CSE', 'credits': 3, 'avgRating': 4.3},
    {'id': 'e8',  'title': 'Mobile App Development',        'tags': ['android', 'ios', 'flutter'],   'department': 'IT',  'credits': 3, 'avgRating': 4.5},
    {'id': 'e9',  'title': 'Business Analytics',            'tags': ['analytics', 'excel', 'sql', 'business'], 'department': 'MBA', 'credits': 2, 'avgRating': 4.1},
    {'id': 'e10', 'title': 'Internet of Things',            'tags': ['iot', 'embedded', 'arduino'],  'department': 'ECE', 'credits': 3, 'avgRating': 4.0},
]

REASONS = {
    'high_match':   'Closely aligned with your stated interests.',
    'medium_match': 'Partially matches your interests and skill direction.',
    'low_match':    'Broadens your academic profile beyond your current focus.',
    'cgpa_boost':   'Recommended for high-performing students looking for a challenge.',
    'popular':      'Highly rated by students in previous semesters.',
}

class ElectivesService:
    def recommend(self, interests: list, cgpa: float, completed_courses: list, electives: list) -> dict:
        pool = electives if electives else DEFAULT_ELECTIVES

        # Filter out already completed
        completed_lower = [c.lower() for c in completed_courses]
        pool = [e for e in pool if e['title'].lower() not in completed_lower]

        if not pool:
            return {'recommendations': []}

        # Build TF-IDF corpus
        interest_str = ' '.join(interests)
        elective_docs = [' '.join(e.get('tags', [])) + ' ' + e['title'] for e in pool]

        corpus = [interest_str] + elective_docs
        tfidf = TfidfVectorizer(stop_words='english', ngram_range=(1, 2))

        try:
            matrix = tfidf.fit_transform(corpus)
            sim_scores = cosine_similarity(matrix[0:1], matrix[1:]).flatten()
        except Exception:
            sim_scores = np.zeros(len(pool))

        # Rating normalisation (0–1)
        ratings = np.array([e.get('avgRating', 3.0) for e in pool])
        rating_norm = (ratings - ratings.min()) / (ratings.max() - ratings.min() + 1e-9)

        # CGPA weight: high-performing students get a small bonus for harder courses
        cgpa_weight = 0.1 if cgpa >= 8.0 else 0.0

        # Final composite score
        composite = 0.70 * sim_scores + 0.25 * rating_norm + cgpa_weight * rating_norm

        ranked_idx = np.argsort(composite)[::-1][:6]

        recommendations = []
        for rank, idx in enumerate(ranked_idx):
            e = pool[idx]
            score = round(float(composite[idx]), 3)
            sim = float(sim_scores[idx])
            reason = (
                REASONS['high_match']   if sim > 0.3 else
                REASONS['medium_match'] if sim > 0.1 else
                REASONS['popular']      if e.get('avgRating', 0) >= 4.5 else
                REASONS['low_match']
            )
            recommendations.append({
                'id':         e.get('id', str(idx)),
                'title':      e['title'],
                'department': e.get('department', ''),
                'credits':    e.get('credits', 3),
                'avgRating':  e.get('avgRating', 0),
                'tags':       e.get('tags', []),
                'matchScore': score,
                'reason':     reason,
            })

        return {'recommendations': recommendations}
