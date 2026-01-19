import { Worker, Job } from 'bullmq';
import { connection } from './queue/emailQueue';
import { config } from './config';
import { emailService } from './services/emailService';
import { rateLimiter } from './services/rateLimiter';
import { query, initDatabase } from './db';

interface EmailJobData {
  emailId: number;
  recipient: string;
  subject: string;
  body: string;
  sender: string;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const processEmail = async (job: Job<EmailJobData>) => {
  const { emailId, recipient, subject, body, sender } = job.data;

  console.log(`Processing email job ${job.id} for ${recipient}`);

  const canSend = await rateLimiter.canSendEmail(sender);

  if (!canSend) {
    const nextSlot = await rateLimiter.getNextAvailableSlot(sender);
    const delayMs = nextSlot.getTime() - Date.now();
    
    console.log(`Rate limit reached for ${sender}. Rescheduling to next hour.`);
    
    await query(
      `UPDATE emails SET scheduled_at = $1 WHERE id = $2`,
      [nextSlot, emailId]
    );

    throw new Error(`Rate limit reached. Rescheduled to ${nextSlot.toISOString()}`);
  }

  await sleep(config.worker.minDelayBetweenEmails);

  try {
    const info = await emailService.sendEmail({
      from: sender,
      to: recipient,
      subject,
      body,
    });

    await rateLimiter.incrementEmailCount(sender);

    await query(
      `UPDATE emails SET status = $1, sent_at = NOW(), updated_at = NOW() WHERE id = $2`,
      ['sent', emailId]
    );

    console.log(`Email sent successfully to ${recipient}. MessageID: ${info.messageId}`);
    
    return { success: true, messageId: info.messageId };
  } catch (error: any) {
    console.error(`Failed to send email to ${recipient}:`, error.message);

    await query(
      `UPDATE emails SET status = $1, error_message = $2, updated_at = NOW() WHERE id = $3`,
      ['failed', error.message, emailId]
    );

    throw error;
  }
};

const startWorker = async () => {
  await initDatabase();

  const worker = new Worker('email-scheduler', processEmail, {
    connection,
    concurrency: config.worker.concurrency,
    limiter: {
      max: config.worker.maxEmailsPerHour,
      duration: 3600000,
    },
  });

  worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    console.log(`Job ${job?.id} failed with error: ${err.message}`);
  });

  worker.on('error', (err) => {
    console.error('Worker error:', err);
  });

  console.log(`Worker started with concurrency: ${config.worker.concurrency}`);
  console.log(`Rate limit: ${config.worker.maxEmailsPerHour} emails/hour`);
  console.log(`Min delay between emails: ${config.worker.minDelayBetweenEmails}ms`);
};

startWorker().catch(console.error);
