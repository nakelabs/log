import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Play, DownloadSimple, Sparkle, PaperPlaneRight, FileText, Briefcase, CheckCircle, X, Plus, CaretDown, Image as ImageIcon, Microphone, PencilSimple, Paperclip } from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { sendChatMessage, getChatHistory, getReports, getProfile } from '../services/api';
import { useToast } from '../components/shared/ToastContext';
import html2pdf from 'html2pdf.js';
import ReactMarkdown from 'react-markdown';

const MarkdownComponents = {
  h1: ({ node, ...props }) => <h1 className="text-2xl font-bold mt-6 mb-4 text-white" {...props} />,
  h2: ({ node, ...props }) => <h2 className="text-xl font-bold mt-5 mb-3 text-white" {...props} />,
  h3: ({ node, ...props }) => <h3 className="text-lg font-bold mt-4 mb-2 text-white" {...props} />,
  p: ({ node, ...props }) => <p className="mb-4 leading-relaxed" {...props} />,
  ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-4 space-y-2" {...props} />,
  ol: ({ node, ...props }) => <ol className="list-decimal pl-5 mb-4 space-y-2" {...props} />,
  li: ({ node, ...props }) => <li className="leading-relaxed" {...props} />,
  strong: ({ node, ...props }) => <strong className="font-bold text-gray-100" {...props} />,
  code: ({ node, inline, ...props }) =>
    inline
      ? <code className="bg-[#2A2A2C] px-1.5 py-0.5 rounded text-sm text-gray-200 font-mono" {...props} />
      : <pre className="bg-[#1A1A1E] p-4 rounded-xl mb-4 overflow-x-auto"><code className="text-sm text-gray-300 font-mono" {...props} /></pre>,
  blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-gray-500 pl-4 py-1 italic text-gray-400 mb-4" {...props} />
};

const Workspace = () => {
  const { week_id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { error: toastError } = useToast();

  // App State
  const isExistingLog = week_id && week_id !== 'new';
  const [workspaceMode, setWorkspaceMode] = useState(isExistingLog ? 'split' : 'initial'); // 'initial' | 'split'
  const [roughNotes, setRoughNotes] = useState(() => {
    return localStorage.getItem(`logai_workspace_draft_${week_id === 'new' ? '1' : (week_id || '1')}`) || '';
  });
  const [selectedWeek, setSelectedWeek] = useState(week_id === 'new' ? '1' : (week_id || '1'));
  const [reportData, setReportData] = useState(null);
  const [listeningTarget, setListeningTarget] = useState(null); // 'roughNotes' | 'chat' | null
  const [isScrolled, setIsScrolled] = useState(false);
  const recognitionRef = useRef(null);
  const baselineNotesRef = useRef('');
  const audioInputRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem(`logai_workspace_draft_${selectedWeek}`);
    if (saved) {
      setRoughNotes(saved);
    } else {
      setRoughNotes('');
    }
  }, [selectedWeek]);

  useEffect(() => {
    if (roughNotes !== '') {
      localStorage.setItem(`logai_workspace_draft_${selectedWeek}`, roughNotes);
    } else {
      localStorage.removeItem(`logai_workspace_draft_${selectedWeek}`);
    }
  }, [roughNotes, selectedWeek]);

  const handleAudioUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (listeningTarget) {
      recognitionRef.current?.stop();
      setListeningTarget(null);
    }
    baselineNotesRef.current = '';

    setWorkspaceMode('split');
    setIsCompiling(true);
    setMobileTab('preview');
    
    // Optimistically add user message to indicate audio upload
    setChatHistory(prev => [...prev, { id: Date.now(), sender: 'USER', content: `[Uploaded Audio File: ${file.name}]` }]);

    try {
      const msg = workspaceMode === 'initial' ? roughNotes : chatMessage;
      
      const formData = new FormData();
      formData.append('week_number', parseInt(selectedWeek) || 1);
      formData.append('user_message', msg || "Please process this audio recording.");
      formData.append('audio_file', file);
      
      if (workspaceMode === 'initial' && roughNotes) setRoughNotes('');
      if (workspaceMode !== 'initial' && chatMessage) setChatMessage('');

      const response = await sendChatMessage(formData);
      setReportData(response);
      setAiMessage(response.message || '');
      setChatHistory(prev => [...prev, { id: Date.now() + 1, sender: 'AI', content: JSON.stringify(response) }]);
      setShowRightPane(true);
      setIsCompiled(true);
    } catch (err) {
      console.error(err);
      if (err.status === 402) {
        toastError("Your subscription has expired. Please renew your plan to continue.");
        navigate('/upgrade');
      } else {
        toastError(err.detail || 'Failed to process audio file');
        if (!isExistingLog) setWorkspaceMode('initial');
      }
    } finally {
      setIsCompiling(false);
      e.target.value = null; // reset input
    }
  };

  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
  });

  const [greeting, setGreeting] = useState('');
  const [headingIndex, setHeadingIndex] = useState(0);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
    
    setHeadingIndex(Math.floor(Math.random() * 5));
  }, []);

  const getDynamicHeading = () => {
    const firstName = profile?.name ? profile.name.split(' ')[0] : '';
    const prompts = [
      `What did you do this week${firstName ? `, ${firstName}` : ''}?`,
      `What's the log for this week?`,
      `${greeting}${firstName ? `, ${firstName}` : ''}. What are we doing today?`,
      `Ready to log week ${selectedWeek}?`,
      `What did you accomplish this week?`
    ];
    return prompts[headingIndex] || prompts[0];
  };

  const toggleListening = (target) => {
    if (listeningTarget === target) {
      recognitionRef.current?.stop();
      setListeningTarget(null);
      return;
    }

    if (listeningTarget) {
      recognitionRef.current?.stop();
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toastError("Speech recognition is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    if (!recognitionRef.current) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
    }

    recognitionRef.current.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        baselineNotesRef.current = baselineNotesRef.current + finalTranscript;
      }

      if (target === 'roughNotes') {
        setRoughNotes(baselineNotesRef.current + interimTranscript);
      } else if (target === 'chat') {
        setChatMessage(baselineNotesRef.current + interimTranscript);
      }
    };

    recognitionRef.current.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      if (event.error !== 'no-speech') {
        setListeningTarget(null);
      }
    };

    recognitionRef.current.onend = () => {
      setListeningTarget(null);
    };

    if (target === 'roughNotes') {
      baselineNotesRef.current = roughNotes + (roughNotes && !roughNotes.endsWith(' ') && !roughNotes.endsWith('\n') ? ' ' : '');
    } else if (target === 'chat') {
      baselineNotesRef.current = chatMessage + (chatMessage && !chatMessage.endsWith(' ') && !chatMessage.endsWith('\n') ? ' ' : '');
    }

    try {
      recognitionRef.current.start();
      setListeningTarget(target);
    } catch (e) {
      console.error(e);
    }
  };

  // Right Pane State
  const [isCompiled, setIsCompiled] = useState(isExistingLog);
  const [isCompiling, setIsCompiling] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [aiMessage, setAiMessage] = useState('');
  const [showRightPane, setShowRightPane] = useState(isExistingLog);
  const [isChatExpanded, setIsChatExpanded] = useState(false);
  const [mobileTab, setMobileTab] = useState('editor');
  const [chatHistory, setChatHistory] = useState([]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  useEffect(() => {
    if (location.state?.initialNotes) {
      setChatMessage(location.state.initialNotes);
      // Clear the state so it doesn't persist on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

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

            const lastAiMsg = data.messages.slice().reverse().find(m => {
              const isUser = m.sender === 'USER' || m.sender === 'user';
              return !isUser;
            });
            if (lastAiMsg) {
              try {
                const parsed = JSON.parse(lastAiMsg.content);
                setAiMessage(parsed.message || '');
              } catch (e) {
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
              friday: currentReport.friday_log || '',
              compiled_report: currentReport.compiled_content || '',
              image_url: currentReport.image_url || '',
              drawing_concept: currentReport.drawing_concept || ''
            });
          } else if (data && data.messages && data.messages.length > 0) {
            // If they haven't explicitly saved a report yet, try to load it from the last AI chat message
            // Support both top-level fields (as per new API) and JSON parsed content (if it's stored in content)
            let foundData = null;
            for (let i = data.messages.length - 1; i >= 0; i--) {
              const m = data.messages[i];
              const isUserMessage = m.sender === 'USER' || m.sender === 'user';
              if (!isUserMessage) {
                if (m.monday || m.compiled_report) {
                  foundData = m;
                  break;
                }
                try {
                  const parsed = JSON.parse(m.content);
                  if (parsed && (parsed.monday || parsed.compiled_report)) {
                    foundData = parsed;
                    break;
                  }
                } catch (e) {
                  // ignore parse error
                }
              }
            }

            if (foundData) {
              setReportData({
                is_log_data: true,
                monday: foundData.monday || '',
                tuesday: foundData.tuesday || '',
                wednesday: foundData.wednesday || '',
                thursday: foundData.thursday || '',
                friday: foundData.friday || '',
                compiled_report: foundData.compiled_report || '',
                image_url: foundData.image_url || '',
                drawing_concept: foundData.drawing_concept || ''
              });
            }
          }

          if (currentReport || foundData) {
            setWorkspaceMode('split');
            setShowRightPane(true);
            setIsCompiled(true);
          } else {
            setWorkspaceMode('initial');
            setShowRightPane(false);
            setIsCompiled(false);
          }
        } catch (err) {
          console.error('Failed to load history', err);
        }
      };
      fetchHistory();
    }
  }, [week_id]);

  const handleInitialCompile = async () => {
    if (!roughNotes.trim()) return;

    if (listeningTarget) {
      recognitionRef.current?.stop();
      setListeningTarget(null);
    }
    baselineNotesRef.current = '';

    // Check if the user is trying to create a week that already exists
    if (week_id === 'new') {
      try {
        const allReports = await getReports();
        const existing = allReports.find(r => r.week_number === parseInt(selectedWeek, 10));
        if (existing) {
          toastError(`Week ${selectedWeek} already exists. We brought up the chat for that week instead.`);
          navigate(`/workspace/${selectedWeek}`, { state: { initialNotes: roughNotes } });
          return;
        }
      } catch (err) {
        console.error("Failed to check existing reports", err);
      }
    }

    // Transition to split mode
    setWorkspaceMode('split');
    setIsCompiling(true);
    setMobileTab('preview');

    try {
      const formData = new FormData();
      formData.append('week_number', parseInt(selectedWeek) || 1);
      formData.append('user_message', roughNotes);

      const response = await sendChatMessage(formData);
      setReportData(response);
      setAiMessage(response.message || '');
      setChatHistory([
        { id: Date.now(), sender: 'USER', content: roughNotes },
        { id: Date.now() + 1, sender: 'AI', content: JSON.stringify(response) }
      ]);
      setRoughNotes('');
      setShowRightPane(true);
      setIsCompiled(true);
    } catch (err) {
      console.error(err);
      if (err.status === 402) {
        toastError("Your subscription has expired. Please renew your plan to continue.");
        navigate('/upgrade');
      } else {
        toastError(err.detail || 'Failed to generate logbook');
        setWorkspaceMode('initial');
      }
    } finally {
      setIsCompiling(false);
    }
  };

  const handleRecompile = async () => {
    if (!roughNotes.trim()) return;

    if (listeningTarget) {
      recognitionRef.current?.stop();
      setListeningTarget(null);
    }
    baselineNotesRef.current = '';

    setIsCompiling(true);
    setMobileTab('preview');

    try {
      const formData = new FormData();
      formData.append('week_number', parseInt(selectedWeek) || 1);
      formData.append('user_message', roughNotes);

      const response = await sendChatMessage(formData);
      setReportData(response);
      setAiMessage(response.message || '');
      setIsCompiled(true);
    } catch (err) {
      console.error(err);
      if (err.status === 402) {
        toastError("Your subscription has expired. Please renew your plan to continue.");
        navigate('/upgrade');
      } else {
        toastError(err.detail || 'Failed to regenerate logbook');
        setIsCompiled(true);
      }
    } finally {
      setIsCompiling(false);
    }
  };

  const handleToneChat = async () => {
    if (!chatMessage.trim()) return;

    if (listeningTarget) {
      recognitionRef.current?.stop();
      setListeningTarget(null);
    }
    baselineNotesRef.current = '';

    const msg = chatMessage;
    setChatMessage('');
    setIsChatExpanded(false);
    setIsCompiling(true);

    // Optimistically add user message to history
    setChatHistory(prev => [...prev, { id: Date.now(), sender: 'USER', content: msg }]);

    try {
      const formData = new FormData();
      formData.append('week_number', parseInt(selectedWeek) || 1);
      formData.append('user_message', msg);

      const response = await sendChatMessage(formData);
      setReportData(response);
      setAiMessage(response.message || '');
      setChatHistory(prev => [...prev, { id: Date.now() + 1, sender: 'AI', content: JSON.stringify(response) }]);
      setIsCompiled(true);
    } catch (err) {
      console.error(err);
      if (err.status === 402) {
        toastError("Your subscription has expired. Please renew your plan to continue.");
        navigate('/upgrade');
      } else {
        toastError(err.detail || 'Failed to update tone');
        setIsCompiled(true);
      }
    } finally {
      setIsCompiling(false);
    }
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('print-container');
    if (!element) return;

    const opt = {
      margin: 0.5,
      filename: `SIWES_Week_${selectedWeek}_Logbook.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
  };

  // --- PHASE 1: INITIAL PROMPT SCREEN (Gemini Style) ---
  if (workspaceMode === 'initial') {
    return (
      <div className="min-h-screen bg-[#1C1C1E] flex font-sans animate-in fade-in duration-500 relative overflow-hidden">
        <input type="file" accept="audio/*" ref={audioInputRef} onChange={handleAudioUpload} className="hidden" />


        {/* Minimal Left Sidebar */}
        <div className="hidden md:flex w-[70px] h-full flex-col items-center py-6 shrink-0 z-10 border-r border-white/5">
          {/* Top Logo */}
          <div className="mb-12 flex items-center justify-center">
            <img src="/logo.png" alt="Log AI Logo" className="w-12 h-12 object-contain brightness-0 invert" />
          </div>

          {/* Nav Icons */}
          <div className="flex flex-col gap-8 text-white/50">
            <button onClick={() => navigate('/dashboard')} className="hover:text-white transition-colors" title="Back to Dashboard"><ArrowLeft weight="bold" size={20} /></button>
            <button className="hover:text-white transition-colors" title="Logs"><FileText weight="bold" size={20} /></button>
          </div>
        </div>

        {/* Center Content */}
        <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-6 z-10 w-full relative">

          {/* Mobile Top Nav */}
          <div className="md:hidden absolute top-6 left-6 right-6 flex items-center justify-between">
            <button onClick={() => navigate('/dashboard')} className="text-white/50 hover:text-white transition-colors" title="Back to Dashboard">
              <ArrowLeft weight="bold" size={20} />
            </button>
            <img src="/logo.png" alt="Log AI Logo" className="h-6 w-auto object-contain brightness-0 invert" />
            <div className="w-5"></div>
          </div>

          {/* Week Selector Pill */}
          <div className="flex flex-col items-center mb-6 mt-12 md:mt-0">
            <div className="group bg-[#1A1A1E] hover:bg-[#202024] focus-within:bg-[#202024] transition-colors border border-white/5 focus-within:border-white/20 rounded-full pl-5 pr-4 py-2 flex items-center gap-2 cursor-text shadow-lg">
              <span className="text-sm font-medium text-white/50">Week</span>
              <input
                type="text"
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="bg-transparent text-sm font-bold text-gray-100 focus:outline-none w-8 text-center border-b border-transparent focus:border-white/20 transition-colors"
                placeholder="1"
              />
              <PencilSimple size={14} weight="bold" className="text-white/30 group-hover:text-white/70 transition-colors" />
            </div>
            <span className="text-[11px] text-white/30 mt-2 font-medium tracking-wide">Click to edit week number</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-medium text-gray-100 mb-8 tracking-wide text-center">
            {getDynamicHeading()}
          </h1>

          {/* The Tall Rounded Input Box */}
          <div className="w-full max-w-3xl bg-[#2C2C2E] rounded-[20px] shadow-2xl border border-white/5 flex flex-col transition-all focus-within:border-white/10">

            {/* Text Area */}
            <textarea
              value={roughNotes}
              onChange={(e) => setRoughNotes(e.target.value)}
              onInput={(e) => {
                e.target.style.height = '140px';
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleInitialCompile();
                }
              }}
              placeholder="Paste your rough notes for the week..."
              className="w-full min-h-[140px] max-h-[400px] overflow-y-auto bg-transparent text-gray-200 text-[15px] placeholder:text-white/50 focus:outline-none px-5 pt-5 pb-3 resize-none leading-relaxed"
            />

            {/* Bottom Bar */}
            <div className="border-t border-white/5 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleListening('roughNotes')}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${listeningTarget === 'roughNotes'
                      ? 'bg-red-500 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]'
                      : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
                    }`}
                  title={listeningTarget === 'roughNotes' ? "Stop recording" : "Start voice recording"}
                >
                  <Microphone weight={listeningTarget === 'roughNotes' ? "fill" : "bold"} size={18} />
                </button>
                <button
                  onClick={() => audioInputRef.current?.click()}
                  className="group relative w-9 h-9 rounded-full flex items-center justify-center transition-all bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                >
                  <Paperclip weight="bold" size={18} />
                  
                  {/* Custom Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-56 p-3 bg-[#1C1C1E] border border-white/10 shadow-2xl rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 text-left">
                    <p className="text-white text-[13px] font-bold mb-1">Upload Audio</p>
                    <p className="text-white/60 text-xs leading-relaxed">Upload a voice memo or audio file. AI will transcribe it and generate your logs.</p>
                  </div>
                </button>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleInitialCompile}
                  disabled={!roughNotes.trim()}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${roughNotes.trim()
                      ? 'bg-white text-black hover:bg-gray-200 shadow-[0_0_12px_rgba(255,255,255,0.25)]'
                      : 'bg-white/5 text-white/60 cursor-not-allowed'
                    }`}
                >
                  <PaperPlaneRight weight="bold" size={14} className={roughNotes.trim() ? "ml-0.5" : ""} />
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
      <input type="file" accept="audio/*" ref={audioInputRef} onChange={handleAudioUpload} className="hidden" />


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
      <div className={`flex-1 flex-col md:h-full min-h-0 z-10 shrink-0 relative transition-all duration-500 ease-in-out ${mobileTab === 'editor' ? 'flex' : 'hidden md:flex'} ${showRightPane ? 'md:flex-none w-full md:w-[450px] lg:w-[500px] bg-[#2C2C2E] border-r border-white/5 shadow-xl' : 'w-full bg-[#131314]'}`}>

        {/* Header */}
        <div className={`p-6 border-b border-white/5 flex items-center justify-between shrink-0 transition-colors ${showRightPane ? 'bg-[#2C2C2E]' : 'bg-[#131314] w-full'}`}>
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors text-gray-300">
              <ArrowLeft weight="bold" size={18} />
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-black text-white tracking-tight">Week {selectedWeek}</h1>
              <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
              <p className="text-xs font-bold text-white/50 uppercase tracking-widest mt-0.5">Rough Notes</p>
            </div>
          </div>
          {!showRightPane && (
            <button
              onClick={() => setShowRightPane(true)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-sm font-bold flex items-center gap-2 transition-colors shadow-sm"
            >
              <FileText weight="bold" size={16} />
              View Logbook
            </button>
          )}
        </div>

        {/* Scrollable Input Area */}
        <div className={`flex-1 overflow-y-auto p-6 flex flex-col w-full scrollbar-hide`}>


          {chatHistory.length > 0 ? (
            <div className={`flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-hide ${!showRightPane ? 'max-w-3xl mx-auto w-full' : ''}`}>
              {chatHistory.map((msg, idx) => {
                let displayContent = msg.content;
                const isUser = msg.sender === 'USER' || msg.sender === 'user';

                if (!isUser) {
                  try {
                    const parsed = JSON.parse(msg.content);
                    displayContent = parsed.message || 'Logbook updated.';
                  } catch (e) { }
                }

                return (
                  <div key={msg.id || idx} className={`flex w-full mb-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    {isUser ? (
                      <div className="bg-[#1E1F20] px-5 py-3 rounded-[24px] max-w-[85%] text-gray-200 text-[15px] leading-relaxed">
                        {displayContent}
                      </div>
                    ) : (
                      <div className="flex w-full max-w-[95%]">
                        <div className="flex-1 text-gray-200 text-[15px] leading-relaxed pt-1">
                          <ReactMarkdown components={MarkdownComponents}>
                            {displayContent}
                          </ReactMarkdown>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          ) : (
            <div className={`flex-1 flex flex-col relative group ${!showRightPane ? 'max-w-3xl mx-auto w-full' : ''}`}>
              <textarea
                value={roughNotes}
                onChange={(e) => setRoughNotes(e.target.value)}
                placeholder="Dump all your rough notes here..."
                className="w-full flex-1 bg-[#2C2C2E] border border-white/10 group-hover:border-white/20 text-gray-200 text-base rounded-3xl p-6 pb-20 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all resize-none placeholder:text-white/60 leading-relaxed"
              />
              <div className="absolute bottom-6 right-6">
                <button
                  onClick={() => toggleListening('roughNotes')}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${listeningTarget === 'roughNotes'
                      ? 'bg-red-500 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]'
                      : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
                    }`}
                  title={listeningTarget === 'roughNotes' ? "Stop recording" : "Start voice recording"}
                >
                  <Microphone weight={listeningTarget === 'roughNotes' ? "fill" : "bold"} size={22} />
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer / Chat Input */}
        <div className={`p-4 md:p-6 shrink-0 transition-colors ${showRightPane ? 'bg-[#2C2C2E] border-t border-white/5' : 'bg-[#131314] w-full pb-8'}`}>
          <div className={`${!showRightPane ? 'max-w-3xl mx-auto w-full' : ''}`}>
            <div className="bg-[#1E1F20] rounded-[24px] pl-5 pr-2 py-2 md:py-2 flex items-end shadow-lg w-full relative">
              <textarea
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onInput={(e) => {
                  e.target.style.height = '40px';
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
                }}
                placeholder="Ask Log AI..."
                className="flex-1 bg-transparent text-[15px] text-gray-200 focus:outline-none px-3 py-2.5 placeholder:text-gray-500 resize-none overflow-y-auto leading-relaxed"
                style={{ height: '40px', minHeight: '40px' }}
                disabled={isCompiling}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleToneChat();
                  }
                }}
              />
              <div className="flex items-center gap-1 shrink-0 pl-2">
                <button
                  onClick={() => audioInputRef.current?.click()}
                  className="group relative w-10 h-10 rounded-full flex items-center justify-center transition-all text-gray-400 hover:text-white"
                >
                  <Paperclip weight="bold" size={20} />
                  
                  {/* Custom Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-56 p-3 bg-[#1C1C1E] border border-white/10 shadow-2xl rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 text-left">
                    <p className="text-white text-[13px] font-bold mb-1">Upload Audio</p>
                    <p className="text-white/60 text-xs leading-relaxed">Upload a voice memo or audio file. AI will transcribe it and use it as instructions.</p>
                  </div>
                </button>
                <button
                  onClick={() => toggleListening('chat')}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${listeningTarget === 'chat'
                      ? 'text-red-500 animate-pulse'
                      : 'text-gray-400 hover:text-white'
                    }`}
                  title={listeningTarget === 'chat' ? "Stop recording" : "Start voice recording"}
                >
                  <Microphone weight={listeningTarget === 'chat' ? "fill" : "bold"} size={20} />
                </button>
                {chatMessage.trim() && (
                  <button
                    onClick={handleToneChat}
                    disabled={isCompiling}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white bg-white/10 hover:bg-white/20 transition-colors"
                  >
                    {isCompiling ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <PaperPlaneRight weight="bold" size={16} className="-ml-0.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
            <p className="text-center text-gray-400 text-[11px] mt-4 mb-0 opacity-80">
              Log AI is an AI and can make mistakes.
            </p>
          </div>
        </div>

      </div>

      {/* RIGHT PANE: CANVAS & PREVIEW */}
      <div className={`flex-1 flex-col min-h-0 md:h-full bg-[#1C1C1E] relative transition-opacity duration-700 ${mobileTab === 'preview' ? 'flex' : 'hidden'} ${showRightPane ? 'md:flex opacity-100' : 'md:hidden opacity-0'}`}>

        {/* Floating Close Button */}
        <button
          onClick={() => setShowRightPane(false)}
          className="absolute top-6 right-6 md:top-8 md:right-8 w-10 h-10 rounded-xl flex items-center justify-center bg-[#2C2C2E]/80 backdrop-blur-md hover:bg-[#3a3a3c] text-white shadow-lg transition-colors z-30"
          title="Close Preview"
        >
          <X weight="bold" size={18} />
        </button>

        {/* Disclaimer / Helper Banner */}
        {isCompiled && !isCompiling && (
          <div className={`absolute top-20 md:top-8 left-1/2 -translate-x-1/2 z-30 w-[90%] md:w-auto max-w-lg bg-[#2C2C2E]/90 backdrop-blur-md px-6 py-4 md:py-3 rounded-2xl border border-white/10 shadow-2xl flex flex-col md:flex-row items-center gap-3 animate-in fade-in slide-in-from-top-4 text-center md:text-left transition-all duration-300 ${isScrolled ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100'}`}>
            <Sparkle weight="fill" className="text-orange-400 shrink-0" size={20} />
            <p className="text-sm text-white/90 font-medium leading-relaxed">
              Tell Log AI to <strong className="text-white">"save"</strong> to keep this log, or ask it to <strong className="text-white">"generate a drawing"</strong> for this week!
            </p>
          </div>
        )}

        {/* Canvas Area (The Document) */}
        <div className="flex-1 overflow-hidden p-8 lg:px-12 lg:pt-8 flex justify-center relative">

          {isCompiling && !isCompiled ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-[#1C1C1E]/90 backdrop-blur-sm animate-in fade-in duration-300">
              <div className="w-16 h-16 bg-[#1A1A1E] rounded-full shadow-lg flex items-center justify-center mb-6">
                <div className="w-8 h-8 border-4 border-[#5D5FEF]/30 border-t-[#5D5FEF] rounded-full animate-spin"></div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">AI is structuring your week</h3>
              <p className="text-white/50 font-medium">Applying technical terminology...</p>
            </div>
          ) : null}

          {isCompiling && isCompiled && (
            <div className="absolute top-8 lg:top-8 bottom-8 left-1/2 -translate-x-1/2 w-[calc(100%-4rem)] lg:w-[calc(100%-6rem)] max-w-[900px] z-20 bg-white/50 backdrop-blur-[1px] rounded-2xl flex items-center justify-center animate-pulse shadow-inner">
               <div className="w-12 h-12 bg-white rounded-full shadow-2xl flex items-center justify-center">
                 <div className="w-6 h-6 border-4 border-[#5D5FEF]/30 border-t-[#5D5FEF] rounded-full animate-spin"></div>
               </div>
            </div>
          )}

          {reportData?.is_log_data ? (
            <div 
              id="print-container" 
              onScroll={(e) => setIsScrolled(e.target.scrollTop > 20)}
              className={`w-full max-w-[900px] h-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-y-auto transition-all duration-700 ease-in-out relative flex flex-col ${isCompiled ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95'}`}
            >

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

                  {reportData?.compiled_report && (
                    <div className="mt-12 pt-10 border-t-2 border-gray-200 border-dashed">
                      <h3 className="text-sm font-black text-black mb-4 uppercase tracking-widest flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Weekly Overview
                      </h3>
                      <p className="leading-relaxed text-gray-700 text-lg whitespace-pre-wrap italic">
                        {reportData.compiled_report}
                      </p>
                    </div>
                  )}

                  {/* Technical Drawing Section */}
                  {(reportData?.image_url || reportData?.drawing_concept) && (
                    <div className="mt-12 pt-10 border-t-2 border-gray-200 border-dashed">
                      <h3 className="text-sm font-black text-black mb-6 uppercase tracking-widest flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span> Technical Illustration
                      </h3>

                      {reportData?.image_url && (
                        <div className="mb-8 rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-gray-50 flex justify-center p-6">
                          <img
                            src={reportData.image_url}
                            alt={reportData.drawing_concept || "Technical Drawing"}
                            className="max-w-full h-auto object-contain max-h-[500px] rounded-lg mix-blend-multiply"
                          />
                        </div>
                      )}

                      {reportData?.drawing_concept && (
                        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 shadow-sm">
                          <p className="text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">Concept Description</p>
                          <p className="leading-relaxed text-gray-700 italic text-lg">
                            {reportData.drawing_concept}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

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
