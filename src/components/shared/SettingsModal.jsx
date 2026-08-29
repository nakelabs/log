import React, { useState, useEffect } from 'react';
import { X, Gear as SettingsIcon, User, Shield, Link as LinkIcon, CreditCard, CircleNotch } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';
import { getSubscriptions, austRequestVerification, austVerifyCode } from '../../services/api.js';
import { useToast } from './ToastContext';

const SettingsModal = ({ isOpen, onClose, profile, setProfile }) => {
  const [activeTab, setActiveTab] = useState('general');
  const navigate = useNavigate();
  const { success: toastSuccess, error: toastError } = useToast();

  const [subscriptions, setSubscriptions] = useState([]);
  const [isLoadingSubscriptions, setIsLoadingSubscriptions] = useState(false);

  const [austEmail, setAustEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerificationStep, setIsVerificationStep] = useState(false);

  const handleRequestAustVerification = async () => {
    if (!austEmail.endsWith('@student.aust.edu.ng')) {
      toastError("Must be a valid @student.aust.edu.ng email address");
      return;
    }
    setIsVerifying(true);
    try {
      await austRequestVerification({ email: austEmail });
      toastSuccess("Verification code sent to your email.");
      setIsVerificationStep(true);
    } catch (err) {
      toastError(err?.detail || "Failed to request verification code.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerifyAustCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toastError("Please enter the 6-digit code.");
      return;
    }
    setIsVerifying(true);
    try {
      await austVerifyCode({ code: verificationCode });
      toastSuccess("Successfully verified as AUST student!");
      if (setProfile) {
        setProfile({ ...profile, is_aust_verified: true, aust_email: austEmail });
      }
      setIsVerificationStep(false);
    } catch (err) {
      toastError(err?.detail || "Invalid or expired verification code.");
    } finally {
      setIsVerifying(false);
    }
  };

  // Close on escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    const fetchSubscriptions = async () => {
      if (activeTab === 'payment' && isOpen) {
        setIsLoadingSubscriptions(true);
        try {
          const data = await getSubscriptions();
          setSubscriptions(data);
        } catch (error) {
          console.error("Failed to fetch subscriptions:", error);
        } finally {
          setIsLoadingSubscriptions(false);
        }
      }
    };
    fetchSubscriptions();
  }, [activeTab, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Body */}
      <div className="relative w-full max-w-[900px] h-[75vh] min-h-[600px] bg-[#1C1C1E] rounded-3xl shadow-2xl flex overflow-hidden border border-white/10 animate-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors z-50 p-2"
        >
          <X weight="bold" size={20} />
        </button>

        {/* Left Sidebar */}
        <div className="w-[240px] bg-[#2C2C2E]/50 border-r border-white/5 flex flex-col py-6">
          <div className="px-6 mb-6">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search" 
                className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl px-9 py-2 text-sm text-white focus:outline-none focus:border-white/20"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 space-y-1 custom-scrollbar">
            <div className="px-3 mb-2">
              <span className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Settings</span>
            </div>
            
            <button 
              onClick={() => setActiveTab('general')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${activeTab === 'general' ? 'bg-white/10 text-white font-medium' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
            >
              <SettingsIcon weight="bold" size={16} /> General
            </button>
            <button 
              onClick={() => setActiveTab('account')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${activeTab === 'account' ? 'bg-white/10 text-white font-medium' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
            >
              <User weight="bold" size={16} /> Account
            </button>
            <button 
              onClick={() => setActiveTab('privacy')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${activeTab === 'privacy' ? 'bg-white/10 text-white font-medium' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
            >
              <Shield weight="bold" size={16} /> Privacy
            </button>
            <button 
              onClick={() => setActiveTab('payment')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${activeTab === 'payment' ? 'bg-white/10 text-white font-medium' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
            >
              <CreditCard weight="bold" size={16} /> Payment
            </button>

          </div>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 bg-[#1C1C1E] overflow-y-auto">
          <div className="p-10 max-w-[600px]">
            
            {/* General / Profile Tab */}
            {activeTab === 'general' && (
              <div className="space-y-8 animate-in fade-in">
                <h2 className="text-xl font-semibold text-white">Profile</h2>
                
                <div className="flex items-center justify-between py-4 border-b border-white/10">
                  <span className="text-sm font-medium text-white/80">Avatar</span>
                  <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center font-bold text-lg uppercase">
                    {profile?.name?.charAt(0) || 'U'}
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Full name</label>
                    <input 
                      type="text" 
                      value={profile?.name || ''} 
                      readOnly 
                      className="w-full bg-[#2C2C2E] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none opacity-80 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Department</label>
                    <input 
                      type="text" 
                      value={profile?.department || ''} 
                      readOnly 
                      className="w-full bg-[#2C2C2E] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none opacity-80 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Institution</label>
                    <input 
                      type="text" 
                      value={profile?.institution || ''} 
                      placeholder="Pending backend update..."
                      readOnly 
                      className="w-full bg-[#2C2C2E] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none opacity-80 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Company Name (SIWES Placement)</label>
                    <input 
                      type="text" 
                      value={profile?.company_name || 'Not provided'} 
                      readOnly 
                      className="w-full bg-[#2C2C2E] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none opacity-80 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Company Unit/Department</label>
                    <input 
                      type="text" 
                      value={profile?.company_unit || 'Not provided'} 
                      readOnly 
                      className="w-full bg-[#2C2C2E] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none opacity-80 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">SIWES Duration (Weeks)</label>
                    <input 
                      type="text" 
                      value={profile?.siwes_duration_weeks ? `${profile.siwes_duration_weeks} weeks` : 'Not provided'} 
                      readOnly 
                      className="w-full bg-[#2C2C2E] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none opacity-80 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Matric Number</label>
                    <input 
                      type="text" 
                      value={profile?.matric_number || ''} 
                      readOnly 
                      className="w-full bg-[#2C2C2E] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none opacity-80 cursor-not-allowed uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Current Tier</label>
                    <div className="w-full flex items-center justify-between bg-[#2C2C2E] border border-white/10 rounded-xl px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-sm text-white font-medium">{profile?.is_premium ? profile.premium_plan : 'Trial Tier'}</span>
                      </div>
                      {!profile?.is_premium && (
                        <button 
                          onClick={() => { onClose(); navigate('/pricing', { state: { fromDashboard: true } }); }}
                          className="text-xs text-[#5D5FEF] font-semibold hover:text-white transition-colors"
                        >
                          Upgrade
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-8">
                  <h2 className="text-xl font-semibold text-white mb-4">AUST Student Verification</h2>
                  {profile?.is_aust_verified ? (
                    <div className="bg-[#2C2C2E] border border-green-500/20 rounded-2xl p-6 flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-green-400 font-medium">
                        <Shield weight="fill" size={20} />
                        <span>Verified AUST Student</span>
                      </div>
                      <p className="text-sm text-white/50">{profile.aust_email}</p>
                      <p className="text-xs text-white/40 mt-2">You have unlocked exclusive student discount pricing for all plans and add-ons.</p>
                    </div>
                  ) : (
                    <div className="bg-[#2C2C2E]/60 border border-white/10 rounded-2xl p-6">
                      <p className="text-sm text-white/70 mb-4">Verify your AUST student email to unlock exclusive discounted pricing.</p>
                      {!isVerificationStep ? (
                        <div className="flex flex-col gap-3">
                          <input 
                            type="email" 
                            value={austEmail}
                            onChange={(e) => setAustEmail(e.target.value)}
                            placeholder="student@student.aust.edu.ng" 
                            className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white/30"
                          />
                          <button 
                            onClick={handleRequestAustVerification}
                            disabled={isVerifying || !austEmail}
                            className="self-start px-6 py-2.5 bg-[#5D5FEF] hover:bg-[#4C4EDC] disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors"
                          >
                            {isVerifying ? 'Sending...' : 'Send Verification Code'}
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3">
                          <p className="text-xs text-white/50">Enter the 6-digit code sent to {austEmail}</p>
                          <input 
                            type="text" 
                            value={verificationCode}
                            onChange={(e) => setVerificationCode(e.target.value)}
                            placeholder="123456" 
                            maxLength={6}
                            className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white/30 tracking-[0.2em] font-mono"
                          />
                          <div className="flex gap-3">
                            <button 
                              onClick={handleVerifyAustCode}
                              disabled={isVerifying || verificationCode.length !== 6}
                              className="px-6 py-2.5 bg-[#5D5FEF] hover:bg-[#4C4EDC] disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors"
                            >
                              {isVerifying ? 'Verifying...' : 'Verify Code'}
                            </button>
                            <button 
                              onClick={() => setIsVerificationStep(false)}
                              disabled={isVerifying}
                              className="px-6 py-2.5 bg-transparent hover:bg-white/5 text-white/70 text-sm font-semibold rounded-xl transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-8">
                  <h2 className="text-xl font-semibold text-white mb-4">Preferences</h2>
                  <div className="bg-[#2C2C2E] border border-white/10 rounded-2xl p-6 opacity-60">
                    <p className="text-sm text-white/70 mb-2">Global Instructions</p>
                    <p className="text-xs text-white/40">AI will keep these in mind across all your logs within SIWES guidelines.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Account Tab */}
            {activeTab === 'account' && (
              <div className="animate-in fade-in">
                <h2 className="text-xl font-semibold text-white mb-6">Account</h2>
                
                <div className="flex flex-col">
                  {/* Row 1: Log out */}
                  <div className="flex items-center justify-between py-5 border-b border-white/10">
                    <span className="text-sm font-medium text-white/90">Log out of all devices</span>
                    <button 
                      onClick={() => { onClose(); navigate('/'); }}
                      className="px-4 py-1.5 bg-[#2C2C2E] hover:bg-[#3C3C3E] text-white text-sm font-medium rounded-lg transition-colors border border-white/10"
                    >
                      Log out
                    </button>
                  </div>

                  {/* Row 2: Delete account */}
                  <div className="flex items-center justify-between py-5 border-b border-white/10">
                    <span className="text-sm font-medium text-white/90">Delete your account</span>
                    <button className="px-4 py-1.5 bg-white hover:bg-gray-100 text-black text-sm font-medium rounded-lg transition-colors">
                      Delete account
                    </button>
                  </div>

                </div>
              </div>
            )}

            {/* Privacy Tab */}
            {activeTab === 'privacy' && (
              <div className="space-y-8 animate-in fade-in">
                <h2 className="text-xl font-semibold text-white mb-6">Privacy Policy</h2>
                
                <div className="prose prose-sm prose-invert max-w-none">
                  <p className="text-white/70 leading-relaxed">
                    Log AI takes your privacy seriously. Your logbook entries are securely stored and strictly used to generate your SIWES documents. We do not sell your personal academic data to third parties.
                  </p>
                  <ul className="space-y-3 mt-6">
                    <li>
                      <button onClick={() => { onClose(); navigate('/terms'); }} className="text-[#5D5FEF] hover:underline flex items-center gap-2">
                        Terms of Service <LinkIcon weight="bold" size={12} />
                      </button>
                    </li>
                    <li>
                      <button onClick={() => { onClose(); navigate('/privacy'); }} className="text-[#5D5FEF] hover:underline flex items-center gap-2">
                        Privacy Policy <LinkIcon weight="bold" size={12} />
                      </button>
                    </li>
                    <li>
                      <button className="text-[#5D5FEF] hover:underline flex items-center gap-2 opacity-50 cursor-not-allowed" title="Coming soon">
                        Data Processing Agreement <LinkIcon weight="bold" size={12} />
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {/* Payment Tab */}
            {activeTab === 'payment' && (
              <div className="space-y-8 animate-in fade-in">
                <h2 className="text-xl font-semibold text-white mb-6">Payment & Subscriptions</h2>
                
                <div className="bg-[#2C2C2E]/50 border border-white/5 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-white/10 bg-white/5">
                    <h3 className="text-sm font-semibold text-white">Billing History</h3>
                  </div>
                  
                  {isLoadingSubscriptions ? (
                    <div className="flex justify-center items-center py-12">
                      <CircleNotch className="w-6 h-6 text-white/50 animate-spin" />
                    </div>
                  ) : subscriptions.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <p className="text-sm text-white/50">You have no active subscriptions.</p>
                      <button 
                        onClick={() => { onClose(); navigate('/pricing', { state: { fromDashboard: true } }); }}
                        className="mt-4 px-6 py-2 bg-[#5D5FEF] hover:bg-[#4C4EDC] text-white text-sm font-semibold rounded-xl transition-colors"
                      >
                        View Plans
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/5">
                      {subscriptions.map((sub) => {
                        const formattedDate = sub.next_payment_date 
                          ? new Date(sub.next_payment_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                          : 'N/A';
                          
                        const formatPlanName = (name) => {
                          if (!name) return '';
                          return name.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
                        };
                        
                        return (
                          <div key={sub.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-3 mb-1">
                                <h4 className={`text-base font-semibold ${sub.status === 'expired' ? 'text-white/40' : 'text-white'}`}>{formatPlanName(sub.plan_name)}</h4>
                                <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                                  sub.status === 'active' ? 'bg-green-500/20 text-green-400' : 
                                  sub.status === 'success' ? 'bg-blue-500/20 text-blue-400' : 
                                  'bg-red-500/20 text-red-400'
                                }`}>
                                  {sub.status}
                                </span>
                              </div>
                              <p className="text-xs text-white/50">
                                {sub.status === 'active' ? `Next payment on ${formattedDate}` : 
                                 sub.status === 'success' ? `Purchased on ${formattedDate}` : 
                                 `Expired on ${formattedDate}`}
                              </p>
                            </div>
                            
                            <div className="text-right">
                              <p className="text-lg font-bold text-white">₦{sub.amount.toLocaleString()}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
