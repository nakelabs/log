import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { List, X } from '@phosphor-icons/react';

const Header = () => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/workspace') || location.pathname.startsWith('/reports') || location.pathname.startsWith('/learn-more') || location.pathname.startsWith('/generate-report') || location.pathname.startsWith('/generate-slides') || location.pathname.startsWith('/manual-log') || location.pathname.startsWith('/upgrade') || location.pathname.startsWith('/referrals') || location.pathname.startsWith('/withdrawal-request') || location.pathname === '/signin' || location.pathname === '/signup' || location.pathname === '/contact' || location.state?.fromDashboard) {
    return null;
  }
  return (
    <nav className="w-full flex items-center justify-between px-8 py-5 max-w-[1400px] mx-auto bg-[#1C1C1E]">
      <Link to="/" className="flex items-center">
        <img src="/logo.png" alt="Log AI Logo" className="h-12 w-auto object-contain brightness-0 invert" />
      </Link>
      
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/60">
        <Link to="/features" className="hover:text-white transition-colors">Features</Link>
        <Link to="/how-it-works" className="hover:text-white transition-colors">How it Works</Link>
        <Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link>
      </div>

      <div className="hidden md:flex items-center gap-4 text-sm font-medium">
        <Link to="/signin" className="text-white/60 hover:text-white transition-colors">Sign in</Link>
        <Link to="/signup" className="px-6 py-2.5 bg-[#2C2C2E] hover:bg-[#3a3a3c] text-white font-bold text-xs tracking-[0.15em] uppercase btn-cut-sm transition-colors rounded-none inline-block">
          GET STARTED
        </Link>
      </div>

      {/* Mobile Menu Button */}
      <button 
        className="md:hidden text-white hover:text-white/80 transition-colors z-50 relative"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X weight="bold" size={28} /> : <List weight="bold" size={28} />}
      </button>

      {/* Mobile Dropdown Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#1C1C1E]/95 backdrop-blur-md md:hidden flex flex-col items-center justify-center gap-8 animate-in fade-in duration-200">
          <Link to="/features" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-bold text-white hover:text-white/70 transition-colors">Features</Link>
          <Link to="/how-it-works" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-bold text-white hover:text-white/70 transition-colors">How it Works</Link>
          <Link to="/pricing" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-bold text-white hover:text-white/70 transition-colors">Pricing</Link>
          <div className="h-px w-20 bg-white/10 my-2"></div>
          <Link to="/signin" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-bold text-white/60 hover:text-white transition-colors">Sign in</Link>
          <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)} className="px-8 py-4 bg-white text-black font-black text-sm tracking-[0.15em] uppercase btn-cut-sm transition-colors rounded-none mt-4">
            GET STARTED
          </Link>
        </div>
      )}
    </nav>
  );
};

export default Header;
