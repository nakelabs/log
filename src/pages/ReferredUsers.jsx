import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from '@phosphor-icons/react';
import { getReferredUsers, logout } from '../services/api';
import Sidebar from '../components/shared/Sidebar';
import SettingsModal from '../components/shared/SettingsModal';

const ReferredUsers = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['referred_users_list'],
    queryFn: async () => {
      try {
        return await getReferredUsers();
      } catch (err) {
        if (err.status === 401) {
          await logout();
          navigate('/');
        }
        throw err;
      }
    },
  });

  const referredUsersList = data?.referred_users || [];
  const totalNumber = data?.total_number || 0;

  return (
    <div className="min-h-screen bg-[#1C1C1E] flex font-sans relative">
      <Sidebar 
        isMobileMenuOpen={isMobileMenuOpen} 
        setIsMobileMenuOpen={setIsMobileMenuOpen} 
        setIsSettingsOpen={setIsSettingsOpen} 
      />

      {/* Main Content */}
      <div className="flex-1 lg:ml-[260px] p-6 md:p-12 overflow-y-auto h-screen w-full relative z-10">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <button 
            onClick={() => navigate('/referrals')}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors text-white/70 hover:text-white"
          >
            <ArrowLeft weight="bold" size={20} />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">Your Referrals</h1>
            <p className="text-white/50 text-sm mt-1 font-medium">All users who signed up with your link</p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-[#5D5FEF]/30 border-t-[#5D5FEF] rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="max-w-5xl">
            <div className="bg-[#2C2C2E]/30 backdrop-blur-3xl rounded-[2.5rem] border border-white/[0.05] shadow-2xl relative overflow-hidden">
              <div className="px-6 md:px-8 py-6 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Referred Users</h3>
                <span className="bg-white/10 text-white px-3 py-1 rounded-full text-xs font-semibold">{totalNumber} total</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/5">
                      <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">User</th>
                      <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Date Joined</th>
                      <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Premium Plan</th>
                      <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Reward Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {referredUsersList.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-6 md:px-8 py-12 text-center text-white/40 text-sm">
                          You haven't referred anyone yet. Share your link to start earning!
                        </td>
                      </tr>
                    ) : (
                      referredUsersList.map((user) => (
                        <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="px-6 md:px-8 py-4">
                            <div className="flex flex-col">
                              <span className="text-white font-medium text-sm">{user.name}</span>
                              <span className="text-white/40 text-xs">{user.email}</span>
                            </div>
                          </td>
                          <td className="px-6 md:px-8 py-4 text-white/70 text-sm whitespace-nowrap">
                            {new Date(user.registered_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td className="px-6 md:px-8 py-4">
                            {user.has_purchased ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 text-green-400 text-xs font-semibold">
                                <CheckCircle weight="bold" /> Yes
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/5 text-white/50 text-xs font-semibold">
                                No
                              </span>
                            )}
                          </td>
                          <td className="px-6 md:px-8 py-4">
                            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                              user.reward_status === 'paid' ? 'bg-green-500/10 text-green-400' :
                              user.reward_status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' :
                              'bg-white/5 text-white/50'
                            }`}>
                              {user.reward_status || 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        // profile={profile} - Optional, but might be empty here. If necessary, could fetch or omit.
      />
    </div>
  );
};

export default ReferredUsers;
