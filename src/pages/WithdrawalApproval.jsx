import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle, CircleNotch, ShieldCheck, WarningCircle, ArrowLeft } from '@phosphor-icons/react';
import { getUserWithdrawalRequest, finalizeWithdrawal } from '../services/api';

const WithdrawalApproval = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  
  const [transferCode, setTransferCode] = useState('');
  const [otp, setOtp] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: request, isLoading, isError, error: fetchError } = useQuery({
    queryKey: ['withdrawal_request', userId],
    queryFn: async () => {
      return await getUserWithdrawalRequest(userId);
    },
    enabled: !!userId,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    
    if (!transferCode || !otp) {
      return setErrorMsg('Please provide both the transfer code and OTP.');
    }

    try {
      setIsSubmitting(true);
      await finalizeWithdrawal({
        transfer_code: transferCode,
        otp: otp
      });
      setSuccessMsg('Withdrawal successfully finalized! The transfer is complete.');
    } catch (err) {
      setErrorMsg(err.detail || 'Failed to finalize withdrawal. Please check the codes and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1C1C1E] flex flex-col items-center justify-center p-4 md:p-6 font-sans text-white">
      <div className="w-full max-w-lg">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-[#5D5FEF]/10 text-[#5D5FEF] rounded-full flex items-center justify-center mb-4">
            <ShieldCheck size={32} weight="fill" />
          </div>
          <h1 className="text-3xl font-black tracking-tight">Admin Approval Portal</h1>
          <p className="text-white/50 text-sm mt-2">Approve pending withdrawal requests securely.</p>
        </div>

        <div className="bg-[#2C2C2E]/60 border border-white/10 rounded-[2rem] p-6 md:p-8 shadow-2xl relative overflow-hidden">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-48">
              <CircleNotch size={32} className="animate-spin text-[#5D5FEF] mb-4" />
              <p className="text-white/50 text-sm">Fetching request details...</p>
            </div>
          ) : isError || !request ? (
            <div className="text-center py-8">
              <WarningCircle size={48} weight="fill" className="text-red-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">Could not load request</h3>
              <p className="text-red-400/80 text-sm mb-6">{fetchError?.detail || 'No pending or active withdrawal request found for this user.'}</p>
              <button 
                onClick={() => navigate('/')}
                className="bg-white/10 hover:bg-white/20 text-white text-sm font-semibold py-2 px-6 rounded-full transition-colors"
              >
                Go to Homepage
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Request Details */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider">Request Details</h3>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                    request.status === 'completed' ? 'bg-green-500/10 text-green-400' : 
                    request.status === 'otp_pending' ? 'bg-orange-500/10 text-orange-400' :
                    'bg-white/10 text-white/60'
                  }`}>
                    {request.status === 'otp_pending' ? 'Pending OTP' : request.status}
                  </span>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-white/50 text-sm">Amount:</span>
                    <span className="font-bold text-white">₦{request.amount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50 text-sm">Bank:</span>
                    <span className="font-medium text-white text-right">{request.bank_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50 text-sm">Account Name:</span>
                    <span className="font-medium text-white text-right">{request.account_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50 text-sm">Account Number:</span>
                    <span className="font-medium text-white">{request.account_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50 text-sm">User ID:</span>
                    <span className="font-medium text-white">{request.user_id}</span>
                  </div>
                </div>
              </div>

              {request.status === 'completed' ? (
                <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 text-center">
                  <CheckCircle size={48} weight="fill" className="text-green-400 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-green-400 mb-1">Already Completed</h3>
                  <p className="text-green-400/80 text-sm">This withdrawal request has already been finalized successfully.</p>
                </div>
              ) : successMsg ? (
                <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 text-center">
                  <CheckCircle size={48} weight="fill" className="text-green-400 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-green-400 mb-1">Success!</h3>
                  <p className="text-green-400/80 text-sm">{successMsg}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  
                  {errorMsg && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl flex items-start gap-3">
                      <WarningCircle size={20} weight="fill" className="shrink-0 mt-0.5" />
                      <p>{errorMsg}</p>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Transfer Code</label>
                    <input
                      type="text"
                      required
                      value={transferCode}
                      onChange={(e) => setTransferCode(e.target.value)}
                      placeholder="TRF_xxxxxxx"
                      className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors"
                    />
                    <p className="text-[10px] text-white/40 mt-1.5 ml-1">Check your email for the Paystack transfer code.</p>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">OTP</label>
                    <input
                      type="text"
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="123456"
                      className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors tracking-widest font-mono"
                    />
                    <p className="text-[10px] text-white/40 mt-1.5 ml-1">The one-time password sent to your admin email.</p>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#5D5FEF] hover:bg-[#4B4DDB] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2 mt-4 shadow-lg shadow-[#5D5FEF]/20"
                  >
                    {isSubmitting ? (
                      <><CircleNotch size={20} className="animate-spin" /> Finalizing...</>
                    ) : (
                      'Finalize Transfer'
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WithdrawalApproval;
