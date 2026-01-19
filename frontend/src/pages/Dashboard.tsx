import { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { ComposeModal } from '../components/ComposeModal';
import { ScheduledEmailsTable } from '../components/ScheduledEmailsTable';
import { SentEmailsTable } from '../components/SentEmailsTable';
import { getScheduledEmails, getSentEmails } from '../services/api';
import { Email } from '../types';

export const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<'scheduled' | 'sent'>('scheduled');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [scheduledEmails, setScheduledEmails] = useState<Email[]>([]);
  const [sentEmails, setSentEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchEmails = async () => {
    setLoading(true);
    try {
      const [scheduled, sent] = await Promise.all([
        getScheduledEmails(),
        getSentEmails(),
      ]);
      setScheduledEmails(scheduled);
      setSentEmails(sent);
    } catch (error) {
      console.error('Error fetching emails:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
    const interval = setInterval(fetchEmails, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-secondary">
      <Header />
      
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-white">Email Dashboard</h2>
          <Button onClick={() => setIsComposeOpen(true)}>
            Compose New Email
          </Button>
        </div>

        <div className="bg-accent rounded-lg p-6">
          <div className="flex gap-4 border-b border-gray-700 mb-6">
            <button
              onClick={() => setActiveTab('scheduled')}
              className={`pb-3 px-4 font-medium transition-colors ${
                activeTab === 'scheduled'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Scheduled Emails ({scheduledEmails.length})
            </button>
            <button
              onClick={() => setActiveTab('sent')}
              className={`pb-3 px-4 font-medium transition-colors ${
                activeTab === 'sent'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Sent Emails ({sentEmails.length})
            </button>
          </div>

          {activeTab === 'scheduled' ? (
            <ScheduledEmailsTable emails={scheduledEmails} loading={loading} />
          ) : (
            <SentEmailsTable emails={sentEmails} loading={loading} />
          )}
        </div>
      </div>

      <ComposeModal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onSuccess={fetchEmails}
      />
    </div>
  );
};
