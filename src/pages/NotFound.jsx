import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { House, ArrowLeft } from '@phosphor-icons/react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col justify-center items-start font-sans p-6 md:p-12 lg:p-24 text-left overflow-hidden">
      
      {/* Small Navbar for 404 */}
      <div className="absolute top-0 left-0 w-full p-6 lg:px-12 flex items-center justify-between z-20">
        <Link to="/" className="flex items-center">
          <img src="/logo.png" alt="Log AI Logo" className="h-8 w-auto object-contain" />
        </Link>
      </div>

      {/* Background Elements */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/404.gif')" }}
      ></div>

      <div className="relative z-10 max-w-lg transition-transform hover:scale-[1.02] duration-500">
        <h1 className="text-[120px] md:text-[150px] leading-none font-black text-transparent bg-clip-text bg-gradient-to-b from-orange-400 to-orange-600 mb-2 tracking-tighter animate-bounce drop-shadow-lg">
          404
        </h1>
        <h2 className="text-3xl md:text-4xl font-black text-orange-600 mb-4 tracking-tight drop-shadow-sm">
          Uh-oh... Lost in the sauce.
        </h2>
        <p className="text-lg text-orange-800 font-medium mb-10 leading-relaxed drop-shadow-sm">
          Looks like you took a wrong turn into the digital abyss. Even our AI is scratching its head. Let's get you back to where the smart things live.
        </p>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-start gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-8 py-4 bg-orange-100 hover:bg-orange-200 text-orange-700 hover:-translate-x-1 hover:scale-105 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 border border-orange-200 shadow-sm"
          >
            <ArrowLeft weight="bold" size={20} />
            Retreat
          </button>
          
          <Link 
            to="/"
            className="w-full sm:w-auto px-8 py-4 bg-orange-500 text-white hover:bg-orange-600 hover:translate-x-1 hover:scale-105 rounded-2xl font-black uppercase tracking-widest text-sm transition-all duration-300 shadow-[0_0_20px_rgba(249,115,22,0.3)] hover:shadow-[0_0_30px_rgba(249,115,22,0.5)] flex items-center justify-center gap-2"
          >
            <House weight="bold" size={18} />
            Home Safe
          </Link>
        </div>
      </div>

      {/* Sign In Link on the Right */}
      <div className="absolute bottom-8 right-8 md:top-1/2 md:-translate-y-1/2 md:right-12 z-20 flex items-center gap-4 group">
        <div className="hidden md:block h-[2px] w-12 bg-orange-300 group-hover:w-20 transition-all duration-300 rounded-full"></div>
        <Link 
          to="/signin" 
          className="text-sm font-black text-orange-500 hover:text-orange-700 transition-colors uppercase tracking-widest flex items-center gap-2"
        >
          or you can just sign in 
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
