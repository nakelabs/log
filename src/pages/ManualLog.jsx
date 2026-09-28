import React, { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, FloppyDisk, CircleNotch, Info, UploadSimple, CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useToast } from '../components/shared/ToastContext';
import { saveManualLog, extractLogsFromImages } from '../services/api';

const ManualLog = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { success, error: toastError } = useToast();
  const missingWeeksMsg = location.state?.missingWeeksMsg;
  
  const fileInputRef = useRef(null);

  const [weeksData, setWeeksData] = useState(() => {
    const saved = localStorage.getItem('logai_manual_log_draft');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return [
      { week_number: '', monday_log: '', tuesday_log: '', wednesday_log: '', thursday_log: '', friday_log: '' }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('logai_manual_log_draft', JSON.stringify(weeksData));
  }, [weeksData]);
  const [currentWeekIndex, setCurrentWeekIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);

  const handleLogChange = (day, value) => {
    setWeeksData((prev) => {
      const newData = [...prev];
      newData[currentWeekIndex] = { ...newData[currentWeekIndex], [day]: value };
      return newData;
    });
  };

  const handleWeekNumberChange = (value) => {
    setWeeksData((prev) => {
      const newData = [...prev];
      newData[currentWeekIndex] = { ...newData[currentWeekIndex], week_number: value };
      return newData;
    });
  };

  const nextWeek = () => {
    if (currentWeekIndex === weeksData.length - 1) {
      // Add a new empty week
      const currentWeekNum = parseInt(weeksData[weeksData.length - 1].week_number, 10);
      const nextWeekNum = isNaN(currentWeekNum) ? '' : currentWeekNum + 1;
      setWeeksData(prev => [
        ...prev, 
        { week_number: nextWeekNum, monday_log: '', tuesday_log: '', wednesday_log: '', thursday_log: '', friday_log: '' }
      ]);
    }
    setCurrentWeekIndex(prev => prev + 1);
  };

  const prevWeek = () => {
    if (currentWeekIndex > 0) {
      setCurrentWeekIndex(prev => prev - 1);
    }
  };

  const handleExtract = async (e) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setIsExtracting(true);
    try {
      const formData = new FormData();
      Array.from(e.target.files).forEach(file => {
        formData.append('images', file);
      });
      
      const response = await extractLogsFromImages(formData);
      if (response.weeks && response.weeks.length > 0) {
        // Replace everything but strictly use the week number the user inputted
        // Ignorig whatever week number the AI might have extracted
        const baseWeekNumber = parseInt(weeksData[currentWeekIndex]?.week_number, 10) || 1;
        
        setWeeksData(prevData => {
          const newData = [...prevData];
          
          response.weeks.forEach((w, index) => {
            const targetIndex = currentWeekIndex + index;
            const weekObj = {
              ...w,
              week_number: baseWeekNumber + index
            };
            
            if (targetIndex < newData.length) {
              newData[targetIndex] = { ...newData[targetIndex], ...weekObj };
            } else {
              newData.push(weekObj);
            }
          });
          
          return newData;
        });
        
        success(`Successfully extracted ${response.weeks.length} weeks of logs!`);
      }
    } catch (err) {
      console.error('Failed to extract logs:', err);
      toastError(err.detail || err.message || 'Failed to extract logs from images. Please try again.');
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const invalidWeeks = weeksData.filter(week => !week.week_number || isNaN(parseInt(week.week_number, 10)));
    if (invalidWeeks.length > 0) {
      toastError('Please enter a valid week number for all weeks.');
      return;
    }
    
    // Quick validation check on all weeks
    const emptyWeeks = weeksData.filter(week => 
      !week.monday_log?.trim() &&
      !week.tuesday_log?.trim() &&
      !week.wednesday_log?.trim() &&
      !week.thursday_log?.trim() &&
      !week.friday_log?.trim()
    );

    if (emptyWeeks.length > 0) {
      toastError(`Please fill out at least one day for all entered weeks. Week ${emptyWeeks[0].week_number} is empty.`);
      return;
    }

    setIsSubmitting(true);
    try {
      // Execute saves sequentially using a for loop
      for (const week of weeksData) {
        await saveManualLog({
          ...week,
          week_number: parseInt(week.week_number, 10)
        });
      }
      
      success(`All ${weeksData.length} weeks saved successfully!`);
      localStorage.removeItem('logai_manual_log_draft');
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to save manual log:', err);
      toastError(err.detail || err.message || 'Failed to save logs. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1C1C1E] flex flex-col font-sans">
      
      <div className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-12 md:pt-16">
        
        <div className="mb-10">
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-3 text-white/50 hover:text-white transition-colors mb-8 group w-fit"
          >
            <div className="w-10 h-10 rounded-full bg-white/5 group-hover:bg-white/10 flex items-center justify-center transition-colors">
              <ArrowLeft weight="bold" size={20} />
            </div>
            <span className="font-semibold text-sm">Back to Dashboard</span>
          </button>
          
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">Manual Week Logging</h1>
          
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <p className="text-white/50 text-base font-medium max-w-xl leading-relaxed">
              Record your daily SIWES activities manually. You can also upload images of your physical logbook to instantly extract text using AI!
            </p>
            
            <div className="relative group inline-block">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isExtracting}
                className="px-6 py-3.5 bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-sm rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {isExtracting ? (
                  <CircleNotch weight="bold" size={20} className="animate-spin" />
                ) : (
                  <>
                    <UploadSimple weight="bold" size={20} />
                    Extract from Images
                  </>
                )}
              </button>

              {/* Tooltip */}
              <div className="absolute top-full right-0 md:right-auto md:left-1/2 md:-translate-x-1/2 mt-3 w-72 p-3.5 bg-[#2C2C2E] border border-white/10 rounded-xl shadow-2xl text-white/90 text-xs font-medium leading-relaxed opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 pointer-events-none">
                <p className="mb-2">Upload a picture from your logbook corresponding with the week you want to fill.</p>
                <p className="text-yellow-500/90 text-[10px] uppercase tracking-wider font-bold">
                  Disclaimer: Extraction from images is not perfect. Please cross-check and edit the results before saving.
                </p>
              </div>

              <input 
                type="file" 
                multiple 
                accept="image/*" 
                ref={fileInputRef} 
                onChange={handleExtract} 
                className="hidden" 
              />
            </div>
          </div>
        </div>

        {missingWeeksMsg && (
          <div className="mb-10 bg-red-500/10 border border-red-500/20 rounded-2xl p-6 flex gap-4 items-start">
            <Info weight="fill" size={24} className="text-red-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-red-500 font-bold mb-1">Incomplete Logs Detected</h3>
              <p className="text-red-400/80 text-sm leading-relaxed">{missingWeeksMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-[#2C2C2E] rounded-[2rem] p-8 md:p-10 shadow-xl border border-white/5">
          <div className="flex items-end justify-between mb-8 pb-8 border-b border-white/10">
            <div>
              <label className="block text-sm font-bold text-white mb-2">Week Number</label>
              <input 
                type="number" 
                min="1"
                placeholder="1"
                value={weeksData[currentWeekIndex].week_number}
                onChange={(e) => handleWeekNumberChange(e.target.value)}
                className="w-full max-w-[120px] bg-[#1C1C1E] border border-white/10 rounded-xl px-5 py-4 text-white text-xl font-black focus:outline-none focus:border-[#5D5FEF] transition-colors text-center placeholder:text-white/20"
                required
              />
            </div>
            
            <div className="text-white/40 font-bold tracking-widest uppercase text-xs">
              Week {currentWeekIndex + 1} of {weeksData.length}
            </div>
          </div>

          <div className="space-y-6">
            {[
              { id: 'monday_log', label: 'Monday' },
              { id: 'tuesday_log', label: 'Tuesday' },
              { id: 'wednesday_log', label: 'Wednesday' },
              { id: 'thursday_log', label: 'Thursday' },
              { id: 'friday_log', label: 'Friday' },
            ].map(day => (
              <div key={day.id}>
                <label className="block text-sm font-bold text-white mb-2">{day.label}</label>
                <textarea 
                  value={weeksData[currentWeekIndex][day.id]}
                  onChange={(e) => handleLogChange(day.id, e.target.value)}
                  className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl px-5 py-4 text-white text-sm focus:outline-none focus:border-[#5D5FEF] transition-colors resize-none min-h-[100px]"
                  placeholder={`What did you do on ${day.label}?`}
                />
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <button 
                type="button" 
                onClick={prevWeek}
                disabled={currentWeekIndex === 0}
                className="flex-1 md:flex-none px-6 py-4 bg-white/5 text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5 disabled:cursor-not-allowed font-bold text-sm rounded-2xl transition-colors flex items-center justify-center gap-2"
              >
                <CaretLeft weight="bold" size={20} />
                Previous
              </button>
              
              <button 
                type="button" 
                onClick={nextWeek}
                className="flex-1 md:flex-none px-6 py-4 bg-white/5 text-white hover:bg-white/10 font-bold text-sm rounded-2xl transition-colors flex items-center justify-center gap-2"
              >
                Next Week
                <CaretRight weight="bold" size={20} />
              </button>
            </div>
            
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full md:w-auto px-8 py-4 bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md flex items-center justify-center gap-3"
            >
              {isSubmitting ? (
                <CircleNotch weight="bold" size={20} className="animate-spin" />
              ) : (
                <>
                  <FloppyDisk weight="fill" size={20} />
                  Save All Logs
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default ManualLog;
