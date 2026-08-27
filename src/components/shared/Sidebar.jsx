import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { House, FileText, FilePlus, MagicWand, CaretDown, FileDoc, PresentationChart, Gear, SignOut, X } from '@phosphor-icons/react';
import { logout } from '../../services/api';

const Sidebar = ({ isMobileMenuOpen, setIsMobileMenuOpen, setIsSettingsOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [isLoggingOpen, setIsLoggingOpen] = useState(false);
  const [isGeneratorsOpen, setIsGeneratorsOpen] = useState(false);

  return (
    <>
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Content */}
      <div className={`w-[260px] bg-[#2C2C2E] text-white rounded-r-[2.5rem] py-10 px-6 flex flex-col justify-between fixed h-screen shadow-xl z-30 transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} top-0 left-0`}>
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
            <Link to="/dashboard" className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl font-medium transition-colors ${location.pathname === '/dashboard' ? 'bg-white/20 text-white' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}>
              <House weight="bold" size={20} />
              Dashboard
            </Link>
            
            <Link to="/reports" className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl font-medium transition-colors ${location.pathname === '/reports' ? 'bg-white/20 text-white' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}>
              <FileText weight="bold" size={20} />
              All Reports
            </Link>
            
            <div>
              <button onClick={() => setIsLoggingOpen(!isLoggingOpen)} className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl font-medium transition-colors ${location.pathname.startsWith('/workspace') || location.pathname === '/manual-log' ? 'bg-white/10 text-white' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}>
                <div className="flex items-center gap-4">
                  <FilePlus weight="bold" size={20} />
                  Logging
                </div>
                <CaretDown weight="bold" size={16} className={`transition-transform duration-300 ${isLoggingOpen ? 'rotate-180' : ''}`} />
              </button>
              
              <div className={`overflow-hidden transition-all duration-300 ${isLoggingOpen ? 'max-h-40 opacity-100 mt-2' : 'max-h-0 opacity-0'}`}>
                <div className="ml-4 pl-4 border-l-2 border-white/10 space-y-2">
                  <button onClick={() => navigate('/workspace/new')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl font-medium transition-colors ${location.pathname.startsWith('/workspace') ? 'bg-white/20 text-white' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}>
                    <FilePlus weight="bold" size={20} />
                    AI Log Entry
                  </button>
                  <button onClick={() => navigate('/manual-log')} className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl font-medium transition-colors ${location.pathname === '/manual-log' ? 'bg-white/20 text-white' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}>
                    <FileText weight="bold" size={20} />
                    Manual Log Entry
                  </button>
                </div>
              </div>
            </div>
            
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
    </>
  );
};

export default Sidebar;
