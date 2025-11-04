const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  repository: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Repository',
    required: true
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  },
  // Review content
  feedback: {
    type: String,
    required: true
  },
  score: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  // Detailed analysis
  analysis: {
    codeQuality: {
      score: { type: Number, min: 0, max: 100 },
      issues: [String],
      suggestions: [String]
    },
    security: {
      score: { type: Number, min: 0, max: 100 },
      vulnerabilities: [String],
      recommendations: [String]
    },
    performance: {
      score: { type: Number, min: 0, max: 100 },
      bottlenecks: [String],
      optimizations: [String]
    },
    maintainability: {
      score: { type: Number, min: 0, max: 100 },
      complexity: String,
      documentation: String
    }
  },
  // Review metadata
  reviewType: {
    type: String,
    enum: ['manual', 'automated', 'scheduled'],
    default: 'manual'
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'completed'
  },
  // GitHub integration
  commitSha: {
    type: String,
    default: ''
  },
  branch: {
    type: String,
    default: 'main'
  },
  filesAnalyzed: [{
    path: String,
    language: String,
    linesOfCode: Number,
    issues: Number
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
reviewSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Review', reviewSchema);