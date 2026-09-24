import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ClockClockwise, ArrowDownLeft, ArrowUpRight } from '@phosphor-icons/react';
import { getReferralHistory, logout } from '../services/api';
import Sidebar from '../components/shared/Sidebar';
import SettingsModal from '../components/shared/SettingsModal';

const ReferralHistory = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const { data: history = [], isLoading } = useQuery({
    queryKey: ['referral_history'],
    queryFn: async () => {
      try {
        return await getReferralHistory();
      } catch (err) {
        if (err.status === 401) {
          await logout();
          navigate('/');
        }
        throw err;
      }
    },
  });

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
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">Transaction History</h1>
            <p className="text-white/50 text-sm mt-1 font-medium">Track your referral earnings and usage</p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-[#5D5FEF]/30 border-t-[#5D5FEF] rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="max-w-4xl">
            <div className="bg-[#2C2C2E]/30 backdrop-blur-3xl rounded-[2.5rem] border border-white/[0.05] shadow-2xl relative overflow-hidden">
              <div className="px-6 md:px-8 py-6 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ClockClockwise size={24} weight="fill" className="text-white/70" />
                  <h3 className="text-xl font-bold text-white">Wallet Activity</h3>
                </div>
                <span className="bg-white/10 text-white px-3 py-1 rounded-full text-xs font-semibold">{history.length} transactions</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/5">
                      <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Type</th>
                      <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Description</th>
                      <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Amount</th>
                      <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-6 md:px-8 py-12 text-center text-white/40 text-sm">
                          No transactions found in your history yet.
                        </td>
                      </tr>
                    ) : (
                      history.map((transaction) => {
                        const isCredit = transaction.type === 'credit' || transaction.type === 'earning';
                        return (
                          <tr key={transaction.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="px-6 md:px-8 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                                isCredit ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                              }`}>
                                {isCredit ? <ArrowDownLeft weight="bold" /> : <ArrowUpRight weight="bold" />}
                                {transaction.type}
                              </span>
                            </td>
                            <td className="px-6 md:px-8 py-4 text-white font-medium text-sm">
                              {transaction.description || 'Wallet transaction'}
                            </td>
                            <td className="px-6 md:px-8 py-4">
                              <span className={`font-bold ${isCredit ? 'text-green-400' : 'text-red-400'}`}>
                                {isCredit ? '+' : '-'}₦{transaction.amount?.toLocaleString() || 0}
                              </span>
                            </td>
                            <td className="px-6 md:px-8 py-4 text-right text-white/50 text-xs whitespace-nowrap">
                              {new Date(transaction.created_at).toLocaleString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </td>
                          </tr>
                        );
                      })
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
      />
    </div>
  );
};

export default ReferralHistory;
