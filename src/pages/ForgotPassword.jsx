import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, EnvelopeSimple } from '@phosphor-icons/react';
import { forgotPassword } from '../services/api.js';
import { useToast } from '../components/shared/ToastContext';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    try {
      await forgotPassword({ email });
      setIsSuccess(true);
      success("Reset link sent successfully.");
    } catch (err) {
      toastError(err.detail || err.message || "Failed to send reset link. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A1D] flex flex-col lg:flex-row font-sans relative overflow-hidden">
      
      {/* Global Back Button */}
      <button 
        onClick={() => navigate('/signin')} 
        className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 text-white/50 hover:text-white transition-colors font-bold z-50 text-sm bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full border border-white/5 backdrop-blur-md"
      >
        <ArrowLeft weight="bold" size={16} />
        Back to Login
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
            Lost your <br />
            password?
          </h2>
          <p className="text-xl text-white/50 font-medium leading-relaxed">
            Don't worry, it happens to the best of us. Just enter your email and we'll send you a link to reset it so you can get back to your logbook.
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

          {!isSuccess ? (
            <>
              {/* Confident, Brutalist Typography */}
              <div className="mb-10 text-center lg:text-left">
                <h1 className="text-3xl md:text-4xl font-black text-white tracking-tighter mb-2">
                  Reset Password
                </h1>
                <p className="text-sm font-medium text-white/50">
                  Enter your email address and we'll send you a link to reset your password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <input type="email" id="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                    className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                  <label htmlFor="email" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                    Email Address
                  </label>
                </div>

                <button type="submit" disabled={isLoading || !email}
                  className="w-full py-4 bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md mt-6">
                  {isLoading ? 'Sending Link...' : 'Send Reset Link'}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20">
                <EnvelopeSimple weight="bold" size={32} />
              </div>
              <h2 className="text-2xl font-black text-white tracking-tighter mb-3">
                Check your email
              </h2>
              <p className="text-sm text-white/50 font-medium mb-8 leading-relaxed">
                We've sent a password reset link to <strong className="text-white">{email}</strong>. Please check your inbox and spam folder.
              </p>
              <button onClick={() => navigate('/signin')}
                className="w-full py-4 bg-white/10 text-white hover:bg-white/20 font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md">
                Return to Login
              </button>
            </div>
          )}

        </div>

        <div className="mt-8 text-center relative z-10">
          <p className="text-white/40 text-xs font-medium">
            If you have any issues, reach out to us at <a href="mailto:support@logai.online" className="text-white/70 hover:text-white transition-colors underline underline-offset-2">support@logai.online</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
