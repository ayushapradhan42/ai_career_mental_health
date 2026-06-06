const mongoose = require('mongoose');

const ElectiveSchema = new mongoose.Schema({
  title: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  credits: { type: Number, required: true },
  tags: [String],
  description: { type: String },
  prerequisites: [String],
  avgRating: { type: Number, default: 0 },
  enrollmentCount: { type: Number, default: 0 },
}, { timestamps: true });

const RecommendationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  interests: [String],
  cgpa: Number,
  completedCourses: [String],
  recommendations: [{
    electiveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Elective' },
    matchScore: Number,
    reason: String,
  }],
}, { timestamps: true });

module.exports = {
  Elective: mongoose.model('Elective', ElectiveSchema),
  Recommendation: mongoose.model('Recommendation', RecommendationSchema),
};
