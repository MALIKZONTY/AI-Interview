import { v4 as uuidv4 } from 'uuid';

/**
 * In-memory store for interview answers. Replace with DB when ready.
 * TODO: call Python ML service later for scoring.
 */
const interviewAnswers = new Map();

const STATIC_QUESTIONS = [
  'Tell me about yourself',
  'Explain your experience with React',
  'What is REST API?',
  'Describe a challenging bug you fixed.',
  'How do you manage state in React applications?',
  'Explain the difference between REST and GraphQL.',
  'How do you ensure performance in a React app?',
  'Describe a time you worked in a team.',
  'How do you handle deadline pressure?',
  'Where do you see yourself in three years?',
];

export async function interviewRoutes(fastify) {
  fastify.post('/interview/start', async (request, reply) => {
    const interviewId = uuidv4();
    interviewAnswers.set(interviewId, []);
    return reply.send({
      interviewId,
      // Limit to 10 questions for now.
      questions: [...STATIC_QUESTIONS].slice(0, 10),
    });
  });

  fastify.post('/interview/answer', async (request, reply) => {
    const { interviewId, questionIndex, answer } = request.body || {};
    if (interviewId == null || questionIndex == null || answer == null) {
      return reply.code(400).send({ error: 'interviewId, questionIndex, and answer are required' });
    }
    let answers = interviewAnswers.get(interviewId);
    if (!answers) {
      answers = [];
      interviewAnswers.set(interviewId, answers);
    }
    answers[questionIndex] = answer;
    return reply.send({ status: 'saved' });
  });

  fastify.get('/interview/result', async (request, reply) => {
    // TODO: call Python ML service later to compute scores from stored answers
    const dummyResult = {
      technicalScore: 78,
      communicationScore: 82,
      confidenceScore: 70,
      overallScore: 76,
      strengths: [
        'Clear communication',
        'Good technical explanation',
      ],
      improvements: [
        'Reduce filler words',
        'Improve confidence',
      ],
    };
    return reply.send(dummyResult);
  });
}
