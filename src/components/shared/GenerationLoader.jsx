import React, { useEffect, useState } from 'react';
import { CircleNotch, MagicWand } from '@phosphor-icons/react';

const loadingMessages = [
  "Analyzing your SIWES logs...",
  "Formatting into technical tone...",
  "Structuring document layout...",
  "Applying university standards...",
  "Generating final document...",
  "Almost ready..."
];

const GenerationLoader = ({ type = "document" }) => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 3000); // Change message every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 bg-[#1A1A1D]/90 backdrop-blur-xl z-50 flex flex-col items-center justify-center font-sans">
      <div className="relative mb-8">
        {/* Outer glowing ring */}
        <div className="absolute inset-0 rounded-full blur-xl bg-orange-500/30 animate-pulse"></div>
        
        {/* Inner animated circle */}
        <div className="relative bg-[#2C2C2E] p-6 rounded-full border border-orange-500/30 shadow-[0_0_40px_rgba(249,115,22,0.2)]">
          <CircleNotch weight="bold" className="w-12 h-12 text-orange-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <MagicWand weight="bold" size={24} className="text-white animate-pulse" />
          </div>
        </div>
      </div>

      <h2 className="text-3xl font-black text-white tracking-tighter mb-4 text-center">
        {type === "slides" ? "Generating Presentation..." : "Generating Document..."}
      </h2>
      
      <div className="bg-[#2C2C2E] px-6 py-3 rounded-full border border-white/10 shadow-inner flex items-center gap-3">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-orange-500 animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 rounded-full bg-orange-500 animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 rounded-full bg-orange-500 animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
        <p className="text-sm font-semibold text-white/70 min-w-[220px] text-center transition-opacity duration-300">
          {loadingMessages[messageIndex]}
        </p>
      </div>
      
      <p className="absolute bottom-10 text-xs font-bold uppercase tracking-widest text-white/30">
        Please do not close this window
      </p>
    </div>
  );
};

export default GenerationLoader;
