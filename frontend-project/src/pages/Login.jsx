import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Boxes, LogIn, User, Lock, Shield, ArrowRight, Mail } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import API from '../api/api';

export default function Login() {
  const [loginInput, setLoginInput] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [inputType, setInputType] = useState('username');
  const navigate = useNavigate();

  const handleAuthSuccess = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    navigate('/');
    window.location.reload();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await API.post('/auth/login', { 
        username: loginInput,
        email: loginInput,
        password 
      });
      if (response.data.success) {
        handleAuthSuccess(response.data.data);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setGoogleLoading(true);
    setError('');
    try {
      const response = await API.post('/auth/google', {
        credential: credentialResponse.credential
      });
      if (response.data.success) {
        handleAuthSuccess(response.data.data);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Google login failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const detectInputType = (value) => {
    if (value.includes('@')) {
      setInputType('email');
    } else {
      setInputType('username');
    }
    setLoginInput(value);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-0 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Left Section - Welcome Back */}
        <div className="bg-green-600 p-8 lg:p-12 flex flex-col justify-center text-white">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Boxes className="w-10 h-10 lg:w-12 lg:h-12" />
              <h1 className="text-2xl lg:text-3xl font-bold">SIMS</h1>
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Welcome Back!</h2>
            <p className="text-green-100 text-base lg:text-lg mb-6">
              Login to access your Stock Inventory Management System dashboard.
            </p>
            <div className="space-y-3 mt-8">
              <div className="flex items-center gap-3 text-green-100">
                <Shield className="w-5 h-5" />
                <span className="text-sm">Secure Inventory Management</span>
              </div>
              <div className="flex items-center gap-3 text-green-100">
                <ArrowRight className="w-5 h-5" />
                <span className="text-sm">Real-time Stock Tracking</span>
              </div>
              <div className="flex items-center gap-3 text-green-100">
                <ArrowRight className="w-5 h-5" />
                <span className="text-sm">Sales & Profit Reports</span>
              </div>
            </div>
          </div>
          
          <div className="mt-auto pt-8">
            <div className="border-t border-green-500 pt-6">
              <p className="text-green-100 text-sm">
                &copy; 2024 SIMS - Stock Inventory Management System
              </p>
            </div>
          </div>
        </div>

        {/* Right Section - Login Form */}
        <div className="bg-white dark:bg-gray-800 p-8 lg:p-12 flex flex-col justify-center">
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-800 dark:text-white mb-2">Sign In</h2>
            <p className="text-gray-500 dark:text-gray-400">Enter your username or email to access your account</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Username or Email
              </label>
              <div className="relative">
                {inputType === 'email' ? (
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                ) : (
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                )}
                <input
                  type="text"
                  value={loginInput}
                  onChange={(e) => detectInputType(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Enter your username or email"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex-1 border-t border-gray-300 dark:border-gray-600"></div>
            <span className="text-sm text-gray-500 dark:text-gray-400">or continue with</span>
            <div className="flex-1 border-t border-gray-300 dark:border-gray-600"></div>
          </div>

          <div className="mt-6 flex justify-center">
            {googleLoading ? (
              <div className="w-10 h-10 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google sign-in failed')}
                size="large"
                shape="rectangular"
                theme="outline"
                text="signin_with"
              />
            )}
          </div>

          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-green-600 hover:text-green-700 font-medium">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}