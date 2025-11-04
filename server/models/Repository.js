const mongoose = require('mongoose');

const repositorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  fullName: {
    type: String,
    required: true // e.g., "facebook/react"
  },
  url: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  language: {
    type: String,
    default: ''
  },
  stars: {
    type: Number,
    default: 0
  },
  forks: {
    type: Number,
    default: 0
  },
  isPrivate: {
    type: Boolean,
    default: false
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  },
  // GitHub specific data
  githubId: {
    type: Number,
    required: true
  },
  defaultBranch: {
    type: String,
    default: 'main'
  },
  lastCommitSha: {
    type: String,
    default: ''
  },
  lastCommitDate: {
    type: Date
  },
  // Review statistics
  reviewStats: {
    totalReviews: {
      type: Number,
      default: 0
    },
    averageScore: {
      type: Number,
      default: 0
    },
    lastReviewDate: {
      type: Date
    }
  },
  // Repository settings
  settings: {
    autoReview: {
      type: Boolean,
      default: false
    },
    reviewOnPush: {
      type: Boolean,
      default: false
    },
    notifyOnReview: {
      type: Boolean,
      default: true
    }
  },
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
repositorySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Repository', repositorySchema);