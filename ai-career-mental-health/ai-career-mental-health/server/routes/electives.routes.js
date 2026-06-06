const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Elective, Recommendation } = require('../models/Elective');
const { predict } = require('../services/flaskProxy');

// POST /api/electives/recommend - Get personalized elective recommendations
router.post('/recommend', protect, async (req, res, next) => {
  try {
    const { interests, cgpa, completedCourses } = req.body;

    // Get all available electives for ML to rank
    const allElectives = await Elective.find({});

    const mlResult = await predict('/predict/electives', {
      interests,
      cgpa,
      completedCourses: completedCourses || [],
      electives: allElectives.map(e => ({
        id: e._id.toString(),
        title: e.title,
        tags: e.tags,
        department: e.department,
        credits: e.credits,
        avgRating: e.avgRating,
      })),
    });

    // Save recommendation
    const rec = await Recommendation.create({
      userId: req.user._id,
      interests,
      cgpa,
      completedCourses,
      recommendations: mlResult.recommendations.map(r => ({
        electiveId: r.id,
        matchScore: r.matchScore,
        reason: r.reason,
      })),
    });

    // Populate elective details
    const populated = await Recommendation.findById(rec._id)
      .populate('recommendations.electiveId');

    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
});

// GET /api/electives - List all electives
router.get('/', protect, async (req, res, next) => {
  try {
    const { dept, search } = req.query;
    const filter = {};
    if (dept) filter.department = dept;
    if (search) filter.$text = { $search: search };

    const electives = await Elective.find(filter).sort({ avgRating: -1 });
    res.json({ success: true, data: electives });
  } catch (err) { next(err); }
});

// GET /api/electives/history - Get user's recommendation history
router.get('/history', protect, async (req, res, next) => {
  try {
    const history = await Recommendation.find({ userId: req.user._id })
      .populate('recommendations.electiveId')
      .sort({ createdAt: -1 })
      .limit(5);
    res.json({ success: true, data: history });
  } catch (err) { next(err); }
});

module.exports = router;
