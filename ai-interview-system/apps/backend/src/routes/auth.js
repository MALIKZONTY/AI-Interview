/**
 * Auth routes - dummy implementation. JWT will be added later.
 */

const dummyUser = {
  id: '1',
  name: 'Demo User',
  email: 'demo@test.com',
};

export async function authRoutes(fastify) {
  fastify.post('/auth/register', async (request, reply) => {
    // TODO: validate body, hash password, insert into users table
    return reply.send({
      token: 'demo-token',
      user: dummyUser,
    });
  });

  fastify.post('/auth/login', async (request, reply) => {
    // TODO: validate credentials, issue JWT
    return reply.send({
      token: 'demo-token',
      user: dummyUser,
    });
  });

  fastify.get('/auth/me', async (request, reply) => {
    // TODO: verify JWT and load user from DB
    return reply.send(dummyUser);
  });
}
