import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getInterviewResult } from '../api';

export default function ResultPage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const hasInterview = localStorage.getItem('interviewCompleted') === 'true';
    if (!hasInterview) {
      setBlocked(true);
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function fetchResult() {
      try {
        const data = await getInterviewResult();
        if (!cancelled) setResult(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load results');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchResult();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600">Loading results...</p>
      </div>
    );
  }

  if (blocked) {
    return (
      <div className="bg-white rounded-lg shadow p-6 max-w-lg">
        <h2 className="text-xl font-semibold text-gray-800 mb-2">
          Complete an interview first
        </h2>
        <p className="text-gray-600 mb-4 text-sm">
          Results are only available after you have finished at least one interview.
        </p>
        <Link
          to="/"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
        >
          Go to Dashboard
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6 max-w-lg">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  const scores = [
    { label: 'Technical Score', value: result.technicalScore, key: 'technical' },
    { label: 'Communication Score', value: result.communicationScore, key: 'communication' },
    { label: 'Confidence Score', value: result.confidenceScore, key: 'confidence' },
    { label: 'Overall Score', value: result.overallScore, key: 'overall' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Interview Results</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {scores.map(({ label, value, key }) => (
          <div key={key} className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">{label}</p>
            <p className="text-2xl font-bold text-indigo-600">{value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Strengths</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-1">
            {(result.strengths || []).map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Improvements</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-1">
            {(result.improvements || []).map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
