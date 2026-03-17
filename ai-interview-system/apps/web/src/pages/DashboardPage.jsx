import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const hasResume = typeof window !== 'undefined'
    ? localStorage.getItem('resumeUploaded') === 'true'
    : false;
  const hasInterview = typeof window !== 'undefined'
    ? localStorage.getItem('interviewCompleted') === 'true'
    : false;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          to="/resume"
          className="flex-1 p-6 bg-white rounded-lg shadow hover:shadow-md border border-gray-200 hover:border-indigo-300 transition"
        >
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Upload Resume</h2>
          <p className="text-gray-600 text-sm">
            Upload your resume (PDF) or job description to begin.
          </p>
        </Link>

        {hasResume ? (
          <Link
            to="/interview"
            className="flex-1 p-6 bg-white rounded-lg shadow hover:shadow-md border border-gray-200 hover:border-indigo-300 transition cursor-pointer"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Start Interview</h2>
            <p className="text-gray-600 text-sm">
              Begin the interview and answer questions one by one.
            </p>
          </Link>
        ) : (
          <div className="flex-1 p-6 rounded-lg shadow border bg-gray-100 border-gray-200 cursor-not-allowed">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Start Interview</h2>
            <p className="text-gray-600 text-sm">
              Upload your resume/JD first to unlock the interview.
            </p>
          </div>
        )}

        {hasInterview ? (
          <Link
            to="/result"
            className="flex-1 p-6 bg-white rounded-lg shadow hover:shadow-md border border-gray-200 hover:border-indigo-300 transition"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-2">View Results</h2>
            <p className="text-gray-600 text-sm">See your evaluation scores and feedback.</p>
          </Link>
        ) : (
          <div className="flex-1 p-6 rounded-lg shadow border bg-gray-100 border-gray-200 cursor-not-allowed">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">View Results</h2>
            <p className="text-gray-600 text-sm">
              Complete an interview to unlock your results.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

