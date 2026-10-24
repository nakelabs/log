import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { House, FilePlus, Gear, SignOut, Bell, FileText, List, X, CircleNotch, DownloadSimple, Trash, CaretDown, MagicWand, FileDoc, PresentationChart } from '@phosphor-icons/react';
import ProfileDropdown from '../components/shared/ProfileDropdown';
import SettingsModal from '../components/shared/SettingsModal';
import HelpModal from '../components/shared/HelpModal';
import Sidebar from '../components/shared/Sidebar';
import Skeleton from '../components/shared/Skeleton';
import EmptyState from '../components/shared/EmptyState';
import { useToast } from '../components/shared/ToastContext';
import { getProfile, getReports, getGeneratedDocuments, getGeneratedSlides, logout, downloadReport, deleteReport } from '../services/api.js';

const Reports = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { success: toastSuccess, error: toastError } = useToast();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggingOpen, setIsLoggingOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('logs'); // 'logs', 'documents', 'slides'
  const [downloadingId, setDownloadingId] = useState(null);
  const [reportToDelete, setReportToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const location = useLocation();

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

  const { data: reports = [], isLoading: isReportsLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: getReports,
  });

  const { data: documents = [], isLoading: isDocsLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: getGeneratedDocuments,
  });

  const { data: slides = [], isLoading: isSlidesLoading } = useQuery({
    queryKey: ['slides'],
    queryFn: getGeneratedSlides,
  });

  const isLoading = isProfileLoading || isReportsLoading || isDocsLoading || isSlidesLoading;

  const handleDownload = async (id) => {
    try {
      setDownloadingId(id);
      await downloadReport(id);
    } catch (error) {
      console.error('Download failed', error);
      alert('Failed to download report. Please try again.');
    } finally {
      setDownloadingId(null);
    }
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
            
            <div className="relative w-full md:w-fit group">
              <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10 w-full overflow-x-auto flex-nowrap custom-scrollbar relative z-10">
                <button 
                  onClick={() => setActiveTab('logs')}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${activeTab === 'logs' ? 'bg-white text-black shadow-sm' : 'text-white/60 hover:text-white'}`}
                >
                  Weekly Logs
                </button>
                <button 
                  onClick={() => setActiveTab('documents')}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${activeTab === 'documents' ? 'bg-white text-black shadow-sm' : 'text-white/60 hover:text-white'}`}
                >
                  Final Reports
                </button>
                <button 
                  onClick={() => setActiveTab('slides')}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${activeTab === 'slides' ? 'bg-white text-black shadow-sm' : 'text-white/60 hover:text-white'}`}
                >
                  Presentations
                </button>
              </div>
              
              {/* Fade out indicator for mobile horizontal scroll */}
              <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[#2C2C2E] to-transparent pointer-events-none md:hidden z-20 rounded-r-2xl"></div>
              
              {/* Small "Swipe" hint text */}
              <div className="absolute -bottom-6 right-2 text-[10px] text-white/30 font-semibold uppercase tracking-widest flex items-center gap-1 md:hidden pointer-events-none">
                <span>Swipe</span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </div>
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
                              {report.image_url && (
                                <button 
                                  className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all" 
                                  title="View Image Attachment"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    window.open(report.image_url, '_blank');
                                  }}
                                >
                                  <FilePlus size={18} />
                                </button>
                              )}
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
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDownload(doc.id); }}
                              disabled={downloadingId === doc.id}
                              className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all disabled:opacity-50"
                              title="Download Report"
                            >
                              {downloadingId === doc.id ? <CircleNotch size={20} className="animate-spin" /> : <DownloadSimple size={20} />}
                            </button>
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
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDownload(slide.id); }}
                          disabled={downloadingId === slide.id}
                          className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all disabled:opacity-50"
                          title="Download Presentation"
                        >
                          {downloadingId === slide.id ? <CircleNotch size={20} className="animate-spin" /> : <DownloadSimple size={20} />}
                        </button>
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
    </div>
  );
};

export default Reports;
