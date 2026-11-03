import React, { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { House, FilePlus, Gear, SignOut, Bell, FileText, List, X, CircleNotch, UploadSimple, FileDoc, PresentationChart, CaretDown, MagicWand, WarningCircle, PaperPlaneRight, Info, EnvelopeSimple } from '@phosphor-icons/react';
import ProfileDropdown from '../components/shared/ProfileDropdown';
import SettingsModal from '../components/shared/SettingsModal';
import HelpModal from '../components/shared/HelpModal';
import GenerationLoader from '../components/shared/GenerationLoader';
import Sidebar from '../components/shared/Sidebar';
import { useToast } from '../components/shared/ToastContext';
import { getProfile, logout, generateDocument, getVerifiedGuides } from '../services/api.js';

const ReportGenerator = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGeneratorsOpen, setIsGeneratorsOpen] = useState(true);
  const [isLoggingOpen, setIsLoggingOpen] = useState(false);
  const location = useLocation();

  const [missingWeeksError, setMissingWeeksError] = useState(null);
  const [emailSentSuccess, setEmailSentSuccess] = useState(false);

  // Form state
  const [internshipPeriod, setInternshipPeriod] = useState('');
  const [academicSupervisor, setAcademicSupervisor] = useState('');
  const [industrySupervisor, setIndustrySupervisor] = useState('');
  const [extraInstruction, setExtraInstruction] = useState('');
  
  const [guideSource, setGuideSource] = useState('verified'); // 'verified' | 'custom'
  const [selectedGuideId, setSelectedGuideId] = useState('');
  const [reportGuideFile, setReportGuideFile] = useState(null);
  const [step, setStep] = useState(1);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const { success, error: toastError } = useToast();

  const fileInputRef = useRef(null);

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

  const { data: verifiedGuides = [], isLoading: isGuidesLoading } = useQuery({
    queryKey: ['verifiedGuides'],
    queryFn: async () => {
      const guides = await getVerifiedGuides();
      if (guides.length > 0 && !selectedGuideId) {
        setSelectedGuideId(guides[0].id.toString());
      }
      return guides;
    },
    enabled: !!profile?.has_report_generation_access,
  });

  const isPageLoading = isProfileLoading || isGuidesLoading;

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
      if (extraInstruction) {
        formData.append('extra_instruction', extraInstruction);
      }

      await generateDocument(formData);
      
      setEmailSentSuccess(true);
      success('Please check your email shortly. Your technical report has been forwarded to your email.');
      
    } catch (err) {
      console.error('Generation failed:', err);
      const errMsg = err.detail || err.message || '';
      if (err.status === 400 && (errMsg.toLowerCase().includes('week') || errMsg.toLowerCase().includes('missing'))) {
        setMissingWeeksError(errMsg);
      } else {
        toastError(errMsg || 'Failed to generate document. Please try again.');
      }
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
                onClick={() => navigate('/upgrade')}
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
                    className="group relative overflow-hidden w-full py-4 bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 mt-8"
                  >
                    Next Step
                    <PaperPlaneRight weight="fill" size={18} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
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

                    <div className="relative group">
                      <textarea id="extraInstruction" value={extraInstruction} onChange={(e) => setExtraInstruction(e.target.value)}
                        className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors resize-none min-h-[100px]" placeholder=" "></textarea>
                      <label htmlFor="extraInstruction" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                        Extra Instructions (Optional info & context)
                      </label>
                      <div className="absolute right-4 top-5 text-white/30 hover:text-white/70 transition-colors cursor-help group/tooltip z-20">
                        <Info weight="fill" size={20} />
                        <div className="absolute right-0 bottom-full mb-3 w-64 p-3 bg-black/90 border border-white/10 rounded-xl text-xs text-white/90 leading-relaxed opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all pointer-events-none shadow-xl transform translate-y-1 group-hover/tooltip:translate-y-0">
                          Provide details about your specific role, the tasks you completed, and any unique aspects of your workplace so the generated report can be highly tailored to you.
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-2xl mb-6 text-xs text-blue-200">
                    <EnvelopeSimple size={20} weight="fill" className="text-blue-400 shrink-0" />
                    <span>
                      Your completed report will be forwarded directly to your email address {profile?.email ? <strong className="text-white">({profile.email})</strong> : ''}. It is no longer downloaded directly from the site.
                    </span>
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
                      className="group relative overflow-hidden flex-1 py-4 bg-white text-black hover:bg-gray-200 disabled:opacity-100 disabled:cursor-wait font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md flex items-center justify-center"
                    >
                      <div className={`flex items-center justify-center gap-2 transition-all duration-300 ease-in-out ${isGenerating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                        Generate Report
                        <PaperPlaneRight weight="fill" size={18} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                      </div>
                      <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-in-out ${isGenerating ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                        <span className="z-10 relative text-black">Generating...</span>
                        <PaperPlaneRight weight="fill" size={24} className={`absolute z-0 text-black/20 transition-all duration-[1200ms] cubic-bezier(0.4, 0, 0.2, 1) ${isGenerating ? 'translate-x-[200px] -translate-y-[200px] opacity-0 scale-50' : 'translate-x-[-30px] translate-y-[30px] opacity-100 scale-150'}`} />
                      </div>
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

      {/* Missing Weeks Error Modal */}
      {missingWeeksError && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#2C2C2E] border border-white/10 p-8 rounded-[2rem] max-w-md w-full shadow-2xl relative">
            <button 
              onClick={() => setMissingWeeksError(null)}
              className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors"
            >
              <X weight="bold" size={24} />
            </button>
            
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6 border border-red-500/20">
              <WarningCircle weight="fill" size={32} className="text-red-500" />
            </div>
            
            <h2 className="text-2xl font-black text-white mb-3">Incomplete Logs</h2>
            <p className="text-white/70 mb-8 leading-relaxed text-sm">
              {missingWeeksError}
            </p>
            
            <button
              onClick={() => {
                const currentError = missingWeeksError;
                setMissingWeeksError(null);
                navigate('/manual-log', { state: { missingWeeksMsg: currentError } });
              }}
              className="w-full py-4 bg-white text-black font-black text-sm tracking-widest uppercase rounded-2xl hover:bg-gray-200 transition-colors shadow-xl"
            >
              Go to Manual Log Page
            </button>
          </div>
        </div>
      )}
      {/* Email Sent Success Modal */}
      {emailSentSuccess && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#2C2C2E] border border-white/10 p-8 rounded-[2rem] max-w-md w-full shadow-2xl relative text-center">
            <button 
              onClick={() => setEmailSentSuccess(false)}
              className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors"
            >
              <X weight="bold" size={24} />
            </button>
            
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
              <EnvelopeSimple weight="fill" size={32} className="text-emerald-400" />
            </div>
            
            <h2 className="text-2xl font-black text-white mb-2">Check Your Email</h2>
            <p className="text-white/90 font-medium text-sm mb-3">
              Please check your email shortly!
            </p>
            <p className="text-white/60 text-xs leading-relaxed mb-8">
              Your final technical report document has been generated and forwarded directly to {profile?.email ? <span className="text-white font-semibold">{profile.email}</span> : 'your registered email'}. It is no longer downloaded from the site.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={() => setEmailSentSuccess(false)}
                className="flex-1 py-3.5 bg-white/10 hover:bg-white/20 text-white font-black text-xs tracking-widest uppercase rounded-2xl transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 py-3.5 bg-white text-black font-black text-xs tracking-widest uppercase rounded-2xl hover:bg-gray-200 transition-colors shadow-xl"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportGenerator;
