import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { useGoogleLogin } from '@react-oauth/google';

import { login, register, googleLogin, tokenStorage } from '../services/api.js';
import { useToast } from '../components/shared/ToastContext';

const calculateStrength = (password) => {
  if (!password) return { label: 'None', score: 0, color: 'bg-white/10' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score < 2) return { label: 'Weak', score, color: 'bg-red-500' };
  if (score === 2) return { label: 'Fair', score, color: 'bg-yellow-500' };
  if (score === 3) return { label: 'Good', score, color: 'bg-blue-500' };
  return { label: 'Strong', score, color: 'bg-green-500' };
};

const Auth = ({ initialMode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();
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
    confirmPassword: '',
    rememberMe: false,
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSuccess = async (tokenResponse) => {
    setIsLoading(true);
    try {
      await googleLogin(tokenResponse.access_token);
      success("Successfully signed in with Google!");
      navigate('/dashboard');
    } catch (err) {
      toastError(err.message ?? 'Google authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: (err) => toastError('Google Login Failed'),
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isSignUp) {
        const strength = calculateStrength(formData.password);
        if (strength.score < 2) {
          toastError('Password is too weak. Please use a stronger password.');
          setIsLoading(false);
          return;
        }

        if (formData.password !== formData.confirmPassword) {
          toastError('Passwords do not match.');
          setIsLoading(false);
          return;
        }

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
        success("Account created successfully!");
      } else {
        // OAuth2 uses email as the username field
        await login({ username: formData.email, password: formData.password });
        success("Welcome back!");
      }

      navigate('/dashboard');
    } catch (err) {
      toastError(err.message ?? 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A1D] flex flex-col lg:flex-row font-sans relative overflow-hidden">
      
      {/* Global Back Button */}
      <button 
        onClick={() => navigate('/')} 
        className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 text-white/50 hover:text-white transition-colors font-bold z-50 text-sm bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full border border-white/5 backdrop-blur-md"
      >
        <ArrowLeft weight="bold" size={16} />
        Home
      </button>

      {/* 1. 50/50 Hero Split: Left Side (Marketing) */}
      <div className="hidden lg:flex w-1/2 relative flex-col justify-between p-12 lg:p-20 pt-24 bg-transparent overflow-hidden">
        
        <div className="relative z-10">
          <Link to="/">
            <img src="/logo.png" alt="Log AI Logo" className="h-14 w-auto object-contain" />
          </Link>
        </div>

        <div className="relative z-10 max-w-xl">
          <h2 className="text-5xl lg:text-6xl font-black text-white mb-6 tracking-tighter leading-[1.1]">
            Automate your <br />
            SIWES logbook.
          </h2>
          <p className="text-xl text-white/50 font-medium leading-relaxed">
            Stop worrying about formatting and daily technical terms. Let AI structure your rough notes into supervisor-approved reports instantly.
          </p>
        </div>
        
        <div className="relative z-10 text-white/30 text-sm font-bold tracking-widest uppercase">
          © 2026 Log AI Inc.
        </div>
      </div>

      {/* 2. 50/50 Hero Split: Right Side (Form) */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 relative overflow-hidden bg-transparent">

        {/* 3. Liquid Glass Form Container */}
        <div className="w-full max-w-md bg-[#242528]/40 backdrop-blur-3xl rounded-[2.5rem] p-8 md:p-10 border border-white/[0.08] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_32px_rgba(0,0,0,0.4)] relative z-10">
          
          <div className="lg:hidden mb-8 flex justify-center">
             <img src="/logo.png" alt="Log AI Logo" className="h-8 w-auto object-contain" />
          </div>

          {/* 5. Confident, Brutalist Typography */}
          <div className="mb-10 text-center lg:text-left">
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-2">
              {isSignUp ? "Let's build." : "Welcome back."}
            </h1>
            <p className="text-sm font-medium text-white/50">
              {isSignUp ? "Create your account to get started." : "Enter your details to sign in."}
            </p>
          </div>

          {/* 2. Social Login Placeholders */}
          <div className="flex flex-col gap-3 mb-8">
            <button 
              type="button" 
              onClick={() => loginWithGoogle()}
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center justify-center gap-3 transition-colors text-white font-semibold text-sm disabled:opacity-50">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              Continue with Google
            </button>
          </div>

          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-white/10"></div>
            <span className="text-xs font-semibold text-white/30 uppercase tracking-widest">Or</span>
            <div className="h-px flex-1 bg-white/10"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                {/* 4. Floating Labels (No glow) */}
                <div className="relative">
                  <input type="text" id="fullName" name="fullName" value={formData.fullName} onChange={handleChange} required
                    className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                  <label htmlFor="fullName" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                    Full Name
                  </label>
                </div>

                <div className="relative">
                  <input type="text" id="matricNumber" name="matricNumber" value={formData.matricNumber} onChange={handleChange} required
                    className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                  <label htmlFor="matricNumber" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                    Matric Number
                  </label>
                </div>

                <div className="relative">
                  <input type="text" id="institution" name="institution" value={formData.institution} onChange={handleChange} required
                    className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                  <label htmlFor="institution" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                    Institution
                  </label>
                </div>

                <div className="relative">
                  <input type="text" id="department" name="department" value={formData.department} onChange={handleChange} required
                    className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                  <label htmlFor="department" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                    Department
                  </label>
                </div>
              </>
            )}

            <div className="relative">
              <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required
                className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
              <label htmlFor="email" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                Email Address
              </label>
            </div>

            <div className="relative">
              <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} required
                className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
              <label htmlFor="password" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                Password
              </label>
            </div>

            {isSignUp && formData.password && (
              <div className="px-2 pt-1 pb-2">
                <div className="flex gap-1 h-1 mb-2">
                  {[1, 2, 3, 4].map((level) => {
                    const strength = calculateStrength(formData.password);
                    const isActive = strength.score >= level || (level === 1 && formData.password.length > 0);
                    const colorClass = isActive ? strength.color : 'bg-white/10';
                    return (
                      <div key={level} className={`flex-1 rounded-full transition-colors duration-300 ${colorClass}`}></div>
                    );
                  })}
                </div>
                <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider">
                  <span className="text-white/40">Password Strength</span>
                  <span className={calculateStrength(formData.password).color.replace('bg-', 'text-')}>{calculateStrength(formData.password).label}</span>
                </div>
              </div>
            )}

            {isSignUp && (
              <div className="relative">
                <input type="password" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required
                  className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                <label htmlFor="confirmPassword" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                  Confirm Password
                </label>
              </div>
            )}

            {!isSignUp && (
              <div className="flex items-center justify-between text-xs text-white/70 pt-2 pb-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" name="rememberMe" checked={formData.rememberMe} onChange={handleChange}
                    className="rounded border-white/10 bg-white/5 text-[#2C2C2E] focus:ring-0 w-4 h-4" />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password" className="hover:text-white font-medium transition-colors">
                  Forgot Password?
                </Link>
              </div>
            )}

            {isSignUp && (
              <div className="pt-2">
                <p className="text-xs text-white/50 text-center font-medium leading-relaxed">
                  By signing up, you agree to our <Link to="/terms" className="text-white hover:underline font-bold">Terms of Service</Link> and <Link to="/privacy" className="text-white hover:underline font-bold">Privacy Policy</Link>.
                </p>
              </div>
            )}

            <button type="submit" disabled={isLoading}
              className="w-full py-4 bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md mt-6">
              {isLoading ? (isSignUp ? 'Creating account…' : 'Signing in…') : (isSignUp ? 'Sign up' : 'Sign in')}
            </button>
          </form>

          <div className="mt-8 text-sm text-white/50 font-medium text-center">
            {isSignUp ? (
              <span>Already have an account? <button onClick={() => setIsSignUp(false)} className="text-white font-bold hover:underline">Sign in</button></span>
            ) : (
              <span>Don't have an account? <button onClick={() => setIsSignUp(true)} className="text-white font-bold hover:underline">Sign up</button></span>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Auth;

