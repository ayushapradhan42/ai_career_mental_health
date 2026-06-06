const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  originalName: String,
  filePath: String,
  skills: [String],
  experience: [{ title: String, company: String, duration: String }],
  education: [{ degree: String, institution: String, year: Number }],
  suggestedCareers: [{
    title: String,
    matchScore: Number,
    description: String,
    requiredSkills: [String],
  }],
  rawText: String,
}, { timestamps: true });

module.exports = mongoose.model('Resume', ResumeSchema);
