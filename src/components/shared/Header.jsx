import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Header = () => {
  const location = useLocation();

  if (location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/workspace') || location.state?.fromDashboard) {
    return null;
  }
  return (
    <nav className="w-full flex items-center justify-between px-8 py-5 max-w-[1400px] mx-auto bg-[#1C1C1E]">
      <Link to="/" className="flex items-center">
        <img src="/logo.png" alt="Log AI Logo" className="h-8 w-auto object-contain brightness-0 invert" />
      </Link>
      
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/60">
        <Link to="/features" className="hover:text-white transition-colors">Features</Link>
        <Link to="/how-it-works" className="hover:text-white transition-colors">How it Works</Link>
        <Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link>
      </div>

      <div className="flex items-center gap-4 text-sm font-medium">
        <Link to="/signin" className="text-white/60 hover:text-white transition-colors">Sign in</Link>
        <Link to="/signup" className="px-6 py-2.5 bg-[#2C2C2E] hover:bg-[#3a3a3c] text-white font-bold text-xs tracking-[0.15em] uppercase btn-cut-sm transition-colors rounded-none inline-block">
          GET DEMO
        </Link>
      </div>
    </nav>
  );
};

export default Header;
