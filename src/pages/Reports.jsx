import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { House, FilePlus, Gear, SignOut, Bell, FileText, DownloadSimple, Eye, List, X, CircleNotch, FileDoc, PresentationChart, CaretDown, MagicWand } from '@phosphor-icons/react';
import ProfileDropdown from '../components/shared/ProfileDropdown';
import SettingsModal from '../components/shared/SettingsModal';
import HelpModal from '../components/shared/HelpModal';
import Skeleton from '../components/shared/Skeleton';
import EmptyState from '../components/shared/EmptyState';
import { getProfile, getReports, getGeneratedDocuments, getGeneratedSlides, logout } from '../services/api.js';

const Reports = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGeneratorsOpen, setIsGeneratorsOpen] = useState(false);
  const location = useLocation();

  const [profile, setProfile] = useState(null);
  const [reports, setReports] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [slides, setSlides] = useState([]);
  const [activeTab, setActiveTab] = useState('logs'); // 'logs', 'documents', 'slides'
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileData, reportsData, docsData, slidesData] = await Promise.all([
          getProfile(),
          getReports(),
          getGeneratedDocuments(),
          getGeneratedSlides()
        ]);
        setProfile(profileData);
        setReports(reportsData);
        setDocuments(docsData);
        setSlides(slidesData);
      } catch (err) {
        console.error('Failed to load reports data:', err);
        if (err.status === 401) {
          await logout();
          navigate('/');
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [navigate]);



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
            <img src="/logo.png" alt="Log AI Logo" className="h-12 w-auto object-contain brightness-0 invert" />
            <button className="lg:hidden text-white/50 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
              <X weight="bold" size={20} />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="space-y-4">
            <Link to="/dashboard" className="flex items-center gap-4 px-4 py-3.5 hover:bg-white/10 rounded-2xl font-medium transition-colors text-white/80 hover:text-white">
              <House weight="bold" size={20} />
              Dashboard
            </Link>
            <Link to="/reports" className="flex items-center gap-4 px-4 py-3.5 bg-white/20 rounded-2xl font-medium transition-colors">
              <FileText weight="bold" size={20} />
              All Reports
            </Link>
            <button onClick={() => navigate('/workspace/new')} className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-white/10 rounded-2xl font-medium transition-colors text-white/80 hover:text-white">
              <FilePlus weight="bold" size={20} />
              Create New Log
            </button>
            
            <div>
              <button onClick={() => setIsGeneratorsOpen(!isGeneratorsOpen)} className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl font-medium transition-colors ${location.pathname.startsWith('/generate-') ? 'bg-white/10 text-white' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}>
                <div className="flex items-center gap-4">
                  <MagicWand weight="bold" size={20} />
                  Generators
                </div>
                <CaretDown weight="bold" size={16} className={`transition-transform duration-300 ${isGeneratorsOpen ? 'rotate-180' : ''}`} />
              </button>
              
              <div className={`overflow-hidden transition-all duration-300 ${isGeneratorsOpen ? 'max-h-40 opacity-100 mt-2' : 'max-h-0 opacity-0'}`}>
                <div className="ml-4 pl-4 border-l-2 border-white/10 space-y-2">
                  <Link to="/generate-report" className={`flex items-center gap-4 px-4 py-3 rounded-2xl font-medium transition-colors ${location.pathname === '/generate-report' ? 'bg-white/20 text-white' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}>
                    <FileDoc weight="bold" size={20} />
                    Final Report
                  </Link>
                  <Link to="/generate-slides" className={`flex items-center gap-4 px-4 py-3 rounded-2xl font-medium transition-colors ${location.pathname === '/generate-slides' ? 'bg-white/20 text-white' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}>
                    <PresentationChart weight="bold" size={20} />
                    Presentation Slides
                  </Link>
                </div>
              </div>
            </div>
          </nav>
        </div>

        {/* Bottom Links */}
        <div className="space-y-4">
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-white/10 rounded-2xl font-medium transition-colors text-white/80 hover:text-white"
          >
            <Gear weight="bold" size={20} />
            Settings
          </button>
          <button onClick={async () => { await logout(); navigate('/'); }} className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-white/10 rounded-2xl font-medium transition-colors text-white/80 hover:text-white">
            <SignOut weight="bold" size={20} />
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
              <List weight="bold" size={24} />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">All Reports</h1>
              <p className="text-white/50 text-xs md:text-sm font-medium">Your complete SIWES logbook history.</p>
            </div>
          </div>

          <div className="flex items-center gap-6 md:gap-8">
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
                onOpenSettings={() => setIsSettingsOpen(true)}
                onOpenHelp={() => setIsHelpOpen(true)}
                profile={profile}
              />
            </div>
          </div>
        </div>

        {/* All Reports List */}
        <div className="bg-[#2C2C2E] rounded-[2rem] p-8 md:p-10 shadow-sm border border-white/5 min-h-[60vh]">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">History</h2>
              <div className="text-sm font-medium text-white/50">
                {activeTab === 'logs' ? `${reports.length} Logs` : activeTab === 'documents' ? `${documents.length} Final Reports` : `${slides.length} Presentations`}
              </div>
            </div>
            
            <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10 w-fit">
              <button 
                onClick={() => setActiveTab('logs')}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${activeTab === 'logs' ? 'bg-white text-black shadow-sm' : 'text-white/60 hover:text-white'}`}
              >
                Weekly Logs
              </button>
              <button 
                onClick={() => setActiveTab('documents')}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${activeTab === 'documents' ? 'bg-white text-black shadow-sm' : 'text-white/60 hover:text-white'}`}
              >
                Final Reports
              </button>
              <button 
                onClick={() => setActiveTab('slides')}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${activeTab === 'slides' ? 'bg-white text-black shadow-sm' : 'text-white/60 hover:text-white'}`}
              >
                Presentations
              </button>
            </div>
          </div>

          <div className="space-y-4 md:space-y-3">
            {isLoading ? (
              <>
                <Skeleton className="h-[88px] w-full" />
                <Skeleton className="h-[88px] w-full" />
                <Skeleton className="h-[88px] w-full" />
                <Skeleton className="h-[88px] w-full" />
              </>
            ) : (
              <>
                {activeTab === 'logs' && (
                  reports.length === 0 ? (
                    <EmptyState 
                      title="No reports yet" 
                      description="You haven't generated any weekly logs yet. Head to the dashboard to create your first log!" 
                      actionText="Create Log" 
                      onAction={() => navigate('/workspace/new')} 
                      iconType="document"
                    />
                  ) : (
                    reports.map((report) => {
                      const dateObj = new Date(report.updated_at);
                      const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                      const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                      const titleSnippet = report.compiled_content?.substring(0, 50) + '...' || `Week ${report.week_number} Log`;
                      
                      return (
                        <div key={report.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 md:p-4 hover:bg-white/5 rounded-2xl transition-colors border border-white/5 md:border-transparent hover:border-white/5 gap-4 md:gap-0 cursor-pointer group bg-white/[0.02] md:bg-transparent" onClick={() => navigate(`/workspace/${report.week_number}`)}>
                          
                          {/* Top Section (Mobile) / Left Section (Desktop) */}
                          <div className="flex items-start md:items-center justify-between w-full md:w-2/5 gap-4 md:gap-5">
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
                          <div className="hidden md:flex w-1/5 items-center justify-center">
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
                                <Eye weight="bold" size={18} />
                              </button>
                              {report.image_url && (
                                 <button className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all" title="View Image Attachment">
                                   <FilePlus size={18} />
                                 </button>
                              )}
                              <button className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all" title="Download">
                                <DownloadSimple weight="bold" size={18} />
                              </button>
                            </div>
                          </div>
                          
                        </div>
                      );
                    })
                  )
                )}

                {activeTab === 'documents' && (
                  documents.length === 0 ? (
                    <EmptyState 
                      title="No final reports yet" 
                      description="You haven't generated a final technical report document yet." 
                      actionText="Generate Report" 
                      onAction={() => navigate('/generate-report')} 
                      iconType="document"
                    />
                  ) : (
                    documents.map((doc) => {
                      const dateObj = new Date(doc.created_at || doc.updated_at || Date.now());
                      const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                      const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                      
                      return (
                        <div key={doc.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 md:p-4 hover:bg-white/5 rounded-2xl transition-colors border border-white/5 md:border-transparent hover:border-white/5 gap-4 md:gap-0 group bg-white/[0.02] md:bg-transparent">
                          <div className="flex items-start md:items-center justify-between w-full md:w-1/2 gap-4 md:gap-5">
                            <div className="flex items-center gap-4 md:gap-5 flex-1 min-w-0">
                              <div className="w-12 h-12 rounded-full bg-white/5 group-hover:bg-white/10 flex items-center justify-center text-blue-400 font-bold shrink-0 transition-colors">
                                <FileDoc weight="fill" size={24} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className="text-sm font-bold text-white">SIWES Technical Report</h4>
                                <p className="text-xs text-white/50 font-medium mt-0.5">{dateStr} • {timeStr}</p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-end w-full md:w-auto md:flex-1 gap-4 border-t border-white/5 md:border-t-0 pt-4 md:pt-0 mt-1 md:mt-0">
                            <div className="px-3 py-1.5 text-xs font-bold rounded-full uppercase tracking-wider text-green-400 bg-green-500/10">
                              Ready
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )
                )}

                {activeTab === 'slides' && (
                  slides.length === 0 ? (
                    <EmptyState 
                      title="No slides yet" 
                      description="You haven't generated any presentation slides yet." 
                      actionText="Generate Slides" 
                      onAction={() => navigate('/generate-slides')} 
                      iconType="presentation"
                    />
                  ) : (
                slides.map((slide) => {
                  const dateObj = new Date(slide.created_at || slide.updated_at || Date.now());
                  const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                  const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                  
                  return (
                    <div key={slide.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 md:p-4 hover:bg-white/5 rounded-2xl transition-colors border border-white/5 md:border-transparent hover:border-white/5 gap-4 md:gap-0 group bg-white/[0.02] md:bg-transparent">
                      <div className="flex items-start md:items-center justify-between w-full md:w-1/2 gap-4 md:gap-5">
                        <div className="flex items-center gap-4 md:gap-5 flex-1 min-w-0">
                          <div className="w-12 h-12 rounded-full bg-white/5 group-hover:bg-white/10 flex items-center justify-center text-orange-400 font-bold shrink-0 transition-colors">
                            <PresentationChart weight="fill" size={24} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-sm font-bold text-white">Defense Presentation</h4>
                            <p className="text-xs text-white/50 font-medium mt-0.5">{dateStr} • {timeStr}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-end w-full md:w-auto md:flex-1 gap-4 border-t border-white/5 md:border-t-0 pt-4 md:pt-0 mt-1 md:mt-0">
                        <div className="px-3 py-1.5 text-xs font-bold rounded-full uppercase tracking-wider text-green-400 bg-green-500/10">
                          Ready
                        </div>
                      </div>
                    </div>
                  );
                })
              )
            )}
            </>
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
    </div>
  );
};

export default Reports;
