export default function QuestionCard({ question, questionNumber, total, children }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
      <p className="text-sm text-gray-500 mb-2">
        Question {questionNumber} of {total}
      </p>
      <h2 className="text-xl font-semibold text-gray-800 mb-4">{question}</h2>
      {children}
    </div>
  );
}
