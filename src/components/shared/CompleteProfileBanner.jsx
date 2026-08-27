import React, { useState } from 'react';
import { Buildings, Briefcase, CheckCircle, CircleNotch, WarningCircle } from '@phosphor-icons/react';
import { updateProfile } from '../../services/api';
import { useToast } from './ToastContext';

const CompleteProfileBanner = ({ onComplete }) => {
  const [companyName, setCompanyName] = useState('');
  const [companyUnit, setCompanyUnit] = useState('');
  const [siwesDurationMonths, setSiwesDurationMonths] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { success, error: toastError } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyName.trim() || !companyUnit.trim() || !siwesDurationMonths.trim()) {
      toastError('Please fill in all fields.');
      return;
    }

    const months = parseInt(siwesDurationMonths, 10);
    if (isNaN(months) || months <= 0 || months > 12) {
      toastError('Please enter a valid SIWES duration in months (1-12).');
      return;
    }

    setIsLoading(true);

    try {
      await updateProfile({
        company_name: companyName,
        company_unit: companyUnit,
        siwes_duration_weeks: months * 4
      });
      onComplete(); // Trigger refresh on dashboard
      success('Profile completed successfully!');
    } catch (err) {
      console.error('Failed to update profile:', err);
      toastError(err.response?.data?.detail || err.message || 'Failed to save profile information. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#5D5FEF]/10 border border-[#5D5FEF]/20 rounded-xl p-4 mb-6 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Text Section */}
        <div className="flex items-start gap-3 lg:w-1/3">
          <div className="mt-0.5 shrink-0 text-[#5D5FEF]">
            <WarningCircle weight="fill" size={24} />
          </div>
          <div>
            <h3 className="text-base font-bold text-white mb-0.5">Complete Your Profile</h3>
            <p className="text-xs text-white/70 leading-relaxed">Please provide your SIWES placement details to finish registration. Once set, they cannot be changed.</p>
          </div>
        </div>

        {/* Form Section */}
        <div className="lg:w-2/3">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-start gap-3">
            
            <div className="flex-1 relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                <Buildings weight="bold" size={16} />
              </div>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-[#1C1C1E] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors"
                placeholder="Company Name"
                required
              />
            </div>

            <div className="flex-1 relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                <Briefcase weight="bold" size={16} />
              </div>
              <input
                type="text"
                value={companyUnit}
                onChange={(e) => setCompanyUnit(e.target.value)}
                className="w-full bg-[#1C1C1E] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors"
                placeholder="Department / Unit"
                required
              />
            </div>

            <div className="flex-[0.8] relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 font-bold text-xs">
                #
              </div>
              <input
                type="number"
                min="1"
                max="12"
                value={siwesDurationMonths}
                onChange={(e) => setSiwesDurationMonths(e.target.value)}
                className="w-full bg-[#1C1C1E] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors"
                placeholder="Duration (Months)"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="shrink-0 py-2.5 px-5 rounded-lg bg-[#5D5FEF] hover:bg-[#4C4EDC] text-white text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              {isLoading ? (
                <CircleNotch weight="bold" size={16} className="animate-spin" />
              ) : (
                <>
                  Save
                  <CheckCircle weight="bold" size={16} />
                </>
              )}
            </button>
          </form>
        </div>
        
      </div>
    </div>
  );
};

export default CompleteProfileBanner;
