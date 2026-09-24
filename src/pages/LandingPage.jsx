import React from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Clock, FileText, FileArrowDown, Stack, FilePdf, Headset, PaperPlaneRight } from '@phosphor-icons/react';

const LandingPage = () => {
  return (
    <div className="bg-[#1C1C1E] font-sans text-white flex flex-col h-screen overflow-hidden">
      {/* Main Container Wrapper */}
      <div className="px-4 md:px-6 pb-6 pt-4 flex-1 flex flex-col h-full overflow-hidden">
        {/* The Rounded Container */}
        <div className="relative bg-[#2C2C2E] rounded-[2.5rem] border border-white/5 shadow-sm flex-1 flex flex-col overflow-y-auto overflow-x-hidden min-h-0">
          
          {/* Dotted Background restricted to this inner container */}
          <div 
            className="absolute inset-0 z-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#ffffff 1.5px, transparent 1.5px)',
              backgroundSize: '24px 24px'
            }}
          />

          {/* Hero Section */}
          <main className="relative z-10 w-full max-w-7xl mx-auto px-8 py-20 min-h-min flex-1 flex flex-col items-center justify-center">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-white mb-6 leading-tight animate-in fade-in slide-in-from-bottom-8 duration-1000 fill-mode-both">
                <span className="text-orange-500">SIWES made</span> <br/>
                <span className="text-white/40">easier.</span>
              </h1>
              <p className="text-lg text-white/60 mb-10 max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200 fill-mode-both">
                Automatically format your rough daily SIWES notes into supervisor-approved technical reports and logbooks.
              </p>
              <Link 
                to="/signup" 
                className="group inline-flex items-center justify-center gap-2 overflow-hidden px-10 py-5 bg-orange-500 hover:bg-orange-400 text-[#1A1A1D] font-bold text-sm tracking-[0.2em] uppercase btn-cut transition-all hover:-translate-y-0.5 rounded-none shadow-xl shadow-black/20 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300 fill-mode-both"
              >
                GET STARTED FREE
                <PaperPlaneRight weight="fill" size={18} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-[#1A1A1D]" />
              </Link>
              <div className="mt-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500 fill-mode-both">
                <p className="text-base md:text-lg font-medium text-white/70">
                  <span className="text-orange-400 font-bold">Special Offer:</span> Refer a friend with your referral code and get <span className="text-white font-bold">₦500 per referral!</span>
                </p>
              </div>
            </div>

            {/* Floating Elements */}
            
            {/* Top Left Sticky Note */}
            <div className="hidden lg:block absolute top-12 left-8 lg:-left-4 xl:left-8 transform -rotate-6 animate-pulse lg:scale-75 xl:scale-100 origin-top-left" style={{animationDuration: '5s'}}>
              <div className="bg-[#fef08a] w-56 h-56 rounded-br-3xl shadow-lg p-6 relative border border-yellow-200">
                <div className="absolute top-3 left-1/2 w-4 h-4 bg-red-500 rounded-full shadow-md -translate-x-1/2 border border-red-600"></div>
                <p className="font-handwriting text-white/90 text-lg leading-relaxed mt-4">
                  Track every work day and make reports easier.
                </p>
              </div>
              <div className="absolute -bottom-6 -right-6 bg-[#1C1C1E] p-4 rounded-2xl shadow-xl transform rotate-12 border border-white/5">
                <div className="bg-blue-500 p-2 rounded-lg text-white shadow-inner">
                  <CheckSquare weight="bold" size={28} />
                </div>
              </div>
            </div>

            {/* Top Right Card */}
            <div className="hidden lg:block absolute top-16 right-10 lg:-right-4 xl:right-10 transform rotate-3 lg:scale-75 xl:scale-100 origin-top-right">
              <div className="bg-[#1C1C1E]/80 backdrop-blur-md rounded-2xl shadow-xl p-5 w-64 border border-white">
                <h3 className="font-semibold text-white/90 mb-3 text-sm">Submission Reminder</h3>
                <div className="space-y-3">
                  <div className="bg-[#1C1C1E] p-3 rounded-xl shadow-sm border border-white/5">
                    <p className="text-sm font-semibold text-white/90">Week 4 Logbook</p>
                    <p className="text-xs text-white/40 font-medium mb-3">Ready for formatting</p>
                    <div className="flex items-center justify-center gap-2 text-blue-500 text-xs font-medium bg-blue-50 px-2 py-1.5 rounded w-full">
                      <Clock weight="bold" size={14} />
                      <span>Due Friday, 5:00 PM</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute top-8 -left-10 bg-[#1C1C1E] p-4 rounded-2xl shadow-xl transform -rotate-6 border border-white/5">
                <Clock weight="bold" size={32} className="text-white/90" />
              </div>
            </div>

            {/* Bottom Left Card */}
            <div className="hidden lg:block absolute bottom-16 left-24 lg:left-4 xl:left-24 transform -rotate-2 lg:scale-75 xl:scale-100 origin-bottom-left">
              <div className="bg-[#1C1C1E]/90 backdrop-blur-md rounded-2xl shadow-xl p-6 w-72 border border-white">
                <h3 className="font-semibold text-white/90 mb-4 text-sm">Formatting Progress</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <span className="flex items-center gap-2 font-medium">
                        <span className="bg-orange-100 text-orange-600 px-1.5 rounded text-[10px] font-bold">AI</span>
                        Technical Tone
                      </span>
                      <span className="font-semibold text-white/50">85%</span>
                    </div>
                    <div className="w-full bg-[#2C2C2E] rounded-full h-1.5"><div className="bg-orange-500 h-1.5 rounded-full" style={{width: '85%'}}></div></div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-2 mt-4">
                      <span className="flex items-center gap-2 font-medium">
                        <span className="bg-green-100 text-green-600 px-1.5 rounded text-[10px] font-bold">✓</span>
                        Grammar Check
                      </span>
                      <span className="font-semibold text-white/50">100%</span>
                    </div>
                    <div className="w-full bg-[#2C2C2E] rounded-full h-1.5"><div className="bg-green-500 h-1.5 rounded-full" style={{width: '100%'}}></div></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Right Card */}
            <div className="hidden lg:block absolute bottom-12 right-32 lg:right-10 xl:right-32 transform rotate-6 lg:scale-75 xl:scale-100 origin-bottom-right">
              <div className="bg-[#1C1C1E]/90 backdrop-blur-md rounded-2xl shadow-xl p-6 w-64 border border-white">
                <h3 className="font-semibold text-white/90 mb-4 text-sm">Supported Exports</h3>
                <div className="flex gap-3 items-center">
                  <div className="bg-[#1C1C1E] p-3 rounded-2xl shadow-md border border-white/5 flex items-center justify-center transform -rotate-6">
                    <FileArrowDown weight="bold" size={28} className="text-red-500" />
                  </div>
                  <div className="bg-[#1C1C1E] p-4 rounded-2xl shadow-lg border border-white/5 flex items-center justify-center transform scale-110 z-10">
                    <FilePdf weight="bold" size={32} className="text-purple-600" />
                  </div>
                  <div className="bg-[#1C1C1E] p-3 rounded-2xl shadow-md border border-white/5 flex items-center justify-center transform rotate-6">
                    <FileText weight="bold" size={28} className="text-blue-600" />
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* Simple Footer / Contact Info */}
          <div className="w-full text-center z-40 pointer-events-none px-4 mt-auto pb-6">
            <p className="text-white/40 text-xs md:text-sm font-medium pointer-events-auto">
              If you have any issues, reach out to us at <a href="mailto:support@logai.online" className="text-white/70 hover:text-white transition-colors underline underline-offset-2">support@logai.online</a>
            </p>
          </div>

          {/* Contact Support Floating Button */}
          <Link 
            to="/contact"
            className="absolute bottom-8 right-8 md:bottom-12 md:right-12 w-12 h-12 bg-[#242528] hover:bg-[#3a3a3c] border border-white/10 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all shadow-lg z-50 group pointer-events-auto"
            title="Contact Support"
          >
            <Headset size={22} weight="fill" className="group-hover:scale-110 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;

