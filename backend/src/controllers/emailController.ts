import { Request, Response } from 'express';
import { schedulerService } from '../services/schedulerService';
import { parse } from 'csv-parse/sync';

export const scheduleEmail = async (req: Request, res: Response) => {
  try {
    const { recipient, subject, body, scheduledAt, sender } = req.body;

    if (!recipient || !subject || !body || !scheduledAt || !sender) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const jobId = await schedulerService.scheduleEmail({
      recipient,
      subject,
      body,
      scheduledAt: new Date(scheduledAt),
      sender,
    });

    res.json({ success: true, jobId });
  } catch (error: any) {
    console.error('Error scheduling email:', error);
    res.status(500).json({ error: error.message });
  }
};

export const scheduleBulkEmails = async (req: Request, res: Response) => {
  try {
    const { subject, body, startTime, delayBetweenEmails, sender } = req.body;
    const file = req.file;

    if (!subject || !body || !startTime || !sender || !file) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const fileContent = file.buffer.toString('utf-8');
    const records = parse(fileContent, {
      skip_empty_lines: true,
      trim: true,
    });

    const recipients: string[] = [];
    
    for (const record of records) {
      const email = Array.isArray(record) ? record[0] : record;
      if (email && email.includes('@')) {
        recipients.push(email.trim());
      }
    }

    if (recipients.length === 0) {
      return res.status(400).json({ error: 'No valid email addresses found' });
    }

    const scheduled = await schedulerService.scheduleBulkEmails(
      recipients,
      subject,
      body,
      new Date(startTime),
      parseInt(delayBetweenEmails) || 2000,
      sender
    );

    res.json({ 
      success: true, 
      scheduled,
      recipients: recipients.length 
    });
  } catch (error: any) {
    console.error('Error scheduling bulk emails:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getScheduledEmails = async (req: Request, res: Response) => {
  try {
    const emails = await schedulerService.getScheduledEmails();
    res.json({ success: true, emails });
  } catch (error: any) {
    console.error('Error fetching scheduled emails:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getSentEmails = async (req: Request, res: Response) => {
  try {
    const emails = await schedulerService.getSentEmails();
    res.json({ success: true, emails });
  } catch (error: any) {
    console.error('Error fetching sent emails:', error);
    res.status(500).json({ error: error.message });
  }
};
