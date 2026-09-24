import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gear, Question, ArrowCircleUp, Info, SignOut, LockKey, Users } from '@phosphor-icons/react';
import { logout } from '../../services/api.js';

const ProfileDropdown = ({ isOpen, onClose, onOpenSettings, onOpenHelp, profile }) => {
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      ref={dropdownRef}
      className="absolute top-14 right-0 w-72 bg-[#2C2C2E] border border-white/10 rounded-2xl shadow-2xl py-2 z-50 animate-in slide-in-from-top-2 fade-in duration-200"
    >
      <div className="px-4 py-3 border-b border-white/5 mb-1 text-white/50 text-sm font-medium uppercase">
        {profile?.matric_number || 'STUDENT'}
      </div>
      
      <div className="px-2">
        <button 
          onClick={() => { onClose(); onOpenSettings(); }}
          className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/10 rounded-xl text-white transition-colors"
        >
          <div className="flex items-center gap-3">
            <Gear weight="bold" size={18} className="text-white/70" />
            <span className="font-medium text-sm">Settings</span>
          </div>
          <span className="text-white/30 text-xs">Ctrl+⇧+,</span>
        </button>
        
        <button 
          onClick={() => { onClose(); onOpenHelp(); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 bg-white/10 hover:bg-white/15 rounded-xl text-white transition-colors mb-2"
        >
          <Question weight="bold" size={18} className="text-white/70" />
          <span className="font-medium text-sm">Get help</span>
        </button>
        
        <div className="h-px bg-white/5 my-1 mx-2"></div>

        <button 
          onClick={() => { onClose(); navigate('/referrals'); }}
          className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/10 rounded-xl text-white transition-colors mt-2"
        >
          <div className="flex items-center gap-3">
            <Users weight="bold" size={18} className="text-white/70" />
            <span className="font-medium text-sm">Refer & Earn</span>
          </div>
          <span className="text-white/30">&rsaquo;</span>
        </button>

        <button 
          onClick={() => { onClose(); navigate('/upgrade'); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/10 rounded-xl text-white transition-colors mt-2"
        >
          <ArrowCircleUp weight="bold" size={18} className="text-white/70" />
          <span className="font-medium text-sm">Upgrade plan</span>
        </button>

        <button 
          onClick={() => { onClose(); navigate('/learn-more'); }}
          className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/10 rounded-xl text-white transition-colors"
        >
          <div className="flex items-center gap-3">
            <Info weight="bold" size={18} className="text-white/70" />
            <span className="font-medium text-sm">Learn more</span>
          </div>
          <span className="text-white/30">&rsaquo;</span>
        </button>

        <button 
          onClick={async () => { onClose(); await logout(); navigate('/forgot-password'); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/10 rounded-xl text-white transition-colors"
        >
          <LockKey weight="bold" size={18} className="text-white/70" />
          <span className="font-medium text-sm">Change password</span>
        </button>

        <div className="h-px bg-white/5 my-1 mx-2"></div>

        <button 
          onClick={async () => { onClose(); await logout(); navigate('/'); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/10 rounded-xl text-white transition-colors mt-2"
        >
          <SignOut weight="bold" size={18} className="text-white/70" />
          <span className="font-medium text-sm">Log out</span>
        </button>
      </div>
    </div>
  );
};

export default ProfileDropdown;
