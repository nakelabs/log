import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { House, ArrowLeft } from '@phosphor-icons/react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#1A1A1D] flex flex-col items-center justify-center font-sans p-6 text-center relative overflow-hidden">
      
      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[20%] left-[30%] w-[500px] h-[500px] bg-[#5D5FEF]/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[20%] right-[30%] w-[400px] h-[400px] bg-[#5D5FEF]/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-lg">
        <h1 className="text-[150px] leading-none font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/20 mb-4 tracking-tighter">
          404
        </h1>
        <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">
          Page Not Found
        </h2>
        <p className="text-lg text-white/50 font-medium mb-10 leading-relaxed">
          The page you are looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 border border-white/10"
          >
            <ArrowLeft weight="bold" size={20} />
            Go Back
          </button>
          
          <Link 
            to="/"
            className="w-full sm:w-auto px-8 py-4 bg-white text-black hover:bg-gray-200 rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] flex items-center justify-center gap-2"
          >
            <House weight="bold" size={18} />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
