import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { House, FilePlus, Gear, SignOut, Bell, FileText, CheckCircle, DownloadSimple, List, X, CircleNotch, FileDoc, PresentationChart, CaretDown, MagicWand, Trash } from '@phosphor-icons/react';
import ProfileDropdown from '../components/shared/ProfileDropdown';
import SettingsModal from '../components/shared/SettingsModal';
import HelpModal from '../components/shared/HelpModal';
import CompleteProfileBanner from '../components/shared/CompleteProfileBanner';
import Sidebar from '../components/shared/Sidebar';
import Skeleton from '../components/shared/Skeleton';
import EmptyState from '../components/shared/EmptyState';
import SupportChat from '../components/shared/SupportChat';
import { useToast } from '../components/shared/ToastContext';
import { getProfile, getRecentReports, logout, verifyPayment, deleteReport } from '../services/api.js';

const Dashboard = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGeneratorsOpen, setIsGeneratorsOpen] = useState(false);
  const [isLoggingOpen, setIsLoggingOpen] = useState(false);
  const [showCompleteProfile, setShowCompleteProfile] = useState(false);
  const [greeting, setGreeting] = useState('');
  const [reportToDelete, setReportToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // State handles from React Router
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { success: toastSuccess, error: toastError } = useToast();

  useEffect(() => {
    const hour = new Date().getHours();
    let timeGreeting = 'Good evening';
    if (hour < 12) timeGreeting = 'Good morning';
    else if (hour < 18) timeGreeting = 'Good afternoon';

    const greetings = [
      timeGreeting,
      'Welcome back boss',
      'I am active',
      "Let's work",
      'Ready when you are',
      'Great to see you again',
      "Let's get things done"
    ];
    
    const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
    setGreeting(randomGreeting);
  }, []);

  const queryClient = useQueryClient();

  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      try {
        return await getProfile();
      } catch (err) {
        if (err.status === 401) {
          await logout();
          navigate('/');
        }
        throw err;
      }
    },
  });

  const { data: recentReports = [], isLoading: isReportsLoading } = useQuery({
    queryKey: ['recentReports'],
    queryFn: getRecentReports,
  });

  const isLoading = isProfileLoading || isReportsLoading;

  const getPlanMaxCredits = () => {
    const plan = (profile?.premium_plan || '').toLowerCase();
    if (plan.includes('monthly') || plan.includes('pass')) return 2500000;
    if (plan.includes('optimization') || plan.includes('bundle')) return 5000000;
    return Math.max(profile?.credits_remaining || 10000, 10000); 
  };
  
  const maxCredits = getPlanMaxCredits();
  const creditsPercentage = Math.min(((profile?.credits_remaining || 0) / maxCredits) * 100, 100);

  useEffect(() => {
    if (profile && profile.is_profile_complete === false) {
      setShowCompleteProfile(true);
    }
  }, [profile]);

  const handleProfileCompleted = async () => {
    await queryClient.invalidateQueries({ queryKey: ['profile'] });
    setShowCompleteProfile(false);
  };

  const handleConfirmDelete = async () => {
    if (!reportToDelete) return;
    try {
      setIsDeleting(true);
      await deleteReport(reportToDelete.week_number);
      toastSuccess(`Week ${reportToDelete.week_number} report deleted successfully.`);
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['recent-reports'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setReportToDelete(null);
    } catch (err) {
      console.error('Delete report failed', err);
      toastError(err?.detail || err?.message || 'Failed to delete report.');
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    const verify = async () => {
      const reference = searchParams.get('reference') || searchParams.get('trxref');
      if (reference) {
        try {
          await verifyPayment(reference);
          toastSuccess('Payment successful! Your premium plan is now active.');
          const updatedProfile = await getProfile();
          setProfile(updatedProfile);
        } catch (err) {
          toastError(err.detail || err.message || 'Payment verification failed.');
        } finally {
          searchParams.delete('reference');
          searchParams.delete('trxref');
          setSearchParams(searchParams);
        }
      }
    };
    verify();
  }, [searchParams, setSearchParams, toastSuccess, toastError]);

  useEffect(() => {
    if (location.state?.openSettings) {
      setIsSettingsOpen(true);
      // Clear the state so it doesn't trigger again on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  return (
    <div className="min-h-screen bg-[#38393D] flex font-sans relative">
      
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
      <div className="flex-1 lg:ml-[260px] p-6 md:p-12 overflow-y-auto h-screen w-full relative z-10">
        
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8 md:mb-12">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden text-white/70 hover:text-white transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <List weight="bold" size={24} />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">{greeting}, {profile?.name?.split(' ')[0] || 'User'}.</h1>
            </div>
          </div>

          <div className="flex items-center gap-6 md:gap-8">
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
                onOpenSettings={() => setIsSettingsOpen(true)}
                onOpenHelp={() => setIsHelpOpen(true)}
                profile={profile}
              />
            </div>
          </div>
        </div>

        {/* Profile Completion Banner */}
        {showCompleteProfile && (
          <CompleteProfileBanner onComplete={handleProfileCompleted} profile={profile} />
        )}

        {/* Referral Promo Banner */}
        <div className="bg-[#1C1C1E] rounded-[2rem] p-6 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-white/10 shadow-sm relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-sm md:text-base text-white/70 font-medium leading-relaxed">
              <span className="font-black text-white mr-2 uppercase tracking-wide">Special Offer:</span> 
              Refer a friend with your referral code and get <span className="font-black text-white">₦500 per referral!</span>
            </p>
          </div>
          <button onClick={() => navigate('/referrals')} className="relative z-10 shrink-0 w-full md:w-auto text-xs bg-white text-black px-6 py-3 rounded-xl font-bold uppercase tracking-wider hover:bg-gray-200 transition-colors shadow-sm hover:-translate-y-0.5 hover:shadow-md">
            Invite Friends
          </button>
        </div>

        {/* Metrics/Credit Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {isLoading ? (
            <>
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
            </>
          ) : (
            <>
              {/* Card 1 */}
              <div className="bg-[#2C2C2E]/30 backdrop-blur-3xl rounded-[2rem] p-8 border border-white/[0.08] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_32px_rgba(0,0,0,0.4)] flex flex-col justify-between hover:-translate-y-1 hover:bg-[#2C2C2E]/40 hover:border-white/[0.12] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_12px_40px_rgba(0,0,0,0.5)] transition-all duration-500 relative overflow-hidden group">
                <div className="mb-8 relative z-10">
                  <span className="text-white/50 font-semibold text-xs tracking-wider uppercase">Active Plan</span>
                </div>
                <div className="relative z-10">
                  <h3 
                    className="text-lg md:text-xl font-bold text-white mb-1 tracking-tight truncate"
                    title={profile?.is_premium && profile.premium_plan ? profile.premium_plan.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') : 'Trial Tier'}
                  >
                    {profile?.is_premium && profile.premium_plan 
                      ? profile.premium_plan.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') 
                      : 'Trial Tier'}
                  </h3>
                  <p className="text-xs text-green-400 font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                    {profile?.is_premium ? 'Premium active' : 'Free forever'}
                  </p>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-[#2C2C2E]/30 backdrop-blur-3xl rounded-[2rem] p-8 border border-white/[0.08] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_32px_rgba(0,0,0,0.4)] flex flex-col justify-between hover:-translate-y-1 hover:bg-[#2C2C2E]/40 hover:border-white/[0.12] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_12px_40px_rgba(0,0,0,0.5)] transition-all duration-500 relative overflow-hidden group">
                <div className="mb-8 relative z-10">
                  <span className="text-white/50 font-semibold text-xs tracking-wider uppercase">Account Balance</span>
                </div>
                <div className="flex items-end justify-between relative z-10">
                  <div>
                    <h3 className="text-3xl font-black text-white mb-1 tracking-tight">{profile?.credits_remaining || 0}</h3>
                    <p className="text-xs text-white/50 font-medium">Credits remaining</p>
                    {!profile?.is_premium && profile?.free_generations_left > 0 && (
                      <p className="text-[10px] text-green-400 font-bold mt-1.5 uppercase tracking-wide">
                        + {profile.free_generations_left} Free Generations
                      </p>
                    )}
                  </div>
                  <div className="relative w-12 h-12 shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path className="text-white/10" strokeDasharray="100 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                      <path className="text-[#5D5FEF] group-hover:text-blue-400 transition-colors duration-500" strokeDasharray={`${creditsPercentage}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-[#2C2C2E]/30 backdrop-blur-3xl rounded-[2rem] p-8 border border-white/[0.08] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_32px_rgba(0,0,0,0.4)] flex flex-col justify-between hover:-translate-y-1 hover:bg-[#2C2C2E]/40 hover:border-white/[0.12] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_12px_40px_rgba(0,0,0,0.5)] transition-all duration-500 relative overflow-hidden group">
                <div className="mb-8 relative z-10">
                  <span className="text-white/50 font-semibold text-xs tracking-wider uppercase">Total Generated</span>
                </div>
                <div className="relative z-10">
                  <h3 className="text-3xl font-black text-white mb-1 tracking-tight">{profile?.total_weeks_logged}</h3>
                  <p className="text-xs text-white/50 font-medium">Weeks logged</p>
                </div>
                {/* Sparkline decoration */}
                <div className="absolute bottom-0 left-0 right-0 h-12 opacity-20 group-hover:opacity-40 transition-opacity flex items-end px-6 gap-1.5 z-0">
                  {[30, 50, 40, 70, 55, 85, 100].map((h, i) => (
                    <div key={i} className="flex-1 bg-[#5D5FEF] rounded-t-sm" style={{ height: `${h}%` }}></div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Active Perks / Add-ons */}
        {(profile?.has_report_generation_access || profile?.has_slide_generation_access || profile?.is_aust_verified) && (
          <div className="flex flex-wrap gap-3 mb-8">
            {profile?.is_aust_verified && (
              <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                AUST Verified Student
              </div>
            )}
            {profile?.has_report_generation_access && (
              <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                Report Generation Pass
              </div>
            )}
            {profile?.has_slide_generation_access && (
              <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                Slide Generation Pass
              </div>
            )}
          </div>
        )}

        {/* Recent Reports List */}
        <div className="bg-[#2C2C2E]/20 backdrop-blur-3xl rounded-[2rem] p-8 md:p-10 border border-white/[0.05] shadow-[inset_0_1px_1px_rgba(255,255,255,0.02),0_8px_32px_rgba(0,0,0,0.4)] relative z-10">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-white">Recent Reports</h2>
            <button onClick={() => navigate('/reports')} className="text-sm font-semibold text-white/50 hover:text-white transition-colors">View All</button>
          </div>

          <div className="space-y-4 md:space-y-3">
            {isLoading ? (
              <>
                <Skeleton className="h-[88px] w-full" />
                <Skeleton className="h-[88px] w-full" />
                <Skeleton className="h-[88px] w-full" />
              </>
            ) : recentReports.length === 0 ? (
              <EmptyState 
                title="No reports yet" 
                description="You haven't generated any weekly logs yet. Let's create your first one." 
                actionText="Create Log" 
                onAction={() => navigate('/workspace/new')} 
                iconType="document"
              />
            ) : (
              recentReports.map((report) => {
                const dateObj = new Date(report.updated_at);
                const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                const titleSnippet = report.compiled_content?.substring(0, 40) + '...' || `Week ${report.week_number} Log`;
                
                return (
                  <div key={report.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 md:p-4 rounded-2xl transition-all duration-500 border border-transparent md:border-transparent gap-4 md:gap-0 cursor-pointer group hover:bg-[#2C2C2E]/40 hover:backdrop-blur-3xl hover:border-white/[0.08] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_4px_20px_rgba(0,0,0,0.3)] hover:-translate-y-0.5" onClick={() => navigate(`/workspace/${report.week_number}`)}>
                    
                    {/* Top Section (Mobile) / Left Section (Desktop) */}
                    <div className="flex items-start md:items-center justify-between w-full md:w-1/3 gap-4 md:gap-5">
                      <div className="flex items-center gap-4 md:gap-5 flex-1 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-white/5 group-hover:bg-white/10 flex items-center justify-center text-gray-300 font-bold shrink-0 transition-colors">
                          W{report.week_number}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-bold text-white">Week {report.week_number}</h4>
                          <p className="text-xs text-white/50 font-medium truncate mt-0.5">{titleSnippet}</p>
                        </div>
                      </div>
                      
                      {/* Status Pill (Mobile only) */}
                      <div className="md:hidden shrink-0 mt-1">
                        <span className="px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider text-white/50 bg-white/10">
                          Compiled
                        </span>
                      </div>
                    </div>

                    {/* Status Pill (Desktop only) */}
                    <div className="hidden md:flex w-1/4 items-center justify-center">
                      <span className="px-3 py-1 text-[11px] font-bold rounded-full uppercase tracking-wider text-white/50 bg-white/10">
                        Compiled
                      </span>
                    </div>

                    {/* Bottom Section (Mobile) / Right Section (Desktop) */}
                    <div className="flex items-center justify-between w-full md:w-auto md:flex-1 md:justify-end gap-4 border-t border-white/5 md:border-t-0 pt-4 md:pt-0 mt-1 md:mt-0">
                      <div className="text-xs text-white/50 font-medium">
                        {dateStr} &nbsp;•&nbsp; {timeStr}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setReportToDelete(report);
                        }}
                        className="p-2 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                        title={`Delete Week ${report.week_number}`}
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                    
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        profile={profile}
      />
      
      <HelpModal 
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      {/* Delete Report Confirmation Modal */}
      {reportToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in p-4">
          <div className="bg-[#1C1C1E] border border-white/10 p-6 md:p-8 rounded-2xl max-w-sm w-full text-center shadow-2xl">
            <div className="w-12 h-12 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
              <Trash size={24} weight="bold" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Delete Week {reportToDelete.week_number}?</h3>
            <p className="text-sm text-white/70 mb-6 leading-relaxed">
              Are you sure you want to delete Week {reportToDelete.week_number}? This will permanently remove this report and its associated chat history.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setReportToDelete(null)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-bold transition-colors flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <CircleNotch size={18} className="animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  'Yes, Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Floating Simulated AI Support Chat */}
      <SupportChat />
    </div>
  );
};

export default Dashboard;
