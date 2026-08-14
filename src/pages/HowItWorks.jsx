import React from 'react';
import { Robot } from '@phosphor-icons/react';

const HowItWorks = () => {
  return (
    <div className="min-h-screen bg-[#1C1C1E] font-sans text-white flex flex-col items-center justify-center">
      {/* How it Works Section */}
      <section className="w-full max-w-[1200px] mx-auto px-8 py-20 flex flex-col md:flex-row items-center gap-16 md:gap-24">
        {/* Left Column: Title and Illustration */}
        <div className="flex-1 text-left">
          <h2 className="text-5xl md:text-6xl font-semibold text-white mb-16 tracking-tight leading-tight">
            Get Started In<br/>Minutes.
          </h2>
          <div className="relative w-full max-w-sm mx-auto md:mx-0">
            {/* Robot illustration placeholder */}
            <div className="w-full aspect-square flex items-center justify-center text-[#5c4d4d] opacity-90 border-b-2 border-[#5c4d4d]">
               <Robot weight="thin" size={280} />
            </div>
          </div>
        </div>

        {/* Right Column: Arc Timeline */}
        <div className="flex-1 relative py-12 w-full">
          {/* SVG Arc Background */}
          <svg className="absolute left-10 top-0 h-full w-[150px] pointer-events-none hidden md:block" preserveAspectRatio="none" viewBox="0 0 100 400">
             <path d="M 0 0 Q 100 200 0 400" stroke="#d1d5db" strokeWidth="1.5" fill="none" />
          </svg>

          <div className="relative z-10 flex flex-col gap-20 py-4">
            {/* Step 1 */}
            <div className="flex items-start gap-8 relative md:left-[15px]">
              <div className="flex-shrink-0 w-20 h-20 rounded-full border border-gray-300 bg-[#1C1C1E] flex items-center justify-center text-2xl font-medium text-[#5c4d4d]">01</div>
              <div className="pt-2 max-w-xs">
                <h3 className="text-2xl font-medium text-[#5c4d4d] mb-3 tracking-tight">Write Rough Notes</h3>
                <p className="text-white/50 text-sm font-mono leading-relaxed uppercase tracking-wide">
                  Input your daily tasks, files, or projects in seconds. No formatting needed.
                </p>
              </div>
            </div>
            {/* Step 2 */}
            <div className="flex items-start gap-8 relative md:left-[55px]">
              <div className="flex-shrink-0 w-20 h-20 rounded-full border border-gray-300 bg-[#1C1C1E] flex items-center justify-center text-2xl font-medium text-[#5c4d4d]">02</div>
              <div className="pt-2 max-w-xs">
                <h3 className="text-2xl font-medium text-[#5c4d4d] mb-3 tracking-tight">AI Assists & Formats</h3>
                <p className="text-white/50 text-sm font-mono leading-relaxed uppercase tracking-wide">
                  Log AI analyzes your workflow, formats technical terms, and structures your report.
                </p>
              </div>
            </div>
            {/* Step 3 */}
            <div className="flex items-start gap-8 relative md:left-[15px]">
              <div className="flex-shrink-0 w-20 h-20 rounded-full border border-gray-300 bg-[#1C1C1E] flex items-center justify-center text-2xl font-medium text-[#5c4d4d]">03</div>
              <div className="pt-2 max-w-xs">
                <h3 className="text-2xl font-medium text-[#5c4d4d] mb-3 tracking-tight">Export & Submit</h3>
                <p className="text-white/50 text-sm font-mono leading-relaxed uppercase tracking-wide">
                  Review results, generate a PDF, and download your supervisor-approved logbook.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorks;

