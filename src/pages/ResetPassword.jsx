import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Eye, EyeClosed } from '@phosphor-icons/react';
import { resetPassword } from '../services/api.js';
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

const ResetPassword = () => {
  const navigate = useNavigate();
  const { token: urlToken } = useParams();
  const [searchParams] = useSearchParams();
  const token = urlToken || searchParams.get('token');
  
  const { success, error: toastError } = useToast();
  
  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toastError("Invalid or missing reset token.");
      return;
    }

    const strength = calculateStrength(formData.newPassword);
    if (strength.score < 2) {
      toastError('Password is too weak. Please use a stronger password.');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toastError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword({ token, new_password: formData.newPassword });
      setIsSuccess(true);
      success("Password has been reset successfully.");
    } catch (err) {
      toastError(err.detail || err.message || "Failed to reset password. The link might be expired.");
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
            Create your <br />
            new password.
          </h2>
          <p className="text-xl text-white/50 font-medium leading-relaxed">
            Make sure it's strong and something you won't forget. We recommend using a mix of letters, numbers, and symbols.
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
                  Set New Password
                </h1>
                <p className="text-sm font-medium text-white/50">
                  Almost there! Enter your new password below.
                </p>
              </div>

              {!token ? (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl mb-6">
                  <p className="text-sm font-semibold text-red-400 text-center">
                    Invalid or missing reset token. Please check your email link again.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} id="newPassword" name="newPassword" value={formData.newPassword} onChange={handleChange} required
                      className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors pr-12" placeholder=" " />
                    <label htmlFor="newPassword" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                      New Password
                    </label>
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors p-1"
                      tabIndex="-1"
                    >
                      {showPassword ? <Eye size={20} /> : <EyeClosed size={20} />}
                    </button>
                  </div>

                  {formData.newPassword && (
                    <div className="px-2 pt-1 pb-2">
                      <div className="flex gap-1 h-1 mb-2">
                        {[1, 2, 3, 4].map((level) => {
                          const strength = calculateStrength(formData.newPassword);
                          const isActive = strength.score >= level || (level === 1 && formData.newPassword.length > 0);
                          const colorClass = isActive ? strength.color : 'bg-white/10';
                          return (
                            <div key={level} className={`flex-1 rounded-full transition-colors duration-300 ${colorClass}`}></div>
                          );
                        })}
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider">
                        <span className="text-white/40">Password Strength</span>
                        <span className={calculateStrength(formData.newPassword).color.replace('bg-', 'text-')}>{calculateStrength(formData.newPassword).label}</span>
                      </div>
                    </div>
                  )}

                  <div className="relative">
                    <input type={showConfirmPassword ? "text" : "password"} id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required
                      className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors pr-12" placeholder=" " />
                    <label htmlFor="confirmPassword" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                      Confirm New Password
                    </label>
                    <button 
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors p-1"
                      tabIndex="-1"
                    >
                      {showConfirmPassword ? <Eye size={20} /> : <EyeClosed size={20} />}
                    </button>
                  </div>

                  <button type="submit" disabled={isLoading}
                    className="w-full py-4 bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md mt-6">
                    {isLoading ? 'Resetting Password...' : 'Reset Password'}
                  </button>
                </form>
              )}
            </>
          ) : (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20">
                <CheckCircle weight="bold" size={32} />
              </div>
              <h2 className="text-2xl font-black text-white tracking-tighter mb-3">
                Password Reset!
              </h2>
              <p className="text-sm text-white/50 font-medium mb-8 leading-relaxed">
                Your password has been successfully updated. You can now use your new password to log in to your account.
              </p>
              <button onClick={() => navigate('/signin')}
                className="w-full py-4 bg-white text-black hover:bg-gray-200 font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md">
                Proceed to Login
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

export default ResetPassword;
