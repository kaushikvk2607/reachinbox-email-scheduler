export interface User {
  name: string;
  email: string;
  picture: string;
}

export interface Email {
  id: number;
  recipient: string;
  subject: string;
  body: string;
  scheduled_at: string;
  status: string;
  sent_at?: string;
  error_message?: string;
  sender?: string;
}

export interface ScheduleEmailRequest {
  subject: string;
  body: string;
  startTime: string;
  delayBetweenEmails: number;
  sender: string;
  file: File;
}
