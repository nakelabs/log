import React, { useState } from 'react';
import { Buildings, Briefcase, CheckCircle, CircleNotch, WarningCircle, IdentificationCard, Student, BookOpen } from '@phosphor-icons/react';
import { updateProfile, updateGoogleProfile } from '../../services/api';
import { useToast } from './ToastContext';

const CompleteProfileBanner = ({ onComplete, profile }) => {
  const isGoogleUser = !profile?.matric_number;

  const [matricNumber, setMatricNumber] = useState('');
  const [institution, setInstitution] = useState('');
  const [department, setDepartment] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyUnit, setCompanyUnit] = useState('');
  const [siwesDurationMonths, setSiwesDurationMonths] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const { success, error: toastError } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isGoogleUser) {
      if (!matricNumber.trim() || !institution.trim() || !department.trim() || !companyName.trim() || !companyUnit.trim() || !siwesDurationMonths.trim()) {
        toastError('Please fill in all fields.');
        return;
      }
    } else {
      if (!companyName.trim() || !companyUnit.trim() || !siwesDurationMonths.trim()) {
        toastError('Please fill in all fields.');
        return;
      }
    }

    const months = parseInt(siwesDurationMonths, 10);
    if (isNaN(months) || months <= 0 || months > 12) {
      toastError('Please enter a valid SIWES duration in months (1-12).');
      return;
    }

    setIsLoading(true);

    try {
      if (isGoogleUser) {
        await updateGoogleProfile({
          matric_number: matricNumber,
          institution: institution,
          department: department,
          company_name: companyName,
          company_unit: companyUnit,
          siwes_duration_weeks: months * 4
        });
      } else {
        await updateProfile({
          company_name: companyName,
          company_unit: companyUnit,
          siwes_duration_weeks: months * 4
        });
      }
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
      <div className={`flex flex-col gap-4 ${isGoogleUser ? 'xl:flex-col' : 'lg:flex-row lg:items-center justify-between'}`}>
        
        {/* Text Section */}
        <div className={`flex items-start gap-3 ${!isGoogleUser && 'lg:w-1/3'}`}>
          <div className="mt-0.5 shrink-0 text-[#5D5FEF]">
            <WarningCircle weight="fill" size={24} />
          </div>
          <div>
            <h3 className="text-base font-bold text-white mb-0.5">Complete Your Profile</h3>
            <p className="text-xs text-white/70 leading-relaxed">
              {isGoogleUser 
                ? "Since you signed up with Google, we need a few more details to set up your account. Once set, they cannot be changed." 
                : "Please provide your SIWES placement details to finish registration. Once set, they cannot be changed."}
            </p>
          </div>
        </div>

        {/* Form Section */}
        <div className={!isGoogleUser ? 'lg:w-2/3' : 'w-full'}>
          <form onSubmit={handleSubmit} className={`grid gap-3 ${isGoogleUser ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-[1fr_1fr_0.8fr_auto]'}`}>
            
            {isGoogleUser && (
              <>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                    <IdentificationCard weight="bold" size={16} />
                  </div>
                  <input
                    type="text"
                    value={matricNumber}
                    onChange={(e) => setMatricNumber(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors"
                    placeholder="Matric Number"
                    required
                  />
                </div>
                
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                    <Student weight="bold" size={16} />
                  </div>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors"
                    placeholder="Institution"
                    required
                  />
                </div>

                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                    <BookOpen weight="bold" size={16} />
                  </div>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors"
                    placeholder="Department"
                    required
                  />
                </div>
              </>
            )}

            <div className="relative">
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

            <div className="relative">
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

            <div className={`relative ${isGoogleUser && 'md:col-span-2 lg:col-span-1'}`}>
              <div className="flex gap-3 h-full">
                <div className="relative flex-1">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 font-bold text-xs">
                    #
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={siwesDurationMonths}
                    onChange={(e) => setSiwesDurationMonths(e.target.value)}
                    className="w-full h-full bg-[#1C1C1E] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#5D5FEF] transition-colors"
                    placeholder="Duration (Months)"
                    required
                  />
                </div>
                
                {isGoogleUser && (
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="shrink-0 py-2.5 px-6 rounded-lg bg-[#5D5FEF] hover:bg-[#4C4EDC] text-white text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 h-full"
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
                )}
              </div>
            </div>

            {!isGoogleUser && (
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
            )}
          </form>
        </div>
        
      </div>
    </div>
  );
};

export default CompleteProfileBanner;
