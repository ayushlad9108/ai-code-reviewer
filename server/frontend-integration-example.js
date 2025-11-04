// Frontend Integration Example
// Add this to your React component

import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Function to submit repository for review
export const submitRepoForReview = async (repoUrl) => {
  try {
    const response = await api.post('/review', { repoUrl });
    return response.data;
  } catch (error) {
    console.error('Error submitting repo for review:', error);
    throw error.response?.data || { error: 'Network error' };
  }
};

// Function to fetch all reviews
export const fetchAllReviews = async () => {
  try {
    const response = await api.get('/reviews');
    return response.data;
  } catch (error) {
    console.error('Error fetching reviews:', error);
    throw error.response?.data || { error: 'Network error' };
  }
};

// Function to fetch single review
export const fetchReviewById = async (reviewId) => {
  try {
    const response = await api.get(`/reviews/${reviewId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching review:', error);
    throw error.response?.data || { error: 'Network error' };
  }
};

// Example React component usage:
/*
import React, { useState } from 'react';
import { submitRepoForReview, fetchAllReviews } from './api';

const CodeReviewForm = () => {
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const review = await submitRepoForReview(repoUrl);
      setResult(review.data);
      console.log('Review created:', review);
    } catch (error) {
      console.error('Review failed:', error);
      alert('Failed to create review: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="url"
        value={repoUrl}
        onChange={(e) => setRepoUrl(e.target.value)}
        placeholder="https://github.com/user/repo"
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Analyzing...' : 'Review Code'}
      </button>
      
      {result && (
        <div>
          <h3>Review for {result.repoName}</h3>
          <pre>{result.feedback}</pre>
        </div>
      )}
    </form>
  );
};
*/