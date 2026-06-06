const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Assessment = require('../models/Assessment');
const { predict } = require('../services/flaskProxy');

// POST /api/mental/assess - Submit assessment answers
router.post('/assess', protect, async (req, res, next) => {
  try {
    const { type, responses } = req.body;
    if (!type || !responses || !Array.isArray(responses)) {
      return res.status(400).json({ message: 'Type and responses are required' });
    }

    // Call Flask ML service
    const mlResult = await predict('/predict/depression', {
      responses: responses.map(r => r.answer),
      type,
    });

    // Save to DB
    const assessment = await Assessment.create({
      userId: req.user._id,
      type,
      responses,
      score: mlResult.score,
      riskLevel: mlResult.riskLevel,
      recommendation: mlResult.recommendation,
    });

    res.status(201).json({ success: true, data: assessment });
  } catch (err) { next(err); }
});

// GET /api/mental/history - Get user's assessment history
router.get('/history', protect, async (req, res, next) => {
  try {
    const assessments = await Assessment.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, data: assessments });
  } catch (err) { next(err); }
});

// GET /api/mental/questions/:type - Get survey questions
router.get('/questions/:type', protect, (req, res) => {
  const { type } = req.params;

  const depressionQuestions = [
    { id: 1, question: 'Little interest or pleasure in doing things?', scale: '0-3' },
    { id: 2, question: 'Feeling down, depressed, or hopeless?', scale: '0-3' },
    { id: 3, question: 'Trouble falling or staying asleep, or sleeping too much?', scale: '0-3' },
    { id: 4, question: 'Feeling tired or having little energy?', scale: '0-3' },
    { id: 5, question: 'Poor appetite or overeating?', scale: '0-3' },
    { id: 6, question: 'Feeling bad about yourself?', scale: '0-3' },
    { id: 7, question: 'Trouble concentrating on things?', scale: '0-3' },
    { id: 8, question: 'Moving or speaking slowly — or being fidgety/restless?', scale: '0-3' },
    { id: 9, question: 'Thoughts that you would be better off dead?', scale: '0-3' },
  ];

  const stressQuestions = [
    { id: 1, question: 'How often have you felt unable to control important things?', scale: '0-4' },
    { id: 2, question: 'How often have you felt nervous and stressed?', scale: '0-4' },
    { id: 3, question: 'How often have you felt confident about handling problems?', scale: '0-4' },
    { id: 4, question: 'How often have you felt difficulties piling up so high you could not overcome?', scale: '0-4' },
    { id: 5, question: 'How often have you felt angered because of things outside your control?', scale: '0-4' },
    { id: 6, question: 'How often have you been upset because of an unexpected problem?', scale: '0-4' },
    { id: 7, question: 'How often have you felt on top of things?', scale: '0-4' },
    { id: 8, question: 'How often have you been able to control irritations in your life?', scale: '0-4' },
    { id: 9, question: 'How often have you felt things were going your way?', scale: '0-4' },
    { id: 10, question: 'How often have you felt you were on top of your studies?', scale: '0-4' },
  ];

  const questions = type === 'depression' ? depressionQuestions : stressQuestions;
  res.json({ success: true, data: { type, questions } });
});

module.exports = router;
