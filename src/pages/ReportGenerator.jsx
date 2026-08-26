import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { House, FilePlus, Gear, SignOut, Bell, FileText, List, X, CircleNotch, UploadSimple, FileDoc, PresentationChart, CaretDown, MagicWand } from '@phosphor-icons/react';
import ProfileDropdown from '../components/shared/ProfileDropdown';
import SettingsModal from '../components/shared/SettingsModal';
import HelpModal from '../components/shared/HelpModal';
import GenerationLoader from '../components/shared/GenerationLoader';
import { useToast } from '../components/shared/ToastContext';
import { getProfile, logout, generateDocument, getVerifiedGuides } from '../services/api.js';

const ReportGenerator = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGeneratorsOpen, setIsGeneratorsOpen] = useState(true); // Open by default since we are on it
  const location = useLocation();

  const [profile, setProfile] = useState(null);
  const [isPageLoading, setIsPageLoading] = useState(true);

  // Form state
  const [internshipPeriod, setInternshipPeriod] = useState('');
  const [academicSupervisor, setAcademicSupervisor] = useState('');
  const [industrySupervisor, setIndustrySupervisor] = useState('');
  
  const [guideSource, setGuideSource] = useState('verified'); // 'verified' | 'custom'
  const [verifiedGuides, setVerifiedGuides] = useState([]);
  const [selectedGuideId, setSelectedGuideId] = useState('');
  const [reportGuideFile, setReportGuideFile] = useState(null);
  const [step, setStep] = useState(1);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const { success, error: toastError } = useToast();

  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const profileData = await getProfile();
        setProfile(profileData);
        
        if (profileData?.has_report_generation_access) {
          try {
            const guides = await getVerifiedGuides();
            setVerifiedGuides(guides);
            if (guides.length > 0) {
              setSelectedGuideId(guides[0].id.toString());
            }
          } catch (guideErr) {
            console.error('Failed to load verified guides:', guideErr);
          }
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
        if (err.status === 401) {
          await logout();
          navigate('/');
        }
      } finally {
        setIsPageLoading(false);
      }
    };
    fetchInitialData();
  }, [navigate]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setReportGuideFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setReportGuideFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (guideSource === 'custom' && !reportGuideFile) {
      toastError('Please upload a report guide document.');
      return;
    }
    
    if (guideSource === 'verified' && !selectedGuideId) {
      toastError('Please select a verified report guide.');
      return;
    }

    setIsGenerating(true);

    try {
      const formData = new FormData();
      if (guideSource === 'verified') {
        formData.append('report_guide_id', selectedGuideId);
      } else {
        formData.append('report_guide', reportGuideFile);
      }
      formData.append('internship_period', internshipPeriod);
      formData.append('academic_supervisor', academicSupervisor);
      formData.append('industry_supervisor', industrySupervisor);

      await generateDocument(formData);
      
      success('Document generated successfully! Check your downloads.');
      
    } catch (err) {
      console.error('Generation failed:', err);
      toastError(err.detail || err.message || 'Failed to generate document. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };



  return (
    <div className="min-h-screen bg-[#1C1C1E] flex font-sans relative">
      
      {isGenerating && <GenerationLoader type="document" />}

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
          <div className="flex items-center justify-between mb-16 px-2">
            <img src="/logo.png" alt="Log AI Logo" className="h-12 w-auto object-contain brightness-0 invert" />
            <button className="lg:hidden text-white/50 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
              <X weight="bold" size={20} />
            </button>
          </div>

          <nav className="space-y-4">
            <Link to="/dashboard" className="flex items-center gap-4 px-4 py-3.5 hover:bg-white/10 rounded-2xl font-medium transition-colors text-white/80 hover:text-white">
              <House weight="bold" size={20} />
              Dashboard
            </Link>
            <Link to="/reports" className="flex items-center gap-4 px-4 py-3.5 hover:bg-white/10 rounded-2xl font-medium transition-colors text-white/80 hover:text-white">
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
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">Final Report Generator</h1>
              <p className="text-white/50 text-xs md:text-sm font-medium">Generate your official SIWES technical report document.</p>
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

        {/* Generator Form */}
        <div className="max-w-3xl mx-auto">
          {profile && !profile.has_report_generation_access ? (
            <div className="bg-[#2C2C2E] rounded-[2rem] p-12 shadow-sm border border-white/5 text-center flex flex-col items-center">
              <div className="w-20 h-20 bg-orange-500/20 text-orange-400 rounded-full flex items-center justify-center mb-6">
                <FileDoc weight="fill" size={40} />
              </div>
              <h2 className="text-3xl font-black text-white mb-4">Unlock Final Report Generation</h2>
              <p className="text-white/50 font-medium mb-10 max-w-lg mx-auto leading-relaxed">
                You need a one-time Report Generation pass to automatically structure and format your official SIWES technical report.
              </p>
              <button 
                onClick={() => navigate('/pricing', { state: { fromDashboard: true } })}
                className="px-8 py-4 bg-white hover:bg-gray-200 text-black font-black text-sm uppercase tracking-widest rounded-2xl transition-all shadow-md"
              >
                Get Access Now
              </button>
            </div>
          ) : (
            <div className="bg-[#2C2C2E] rounded-[2rem] p-8 md:p-12 shadow-sm border border-white/5">
              <div className="mb-10">
              <h2 className="text-2xl font-bold text-white mb-2">{step === 1 ? 'Step 1: Upload Guide' : 'Step 2: Internship Details'}</h2>
              <p className="text-white/50 text-sm font-medium">{step === 1 ? 'Upload your school report guide document to proceed.' : 'Fill in the necessary details to generate your final Word document.'}</p>
            </div>

            <form onSubmit={step === 1 ? (e) => { e.preventDefault(); setStep(2); } : handleSubmit} className="space-y-8">
              
              {step === 1 && (
                <>
                  <div className="flex bg-white/5 p-1 rounded-2xl mb-8">
                    <button
                      type="button"
                      onClick={() => setGuideSource('verified')}
                      className={`flex-1 py-3 text-sm font-bold rounded-xl transition-colors ${guideSource === 'verified' ? 'bg-white text-black shadow-sm' : 'text-white/50 hover:text-white'}`}
                    >
                      Verified School Guide
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuideSource('custom')}
                      className={`flex-1 py-3 text-sm font-bold rounded-xl transition-colors ${guideSource === 'custom' ? 'bg-white text-black shadow-sm' : 'text-white/50 hover:text-white'}`}
                    >
                      Upload Custom Guide
                    </button>
                  </div>

                  {guideSource === 'verified' ? (
                    <div>
                      <label className="block text-sm font-semibold text-white/70 mb-3">Select your school's official guide</label>
                      {verifiedGuides.length > 0 ? (
                        <div className="relative">
                          <select 
                            value={selectedGuideId} 
                            onChange={(e) => setSelectedGuideId(e.target.value)}
                            className="block px-5 py-4 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 transition-colors [&>option]:bg-[#242528] [&>option]:text-white"
                          >
                            <option value="" disabled>Select a verified guide...</option>
                            {verifiedGuides.map((guide) => (
                              <option key={guide.id} value={guide.id}>
                                {guide.school_name} - {guide.title}
                              </option>
                            ))}
                          </select>
                          <CaretDown size={16} weight="bold" className="absolute right-5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
                        </div>
                      ) : (
                        <div className="p-6 bg-white/5 rounded-2xl border border-white/10 text-center">
                          <p className="text-white/50 text-sm">No verified guides available at the moment. Please upload a custom guide.</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-semibold text-white/70 mb-3">Custom Report Guide Document</label>
                      <div 
                        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                          reportGuideFile ? 'border-green-500/50 bg-green-500/5' : 'border-white/10 hover:border-white/30 bg-white/5'
                        }`}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          className="hidden" 
                          accept=".pdf,.doc,.docx,.txt"
                          onChange={handleFileChange} 
                        />
                        
                        {reportGuideFile ? (
                          <div className="flex flex-col items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center">
                              <FileDoc weight="fill" size={24} />
                            </div>
                            <div>
                              <p className="text-white font-medium text-sm">{reportGuideFile.name}</p>
                              <p className="text-white/40 text-xs mt-1">{(reportGuideFile.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                            <button 
                              type="button" 
                              onClick={(e) => { e.stopPropagation(); setReportGuideFile(null); }}
                              className="text-xs text-red-400 font-medium hover:text-red-300 mt-2"
                            >
                              Remove file
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-3 cursor-pointer">
                            <div className="w-12 h-12 rounded-full bg-white/10 text-white/50 flex items-center justify-center">
                              <UploadSimple weight="bold" size={24} />
                            </div>
                            <div>
                              <p className="text-white font-medium text-sm">Click or drag file to upload</p>
                              <p className="text-white/40 text-xs mt-1">Supports PDF, DOCX, or TXT</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <button 
                    type="submit" 
                    disabled={(guideSource === 'custom' && !reportGuideFile) || (guideSource === 'verified' && !selectedGuideId)}
                    className="w-full py-4 bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md flex items-center justify-center gap-3 mt-8"
                  >
                    Next Step
                  </button>
                </>
              )}

              {step === 2 && (
                <>
                  {/* Text Fields */}
                  <div className="space-y-5">
                    <div className="relative">
                      <input type="text" id="internshipPeriod" value={internshipPeriod} onChange={(e) => setInternshipPeriod(e.target.value)} required
                        className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                      <label htmlFor="internshipPeriod" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                        Internship Period (e.g., 6 Months)
                      </label>
                    </div>

                    <div className="relative">
                      <input type="text" id="academicSupervisor" value={academicSupervisor} onChange={(e) => setAcademicSupervisor(e.target.value)} required
                        className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                      <label htmlFor="academicSupervisor" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                        Academic Supervisor Name
                      </label>
                    </div>

                    <div className="relative">
                      <input type="text" id="industrySupervisor" value={industrySupervisor} onChange={(e) => setIndustrySupervisor(e.target.value)} required
                        className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                      <label htmlFor="industrySupervisor" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                        Industry-based Supervisor Name
                      </label>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button 
                      type="button" 
                      onClick={() => setStep(1)}
                      className="w-1/3 py-4 bg-white/10 text-white hover:bg-white/20 font-black text-sm tracking-widest uppercase rounded-2xl transition-all flex items-center justify-center gap-3"
                    >
                      Back
                    </button>
                    <button 
                      type="submit" 
                      disabled={isGenerating || !internshipPeriod || !academicSupervisor || !industrySupervisor}
                      className="flex-1 py-4 bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md flex items-center justify-center gap-3"
                    >
                      Generate Report
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
          )}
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

export default ReportGenerator;
