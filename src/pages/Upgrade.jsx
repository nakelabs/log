import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Check, PaperPlaneRight, CaretDown, List, Bell, Star, Wallet } from '@phosphor-icons/react';
import { getProfile, getReferralDetails, initializePayment, logout } from '../services/api.js';
import { useToast } from '../components/shared/ToastContext';
import Sidebar from '../components/shared/Sidebar';
import SettingsModal from '../components/shared/SettingsModal';
import ProfileDropdown from '../components/shared/ProfileDropdown';

const CheckIcon = () => (
  <div className="bg-[#1a1a1a] rounded-full p-0.5 flex-shrink-0">
    <Check weight="bold" size={12} className="text-white" />
  </div>
);

const Upgrade = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [useReferralBalance, setUseReferralBalance] = useState(false);

  const { error: toastError, warning: toastWarning, success } = useToast();

  const { data, isLoading: isProfileLoading } = useQuery({
    queryKey: ['profile_and_referrals'],
    queryFn: async () => {
      try {
        const [profileRes, referralRes] = await Promise.all([
          getProfile(),
          getReferralDetails().catch(() => null)
        ]);
        return { profile: profileRes, referrals: referralRes };
      } catch (err) {
        if (err.status === 401) {
          await logout();
          navigate('/signin');
        }
        throw err;
      }
    },
  });

  const profile = data?.profile;
  const referrals = data?.referrals;

  const getPlanPrice = (planName) => {
    switch(planName) {
      case "MONTHLY_PASS": return 2999;
      case "OPTIMIZATION_BUNDLE": return 4999;
      case "REPORT_GENERATION": return profile?.is_aust_verified ? 5500 : 7999;
      case "DEFENSE_SLIDE": return profile?.is_aust_verified ? 2000 : 2999;
      default: return 0;
    }
  };

  const getButtonText = (planName, defaultText) => {
    if (useReferralBalance && referrals?.referral_wallet_balance >= getPlanPrice(planName)) {
      return "Pay with Wallet";
    }
    return defaultText;
  };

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
        use_referral_balance: useReferralBalance,
        callback_url: `${window.location.origin}/dashboard`
      });
      if (response && response.authorization_url) {
        window.location.href = response.authorization_url; // Redirect to Paystack secure checkout
      } else {
        // If no authorization url, assume the backend processed it successfully with wallet balance
        success("Payment successful using wallet balance!");
        navigate('/dashboard');
      }
    } catch (err) {
      console.error("Payment initialization error:", err);
      toastError(err.detail || err.message || "Failed to initialize payment. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1C1C1E] flex font-sans relative">
      
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <Sidebar 
        isMobileMenuOpen={isMobileMenuOpen} 
        setIsMobileMenuOpen={setIsMobileMenuOpen} 
        setIsSettingsOpen={setIsSettingsOpen} 
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-[260px] p-6 md:p-12 overflow-y-auto h-screen w-full relative">
        
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden text-white/70 hover:text-white transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <List weight="bold" size={24} />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">Upgrade Plan</h1>
              <p className="text-white/50 text-xs md:text-sm font-medium">Unlock full access and add-ons.</p>
            </div>
          </div>

          <div className="flex items-center gap-6 md:gap-8 relative z-50">
            <button className="relative text-white/50 hover:text-white/60 transition-colors">
              <Bell weight="bold" size={24} />
            </button>
            <div className="relative">
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-3 hover:bg-white/5 p-1 pr-3 rounded-full transition-colors cursor-pointer"
              >
                <div className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center font-bold text-lg border-2 border-white/20 shadow-sm uppercase">
                  {profile?.name?.charAt(0) || 'U'}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-bold text-white leading-tight">{profile?.name || 'User'}</p>
                  <p className="text-xs text-white/50 font-medium mt-0.5 uppercase">{profile?.matric_number || ''}</p>
                </div>
              </button>
              
              <ProfileDropdown 
                isOpen={isDropdownOpen} 
                onClose={() => setIsDropdownOpen(false)} 
                profile={profile}
                onOpenSettings={() => setIsSettingsOpen(true)}
              />
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto">
          {/* Referral Promo Banner */}
          <div className="bg-[#1C1C1E] rounded-2xl p-4 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-white/10 shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-sm md:text-base text-white/70 font-medium leading-relaxed">
                <span className="font-black text-white mr-2 uppercase tracking-wide">Special Offer:</span> 
                Refer a friend with your referral code and get <span className="font-black text-white">₦500 per referral!</span>
              </p>
            </div>
            <button onClick={() => navigate('/referrals')} className="relative z-10 shrink-0 w-full md:w-auto text-xs bg-white text-black px-5 py-2.5 rounded-xl font-bold uppercase tracking-wider hover:bg-gray-200 transition-colors shadow-sm hover:-translate-y-0.5">
              Invite Friends
            </button>
          </div>

          {!profile?.is_aust_verified && (
            <div className="bg-[#5D5FEF]/10 border border-[#5D5FEF]/30 rounded-2xl p-4 mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-white font-semibold">Are you an AUST Student?</h3>
                <p className="text-white/70 text-sm">Verify your @student.aust.edu.ng email in your Account Settings to unlock a student discount on all plans.</p>
              </div>
              <button onClick={() => setIsSettingsOpen(true)} className="px-5 py-2 bg-[#5D5FEF] hover:bg-[#4C4EDC] text-white text-sm font-semibold rounded-xl whitespace-nowrap transition-colors">
                Go to Settings
              </button>
            </div>
          )}

          {referrals?.referral_wallet_balance > 0 && (
            <div className="bg-gradient-to-r from-[#5D5FEF]/10 to-[#2C2C2E]/60 border border-[#5D5FEF]/30 rounded-2xl p-5 md:px-8 mb-12 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg shadow-[#5D5FEF]/5">
              <div>
                <h3 className="text-white font-semibold flex items-center gap-2 mb-1">
                  Referral Wallet Balance: <span className="text-[#5D5FEF] font-black tracking-tight text-xl">₦ {referrals.referral_wallet_balance.toLocaleString()}</span>
                </h3>
                <p className="text-white/60 text-sm">You can apply this balance to offset the price of any purchase.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0 group">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={useReferralBalance}
                  onChange={() => setUseReferralBalance(!useReferralBalance)}
                />
                <div className="w-14 h-7 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[#5D5FEF] after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#5D5FEF] group-hover:bg-white/20 peer-checked:group-hover:bg-[#4C4EDC]"></div>
                <span className="ml-3 text-sm font-bold text-white transition-colors uppercase tracking-wider">{useReferralBalance ? 'Applied' : 'Apply'}</span>
              </label>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mb-20">
            {/* Card 1: Monthly Pass */}
            <div className="flex flex-col">
              <div className="bg-[#1C1C1E] rounded-[2rem] p-8 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-white/5 mb-8 min-h-[280px] flex flex-col relative">
                <h3 className="text-xl font-medium text-white mb-3">Monthly Pass</h3>
                <p className="text-[15px] text-white/50 mb-6 leading-relaxed flex-1">
                  Full access to the core logbook automation workspace, valid for 30 days.
                </p>
                <div className="flex items-end gap-1 mb-8">
                  <span className="text-4xl font-semibold text-white tracking-tight">
                    ₦2,999
                  </span>
                  <span className="text-white/50 font-medium mb-1">/Month</span>
                </div>
                <button
                  onClick={() => handleCheckout("MONTHLY_PASS")}
                  disabled={isCheckingOut}
                  className="group relative overflow-hidden flex items-center justify-center w-full py-3.5 bg-[#2C2C2E] hover:bg-[#3a3a3c] disabled:opacity-100 disabled:cursor-wait text-white rounded-2xl font-medium text-sm transition-colors shadow-lg shadow-black/10"
                >
                  <div className={`flex items-center justify-center gap-2 transition-all duration-300 ease-in-out ${isCheckingOut ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                    {getButtonText("MONTHLY_PASS", "Get Monthly Pass")}
                    <PaperPlaneRight weight="fill" size={16} className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                  </div>
                  <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-in-out ${isCheckingOut ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                    <span className="z-10 relative text-white">Processing...</span>
                    <PaperPlaneRight weight="fill" size={24} className={`absolute z-0 text-white/10 transition-all duration-[1200ms] cubic-bezier(0.4, 0, 0.2, 1) ${isCheckingOut ? 'translate-x-[200px] -translate-y-[200px] opacity-0 scale-50' : 'translate-x-[-30px] translate-y-[30px] opacity-100 scale-150'}`} />
                  </div>
                </button>
              </div>

              <div className="px-2">
                <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-6">EVERYTHING IN TRIAL PLUS</p>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/80">Unlimited weekly log generations</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/80">Pre-set vocabulary engines</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/80">Split-screen workspace access</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/80">Live logbook page previews</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/80">PDF & Word Document Exports</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Card 2: 2-Month Bundle */}
            <div className="flex flex-col">
              <div className="bg-gradient-to-b from-[#1C1C1E] to-[#2C2C2E]/20 rounded-[2rem] p-8 shadow-sm border border-[#5D5FEF]/30 mb-8 min-h-[280px] flex flex-col relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-[#5D5FEF] text-white text-[10px] font-bold uppercase tracking-widest py-1.5 px-4 rounded-bl-xl">
                  Best Value
                </div>
                <h3 className="text-xl font-medium text-white mb-3">Optimization Bundle</h3>
                <p className="text-[15px] text-white/50 mb-6 leading-relaxed flex-1">
                  60 days of complete unlimited workspace access for your entire SIWES duration.
                </p>
                <div className="flex items-end gap-1 mb-8">
                  <span className="text-4xl font-semibold text-white tracking-tight">
                    ₦4,999
                  </span>
                  <span className="text-white/50 font-medium mb-1">/60 Days</span>
                </div>
                <button
                  onClick={() => handleCheckout("OPTIMIZATION_BUNDLE")}
                  disabled={isCheckingOut}
                  className="group relative overflow-hidden flex items-center justify-center w-full py-3.5 bg-[#5D5FEF] hover:bg-[#4C4EDC] disabled:opacity-100 disabled:cursor-wait text-white rounded-2xl font-medium text-sm transition-colors"
                >
                  <div className={`flex items-center justify-center gap-2 transition-all duration-300 ease-in-out ${isCheckingOut ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                    {getButtonText("OPTIMIZATION_BUNDLE", "Get Bundle")}
                    <PaperPlaneRight weight="fill" size={16} className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                  </div>
                  <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-in-out ${isCheckingOut ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                    <span className="z-10 relative text-white">Processing...</span>
                    <PaperPlaneRight weight="fill" size={24} className={`absolute z-0 text-white/10 transition-all duration-[1200ms] cubic-bezier(0.4, 0, 0.2, 1) ${isCheckingOut ? 'translate-x-[200px] -translate-y-[200px] opacity-0 scale-50' : 'translate-x-[-30px] translate-y-[30px] opacity-100 scale-150'}`} />
                  </div>
                </button>
              </div>

              <div className="px-2">
                <p className="text-xs font-bold text-[#5D5FEF] uppercase tracking-widest mb-6">EVERYTHING IN MONTHLY PLUS</p>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/80">Full 60-day SIWES cycle access</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/80">Save ₦1,000 compared to monthly</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/80">Priority AI processing speed</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-[15px] text-gray-700 font-medium leading-tight text-white/80">Dedicated email support</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Add-ons Section */}
          <div className="mt-20 max-w-4xl mx-auto border-t border-white/5 pt-20 pb-24">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-semibold text-white mb-4 tracking-tight">End-Of-Program Add-ons</h2>
              <p className="text-white/50 text-lg">One-time standalone purchases available at the end of your SIWES cycle.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div 
                onClick={() => handleCheckout("REPORT_GENERATION")}
                className={`bg-[#1C1C1E] rounded-3xl p-8 border border-white/10 shadow-sm flex items-center justify-between hover:border-white/20 transition-all cursor-pointer ${isCheckingOut ? 'opacity-50 pointer-events-none' : ''}`}
              >
                <div>
                  <h4 className="text-lg font-semibold text-white mb-1">Technical Report Generator</h4>
                  <p className="text-sm text-white/50 max-w-[250px]">Compiles all weekly logs into a standard 5-chapter Word document.</p>
                </div>
                <div className="text-2xl font-semibold text-white">
                  ₦{profile?.is_aust_verified ? '5,500' : '7,999'}
                </div>
              </div>

              <div 
                className={`bg-[#1C1C1E] rounded-3xl p-8 border border-white/10 shadow-sm flex items-center justify-between transition-all opacity-40 pointer-events-none relative overflow-hidden`}
              >
                <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-10">
                  <span className="px-4 py-1.5 bg-black/80 text-white text-xs font-bold uppercase tracking-widest rounded-lg border border-white/10">Under Maintenance</span>
                </div>
                <div className="relative z-0">
                  <h4 className="text-lg font-semibold text-white mb-1">Defense Slide Deck Engine</h4>
                  <p className="text-sm text-white/50 max-w-[250px]">Automatically generates your summary PowerPoint presentation.</p>
                </div>
                <div className="text-2xl font-semibold text-white relative z-0">
                  ₦{profile?.is_aust_verified ? '2,000' : '2,999'}
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        profile={profile}
      />
      
    </div>
  );
};

export default Upgrade;
