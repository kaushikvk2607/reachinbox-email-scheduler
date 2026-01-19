import axios from 'axios';
import { Email, ScheduleEmailRequest } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
});

export const scheduleBulkEmails = async (data: ScheduleEmailRequest) => {
  const formData = new FormData();
  formData.append('subject', data.subject);
  formData.append('body', data.body);
  formData.append('startTime', data.startTime);
  formData.append('delayBetweenEmails', data.delayBetweenEmails.toString());
  formData.append('sender', data.sender);
  formData.append('file', data.file);

  const response = await api.post('/emails/schedule/bulk', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const getScheduledEmails = async (): Promise<Email[]> => {
  const response = await api.get('/emails/scheduled');
  return response.data.emails;
};

export const getSentEmails = async (): Promise<Email[]> => {
  const response = await api.get('/emails/sent');
  return response.data.emails;
};
