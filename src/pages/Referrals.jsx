import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Wallet, Copy, CheckCircle, ShareNetwork, CurrencyCircleDollar, Money } from '@phosphor-icons/react';
import { getProfile, getReferralDetails, logout } from '../services/api';
import Sidebar from '../components/shared/Sidebar';
import SettingsModal from '../components/shared/SettingsModal';
import WithdrawalModal from '../components/shared/WithdrawalModal';
import { useToast } from '../components/shared/ToastContext';

const Referrals = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { success, error } = useToast();
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['referrals_data'],
    queryFn: async () => {
      try {
        const [profileRes, referralRes] = await Promise.all([
          getProfile(),
          getReferralDetails()
        ]);
        return { profile: profileRes, referrals: referralRes };
      } catch (err) {
        if (err.status === 401) {
          await logout();
          navigate('/');
        }
        throw err;
      }
    },
  });

  const profile = data?.profile;
  const referrals = data?.referrals;

  const referralCode = referrals?.referral_code || 'PENDING';
  const referralLink = `${window.location.origin}/register?ref=${referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    success('Referral link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const copyCodeToClipboard = () => {
    navigator.clipboard.writeText(referralCode);
    setCodeCopied(true);
    success('Referral code copied to clipboard!');
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const shareLink = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Join Log AI',
        text: 'Sign up for Log AI and get a bonus with my referral link!',
        url: referralLink,
      }).catch(console.error);
    } else {
      copyToClipboard();
    }
  };

  return (
    <div className="min-h-screen bg-[#1C1C1E] flex font-sans relative">
      <Sidebar 
        isMobileMenuOpen={isMobileMenuOpen} 
        setIsMobileMenuOpen={setIsMobileMenuOpen} 
        setIsSettingsOpen={setIsSettingsOpen} 
      />

      {/* Main Content */}
      <div className="flex-1 lg:ml-[260px] p-6 md:p-12 overflow-y-auto h-screen w-full relative z-10">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <button 
            onClick={() => navigate('/dashboard')}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors text-white/70 hover:text-white"
          >
            <ArrowLeft weight="bold" size={20} />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">Refer & Earn</h1>
            <p className="text-white/50 text-sm mt-1 font-medium">Invite friends to Log AI and earn rewards</p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-[#5D5FEF]/30 border-t-[#5D5FEF] rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="max-w-5xl space-y-8">
            
            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="relative group cursor-pointer" onClick={() => navigate('/referrals/history')}>
                <div className="bg-[#2C2C2E]/60 border border-white/10 rounded-3xl p-8 relative overflow-hidden group-hover:bg-[#3C3C3E]/60 transition-all h-full">
                  <div className="absolute -right-6 -top-6 w-32 h-32 bg-green-500/10 rounded-full blur-3xl group-hover:bg-green-500/20 transition-all"></div>
                  <Wallet size={32} weight="fill" className="text-green-400 mb-6 relative z-10" />
                  <h3 className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2 relative z-10">Available Balance</h3>
                  <div className="flex items-center justify-between relative z-10">
                    <span className="text-4xl font-black text-white tracking-tight">₦{referrals?.referral_wallet_balance?.toLocaleString() || '0'}</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setIsWithdrawModalOpen(true); }}
                      className="bg-white hover:bg-gray-200 text-black text-xs font-bold py-2 px-4 rounded-xl transition-colors shadow-lg"
                    >
                      Withdraw
                    </button>
                  </div>
                </div>
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl z-20">
                  Tap to view history
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-[5px] border-transparent border-t-black"></div>
                </div>
              </div>

              <div className="relative group cursor-pointer" onClick={() => navigate('/referrals/history')}>
                <div className="bg-[#2C2C2E]/60 border border-white/10 rounded-3xl p-8 relative overflow-hidden group-hover:bg-[#3C3C3E]/60 transition-all h-full">
                  <div className="absolute -right-6 -top-6 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-all"></div>
                  <CurrencyCircleDollar size={32} weight="fill" className="text-purple-400 mb-6 relative z-10" />
                  <h3 className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2 relative z-10">Total Earnings</h3>
                  <div className="flex items-end gap-2 relative z-10">
                    <span className="text-4xl font-black text-white tracking-tight">₦{referrals?.total_referral_earnings?.toLocaleString() || '0'}</span>
                  </div>
                </div>
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl z-20">
                  Tap to view history
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-[5px] border-transparent border-t-black"></div>
                </div>
              </div>

              <div className="relative group cursor-pointer" onClick={() => navigate('/referrals/history')}>
                <div className="bg-[#2C2C2E]/60 border border-white/10 rounded-3xl p-8 relative overflow-hidden group-hover:bg-[#3C3C3E]/60 transition-all h-full">
                  <div className="absolute -right-6 -top-6 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl group-hover:bg-orange-500/20 transition-all"></div>
                  <Money size={32} weight="fill" className="text-orange-400 mb-6 relative z-10" />
                  <h3 className="text-white/50 text-xs font-bold uppercase tracking-wider mb-2 relative z-10">Money Withdrawn/Used</h3>
                  <div className="flex items-end gap-2 relative z-10">
                    <span className="text-4xl font-black text-white tracking-tight">₦{referrals?.referral_money_used?.toLocaleString() || '0'}</span>
                  </div>
                </div>
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl z-20">
                  Tap to view history
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-[5px] border-transparent border-t-black"></div>
                </div>
              </div>

            </div>

            {/* Extra Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Clickable Total Referrals Card with Tooltip */}
              <div className="relative group cursor-pointer" onClick={() => navigate('/referrals/users')}>
                <div className="bg-[#2C2C2E]/60 border border-white/10 rounded-3xl p-8 relative overflow-hidden flex items-center justify-between transition-all hover:bg-[#3C3C3E]/60 hover:border-white/20">
                  <div>
                    <h3 className="text-white/50 text-xs font-bold uppercase tracking-wider mb-1">Total Referrals</h3>
                    <div className="text-3xl font-black text-white">{referrals?.total_referrals_count || 0}</div>
                  </div>
                  <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center group-hover:bg-white/10 transition-colors">
                    <Users size={24} weight="fill" className="text-white/70 group-hover:text-white transition-colors" />
                  </div>
                </div>
                {/* Tooltip */}
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl">
                  Tap to see all your referrals
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-[5px] border-transparent border-t-black"></div>
                </div>
              </div>

              <div className="bg-[#2C2C2E]/60 border border-white/10 rounded-3xl p-8 relative overflow-hidden flex items-center justify-between">
                <div>
                  <h3 className="text-white/50 text-xs font-bold uppercase tracking-wider mb-1">Qualified Referrals (Paid)</h3>
                  <div className="text-3xl font-black text-white">{referrals?.total_qualified_referrals || 0}</div>
                </div>
                <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center">
                  <CheckCircle size={24} weight="fill" className="text-green-400" />
                </div>
              </div>
            </div>

            {/* Main Action Area */}
            <div className="bg-[#2C2C2E]/30 backdrop-blur-3xl rounded-[2.5rem] p-6 lg:p-10 xl:p-12 border border-white/[0.05] shadow-2xl relative overflow-hidden mt-6">
              
              <div className="flex flex-col lg:flex-row gap-8 lg:gap-8 xl:gap-12 items-start relative z-10">
                <div className="flex-1 w-full min-w-0">
                  <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                    <Users size={32} weight="fill" className="text-white" />
                  </div>
                  <h2 className="text-3xl font-black text-white tracking-tight mb-4">Invite your friends. Get paid.</h2>
                  <p className="text-white/60 text-lg leading-relaxed mb-2 max-w-md">
                    Share Log AI with your classmates. Whenever someone signs up and purchases a premium plan using your link, you instantly get <span className="font-sans pr-0.5">₦</span>500 credited straight into your wallet.
                  </p>
                  <p className="text-white/40 text-xs mb-8 max-w-md italic">
                    *Terms and conditions apply
                  </p>
                  
                  <div className="flex flex-col gap-6 mt-12 max-w-[450px]">
                    {/* Link Section */}
                    <div className="space-y-2 w-full">
                      <label className="text-xs font-bold text-white/50 uppercase tracking-wider pl-2">Your Unique Referral Link</label>
                      <div className="flex items-center gap-3 bg-[#1C1C1E] border border-white/10 p-2 pl-6 rounded-2xl shadow-inner">
                        <span className="text-white font-medium text-sm flex-1 truncate opacity-80">{referralLink}</span>
                        <button 
                          onClick={copyToClipboard}
                          className={`flex items-center justify-center w-12 h-12 rounded-xl shrink-0 transition-all ${copied ? 'bg-green-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                          title="Copy Link"
                        >
                          {copied ? <CheckCircle weight="bold" size={20} /> : <Copy weight="bold" size={20} />}
                        </button>
                        <button 
                          onClick={shareLink}
                          className="hidden sm:flex items-center justify-center px-6 h-12 rounded-xl bg-white hover:bg-gray-200 text-black font-bold text-sm shrink-0 transition-all"
                        >
                          <ShareNetwork weight="bold" size={18} className="mr-2" />
                          Share
                        </button>
                      </div>
                    </div>

                    {/* Code Section */}
                    <div className="space-y-2 w-full">
                      <label className="text-xs font-bold text-white/50 uppercase tracking-wider pl-2">Referral Code</label>
                      <div className="flex items-center gap-3 bg-[#1C1C1E] border border-white/10 p-2 pl-6 rounded-2xl shadow-inner">
                        <span className="text-white font-black text-sm flex-1 truncate tracking-widest">{referralCode}</span>
                        <button 
                          onClick={copyCodeToClipboard}
                          className={`flex items-center justify-center w-12 h-12 rounded-xl shrink-0 transition-all ${codeCopied ? 'bg-green-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                          title="Copy Code"
                        >
                          {codeCopied ? <CheckCircle weight="bold" size={20} /> : <Copy weight="bold" size={20} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="w-full lg:w-[280px] xl:w-[320px] shrink-0 bg-[#1C1C1E] rounded-3xl p-6 xl:p-8 border border-white/5 shadow-inner">
                  <h3 className="text-lg font-bold text-white mb-6">How it works</h3>
                  <div className="space-y-6">
                    <div className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-white/10 text-white font-bold flex items-center justify-center shrink-0 text-sm">1</div>
                      <div>
                        <h4 className="text-white font-semibold text-sm">Share Link</h4>
                        <p className="text-white/50 text-xs mt-1 leading-relaxed">Send your unique link to friends and classmates.</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-white/10 text-white font-bold flex items-center justify-center shrink-0 text-sm">2</div>
                      <div>
                        <h4 className="text-white font-semibold text-sm">They Purchase</h4>
                        <p className="text-white/50 text-xs mt-1 leading-relaxed">Your friend buys a premium plan using your code.</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-white/10 text-white font-bold flex items-center justify-center shrink-0 text-sm">3</div>
                      <div>
                        <h4 className="text-white font-semibold text-sm">You Earn <span className="font-sans pr-0.5">₦</span>500</h4>
                        <p className="text-white/50 text-xs mt-1 leading-relaxed">You instantly earn <span className="font-sans pr-0.5">₦</span>500 credited to your referral wallet.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
      
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        profile={profile}
      />

      <WithdrawalModal 
        isOpen={isWithdrawModalOpen}
        onClose={() => setIsWithdrawModalOpen(false)}
        balance={referrals?.referral_wallet_balance || 0}
        qualifiedReferrals={referrals?.total_qualified_referrals || 0}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['referrals_data'] });
        }}
      />
    </div>
  );
};

export default Referrals;
