const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ChatSession = require('../models/ChatSession');
const { predict } = require('../services/flaskProxy');

// POST /api/chat/session - Create new chat session
router.post('/session', protect, async (req, res, next) => {
  try {
    const session = await ChatSession.create({
      userId: req.user._id,
      title: req.body.title || 'New Session',
      messages: [],
    });
    res.status(201).json({ success: true, data: session });
  } catch (err) { next(err); }
});

// GET /api/chat/sessions - Get all sessions for user
router.get('/sessions', protect, async (req, res, next) => {
  try {
    const sessions = await ChatSession.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .select('title createdAt updatedAt messages')
      .lean();

    const sessionsWithPreview = sessions.map(s => ({
      ...s,
      preview: s.messages.length > 0 ? s.messages[s.messages.length - 1].content.slice(0, 80) : '',
      messageCount: s.messages.length,
    }));

    res.json({ success: true, data: sessionsWithPreview });
  } catch (err) { next(err); }
});

// GET /api/chat/session/:id - Get a single session with messages
router.get('/session/:id', protect, async (req, res, next) => {
  try {
    const session = await ChatSession.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json({ success: true, data: session });
  } catch (err) { next(err); }
});

// POST /api/chat/message - Send a message and get AI response
router.post('/message', protect, async (req, res, next) => {
  try {
    const { sessionId, message } = req.body;
    if (!sessionId || !message) {
      return res.status(400).json({ message: 'sessionId and message are required' });
    }

    const session = await ChatSession.findOne({ _id: sessionId, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Add user message
    session.messages.push({ role: 'user', content: message });

    // Build conversation history for context
    const history = session.messages.slice(-10).map(m => ({
      role: m.role,
      content: m.content,
    }));

    // Get AI response from Flask
    const mlResult = await predict('/chat/message', {
      message,
      history,
      userId: req.user._id.toString(),
      userName: req.user.name,
    });

    // Add assistant message
    session.messages.push({ role: 'assistant', content: mlResult.response });

    // Auto-title if first exchange
    if (session.messages.length === 2) {
      session.title = message.slice(0, 50) + (message.length > 50 ? '...' : '');
    }

    await session.save();

    res.json({
      success: true,
      data: {
        response: mlResult.response,
        sessionId: session._id,
        messageCount: session.messages.length,
      },
    });
  } catch (err) { next(err); }
});

// DELETE /api/chat/session/:id - Delete a session
router.delete('/session/:id', protect, async (req, res, next) => {
  try {
    await ChatSession.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ success: true, message: 'Session deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
