import { emailQueue } from '../queue/emailQueue';
import { query } from '../db';
import { config } from '../config';

export interface ScheduleEmailData {
  recipient: string;
  subject: string;
  body: string;
  scheduledAt: Date;
  sender: string;
}

export class SchedulerService {
  async scheduleEmail(data: ScheduleEmailData): Promise<string> {
    const delay = data.scheduledAt.getTime() - Date.now();
    
    const result = await query(
      `INSERT INTO emails (recipient, subject, body, scheduled_at, sender, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [data.recipient, data.subject, data.body, data.scheduledAt, data.sender, 'scheduled']
    );

    const emailId = result.rows[0].id;

    const job = await emailQueue.add(
      'send-email',
      {
        emailId,
        recipient: data.recipient,
        subject: data.subject,
        body: data.body,
        sender: data.sender,
      },
      {
        delay: Math.max(0, delay),
        jobId: `email-${emailId}`,
      }
    );

    await query(
      `UPDATE emails SET job_id = $1 WHERE id = $2`,
      [job.id, emailId]
    );

    return job.id || '';
  }

  async scheduleBulkEmails(
    recipients: string[],
    subject: string,
    body: string,
    startTime: Date,
    delayBetweenEmails: number,
    sender: string
  ): Promise<number> {
    let currentDelay = startTime.getTime() - Date.now();
    let scheduled = 0;

    for (const recipient of recipients) {
      const scheduledAt = new Date(Date.now() + currentDelay);
      
      await this.scheduleEmail({
        recipient,
        subject,
        body,
        scheduledAt,
        sender,
      });

      scheduled++;
      currentDelay += delayBetweenEmails;
    }

    return scheduled;
  }

  async getScheduledEmails(): Promise<any[]> {
    const result = await query(
      `SELECT * FROM emails WHERE status = 'scheduled' ORDER BY scheduled_at ASC`
    );
    return result.rows;
  }

  async getSentEmails(): Promise<any[]> {
    const result = await query(
      `SELECT * FROM emails WHERE status IN ('sent', 'failed') ORDER BY sent_at DESC`
    );
    return result.rows;
  }
}

export const schedulerService = new SchedulerService();
