import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSuccess = (credentialResponse: any) => {
    const credential = credentialResponse.credential;
    const payload = JSON.parse(atob(credential.split('.')[1]));
    
    const user = {
      name: payload.name,
      email: payload.email,
      picture: payload.picture,
    };

    login(user);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary">
      <div className="bg-accent p-8 rounded-lg shadow-xl max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">ReachInbox</h1>
          <p className="text-gray-400">Email Scheduler</p>
        </div>
        
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => {
              console.error('Login failed');
            }}
          />
        </div>
      </div>
    </div>
  );
};
