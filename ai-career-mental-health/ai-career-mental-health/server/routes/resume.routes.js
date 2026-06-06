const express = require('express');
const router = express.Router();
const fs = require('fs');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const Resume = require('../models/Resume');
const { predict } = require('../services/flaskProxy');

// POST /api/resume/upload - Upload and analyze resume
router.post('/upload', protect, upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please upload a resume file' });

    const fileContent = fs.readFileSync(req.file.path, { encoding: 'base64' });

    // Call Flask for NLP analysis
    const mlResult = await predict('/predict/resume', {
      filename: req.file.originalname,
      content: fileContent,
      mimetype: req.file.mimetype,
    });

    // Save to DB
    const resume = await Resume.create({
      userId: req.user._id,
      originalName: req.file.originalname,
      filePath: req.file.path,
      skills: mlResult.skills || [],
      experience: mlResult.experience || [],
      education: mlResult.education || [],
      suggestedCareers: mlResult.suggestedCareers || [],
      rawText: mlResult.rawText || '',
    });

    res.status(201).json({ success: true, data: resume });
  } catch (err) { next(err); }
});

// GET /api/resume - Get user's resume history
router.get('/', protect, async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: resumes });
  } catch (err) { next(err); }
});

// GET /api/resume/:id - Get single resume analysis
router.get('/:id', protect, async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json({ success: true, data: resume });
  } catch (err) { next(err); }
});

module.exports = router;
