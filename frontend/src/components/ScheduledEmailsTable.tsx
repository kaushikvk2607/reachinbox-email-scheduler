import { Email } from '../types';
import { EmptyState } from './EmptyState';
import { Loading } from './Loading';

interface ScheduledEmailsTableProps {
  emails: Email[];
  loading: boolean;
}

export const ScheduledEmailsTable = ({ emails, loading }: ScheduledEmailsTableProps) => {
  if (loading) return <Loading />;
  if (emails.length === 0) return <EmptyState message="No scheduled emails" />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-700">
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Recipient</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Subject</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Scheduled Time</th>
            <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {emails.map((email) => (
            <tr key={email.id} className="border-b border-gray-800 hover:bg-gray-800">
              <td className="py-3 px-4 text-white">{email.recipient}</td>
              <td className="py-3 px-4 text-white">{email.subject}</td>
              <td className="py-3 px-4 text-gray-300">
                {new Date(email.scheduled_at).toLocaleString()}
              </td>
              <td className="py-3 px-4">
                <span className="px-3 py-1 bg-yellow-600 text-yellow-100 rounded-full text-sm">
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
