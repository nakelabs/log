import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, FilePlus, Settings, LogOut, Bell, Zap, FileText, CheckCircle, Download, Eye, Menu, X, Loader2 } from 'lucide-react';
import ProfileDropdown from '../components/shared/ProfileDropdown';
import SettingsModal from '../components/shared/SettingsModal';
import { getProfile, getRecentReports, logout } from '../services/api.js';

const Dashboard = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileData, reportsData] = await Promise.all([
          getProfile(),
          getRecentReports()
        ]);
        setProfile(profileData);
        setRecentReports(reportsData);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        if (err.status === 401) {
          logout();
          navigate('/');
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1C1C1E] flex items-center justify-center font-sans">
        <Loader2 className="w-8 h-8 text-white/50 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1C1C1E] flex font-sans relative">
      
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`w-[260px] bg-[#2C2C2E] text-white rounded-r-[2.5rem] py-10 px-6 flex flex-col justify-between fixed h-screen shadow-xl z-30 transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div>
          {/* Logo Area */}
          <div className="flex items-center justify-between mb-16 px-2">
            <img src="/logo.png" alt="Log AI Logo" className="h-8 w-auto object-contain brightness-0 invert" />
            <button className="lg:hidden text-white/50 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
              <X size={20} />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="space-y-4">
            <Link to="/dashboard" className="flex items-center gap-4 px-4 py-3.5 bg-white/20 rounded-2xl font-medium transition-colors">
              <Home size={20} />
              Dashboard
            </Link>
            <Link to="/reports" className="flex items-center gap-4 px-4 py-3.5 hover:bg-white/10 rounded-2xl font-medium transition-colors text-white/80 hover:text-white">
              <FileText size={20} />
              All Reports
            </Link>
            <button onClick={() => navigate('/workspace/new')} className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-white/10 rounded-2xl font-medium transition-colors text-white/80 hover:text-white">
              <FilePlus size={20} />
              Create New Log
            </button>
          </nav>
        </div>

        {/* Bottom Links */}
        <div className="space-y-4">
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-white/10 rounded-2xl font-medium transition-colors text-white/80 hover:text-white"
          >
            <Settings size={20} />
            Settings
          </button>
          <button onClick={() => navigate('/')} className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-white/10 rounded-2xl font-medium transition-colors text-white/80 hover:text-white">
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-[260px] p-6 md:p-12 overflow-y-auto h-screen w-full">
        
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8 md:mb-12">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden text-white/70 hover:text-white transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">Dashboard</h1>
              <p className="text-white/50 text-xs md:text-sm font-medium">Welcome back, {profile?.name?.split(' ')[0] || 'User'}.</p>
            </div>
          </div>

          <div className="flex items-center gap-6 md:gap-8">
            <button className="relative text-white/50 hover:text-white/60 transition-colors">
              <Bell size={24} />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#1C1C1E]"></span>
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
                onOpenSettings={() => setIsSettingsOpen(true)}
                profile={profile}
              />
            </div>
          </div>
        </div>

        {/* Metrics/Credit Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Card 1 */}
          <div className="bg-[#2C2C2E] rounded-[2rem] p-8 shadow-sm border border-white/5 flex flex-col justify-between hover:bg-[#333335] transition-colors">
            <div className="mb-8">
              <span className="text-white/50 font-semibold text-xs tracking-wider uppercase">Active Plan</span>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white mb-1">{profile?.is_premium ? profile.premium_plan : 'Trial Tier'}</h3>
              <p className="text-xs text-green-400 font-medium">{profile?.is_premium ? 'Premium active' : 'Free forever'}</p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-[#2C2C2E] rounded-[2rem] p-8 shadow-sm border border-white/5 flex flex-col justify-between hover:bg-[#333335] transition-colors">
            <div className="mb-8">
              <span className="text-white/50 font-semibold text-xs tracking-wider uppercase">Logs Available</span>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white mb-1">{profile?.free_generations_left}</h3>
              <p className="text-xs text-white/50 font-medium">Generations remaining</p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-[#2C2C2E] rounded-[2rem] p-8 shadow-sm border border-white/5 flex flex-col justify-between hover:bg-[#333335] transition-colors">
            <div className="mb-8">
              <span className="text-white/50 font-semibold text-xs tracking-wider uppercase">Total Generated</span>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white mb-1">{profile?.total_weeks_logged}</h3>
              <p className="text-xs text-white/50 font-medium">Weeks logged</p>
            </div>
          </div>
        </div>

        {/* Recent Reports List */}
        <div className="bg-[#2C2C2E] rounded-[2rem] p-8 md:p-10 shadow-sm border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-white">Recent Reports</h2>
            <button className="text-sm font-semibold text-white/50 hover:text-white transition-colors">View All</button>
          </div>

          <div className="space-y-4 md:space-y-3">
            {recentReports.length === 0 ? (
              <div className="py-8 text-center text-white/40 text-sm font-medium border border-dashed border-white/10 rounded-2xl">
                No recent reports found. Time to create your first log!
              </div>
            ) : (
              recentReports.map((report) => {
                const dateObj = new Date(report.updated_at);
                const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                const titleSnippet = report.compiled_content?.substring(0, 40) + '...' || `Week ${report.week_number} Log`;
                
                return (
                  <div key={report.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 md:p-4 hover:bg-white/5 rounded-2xl transition-colors border border-white/5 md:border-transparent hover:border-white/5 gap-4 md:gap-0 cursor-pointer group bg-white/[0.02] md:bg-transparent" onClick={() => navigate(`/workspace/${report.week_number}`)}>
                    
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
                      <div className="flex items-center gap-1 md:gap-2 shrink-0">
                        <button className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all" title="View">
                          <Eye size={18} />
                        </button>
                        <button className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all" title="Download">
                          <Download size={18} />
                        </button>
                      </div>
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
    </div>
  );
};

export default Dashboard;
