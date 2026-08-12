import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Hash, Building } from 'lucide-react';
import { login, register, tokenStorage } from '../services/api.js';

const Auth = ({ initialMode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(
    initialMode === 'signup' || location.pathname === '/signup'
  );

  useEffect(() => {
    setIsSignUp(initialMode === 'signup' || location.pathname === '/signup');
  }, [location.pathname, initialMode]);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    matricNumber: '',
    institution: '',
    department: '',
    password: '',
    rememberMe: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setError('');
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isSignUp) {
        const data = await register({
          name: formData.fullName,
          email: formData.email,
          matric_number: formData.matricNumber,
          institution: formData.institution,
          department: formData.department,
          password: formData.password,
        });
        // register returns an access_token — store it so user is signed in
        if (data?.access_token) {
          tokenStorage.set(data.access_token);
        }
      } else {
        // OAuth2 uses email as the username field
        await login({ username: formData.email, password: formData.password });
      }

      navigate('/dashboard');
    } catch (err) {
      setError(err.message ?? 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1C1C1E] flex items-center justify-center p-4 md:p-8 font-sans">
      <div className="w-full max-w-5xl min-h-[640px] flex flex-col lg:flex-row items-stretch gap-6 md:gap-8">
        
        {/* Left Side: Form */}
        <div className="flex-1 bg-[#1C1C1E] p-6 md:p-12 flex flex-col justify-between">
          <div>
            {/* Logo */}
            <div className="mb-10">
              <Link to="/">
                <img src="/logo.png" alt="Log AI Logo" className="h-10 w-auto object-contain" />
              </Link>
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-8 tracking-tight">
              {isSignUp ? 'Create an account' : 'Sign in'}
            </h1>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
              {isSignUp && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2C2E] uppercase tracking-wider mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="John Doe"
                        required
                        className="w-full bg-transparent rounded-2xl py-3.5 pl-11 pr-4 text-sm text-white border border-white/10 shadow-sm focus:outline-none focus:border-white/30 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2C2E] uppercase tracking-wider mb-2">
                      Matric Number
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                      <input
                        type="text"
                        name="matricNumber"
                        value={formData.matricNumber}
                        onChange={handleChange}
                        placeholder="e.g. 19/12345"
                        required
                        className="w-full bg-transparent rounded-2xl py-3.5 pl-11 pr-4 text-sm text-white border border-white/10 shadow-sm focus:outline-none focus:border-white/30 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2C2E] uppercase tracking-wider mb-2">
                      Institution
                    </label>
                    <div className="relative">
                      <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                      <input
                        type="text"
                        name="institution"
                        value={formData.institution}
                        onChange={handleChange}
                        placeholder="e.g. University of Lagos"
                        required
                        className="w-full bg-transparent rounded-2xl py-3.5 pl-11 pr-4 text-sm text-white border border-white/10 shadow-sm focus:outline-none focus:border-white/30 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2C2E] uppercase tracking-wider mb-2">
                      Department
                    </label>
                    <div className="relative">
                      <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        placeholder="e.g. Computer Science"
                        required
                        className="w-full bg-transparent rounded-2xl py-3.5 pl-11 pr-4 text-sm text-white border border-white/10 shadow-sm focus:outline-none focus:border-white/30 transition-all"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#2C2C2E] uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="johndoe@gmail.com"
                    required
                    className="w-full bg-transparent rounded-2xl py-3.5 pl-11 pr-4 text-sm text-white border border-white/10 shadow-sm focus:outline-none focus:border-white/30 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2C2C2E] uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    className="w-full bg-transparent rounded-2xl py-3.5 pl-11 pr-4 text-sm text-white border border-white/10 shadow-sm focus:outline-none focus:border-white/30 transition-all"
                  />
                </div>
              </div>

              {!isSignUp && (
                <div className="flex items-center justify-between text-xs text-white/70 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                      className="rounded border-gray-300 text-[#2C2C2E] focus:ring-black w-4 h-4"
                    />
                    <span>Remember me</span>
                  </label>
                  <a href="#forgot" className="hover:underline font-medium text-[#2C2C2E]">
                    Forgot Password
                  </a>
                </div>
              )}

              {error && (
                <p className="text-red-400 text-xs font-medium bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-[#2C2C2E] hover:bg-[#3a3a3c] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-2xl transition-all shadow-md hover:shadow-lg mt-6"
              >
                {isLoading ? (isSignUp ? 'Creating account…' : 'Signing in…') : (isSignUp ? 'Sign up' : 'Sign in')}
              </button>
            </form>

            {/* Switch Mode Text */}
            <div className="mt-6 text-xs text-white/50 font-medium">
              {isSignUp ? (
                <span>
                  Already have an account?{' '}
                  <button
                    onClick={() => setIsSignUp(false)}
                    className="text-white font-semibold underline hover:text-[#2C2C2E]"
                  >
                    Sign in
                  </button>
                </span>
              ) : (
                <span>
                  Don't have an account?{' '}
                  <button
                    onClick={() => setIsSignUp(true)}
                    className="text-white font-semibold underline hover:text-[#2C2C2E]"
                  >
                    Sign up
                  </button>
                </span>
              )}
            </div>

            {/* Social Logins */}
            <div className="flex items-center gap-4 mt-8">
              {/* Google */}
              <button className="w-12 h-12 rounded-full bg-[#1C1C1E] border border-white/5 shadow-sm flex items-center justify-center hover:shadow-md transition-all hover:scale-105">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              </button>

              {/* GitHub */}
              <button className="w-12 h-12 rounded-full bg-[#1C1C1E] border border-white/5 shadow-sm flex items-center justify-center hover:shadow-md transition-all hover:scale-105">
                <svg className="w-5 h-5 fill-gray-900" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                </svg>
              </button>

              {/* Facebook */}
              <button className="w-12 h-12 rounded-full bg-[#1C1C1E] border border-white/5 shadow-sm flex items-center justify-center hover:shadow-md transition-all hover:scale-105">
                <svg className="w-5 h-5 fill-[#1877F2]" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Folder Shaped Card */}
        <div className="hidden lg:flex flex-1 flex-col min-h-[600px]">
          {/* Top Folder Tab */}
          <div className="flex items-end">
            <div className="bg-[#2C2C2E] border-t border-l border-r border-white/5 rounded-t-[1.25rem] px-8 py-3.5 relative z-10 -mb-[1px]">
              <span className="text-xs font-bold tracking-widest text-white/50 uppercase">LOG AI</span>
            </div>
            <div className="w-5 h-5 bg-transparent shadow-[-5px_5px_0_0_#2C2C2E] rounded-bl-xl relative z-10 -mb-[1px]"></div>
          </div>
          
          {/* Main Folder Body */}
          <div className="flex-1 bg-[#2C2C2E] rounded-b-[2.5rem] rounded-tr-[2.5rem] rounded-tl-none p-8 md:p-12 text-white flex flex-col justify-center relative overflow-hidden border border-white/5 shadow-2xl">
            
            {/* Content */}
            <div className="relative z-10 flex flex-col h-full justify-between">
              <div>
                <div className="mb-10">
                  <img src="/logo.png" alt="Log AI Icon" className="h-28 w-auto object-contain brightness-200 drop-shadow-[0_10px_20px_rgba(255,255,255,0.15)]" />
                </div>

                <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight leading-tight">
                  Welcome to Log AI
                </h2>

                <p className="text-white/40 text-sm leading-relaxed max-w-md mb-8">
                  Log AI helps Nigerian university students build organized and supervisor-approved technical reports. Join us and start formatting your SIWES logbook today.
                </p>
              </div>

              <div className="mt-8">
                {/* Inner Folder Tab */}
                <div className="flex items-end">
                  <div className="bg-[#363638] border-t border-l border-r border-white/5 rounded-t-xl px-5 py-2 relative z-10 -mb-[1px]">
                    <span className="text-[10px] font-bold tracking-widest text-white/40 uppercase">FEATURE</span>
                  </div>
                  <div className="w-4 h-4 bg-transparent shadow-[-4px_4px_0_0_#363638] rounded-bl-xl relative z-10 -mb-[1px]"></div>
                </div>
                {/* Inner Folder Body */}
                <div className="bg-[#363638] rounded-b-2xl rounded-tr-2xl rounded-tl-none p-6 border border-white/5 relative z-0">
                  <h3 className="text-lg font-bold text-white mb-2 leading-snug">
                    Turn rough notes into reports
                  </h3>
                  <p className="text-white/50 text-xs leading-relaxed max-w-sm">
                    Type or paste your casual SIWES activities. Log AI automatically structures technical vocabulary, organizes weekly logs, and exports print-ready PDFs.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Auth;

