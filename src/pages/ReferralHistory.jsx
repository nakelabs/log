import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ClockClockwise, ArrowDownLeft, ArrowUpRight } from '@phosphor-icons/react';
import { getReferralHistory, getMyWithdrawalRequests, logout } from '../services/api';
import Sidebar from '../components/shared/Sidebar';
import SettingsModal from '../components/shared/SettingsModal';

const ReferralHistory = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [activeTab, setActiveTab] = useState('transactions');

  const { data, isLoading } = useQuery({
    queryKey: ['referral_history_and_withdrawals'],
    queryFn: async () => {
      try {
        const [historyRes, withdrawalsRes] = await Promise.all([
          getReferralHistory(),
          getMyWithdrawalRequests()
        ]);
        return { history: historyRes, withdrawals: withdrawalsRes };
      } catch (err) {
        if (err.status === 401) {
          await logout();
          navigate('/');
        }
        throw err;
      }
    },
  });

  const history = data?.history || [];
  const withdrawals = data?.withdrawals || [];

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
              <div className="px-6 md:px-8 py-6 border-b border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
                  <button
                    onClick={() => setActiveTab('transactions')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'transactions' ? 'bg-white text-black shadow-md' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                  >
                    Wallet Activity
                  </button>
                  <button
                    onClick={() => setActiveTab('withdrawals')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'withdrawals' ? 'bg-white text-black shadow-md' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                  >
                    Withdrawal Requests
                  </button>
                </div>
                <span className="bg-white/10 text-white px-3 py-1 rounded-full text-xs font-semibold">
                  {activeTab === 'transactions' ? history.length : withdrawals.length} records
                </span>
              </div>
              <div className="overflow-x-auto">
                {activeTab === 'transactions' ? (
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
                ) : (
                  <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/5">
                        <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Date</th>
                        <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Amount</th>
                        <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Bank Details</th>
                        <th className="px-6 md:px-8 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {withdrawals.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="px-6 md:px-8 py-12 text-center text-white/40 text-sm">
                            No withdrawal requests found.
                          </td>
                        </tr>
                      ) : (
                        withdrawals.map((req) => (
                          <tr key={req.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="px-6 md:px-8 py-4 text-white/50 text-sm whitespace-nowrap">
                              {new Date(req.created_at).toLocaleString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </td>
                            <td className="px-6 md:px-8 py-4">
                              <span className="font-bold text-white">
                                ₦{req.amount?.toLocaleString()}
                              </span>
                            </td>
                            <td className="px-6 md:px-8 py-4">
                              <div className="text-white font-medium text-sm">{req.bank_name}</div>
                              <div className="text-white/50 text-xs mt-0.5">{req.account_number} - {req.account_name}</div>
                            </td>
                            <td className="px-6 md:px-8 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                                req.status === 'completed' ? 'bg-green-500/10 text-green-400' : 
                                req.status === 'pending' || req.status === 'otp_pending' ? 'bg-orange-500/10 text-orange-400' :
                                'bg-red-500/10 text-red-400'
                              }`}>
                                {req.status === 'otp_pending' ? 'pending otp' : req.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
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
