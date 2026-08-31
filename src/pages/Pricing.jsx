import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, ArrowLeft, PaperPlaneRight, CaretDown } from '@phosphor-icons/react';
import { getProfile, initializePayment } from '../services/api.js';
import { useToast } from '../components/shared/ToastContext';

const CheckIcon = () => (
  <div className="bg-[#1a1a1a] rounded-full p-0.5 flex-shrink-0">
    <Check weight="bold" size={12} className="text-white" />
  </div>
);

const Pricing = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isFromDashboard = location.state?.fromDashboard;

  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      try {
        return await getProfile();
      } catch (err) {
        // Not logged in, it's fine for the public pricing page
        return null;
      }
    },
    retry: false, // Don't retry if not logged in
  });

  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const { error: toastError, warning: toastWarning } = useToast();

  const handleCheckout = async (planName) => {
    if (!profile) {
      toastWarning("Please ensure you are signed in to upgrade.");
      navigate('/signin');
      return;
    }
    
    setIsCheckingOut(true);
    try {
      const response = await initializePayment({ 
        plan: planName,
        callback_url: `${window.location.origin}/dashboard`
      });
      if (response && response.authorization_url) {
        window.location.href = response.authorization_url; // Redirect to Paystack secure checkout
      }
    } catch (err) {
      console.error("Payment initialization error:", err);
      toastError("Failed to initialize payment. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1C1C1E] pt-24 pb-32 px-4 md:px-8 font-sans relative">
      {isFromDashboard && (
        <button 
          onClick={() => navigate(-1)} 
          className="absolute top-8 left-8 text-white/50 hover:text-white transition-colors flex items-center gap-2 font-medium"
        >
          <ArrowLeft weight="bold" size={20} />
          <span>Back</span>
        </button>
      )}
      <div className="max-w-6xl mx-auto">
        {!profile?.is_aust_verified && (
          <div className="bg-[#5D5FEF]/10 border border-[#5D5FEF]/30 rounded-2xl p-4 mb-12 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-white font-semibold">Are you an AUST Student?</h3>
              <p className="text-white/70 text-sm">Verify your @student.aust.edu.ng email in your Account Settings to unlock a student discount on all plans.</p>
            </div>
            {profile ? (
              <button onClick={() => navigate('/dashboard', { state: { openSettings: true } })} className="px-5 py-2 bg-[#5D5FEF] hover:bg-[#4C4EDC] text-white text-sm font-semibold rounded-xl whitespace-nowrap transition-colors">
                Go to Settings
              </button>
            ) : (
              <button onClick={() => navigate('/signin', { state: { returnTo: '/dashboard', openSettings: true } })} className="px-5 py-2 bg-white text-black hover:bg-gray-200 text-sm font-semibold rounded-xl whitespace-nowrap transition-colors">
                Sign in to Verify
              </button>
            )}
          </div>
        )}

        <h1 className="text-5xl md:text-6xl font-semibold text-center text-white mb-16 tracking-tight">
          Get started for free with our free plan
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {/* Card 1: Trial Tier */}
          <div className="flex flex-col">
            <div className="bg-[#1C1C1E] rounded-[2rem] p-8 shadow-sm border border-white/5 mb-8 min-h-[280px] flex flex-col">
              <h3 className="text-xl font-medium text-white mb-3">Trial Tier</h3>
              <p className="text-[15px] text-white/50 mb-6 leading-relaxed flex-1">
                Start formatting your SIWES notes immediately. Perfect for trying out the platform.
              </p>
              <div className="text-4xl font-semibold text-white mb-8 tracking-tight">Free Plan</div>
              <Link to="/signup" className="group relative overflow-hidden w-full py-3.5 bg-[#2C2C2E] hover:bg-[#3a3a3c] text-white rounded-2xl font-medium text-sm transition-colors flex items-center justify-center gap-2">
                Get Started
                <PaperPlaneRight weight="fill" size={16} className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
              </Link>
            </div>

            <div className="px-2">
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-6">GET STARTED WITH</p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">2 Free Weekly Logbook generations</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">Access to standard text output</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/40 line-through">Split-Screen layout locked</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/40 line-through">Previewer locked</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Card 2: Monthly Pass */}
          <div className="flex flex-col">
            <div className="bg-[#1C1C1E] rounded-[2rem] p-8 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-white/5 mb-8 min-h-[280px] flex flex-col relative">
              <h3 className="text-xl font-medium text-white mb-3">Monthly Pass</h3>
              <p className="text-[15px] text-white/50 mb-6 leading-relaxed flex-1">
                Full access to the core logbook automation workspace, valid for 30 days.
              </p>
              <div className="flex items-end gap-1 mb-8">
                <span className="text-4xl font-semibold text-white tracking-tight">
                  ₦{profile?.is_aust_verified ? '2,549' : '2,999'}
                </span>
                <span className="text-white/50 font-medium mb-1">/Month</span>
              </div>
              {isFromDashboard ? (
                <button
                  onClick={() => handleCheckout("MONTHLY_PASS")}
                  disabled={isCheckingOut}
                  className="group relative overflow-hidden flex items-center justify-center w-full py-3.5 bg-[#2C2C2E] hover:bg-[#3a3a3c] disabled:opacity-100 disabled:cursor-wait text-white rounded-2xl font-medium text-sm transition-colors shadow-lg shadow-black/10"
                >
                  <div className={`flex items-center justify-center gap-2 transition-all duration-300 ease-in-out ${isCheckingOut ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                    Get Monthly Pass
                    <PaperPlaneRight weight="fill" size={16} className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                  </div>
                  <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-in-out ${isCheckingOut ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                    <span className="z-10 relative text-white">Processing...</span>
                    <PaperPlaneRight weight="fill" size={24} className={`absolute z-0 text-white/10 transition-all duration-[1200ms] cubic-bezier(0.4, 0, 0.2, 1) ${isCheckingOut ? 'translate-x-[200px] -translate-y-[200px] opacity-0 scale-50' : 'translate-x-[-30px] translate-y-[30px] opacity-100 scale-150'}`} />
                  </div>
                </button>
              ) : (
                <Link to="/signup" className="group relative overflow-hidden w-full py-3.5 bg-[#2C2C2E] hover:bg-[#3a3a3c] text-white rounded-2xl font-medium text-sm transition-colors shadow-lg shadow-black/10 flex items-center justify-center gap-2">
                  Get Monthly Pass
                  <PaperPlaneRight weight="fill" size={16} className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                </Link>
              )}
            </div>

            <div className="px-2">
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-6">EVERYTHING IN TRIAL PLUS</p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">Unlimited weekly log generations</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">Pre-set vocabulary engines</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">Split-screen workspace access</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">Live logbook page previews</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">PDF & Word Document Exports</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Card 3: 2-Month Bundle */}
          <div className="flex flex-col">
            <div className="bg-[#1C1C1E] rounded-[2rem] p-8 shadow-sm border border-white/5 mb-8 min-h-[280px] flex flex-col">
              <h3 className="text-xl font-medium text-white mb-3">Optimization Bundle</h3>
              <p className="text-[15px] text-white/50 mb-6 leading-relaxed flex-1">
                60 days of complete unlimited workspace access for your entire SIWES duration.
              </p>
              <div className="flex items-end gap-1 mb-8">
                <span className="text-4xl font-semibold text-white tracking-tight">
                  ₦{profile?.is_aust_verified ? '4,249' : '4,999'}
                </span>
                <span className="text-white/50 font-medium mb-1">/60 Days</span>
              </div>
              {isFromDashboard ? (
                <button
                  onClick={() => handleCheckout("OPTIMIZATION_BUNDLE")}
                  disabled={isCheckingOut}
                  className="group relative overflow-hidden flex items-center justify-center w-full py-3.5 bg-[#2C2C2E] hover:bg-[#3a3a3c] disabled:opacity-100 disabled:cursor-wait text-white rounded-2xl font-medium text-sm transition-colors"
                >
                  <div className={`flex items-center justify-center gap-2 transition-all duration-300 ease-in-out ${isCheckingOut ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                    Get Bundle
                    <PaperPlaneRight weight="fill" size={16} className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                  </div>
                  <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-in-out ${isCheckingOut ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                    <span className="z-10 relative text-white">Processing...</span>
                    <PaperPlaneRight weight="fill" size={24} className={`absolute z-0 text-white/10 transition-all duration-[1200ms] cubic-bezier(0.4, 0, 0.2, 1) ${isCheckingOut ? 'translate-x-[200px] -translate-y-[200px] opacity-0 scale-50' : 'translate-x-[-30px] translate-y-[30px] opacity-100 scale-150'}`} />
                  </div>
                </button>
              ) : (
                <Link to="/signup" className="group relative overflow-hidden w-full py-3.5 bg-[#2C2C2E] hover:bg-[#3a3a3c] text-white rounded-2xl font-medium text-sm transition-colors flex items-center justify-center gap-2">
                  Get Bundle
                  <PaperPlaneRight weight="fill" size={16} className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                </Link>
              )}
            </div>

            <div className="px-2">
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-6">EVERYTHING IN MONTHLY PLUS</p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">Full 60-day SIWES cycle access</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">Save ₦1,000 compared to monthly</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">Priority AI processing speed</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <span className="text-[15px] text-gray-700 font-medium leading-tight">Dedicated email support</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="flex flex-col items-center mt-20 -mb-16 animate-bounce text-white/40">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Scroll for Add-ons</span>
          <CaretDown weight="bold" size={16} />
        </div>

        {/* Add-ons Section */}
        <div className="mt-32 max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-semibold text-white mb-4 tracking-tight">End-Of-Program Add-ons</h2>
            <p className="text-white/50 text-lg">One-time standalone purchases available at the end of your SIWES cycle.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div 
              onClick={() => handleCheckout("REPORT_GENERATION")}
              className={`bg-[#1C1C1E] rounded-3xl p-8 border border-white/10 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow cursor-pointer ${isCheckingOut ? 'opacity-50 pointer-events-none' : ''}`}
            >
              <div>
                <h4 className="text-lg font-semibold text-white mb-1">Technical Report Generator</h4>
                <p className="text-sm text-white/50 max-w-[250px]">Compiles all weekly logs into a standard 5-chapter Word document.</p>
              </div>
              <div className="text-2xl font-semibold text-white">
                ₦{profile?.is_aust_verified ? '6,799' : '7,999'}
              </div>
            </div>

            <div 
              onClick={() => handleCheckout("SLIDE_GENERATION")}
              className={`bg-[#1C1C1E] rounded-3xl p-8 border border-white/10 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow cursor-pointer ${isCheckingOut ? 'opacity-50 pointer-events-none' : ''}`}
            >
              <div>
                <h4 className="text-lg font-semibold text-white mb-1">Defense Slide Deck Engine</h4>
                <p className="text-sm text-white/50 max-w-[250px]">Automatically generates your summary PowerPoint presentation.</p>
              </div>
              <div className="text-2xl font-semibold text-white">
                ₦{profile?.is_aust_verified ? '2,549' : '2,999'}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Pricing;

