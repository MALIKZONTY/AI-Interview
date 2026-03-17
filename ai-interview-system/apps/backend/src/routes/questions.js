/**
 * Static interview questions. ML-based question selection can be added later.
 */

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

export async function questionsRoutes(fastify) {
  fastify.get('/questions', async (request, reply) => {
    return reply.send(STATIC_QUESTIONS);
  });
}

