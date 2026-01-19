import { useAuth } from '../context/AuthContext';

export const Header = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="bg-accent border-b border-gray-700 px-6 py-4">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-white">ReachInbox Email Scheduler</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <img
              src={user.picture}
              alt={user.name}
              className="w-10 h-10 rounded-full"
            />
            <div className="text-sm">
              <div className="font-medium text-white">{user.name}</div>
              <div className="text-gray-400">{user.email}</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white text-sm"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};
