import { Email } from '../types';
import { EmptyState } from './EmptyState';
import { Loading } from './Loading';

interface SentEmailsTableProps {
  emails: Email[];
  loading: boolean;
}

export const SentEmailsTable = ({ emails, loading }: SentEmailsTableProps) => {
  if (loading) return <Loading />;
  if (emails.length === 0) return <EmptyState message="No sent emails" />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-700">
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Recipient</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Subject</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Sent Time</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {emails.map((email) => (
            <tr key={email.id} className="border-b border-gray-800 hover:bg-gray-800">
              <td className="py-3 px-4 text-white">{email.recipient}</td>
              <td className="py-3 px-4 text-white">{email.subject}</td>
              <td className="py-3 px-4 text-gray-300">
                {email.sent_at ? new Date(email.sent_at).toLocaleString() : 'N/A'}
              </td>
              <td className="py-3 px-4">
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    email.status === 'sent'
                      ? 'bg-green-600 text-green-100'
                      : 'bg-red-600 text-red-100'
                  }`}
                >
                  {email.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
