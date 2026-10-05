import React, { useState, useEffect } from 'react';
import { X, CheckCircle, WarningCircle, CircleNotch } from '@phosphor-icons/react';
import { getBanks, resolveAccount, createWithdrawal } from '../../services/api';
import { useToast } from './ToastContext';

const WithdrawalModal = ({ isOpen, onClose, balance, qualifiedReferrals, onSuccess }) => {
  const { success, error } = useToast();
  
  const [amount, setAmount] = useState('');
  const [banks, setBanks] = useState([]);
  const [selectedBank, setSelectedBank] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  
  const [isFetchingBanks, setIsFetchingBanks] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [resolvedAccountName, setResolvedAccountName] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const meetsReferralRequirement = qualifiedReferrals >= 10;
  const meetsBalanceRequirement = balance >= 5000;
  
  useEffect(() => {
    if (isOpen && meetsReferralRequirement && meetsBalanceRequirement) {
      loadBanks();
    }
  }, [isOpen, meetsReferralRequirement, meetsBalanceRequirement]);

  const loadBanks = async () => {
    try {
      setIsFetchingBanks(true);
      const data = await getBanks();
      setBanks(data);
    } catch (err) {
      error(err.detail || 'Failed to load banks');
    } finally {
      setIsFetchingBanks(false);
    }
  };

  useEffect(() => {
    if (accountNumber.length >= 10 && selectedBank) {
      verifyAccount();
    } else {
      setResolvedAccountName('');
    }
  }, [accountNumber, selectedBank]);

  const verifyAccount = async () => {
    try {
      setIsResolving(true);
      setResolvedAccountName('');
      const data = await resolveAccount(accountNumber, selectedBank);
      setResolvedAccountName(data.account_name);
    } catch (err) {
      // Don't show toast for resolving errors as they type
      console.warn('Could not verify account', err);
    } finally {
      setIsResolving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    
    if (numAmount < 5000) {
      return error('Minimum withdrawal amount is ₦5,000');
    }
    if (numAmount > balance) {
      return error('Amount exceeds available balance');
    }
    if (!resolvedAccountName) {
      return error('Please verify your account first');
    }

    try {
      setIsSubmitting(true);
      const bank = banks.find(b => b.code === selectedBank);
      
      await createWithdrawal({
        amount: numAmount,
        bank_code: bank.code,
        bank_name: bank.name,
        account_number: accountNumber,
        account_name: resolvedAccountName
      });
      
      success('Withdrawal request submitted successfully! Pending admin approval.');
      onSuccess();
      onClose();
    } catch (err) {
      error(err.detail || 'Failed to submit withdrawal request');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#1C1C1E] border border-white/10 rounded-3xl p-6 md:p-8 w-full max-w-md relative shadow-2xl">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
        >
          <X size={16} weight="bold" />
        </button>

        <h2 className="text-2xl font-black text-white mb-2">Withdraw Funds</h2>
        <p className="text-white/50 text-sm mb-6">Transfer your earnings to your bank account.</p>

        {(!meetsReferralRequirement || !meetsBalanceRequirement) ? (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-6">
            <div className="flex items-center gap-2 text-red-400 font-semibold mb-2">
              <WarningCircle size={20} weight="fill" />
              Requirements not met
            </div>
            <ul className="text-sm text-red-400/80 space-y-1 list-disc pl-5">
              {!meetsReferralRequirement && (
                <li>You need at least 10 qualified referrals. (You have {qualifiedReferrals || 0})</li>
              )}
              {!meetsBalanceRequirement && (
                <li>You need a minimum balance of ₦5,000. (You have ₦{balance?.toLocaleString() || 0})</li>
              )}
            </ul>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Amount to Withdraw (₦)</label>
              <input
                type="number"
                min="5000"
                max={balance}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="5000"
                className="w-full bg-[#2C2C2E]/60 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors"
              />
              <p className="text-xs text-white/40 mt-2">Available: ₦{balance?.toLocaleString()}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Select Bank</label>
              <select
                required
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="w-full bg-[#2C2C2E]/60 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#5D5FEF] transition-colors appearance-none"
              >
                <option value="" disabled>Choose your bank</option>
                {banks.map((bank) => (
                  <option key={bank.code} value={bank.code}>{bank.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Account Number</label>
              <input
                type="text"
                required
                maxLength="10"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                placeholder="0123456789"
                className="w-full bg-[#2C2C2E]/60 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors"
              />
            </div>

            {isResolving ? (
              <div className="flex items-center gap-2 text-white/60 text-sm p-3 bg-white/5 rounded-xl border border-white/10">
                <CircleNotch size={16} className="animate-spin" /> Verifying account...
              </div>
            ) : resolvedAccountName ? (
              <div className="flex items-center gap-2 text-green-400 text-sm p-3 bg-green-500/10 rounded-xl border border-green-500/20">
                <CheckCircle size={16} weight="fill" /> {resolvedAccountName}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting || !resolvedAccountName}
              className="w-full bg-[#5D5FEF] hover:bg-[#4B4DDB] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <><CircleNotch size={20} className="animate-spin" /> Processing...</>
              ) : (
                'Submit Request'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default WithdrawalModal;
