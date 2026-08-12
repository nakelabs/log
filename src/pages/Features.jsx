import React, { useState } from 'react';
import { CheckCircle2, FileText, Download, CheckSquare, AlignLeft, Calendar } from 'lucide-react';

const featuresData = [
  {
    id: '01',
    label: 'CAPTURE',
    tagline: 'quick daily entries',
    title: 'Never lose a detail of your workday.',
    description: 'Jot down quick notes, activities, and tasks as they happen. Log AI stores everything safely until you are ready to format.',
    bullets: [
      'Simple, distraction-free text input',
      'Works completely offline, syncs later',
      'Auto-saves every keystroke'
    ],
    mockupType: 'capture'
  },
  {
    id: '02',
    label: 'FORMAT',
    tagline: 'ai-powered technical tone',
    title: 'From rough drafts to professional reports.',
    description: 'Watch as AI instantly rewrites your casual notes into formal, supervisor-approved technical language tailored to your field of study.',
    bullets: [
      'Industry-specific terminology applied',
      'Grammar and tone correction',
      'Maintains your original meaning'
    ],
    mockupType: 'format'
  },
  {
    id: '03',
    label: 'ORGANIZE',
    tagline: 'weekly SIWES structure',
    title: 'Your entire internship, perfectly structured.',
    description: 'Notes are automatically categorized by week and day, matching the exact format required by standard Nigerian university logbooks.',
    bullets: [
      'Weekly summaries auto-generated',
      'Visual timeline of your progress',
      'Easy drag-and-drop editing'
    ],
    mockupType: 'organize'
  },
  {
    id: '04',
    label: 'EXPORT',
    tagline: 'print-ready documents',
    title: 'Ready for your supervisor\'s signature.',
    description: 'Export your beautifully formatted logbook into PDF or Word format with one click. Exactly as your university demands.',
    bullets: [
      'Standard university formatting',
      'Clean, print-ready PDF generation',
      'Editable Word document exports'
    ],
    mockupType: 'export'
  },
  {
    id: '05',
    label: 'REPORT',
    tagline: 'automated final compilation',
    title: 'Your final technical report, generated instantly.',
    description: 'Compiles all your weekly logs into a standard 5-chapter Word document ready for submission.',
    bullets: [
      'Standard 5-chapter format',
      'Automatic compilation',
      'Export to Word format'
    ],
    mockupType: 'report'
  },
  {
    id: '06',
    label: 'SLIDES',
    tagline: 'defense presentation',
    title: 'Defense slides ready in minutes.',
    description: 'Automatically generates a summary PowerPoint presentation for your final SIWES defense.',
    bullets: [
      'Professional slide layouts',
      'Key points highlighted',
      'Export to PowerPoint'
    ],
    mockupType: 'slides'
  }
];

const Mockup = ({ type }) => {
  if (type === 'capture') {
    return (
      <div className="bg-[#1C1C1E] w-full h-full rounded-2xl p-6 flex flex-col relative border border-white/5 shadow-inner">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
        </div>
        <div className="flex-1 bg-[#2C2C2E] rounded-xl p-5 border border-white/5 shadow-md flex flex-col justify-center">
          <p className="text-white/40 text-[10px] font-mono mb-3 uppercase tracking-widest">Today at 2:30 PM</p>
          <p className="text-white/80 text-sm leading-relaxed font-sans flex-1">
            "Fixed the router issue in the main lab. The CAT6 cable was faulty so I replaced it. Also helped set up the new workstations for the incoming interns."
          </p>
          <div className="mt-4 flex gap-2">
             <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-md text-white/50">#networking</span>
             <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-md text-white/50">#hardware</span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'format') {
    return (
      <div className="bg-[#1C1C1E] w-full h-full rounded-2xl p-6 flex flex-col relative border border-white/5 shadow-inner">
        <div className="flex flex-col gap-4 h-full justify-center">
          <div className="bg-[#2C2C2E] rounded-xl p-4 border border-white/5 opacity-60">
            <p className="text-white/40 text-[10px] font-bold tracking-wider mb-2 uppercase">Rough Note</p>
            <p className="text-white/60 text-xs leading-relaxed line-through">
              Fixed the router issue in the main lab.
            </p>
          </div>
          <div className="flex justify-center -my-4 z-10">
            <div className="bg-[#1C1C1E] p-1.5 rounded-full">
              <div className="bg-orange-500 text-white p-2 rounded-full shadow-lg shadow-orange-500/20">
                <FileText size={16} />
              </div>
            </div>
          </div>
          <div className="bg-orange-500/10 rounded-xl p-5 border border-orange-500/20 shadow-inner">
            <p className="text-orange-400 text-[10px] font-bold tracking-wider mb-2 uppercase">AI Formatted Entry</p>
            <p className="text-white/90 text-sm leading-relaxed">
              Diagnosed and resolved network connectivity issues in the primary laboratory by replacing degraded CAT6 transmission cables, restoring optimal network uptime.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'report') {
    return (
      <div className="bg-[#1C1C1E] w-full h-full rounded-2xl p-6 flex flex-col relative border border-white/5 shadow-inner">
        <div className="flex-1 flex flex-col gap-4 justify-center items-center">
          <div className="bg-orange-500/20 text-orange-400 p-5 rounded-full mb-2">
            <FileText size={40} />
          </div>
          <h4 className="font-semibold text-xl text-white">Final Technical Report</h4>
          <p className="text-sm text-white/50 text-center max-w-[200px]">Standard 5-chapter format compiled from your logs</p>
        </div>
      </div>
    );
  }

  if (type === 'slides') {
    return (
      <div className="bg-[#1C1C1E] w-full h-full rounded-2xl p-6 flex flex-col relative border border-white/5 shadow-inner">
        <div className="flex-1 flex flex-col gap-4 justify-center items-center">
          <div className="bg-purple-500/20 text-purple-400 p-5 rounded-full mb-2">
            <AlignLeft size={40} />
          </div>
          <h4 className="font-semibold text-xl text-white">Defense Presentation</h4>
          <p className="text-sm text-white/50 text-center max-w-[200px]">Summary PowerPoint for your final defense</p>
        </div>
      </div>
    );
  }

  if (type === 'organize') {
    return (
      <div className="bg-[#1C1C1E] w-full h-full rounded-2xl p-6 flex flex-col relative border border-white/5 shadow-inner">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
          <h4 className="text-white font-semibold text-sm">Logbook Timeline</h4>
          <span className="text-white/40 text-[10px] font-bold tracking-widest uppercase bg-white/5 px-2 py-1 rounded">August 2026</span>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex gap-4 items-start relative">
            <div className="w-8 h-8 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center flex-shrink-0 relative z-10">
              <CheckCircle2 size={14} className="text-green-400" />
            </div>
            <div className="absolute top-8 left-4 w-[1px] h-8 bg-white/10 -translate-x-1/2"></div>
            <div>
              <p className="text-white text-sm font-medium mb-1">Week 1: Network Infrastructure</p>
              <p className="text-white/40 text-[10px] font-bold uppercase tracking-wider">5 entries • Approved</p>
            </div>
          </div>
          
          <div className="flex gap-4 items-start relative">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center flex-shrink-0 relative z-10">
              <span className="text-blue-400 text-[10px] font-bold">W2</span>
            </div>
            <div className="absolute top-8 left-4 w-[1px] h-8 bg-white/10 -translate-x-1/2"></div>
            <div>
              <p className="text-white text-sm font-medium mb-1">Week 2: Server Maintenance</p>
              <p className="text-white/40 text-[10px] font-bold uppercase tracking-wider">3 entries • Pending Review</p>
            </div>
          </div>
          
          <div className="flex gap-4 items-start opacity-50">
            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 relative z-10">
              <span className="text-white/40 text-[10px] font-bold">W3</span>
            </div>
            <div>
              <p className="text-white text-sm font-medium mb-1">Week 3: Database Migration</p>
              <p className="text-white/40 text-[10px] font-bold uppercase tracking-wider">Drafts</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Export
  return (
    <div className="bg-[#1C1C1E] w-full h-full rounded-2xl p-6 flex flex-col relative border border-white/5 shadow-inner">
      <div className="flex gap-3 mb-6">
        <div className="bg-white/10 text-white text-[10px] font-bold px-3 py-1.5 rounded-full tracking-wider border border-white/10">
          READY TO PRINT
        </div>
        <div className="bg-[#2C2C2E] text-white/70 border border-white/5 text-[10px] font-bold px-3 py-1.5 rounded-full tracking-wider flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
          WEEK 1-4 COMPLETE
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-3 justify-center">
        <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl flex items-center gap-4">
          <div className="bg-orange-500/20 text-orange-400 p-2.5 rounded-lg">
            <FileText size={20} />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-sm text-white mb-0.5">Complete Logbook.pdf</h4>
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">24 pages • Generated Today</p>
          </div>
          <div className="bg-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-md shadow-sm">
            PDF
          </div>
        </div>
        
        <div className="bg-[#2C2C2E] border border-white/5 p-4 rounded-xl flex items-center gap-4 shadow-sm">
          <div className="bg-blue-500/10 text-blue-400 p-2.5 rounded-lg border border-blue-500/20">
            <AlignLeft size={20} />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-sm text-white mb-0.5">Week 4 Summary.docx</h4>
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">2 pages • Word Document</p>
          </div>
          <div className="text-white/40">
            <Download size={18} />
          </div>
        </div>

        <div className="bg-[#2C2C2E] border border-white/5 p-4 rounded-xl flex items-center gap-4 shadow-sm">
          <div className="bg-purple-500/10 text-purple-400 p-2.5 rounded-lg border border-purple-500/20">
            <Calendar size={20} />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-sm text-white mb-0.5">Attendance Sheet.pdf</h4>
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">1 page • Signed</p>
          </div>
          <div className="text-white/40">
            <Download size={18} />
          </div>
        </div>
      </div>
    </div>
  );
};

const Features = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="min-h-screen bg-[#1C1C1E] flex items-center justify-center py-20 px-4 md:px-12 relative overflow-hidden">

      <div className="w-full max-w-6xl relative h-[750px] mt-10">
        {featuresData.map((feature, index) => {
          const isActive = index === activeIndex;
          const isBefore = index < activeIndex;
          const isAfter = index > activeIndex;

          let translateY = 0;
          let scale = 1;
          let zIndex = 10;

          if (isBefore) {
            // Stacked at the top, behind active card
            translateY = -(activeIndex - index) * 55;
            scale = 1 - (activeIndex - index) * 0.04;
            zIndex = index;
          } else if (isAfter) {
            // Stacked at the bottom, in front of active card
            translateY = 520 + (index - activeIndex - 1) * 55;
            scale = 1;
            zIndex = 20 + index;
          }

          return (
            <div
              key={feature.id}
              onClick={() => setActiveIndex(index)}
              className={`absolute top-0 left-0 w-full h-[600px] bg-[#1C1C1E] rounded-[2.5rem] shadow-2xl transition-all duration-500 ease-out cursor-pointer overflow-hidden border border-white/10/50`}
              style={{
                transform: `translateY(${translateY}px) scale(${scale})`,
                zIndex: zIndex,
                transformOrigin: 'top center',
              }}
            >
              {/* Card Header (Tab) */}
              <div 
                className={`w-full px-8 py-5 flex items-center gap-3 transition-colors duration-300 ${isActive ? 'text-white' : 'text-white/40 hover:text-white/70'}`}
              >
                <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-black' : 'bg-gray-300'}`}></div>
                <span className="font-mono text-sm font-bold tracking-widest">{feature.id}</span>
                <span className="font-mono text-sm font-semibold tracking-widest">{feature.label}</span>
                <span className="font-mono text-sm tracking-wide ml-2 hidden md:inline">— {feature.tagline}</span>
              </div>

              {/* Card Body - Only fully visible when active */}
              <div 
                className={`w-full h-full px-12 pb-24 pt-6 flex flex-col md:flex-row gap-12 transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
              >
                {/* Left Text Side */}
                <div className="flex-1 flex flex-col justify-center max-w-lg">
                  <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-6 leading-[1.1]">
                    {feature.title}
                  </h2>
                  <p className="text-lg text-white/70 mb-10 leading-relaxed">
                    {feature.description}
                  </p>
                  
                  <div className="space-y-4">
                    {feature.bullets.map((bullet, i) => (
                      <div key={i} className="flex items-center gap-4 text-white/90 font-medium">
                        <CheckCircle2 size={20} className="text-orange-500 flex-shrink-0" />
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Mockup Side */}
                <div className="flex-1 h-full max-h-[420px] rounded-3xl p-2 bg-[#2C2C2E] border border-white/5 shadow-inner">
                  <Mockup type={feature.mockupType} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Features;

