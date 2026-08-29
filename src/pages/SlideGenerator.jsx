import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { House, FilePlus, Gear, SignOut, Bell, FileText, List, X, CircleNotch, UploadSimple, FileDoc, PresentationChart, CaretDown, MagicWand, PaperPlaneRight } from '@phosphor-icons/react';
import ProfileDropdown from '../components/shared/ProfileDropdown';
import SettingsModal from '../components/shared/SettingsModal';
import HelpModal from '../components/shared/HelpModal';
import GenerationLoader from '../components/shared/GenerationLoader';
import Sidebar from '../components/shared/Sidebar';
import { useToast } from '../components/shared/ToastContext';
import { getProfile, logout, generateSlides } from '../services/api.js';

const SlideGenerator = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const [profile, setProfile] = useState(null);
  const [isPageLoading, setIsPageLoading] = useState(true);

  // Form state
  const [internshipPeriod, setInternshipPeriod] = useState('');
  const [academicSupervisor, setAcademicSupervisor] = useState('');
  const [industrySupervisor, setIndustrySupervisor] = useState('');
  const [level, setLevel] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const { success, error: toastError } = useToast();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profileData = await getProfile();
        setProfile(profileData);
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
    fetchProfile();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsGenerating(true);

    try {
      const payload = {
        internship_period: internshipPeriod,
        academic_supervisor: academicSupervisor,
        industry_supervisor: industrySupervisor,
        level: level
      };

      await generateSlides(payload);
      
      success('Presentation Slides generated successfully! Check your downloads.');
      
    } catch (err) {
      console.error('Generation failed:', err);
      toastError(err.detail || err.message || 'Failed to generate presentation. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };



  return (
    <div className="min-h-screen bg-[#1C1C1E] flex font-sans relative">
      
      {isGenerating && <GenerationLoader type="slides" />}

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
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">Slide Generator</h1>
              <p className="text-white/50 text-xs md:text-sm font-medium">Generate your official SIWES Defense Presentation PowerPoint.</p>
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
          {profile && !profile.has_slide_generation_access ? (
            <div className="bg-[#2C2C2E] rounded-[2rem] p-12 shadow-sm border border-white/5 text-center flex flex-col items-center">
              <div className="w-20 h-20 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center mb-6">
                <PresentationChart weight="fill" size={40} />
              </div>
              <h2 className="text-3xl font-black text-white mb-4">Unlock Slide Generation</h2>
              <p className="text-white/50 font-medium mb-10 max-w-lg mx-auto leading-relaxed">
                You need a one-time Slide Generation pass to automatically create your SIWES defense presentation PowerPoint.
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
              <h2 className="text-2xl font-bold text-white mb-2">Configure Your Presentation</h2>
              <p className="text-white/50 text-sm font-medium">Fill in the necessary details to generate your slides (.pptx).</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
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
                
                <div className="relative">
                  <input type="text" id="level" value={level} onChange={(e) => setLevel(e.target.value)} required
                    className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                  <label htmlFor="level" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3">
                    Current Level (e.g., 400L)
                  </label>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isGenerating || !internshipPeriod || !academicSupervisor || !industrySupervisor || !level}
                className="group relative overflow-hidden w-full py-4 bg-white text-black hover:bg-gray-200 disabled:opacity-100 disabled:cursor-wait font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md flex items-center justify-center"
              >
                <div className={`flex items-center justify-center gap-2 transition-all duration-300 ease-in-out ${isGenerating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                  Generate Presentation Slides
                  <PaperPlaneRight weight="fill" size={18} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                </div>
                <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-in-out ${isGenerating ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                  <span className="z-10 relative text-black">Generating...</span>
                  <PaperPlaneRight weight="fill" size={24} className={`absolute z-0 text-black/20 transition-all duration-[1200ms] cubic-bezier(0.4, 0, 0.2, 1) ${isGenerating ? 'translate-x-[200px] -translate-y-[200px] opacity-0 scale-50' : 'translate-x-[-30px] translate-y-[30px] opacity-100 scale-150'}`} />
                </div>
              </button>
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

export default SlideGenerator;
