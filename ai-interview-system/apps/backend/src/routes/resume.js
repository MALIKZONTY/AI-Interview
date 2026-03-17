/**
 * Resume upload - multipart. File storage and parsing can be added later.
 * TODO: persist file; send to Python ML service for extraction/parsing later.
 */

export async function resumeRoutes(fastify) {
  fastify.post('/resume/upload', async (request, reply) => {
    const data = await request.file();
    if (data) {
      // Consume stream so request completes (no file written for now)
      for await (const _ of data.file) {
        // discard
      }
    }
    return reply.send({ status: 'uploaded' });
  });
}
