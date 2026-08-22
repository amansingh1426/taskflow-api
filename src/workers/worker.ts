import { Worker } from 'bullmq';
import { NOTIFICATION_QUEUE, DEAD_LETTER_QUEUE, AssignmentEmailJob, deadLetterQueue } from '../queues/notificationQueue';
import { redis } from '../queues/redis';
import { prisma } from '../utils/prisma';

const worker = new Worker<AssignmentEmailJob>(NOTIFICATION_QUEUE, async (job) => {
  await prisma.notificationJob.update({ where: { id: job.data.notificationJobId }, data: { status: 'active', attempts: job.attemptsMade + 1 } });
  // Mock email delivery. In production this function can call SES/SendGrid/etc.
  console.log(`[mock-email] To: ${job.data.email} | Subject: Task assigned | Task: ${job.data.taskTitle}`);
  if (job.data.email.includes('fail-test')) throw new Error('Simulated email provider failure');
  await prisma.notificationJob.update({ where: { id: job.data.notificationJobId }, data: { status: 'completed', attempts: job.attemptsMade + 1, lastError: null } });
}, { connection: redis, concurrency: 10, limiter: { max: 50, duration: 60_000 } });

worker.on('failed', async (job, error) => {
  if (!job) return;
  const exhausted = job.attemptsMade >= (job.opts.attempts ?? 3);
  await prisma.notificationJob.update({
    where: { id: job.data.notificationJobId },
    data: { status: exhausted ? 'failed' : 'active', attempts: job.attemptsMade, lastError: error.message }
  });
  if (exhausted) {
    await deadLetterQueue.add('failed-email', job.data, { jobId: `dlq-${job.id}` });
    console.error(`[dead-letter] job=${job.id} reason=${error.message}`);
  }
});
worker.on('completed', (job) => console.log(`[worker] completed job=${job.id}`));
worker.on('error', (error) => console.error('[worker] error', error));

async function shutdown() {
  await worker.close();
  await prisma.$disconnect();
  await redis.quit();
  process.exit(0);
}
process.on('SIGTERM', () => void shutdown());
process.on('SIGINT', () => void shutdown());
console.log(`TaskFlow worker listening on queue ${NOTIFICATION_QUEUE}`);
