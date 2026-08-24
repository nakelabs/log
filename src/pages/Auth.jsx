import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { GoogleLogin } from '@react-oauth/google';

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

  const handleGoogleSuccess = async (credential) => {
    setIsLoading(true);
    try {
      await googleLogin(credential);
      success("Successfully signed in with Google!");
      const returnTo = location.state?.returnTo || '/dashboard';
      navigate(returnTo, { state: location.state || {} });
    } catch (err) {
      toastError(err.message ?? 'Google authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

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
        const returnTo = location.state?.returnTo || '/dashboard';
        navigate(returnTo, { state: location.state || {} });
      } else {
        const data = await login({ email: formData.email, password: formData.password });
        if (data?.access_token) {
          tokenStorage.set(data.access_token);
        }
        success("Welcome back!");
        const returnTo = location.state?.returnTo || '/dashboard';
        navigate(returnTo, { state: location.state || {} });
      }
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
          <div className="flex flex-col gap-3 mb-8 items-center w-full justify-center [&>div]:w-full [&>div>div]:w-full [&_iframe]:!w-full [&_iframe]:!rounded-2xl">
            <GoogleLogin
              onSuccess={(credentialResponse) => {
                handleGoogleSuccess(credentialResponse.credential);
              }}
              onError={() => {
                toastError('Google Login Failed');
              }}
              theme="filled_black"
              size="large"
              shape="pill"
              text={isSignUp ? "signup_with" : "signin_with"}
              width="100%"
            />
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

