const mongoose = require('mongoose');

const AssessmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['depression', 'stress'], required: true },
  responses: [{ question: String, answer: Number }],
  score: { type: Number },
  riskLevel: { type: String, enum: ['low', 'moderate', 'high'] },
  recommendation: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Assessment', AssessmentSchema);
