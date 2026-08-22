import { Queue } from 'bullmq';
import { redis } from './redis';

export const NOTIFICATION_QUEUE = 'taskflow-email-notifications';
export const DEAD_LETTER_QUEUE = 'taskflow-email-dead-letter';

export interface AssignmentEmailJob {
  notificationJobId: string;
  assignmentId: string;
  taskId: string;
  userId: string;
  email: string;
  name: string;
  taskTitle: string;
}

export const notificationQueue = new Queue<AssignmentEmailJob>(NOTIFICATION_QUEUE, {
  connection: redis,
  defaultJobOptions: {
    attempts: 4,
    backoff: { type: 'exponential', delay: 1000 },
    removeOnComplete: { age: 86_400, count: 1000 },
    removeOnFail: false
  }
});

export const deadLetterQueue = new Queue<AssignmentEmailJob>(DEAD_LETTER_QUEUE, { connection: redis, defaultJobOptions: { removeOnComplete: { age: 604800, count: 1000 } } });
