import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Download, Sparkles, Send, FileText, Briefcase, CheckCircle } from 'lucide-react';
import { sendChatMessage, getChatHistory, getReports } from '../services/api';
import html2pdf from 'html2pdf.js';

const Workspace = () => {
  const { week_id } = useParams();
  const navigate = useNavigate();
  
  // App State
  const [workspaceMode, setWorkspaceMode] = useState('initial'); // 'initial' | 'split'
  const [field, setField] = useState('Software Engineering');
  const [roughNotes, setRoughNotes] = useState('');
  const [selectedWeek, setSelectedWeek] = useState(week_id === 'new' ? '1' : (week_id || '1'));
  const [reportData, setReportData] = useState(null);
  
  // Right Pane State
  const [isCompiled, setIsCompiled] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [aiMessage, setAiMessage] = useState('');
  const [showRightPane, setShowRightPane] = useState(false);
  const [isChatExpanded, setIsChatExpanded] = useState(false);
  const [mobileTab, setMobileTab] = useState('editor');
  const [chatHistory, setChatHistory] = useState([]);

  useEffect(() => {
    if (week_id && week_id !== 'new') {
      const fetchHistory = async () => {
        try {
          const [data, allReports] = await Promise.all([
            getChatHistory(week_id),
            getReports()
          ]);
          
          if (data && data.messages && data.messages.length > 0) {
            setChatHistory(data.messages);
            
            const lastAiMsg = data.messages.slice().reverse().find(m => m.sender === 'AI' || m.sender === 'ai');
            if (lastAiMsg) {
              try {
                const parsed = JSON.parse(lastAiMsg.content);
                setAiMessage(parsed.message || '');
              } catch(e) {
                setAiMessage('');
              }
            }
          }
          
          const currentReport = allReports.find(r => r.week_number === parseInt(week_id));
          if (currentReport) {
            setReportData({
              is_log_data: true,
              monday: currentReport.monday_log || '',
              tuesday: currentReport.tuesday_log || '',
              wednesday: currentReport.wednesday_log || '',
              thursday: currentReport.thursday_log || '',
              friday: currentReport.friday_log || ''
            });
          }
          
          setWorkspaceMode('split');
          setShowRightPane(true);
          setIsCompiled(true);
        } catch (err) {
          console.error('Failed to load history', err);
        }
      };
      fetchHistory();
    }
  }, [week_id]);

  const handleInitialCompile = async () => {
    if (!roughNotes.trim()) return;
    
    // Transition to split mode
    setWorkspaceMode('split');
    setIsCompiling(true);
    setMobileTab('preview');
    
    try {
      const response = await sendChatMessage({
        week_number: parseInt(selectedWeek) || 1,
        user_message: roughNotes
      });
      setReportData(response);
      setAiMessage(response.message || '');
      setChatHistory([
        { id: Date.now(), sender: 'USER', content: roughNotes },
        { id: Date.now() + 1, sender: 'AI', content: JSON.stringify(response) }
      ]);
      setShowRightPane(true);
      setIsCompiled(true);
    } catch (err) {
      console.error(err);
      alert(err.detail || 'Failed to generate logbook');
      setWorkspaceMode('initial');
    } finally {
      setIsCompiling(false);
    }
  };

  const handleRecompile = async () => {
    if (!roughNotes.trim()) return;
    setIsCompiled(false);
    setIsCompiling(true);
    setMobileTab('preview');
    
    try {
      const response = await sendChatMessage({
        week_number: parseInt(selectedWeek) || 1,
        user_message: roughNotes
      });
      setReportData(response);
      setAiMessage(response.message || '');
      setIsCompiled(true);
    } catch (err) {
      console.error(err);
      alert(err.detail || 'Failed to regenerate logbook');
      setIsCompiled(true);
    } finally {
      setIsCompiling(false);
    }
  };

  const handleToneChat = async () => {
    if (!chatMessage.trim()) return;
    
    const msg = chatMessage;
    setChatMessage('');
    setIsChatExpanded(false);
    setIsCompiled(false);
    setIsCompiling(true);
    
    // Optimistically add user message to history
    setChatHistory(prev => [...prev, { id: Date.now(), sender: 'USER', content: msg }]);
    
    try {
      const response = await sendChatMessage({
        week_number: parseInt(selectedWeek) || 1,
        user_message: msg
      });
      setReportData(response);
      setAiMessage(response.message || '');
      setChatHistory(prev => [...prev, { id: Date.now() + 1, sender: 'AI', content: JSON.stringify(response) }]);
      setIsCompiled(true);
    } catch (err) {
      console.error(err);
      alert(err.detail || 'Failed to update tone');
      setIsCompiled(true);
    } finally {
      setIsCompiling(false);
    }
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('print-container');
    if (!element) return;
    
    const opt = {
      margin:       0.5,
      filename:     `SIWES_Week_${selectedWeek}_Logbook.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    
    html2pdf().set(opt).from(element).save();
  };

  // --- PHASE 1: INITIAL PROMPT SCREEN (Gemini Style) ---
  if (workspaceMode === 'initial') {
    return (
      <div className="min-h-screen bg-[#1C1C1E] flex font-sans animate-in fade-in duration-500 relative overflow-hidden">
        



        {/* Minimal Left Sidebar */}
        <div className="hidden md:flex w-[70px] h-full flex-col items-center py-6 shrink-0 z-10 border-r border-white/5">
           {/* Top Logo */}
           <div className="mb-12 flex items-center justify-center">
             <img src="/logo.png" alt="Log AI Logo" className="w-8 h-8 object-contain brightness-0 invert" />
           </div>
           
           {/* Nav Icons */}
           <div className="flex flex-col gap-8 text-white/50">
              <button onClick={() => navigate('/dashboard')} className="hover:text-white transition-colors" title="Back to Dashboard"><ArrowLeft size={20} /></button>
              <button className="hover:text-white transition-colors" title="Logs"><FileText size={20} /></button>
           </div>
        </div>

        {/* Center Content */}
        <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-6 z-10 w-full relative">
            
            {/* Mobile Top Nav */}
            <div className="md:hidden absolute top-6 left-6 right-6 flex items-center justify-between">
              <button onClick={() => navigate('/dashboard')} className="text-white/50 hover:text-white transition-colors" title="Back to Dashboard">
                <ArrowLeft size={20} />
              </button>
              <img src="/logo.png" alt="Log AI Logo" className="h-6 w-auto object-contain brightness-0 invert" />
              <div className="w-5"></div>
            </div>

            {/* Week Selector Pill */}
            <div className="mt-12 md:mt-0 mb-6 bg-[#1A1A1E] focus-within:bg-[#202024] transition-colors border border-white/5 focus-within:border-white/20 rounded-full px-5 py-2 flex items-center gap-2 cursor-text shadow-lg">
              <span className="text-sm font-medium text-white/50">Week</span>
              <input 
                type="text"
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="bg-transparent text-sm font-bold text-gray-100 focus:outline-none w-8 text-center"
                placeholder="1"
              />
            </div>

            <h1 className="text-3xl md:text-4xl font-medium text-gray-100 mb-8 tracking-wide text-center">
              Where should we start?
            </h1>

            {/* The Tall Rounded Input Box */}
            <div className="w-full max-w-3xl bg-[#2C2C2E] rounded-[20px] shadow-2xl border border-white/5 flex flex-col transition-all focus-within:border-white/10">
              
              {/* Text Area */}
              <textarea
                value={roughNotes}
                onChange={(e) => setRoughNotes(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleInitialCompile(); }}
                placeholder="Paste your rough notes for the week..."
                className="w-full h-[140px] bg-transparent text-gray-200 text-base placeholder:text-white/50 focus:outline-none px-5 pt-5 pb-3 resize-none leading-relaxed"
              />
              
              {/* Bottom Bar */}
              <div className="border-t border-white/5 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 cursor-pointer transition-colors">
                    <span className="text-lg font-light leading-none mb-0.5">+</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <select 
                    value={field}
                    onChange={(e) => setField(e.target.value)}
                    className="bg-transparent text-sm font-semibold text-white/50 focus:outline-none cursor-pointer hover:text-white transition-colors appearance-none"
                  >
                    <option value="Software Engineering" className="text-black">Software</option>
                    <option value="Computer Science" className="text-black">Comp Sci</option>
                    <option value="Information Technology" className="text-black">IT</option>
                    <option value="Electrical Engineering" className="text-black">Electrical</option>
                  </select>
                  <button 
                    onClick={handleInitialCompile}
                    disabled={!roughNotes.trim()}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${
                      roughNotes.trim() 
                        ? 'bg-white text-black hover:bg-gray-200 shadow-[0_0_12px_rgba(255,255,255,0.25)]' 
                        : 'bg-white/5 text-white/60 cursor-not-allowed'
                    }`}
                  >
                    <Send size={14} className={roughNotes.trim() ? "ml-0.5" : ""} />
                  </button>
                </div>
              </div>

            </div>
            
            <p className="text-white/50 text-xs mt-6 text-center font-medium">
              Log AI will automatically format your notes into standard SIWES chapters.
            </p>

        </div>
      </div>
    );
  }

  // --- PHASE 2: SPLIT SCREEN WORKSPACE ---
  return (
    <div className="h-screen w-full flex flex-col md:flex-row bg-[#1C1C1E] font-sans overflow-hidden animate-in fade-in duration-500">
      
      {/* Mobile Tab Switcher */}
      <div className="md:hidden flex items-center bg-[#2C2C2E] p-2 border-b border-white/5 shrink-0 z-20">
        <button 
          onClick={() => setMobileTab('editor')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${mobileTab === 'editor' ? 'bg-[#1C1C1E] text-white shadow-sm' : 'text-white/50 hover:text-white/70'}`}
        >
          Editor
        </button>
        <button 
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${mobileTab === 'preview' ? 'bg-[#1C1C1E] text-white shadow-sm' : 'text-white/50 hover:text-white/70'}`}
        >
          Preview
        </button>
      </div>

      {/* LEFT PANE: INPUT ENGINE (Now single field) */}
      <div className={`flex-1 md:flex-none w-full md:w-[450px] lg:w-[500px] bg-[#2C2C2E] border-r border-white/5 flex-col md:h-full min-h-0 z-10 shrink-0 shadow-xl relative ${mobileTab === 'editor' ? 'flex' : 'hidden md:flex'}`}>
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0 bg-[#2C2C2E]">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors text-gray-300">
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="text-lg font-black text-white tracking-tight">Week {selectedWeek}</h1>
              <p className="text-xs font-bold text-white/50 uppercase tracking-widest mt-0.5">Rough Notes</p>
            </div>
          </div>
        </div>

        {/* Scrollable Input Area */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col">
          
          <div className="flex items-center gap-3 mb-6 bg-white/5 p-3 rounded-2xl border border-white/5">
            <Briefcase size={16} className="text-white/50 ml-2" />
            <select 
              value={field}
              onChange={(e) => setField(e.target.value)}
              className="bg-transparent flex-1 text-sm font-bold text-gray-300 focus:outline-none cursor-pointer hover:text-white appearance-none"
            >
              <option value="Software Engineering">Software Engineering</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Computer Engineering">Computer Engineering</option>
              <option value="Electrical Engineering">Electrical Engineering</option>
            </select>
          </div>

          {chatHistory.length > 0 ? (
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {chatHistory.map((msg, idx) => {
                let displayContent = msg.content;
                const isUser = msg.sender === 'USER' || msg.sender === 'user';
                
                if (!isUser) {
                  try {
                    const parsed = JSON.parse(msg.content);
                    displayContent = parsed.message || 'Logbook updated.';
                  } catch(e) {}
                }
                
                return (
                  <div key={msg.id || idx} className={`p-4 rounded-2xl text-sm ${isUser ? 'bg-white/10 text-white ml-8 border border-white/10' : 'bg-[#1C1C1E] text-gray-300 border border-white/5 mr-8 shadow-inner'}`}>
                    <span className="font-bold text-[10px] uppercase tracking-wider opacity-50 block mb-2">{isUser ? 'You' : 'Log AI'}</span>
                    <p className="leading-relaxed whitespace-pre-wrap">{displayContent}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 flex flex-col relative group">
              <textarea
                value={roughNotes}
                onChange={(e) => setRoughNotes(e.target.value)}
                placeholder="Dump all your rough notes here..."
                className="w-full flex-1 bg-[#2C2C2E] border border-white/10 group-hover:border-white/20 text-gray-200 text-base rounded-3xl p-6 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all resize-none placeholder:text-white/60 leading-relaxed"
              />
            </div>
          )}
          
        </div>

        {/* Footer / Chat Input */}
        <div className="p-4 md:p-6 border-t border-white/5 bg-[#2C2C2E] shrink-0">
          <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl p-2 flex items-center focus-within:border-white/20 transition-colors shadow-inner">
            <input 
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder="Ask AI to refine or add details..."
              className="flex-1 bg-transparent text-sm text-gray-200 focus:outline-none px-3 placeholder:text-white/40"
              disabled={isCompiling}
              onKeyDown={(e) => { 
                if (e.key === 'Enter') handleToneChat();
              }}
            />
            <button 
              onClick={handleToneChat}
              disabled={!chatMessage.trim() || isCompiling}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                chatMessage.trim() ? 'bg-[#5D5FEF] text-white shadow-md hover:bg-[#4B4DDF]' : 'bg-white/5 text-white/30 cursor-not-allowed'
              }`}
            >
              {isCompiling ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Send size={14} className={chatMessage.trim() ? "ml-0.5" : ""} />
              )}
            </button>
          </div>
        </div>

      </div>

      {/* RIGHT PANE: CANVAS & PREVIEW */}
      <div className={`flex-1 flex-col min-h-0 md:h-full bg-[#1C1C1E] relative transition-opacity duration-700 ${showRightPane ? 'opacity-100' : 'opacity-0'} ${mobileTab === 'preview' ? 'flex' : 'hidden md:flex'}`}>
        
        {/* Canvas Toolbar */}
        <div className="h-20 border-b border-white/5 bg-[#2C2C2E]/80 backdrop-blur-md px-10 flex items-center justify-between shrink-0 w-full z-10">
          <div className="flex items-center gap-3 text-sm font-bold text-gray-200">
            <div className="w-8 h-8 rounded-lg bg-green-900/50 text-green-400 flex items-center justify-center">
              <CheckCircle size={16} />
            </div>
            <span>Generation Complete</span>
          </div>
          <button 
            onClick={handleDownloadPDF}
            className={`px-6 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${isCompiled ? 'bg-[#2C2C2E] text-white hover:bg-[#3a3a3c]' : 'bg-gray-800 text-white/50 cursor-not-allowed'}`}
            disabled={!isCompiled}
          >
            <Download size={16} />
            Download PDF
          </button>
        </div>

        {/* Canvas Area (The Document) */}
        <div className="flex-1 overflow-hidden p-8 lg:px-12 lg:pt-8 flex justify-center relative">
          
          {isCompiling ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-[#1C1C1E]/90 backdrop-blur-sm animate-in fade-in duration-300">
               <div className="w-16 h-16 bg-[#1A1A1E] rounded-full shadow-lg flex items-center justify-center mb-6">
                 <div className="w-8 h-8 border-4 border-[#5D5FEF]/30 border-t-[#5D5FEF] rounded-full animate-spin"></div>
               </div>
               <h3 className="text-xl font-bold text-white mb-2">AI is structuring your week</h3>
               <p className="text-white/50 font-medium">Applying technical terminology for {field}...</p>
             </div>
          ) : null}

          {reportData?.is_log_data ? (
            <div id="print-container" className={`w-full max-w-[900px] h-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-y-auto transition-all duration-700 ease-in-out relative flex flex-col ${isCompiled && !isCompiling ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'}`}>
              
              {/* Binder Rings decoration */}
              <div className="absolute left-6 top-16 bottom-16 flex flex-col justify-between py-10 opacity-20">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="w-4 h-4 rounded-full border-2 border-gray-400"></div>
                ))}
              </div>

              <div className="pl-12 p-12 md:p-16 lg:p-20 pb-40 md:pb-48 lg:pb-56 prose prose-sm md:prose-base max-w-none text-gray-800 flex-1">
                <div className="border-b-4 border-black pb-6 mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 md:gap-4">
                  <div>
                    <p className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">Student Industrial Work Experience Scheme</p>
                    <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight m-0">Week {selectedWeek} Summary</h2>
                  </div>
                  <span className="text-xs md:text-sm font-black text-white bg-black px-4 py-1.5 rounded-full uppercase tracking-widest shrink-0">{field}</span>
                </div>
                
                <div className="space-y-12">
                  <div>
                    <h3 className="text-sm font-black text-black mb-4 uppercase tracking-widest flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5D5FEF]"></span> Monday
                    </h3>
                    <p className="leading-relaxed text-gray-700 text-lg whitespace-pre-wrap">
                      {reportData?.monday || 'No data generated for Monday.'}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-black mb-4 uppercase tracking-widest flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5D5FEF]"></span> Tuesday
                    </h3>
                    <p className="leading-relaxed text-gray-700 text-lg whitespace-pre-wrap">
                      {reportData?.tuesday || 'No data generated for Tuesday.'}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-black mb-4 uppercase tracking-widest flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5D5FEF]"></span> Wednesday
                    </h3>
                    <p className="leading-relaxed text-gray-700 text-lg whitespace-pre-wrap">
                      {reportData?.wednesday || 'No data generated for Wednesday.'}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-black mb-4 uppercase tracking-widest flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5D5FEF]"></span> Thursday
                    </h3>
                    <p className="leading-relaxed text-gray-700 text-lg whitespace-pre-wrap">
                      {reportData?.thursday || 'No data generated for Thursday.'}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-black mb-4 uppercase tracking-widest flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5D5FEF]"></span> Friday
                    </h3>
                    <p className="leading-relaxed text-gray-700 text-lg whitespace-pre-wrap">
                      {reportData?.friday || 'No data generated for Friday.'}
                    </p>
                  </div>
                </div>
              </div>
              
            </div>
          ) : (
            !isCompiling && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-[#1C1C1E] animate-in fade-in duration-300">
                 <div className="w-16 h-16 bg-[#2C2C2E] rounded-full flex items-center justify-center mb-6">
                   <FileText size={24} className="text-white/30" />
                 </div>
                 <h3 className="text-xl font-bold text-white mb-2">Awaiting Log Details</h3>
                 <p className="text-white/50 font-medium max-w-sm text-center">Tell Log AI about your week in the chat to generate your professional SIWES report.</p>
              </div>
            )
          )}

        </div>

      </div>

    </div>
  );
};

export default Workspace;
