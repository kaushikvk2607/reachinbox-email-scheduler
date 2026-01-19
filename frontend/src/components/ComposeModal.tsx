import { useState } from 'react';
import { Modal } from './Modal';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Button } from './Button';
import { useAuth } from '../context/AuthContext';
import { scheduleBulkEmails } from '../services/api';

interface ComposeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ComposeModal = ({ isOpen, onClose, onSuccess }: ComposeModalProps) => {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [startTime, setStartTime] = useState('');
  const [delayBetweenEmails, setDelayBetweenEmails] = useState('2000');
  const [loading, setLoading] = useState(false);
  const [emailCount, setEmailCount] = useState(0);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      
      const text = await selectedFile.text();
      const lines = text.split('\n').filter(line => line.trim() && line.includes('@'));
      setEmailCount(lines.length);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file || !user) return;

    setLoading(true);
    try {
      await scheduleBulkEmails({
        subject,
        body,
        startTime,
        delayBetweenEmails: parseInt(delayBetweenEmails),
        sender: user.email,
        file,
      });

      setSubject('');
      setBody('');
      setFile(null);
      setStartTime('');
      setDelayBetweenEmails('2000');
      setEmailCount(0);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error scheduling emails:', error);
      alert('Failed to schedule emails');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Compose New Email">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Enter email subject"
          required
        />

        <Textarea
          label="Body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Enter email body"
          rows={6}
          required
        />

        <div>
          <label className="text-sm font-medium text-gray-300 block mb-2">
            Upload Recipients (CSV/TXT)
          </label>
          <input
            type="file"
            accept=".csv,.txt"
            onChange={handleFileChange}
            className="bg-accent border border-gray-700 rounded-lg px-4 py-2 text-white w-full"
            required
          />
          {emailCount > 0 && (
            <p className="text-sm text-primary mt-2">
              {emailCount} email addresses detected
            </p>
          )}
        </div>

        <Input
          label="Start Time"
          type="datetime-local"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          required
        />

        <Input
          label="Delay Between Emails (ms)"
          type="number"
          value={delayBetweenEmails}
          onChange={(e) => setDelayBetweenEmails(e.target.value)}
          min="1000"
          required
        />

        <div className="flex gap-3 pt-4">
          <Button type="submit" disabled={loading}>
            {loading ? 'Scheduling...' : 'Schedule Emails'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
};
