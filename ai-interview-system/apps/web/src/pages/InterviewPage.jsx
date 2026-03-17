import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { startInterview, submitAnswer } from '../api';
import QuestionCard from '../components/QuestionCard';
import { useInterviewCapture } from '../hooks/useInterviewCapture';

const QUESTION_TIME_SECONDS = 60;

export default function InterviewPage() {
  const [interviewId, setInterviewId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [manualAnswer, setManualAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);
  const [blockedByNoResume, setBlockedByNoResume] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_SECONDS);

  const {
    videoRef,
    transcript,
    isRunning,
    error: mediaError,
    startCapture,
    stopCapture,
    setTranscript,
  } = useInterviewCapture();

  useEffect(() => {
    // Enforce sequential flow: resume/JD must be uploaded first.
    const hasResume = localStorage.getItem('resumeUploaded') === 'true';
    if (!hasResume) {
      setBlockedByNoResume(true);
    }
  }, []);

  const initInterview = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await startInterview();
      setInterviewId(data.interviewId);
      setQuestions((data.questions || []).slice(0, 10));
      setCurrentIndex(0);
      setFinished(false);
      setTimeLeft(QUESTION_TIME_SECONDS);
      setTranscript('');
      setManualAnswer('');
      setHasStarted(true);
    } catch (err) {
      setError(err.message || 'Failed to start interview');
    } finally {
      setLoading(false);
    }
  };

  const handleStartClick = async () => {
    await startCapture();
    await initInterview();
  };

  useEffect(() => {
    if (!hasStarted || finished || questions.length === 0) return;
    if (timeLeft <= 0) {
      // Auto-advance on timer expiry.
      handleNext(true);
      return;
    }
    const id = setTimeout(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, hasStarted, finished, questions.length]);

  const getCombinedAnswer = () => {
    if (transcript && manualAnswer) {
      return `${transcript}\n\n[Typed notes]\n${manualAnswer}`;
    }
    return transcript || manualAnswer;
  };

  const handleNext = async (autoFromTimer = false) => {
    if (!interviewId || questions.length === 0) return;
    const combined = getCombinedAnswer();
    if (!autoFromTimer && !combined.trim()) {
      setError('Please provide an answer before continuing.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await submitAnswer(interviewId, currentIndex, combined || '[no answer]');
      if (currentIndex + 1 >= questions.length) {
        // Mark interview as completed so the results step is unlocked.
        localStorage.setItem('interviewCompleted', 'true');
        setFinished(true);
        stopCapture();
      } else {
        setCurrentIndex((i) => i + 1);
        setTimeLeft(QUESTION_TIME_SECONDS);
        setTranscript('');
        setManualAnswer('');
      }
    } catch (err) {
      setError(err.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  if (blockedByNoResume) {
    return (
      <div className="bg-white rounded-lg shadow p-6 max-w-lg mx-auto">
        <h2 className="text-xl font-semibold text-gray-800 mb-2">
          Upload resume or job description first
        </h2>
        <p className="text-gray-600 mb-4 text-sm">
          To keep the interview flow sequential, please upload your resume or job
          description before starting the interview.
        </p>
        <Link
          to="/resume"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
        >
          Go to Resume Upload
        </Link>
      </div>
    );
  }

  if (!hasStarted) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Interview</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              Prepare for your interview
            </h2>
            <ul className="list-disc list-inside text-gray-700 space-y-1 text-sm mb-4">
              <li>Make sure your camera and microphone are connected.</li>
              <li>You will get up to 10 questions, one at a time.</li>
              <li>You have {QUESTION_TIME_SECONDS} seconds per question.</li>
              <li>Speak your answer clearly; you can also type notes.</li>
            </ul>
            {mediaError && (
              <p className="text-sm text-red-600 mb-2">{mediaError}</p>
            )}
            <button
              type="button"
              onClick={handleStartClick}
              disabled={loading}
              className="py-2 px-4 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Starting...' : 'Start Interview'}
            </button>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              Camera preview
            </h2>
            <div className="aspect-video bg-black rounded-md overflow-hidden flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            </div>
            {!isRunning && (
              <p className="text-xs text-gray-500 mt-2">
                Camera will activate when you start the interview.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="bg-white rounded-lg shadow p-6 max-w-lg mx-auto text-center">
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Interview complete</h2>
        <p className="text-gray-600 mb-4">
          A dummy score has been generated. You can view your detailed results on
          the Results page.
        </p>
        <Link to="/result" className="text-indigo-600 hover:underline">
          View Results
        </Link>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6 max-w-lg mx-auto">
        <p className="text-gray-600">No questions available.</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Interview</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <QuestionCard
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            total={questions.length}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-500">
                Time remaining:{' '}
                <span className="font-semibold text-indigo-600">
                  {minutes}:{seconds.toString().padStart(2, '0')}
                </span>
              </p>
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Live transcript (speech recognition)
              </label>
              <div className="min-h-[80px] max-h-40 overflow-y-auto rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800">
                {transcript || (
                  <span className="text-gray-400">
                    Your spoken answer will appear here...
                  </span>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Optional typed notes
              </label>
              <textarea
                value={manualAnswer}
                onChange={(e) => setManualAnswer(e.target.value)}
                placeholder="Add or correct details here..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
              />
            </div>
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => handleNext(false)}
                disabled={submitting}
                className="py-2 px-4 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {submitting ? 'Saving...' : isLast ? 'Finish' : 'Next'}
              </button>
            </div>
          </QuestionCard>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <h2 className="text-sm font-semibold text-gray-800 mb-2">
            Camera preview
          </h2>
          <div className="aspect-video bg-black rounded-md overflow-hidden flex items-center justify-center mb-2">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-xs text-gray-500">
            Your video is captured locally for now.
            {/* TODO: send video/audio stream or extracted features to Python ML service */}
          </p>
        </div>
      </div>
    </div>
  );
}

