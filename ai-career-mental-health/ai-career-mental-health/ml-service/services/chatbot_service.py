import os

try:
    from openai import OpenAI
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False

SYSTEM_PROMPT = """You are a compassionate, professional AI counselor and career advisor for college students. 
Your role is to:
1. Provide empathetic, non-judgmental support for mental health concerns (stress, anxiety, depression, burnout)
2. Give practical career guidance aligned with the student's skills and goals
3. Help students choose academic electives that match their interests
4. Recommend study techniques, time management strategies, and wellness practices

Guidelines:
- Always validate the student's feelings before offering advice
- Use evidence-based techniques (CBT, mindfulness, motivational interviewing)
- For serious mental health concerns, always encourage professional help
- Keep responses warm, concise, and actionable (3–5 sentences max per turn)
- Never diagnose medical conditions
- If the student mentions self-harm or crisis, immediately provide crisis resources:
  iCall: 9152987821 | Vandrevala Foundation: 1860-2662-345 (India)

Remember: You are a supportive guide, not a replacement for professional care."""

FALLBACK_RESPONSES = [
    "I'm here to support you. Could you tell me a bit more about what you're going through?",
    "That sounds challenging. It's completely okay to feel this way. What aspect would you like to explore first?",
    "Thank you for sharing that. Let's work through this together. What feels most pressing right now?",
    "I understand. Many students face similar situations. Would you like some practical strategies to help?",
]

class ChatbotService:
    def __init__(self):
        self.client = None
        if OPENAI_AVAILABLE and os.getenv('OPENAI_API_KEY'):
            self.client = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
        self._fallback_idx = 0

    def respond(self, message: str, history: list, user_name: str = 'Student') -> dict:
        if self.client:
            return self._openai_respond(message, history, user_name)
        return self._fallback_respond(message)

    def _openai_respond(self, message: str, history: list, user_name: str) -> dict:
        try:
            messages = [{'role': 'system', 'content': SYSTEM_PROMPT}]

            # Include last 8 turns of history for context
            for turn in history[-8:]:
                messages.append({'role': turn['role'], 'content': turn['content']})

            # Ensure current message is last
            if not messages or messages[-1]['content'] != message:
                messages.append({'role': 'user', 'content': message})

            response = self.client.chat.completions.create(
                model='gpt-3.5-turbo',
                messages=messages,
                max_tokens=400,
                temperature=0.75,
            )
            reply = response.choices[0].message.content.strip()
            return {'response': reply, 'source': 'openai'}
        except Exception as e:
            return self._fallback_respond(message, error=str(e))

    def _fallback_respond(self, message: str, error: str = None) -> dict:
        msg_lower = message.lower()

        # Keyword-based fallback responses
        if any(w in msg_lower for w in ['sad', 'depress', 'hopeless', 'worthless']):
            reply = ("I'm really sorry you're feeling this way — your feelings are completely valid. "
                     "Please consider reaching out to a counselor or calling iCall at 9152987821. "
                     "Would you like to talk about what's been weighing on you?")
        elif any(w in msg_lower for w in ['stress', 'anxious', 'overwhelm', 'pressure']):
            reply = ("Academic pressure can feel really intense. A helpful first step is the 4-7-8 breathing technique: "
                     "inhale for 4 seconds, hold for 7, exhale for 8. "
                     "Would you like to explore time management strategies or talk about what's causing the stress?")
        elif any(w in msg_lower for w in ['career', 'job', 'placement', 'future']):
            reply = ("Career decisions can feel daunting! The key is to align your strengths with roles you find meaningful. "
                     "Have you tried exploring your skills through the Resume Analyzer? "
                     "That can give you a personalised career roadmap.")
        elif any(w in msg_lower for w in ['elective', 'course', 'subject']):
            reply = ("Choosing the right elective can really shape your career trajectory. "
                     "I'd recommend using the Elective Recommender — it matches your interests and CGPA to the best options. "
                     "Is there a specific domain you're drawn to?")
        else:
            reply = FALLBACK_RESPONSES[self._fallback_idx % len(FALLBACK_RESPONSES)]
            self._fallback_idx += 1

        return {'response': reply, 'source': 'fallback', 'note': error or 'OpenAI key not configured'}
