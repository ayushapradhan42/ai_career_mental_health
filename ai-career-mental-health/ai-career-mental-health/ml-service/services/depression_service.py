import numpy as np
import joblib
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler

MODEL_PATH = os.path.join(os.path.dirname(__file__), '../models/depression_rf.pkl')
SCALER_PATH = os.path.join(os.path.dirname(__file__), '../models/depression_scaler.pkl')

RECOMMENDATIONS = {
    'low': (
        "Your responses suggest low risk. Keep maintaining healthy habits: "
        "regular sleep, physical activity, and social connections are great protective factors."
    ),
    'moderate': (
        "Your responses suggest moderate stress or depressive symptoms. "
        "Consider speaking with a counselor, practising mindfulness, and reaching out to trusted peers. "
        "Small daily routines can make a significant difference."
    ),
    'high': (
        "Your responses suggest significant distress. Please reach out to your campus counselor "
        "or a mental health professional as soon as possible. You are not alone, and support is available."
    ),
}

class DepressionService:
    def __init__(self):
        self.model = None
        self.scaler = None
        self._load_or_train()

    def _load_or_train(self):
        if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
            self.model = joblib.load(MODEL_PATH)
            self.scaler = joblib.load(SCALER_PATH)
        else:
            self._train_model()

    def _train_model(self):
        """Train a RandomForest model on synthetic PHQ-9 / PSS-style data."""
        np.random.seed(42)
        n = 1000

        # Simulate PHQ-9 responses (0-3 each, 9 questions)
        low = np.random.randint(0, 2, (350, 9)).astype(float)
        mod = np.random.randint(1, 3, (350, 9)).astype(float)
        high = np.random.randint(2, 4, (300, 9)).astype(float)

        X = np.vstack([low, mod, high])
        y = np.array([0] * 350 + [1] * 350 + [2] * 300)  # 0=low, 1=moderate, 2=high

        self.scaler = StandardScaler()
        X_scaled = self.scaler.fit_transform(X)

        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.model.fit(X_scaled, y)

        os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
        joblib.dump(self.model, MODEL_PATH)
        joblib.dump(self.scaler, SCALER_PATH)

    def predict(self, responses: list, assessment_type: str = 'depression') -> dict:
        # Pad or trim to expected length
        expected = 9 if assessment_type == 'depression' else 10
        padded = (responses + [0] * expected)[:expected]

        X = np.array(padded, dtype=float).reshape(1, -1)
        X_scaled = self.scaler.transform(X)

        proba = self.model.predict_proba(X_scaled)[0]
        label = int(np.argmax(proba))
        risk_map = {0: 'low', 1: 'moderate', 2: 'high'}
        risk_level = risk_map[label]

        total = sum(responses)
        max_score = expected * (3 if assessment_type == 'depression' else 4)
        score = round(total / max_score, 3) if max_score > 0 else 0.0

        return {
            'score': score,
            'riskLevel': risk_level,
            'probabilities': {
                'low': round(float(proba[0]), 3),
                'moderate': round(float(proba[1]), 3),
                'high': round(float(proba[2]), 3),
            },
            'recommendation': RECOMMENDATIONS[risk_level],
            'totalScore': total,
            'maxScore': max_score,
        }
