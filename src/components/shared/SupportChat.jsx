import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  PaperPlaneRight, 
  Sparkle, 
  ArrowClockwise,
  CreditCard,
  Users,
  Camera,
  FileText
} from '@phosphor-icons/react';

// Comprehensive Knowledge Base with multi-keyword matching
const FAQ_DATABASE = [
  // --- Pricing & Payments ---
  {
    id: 'pricing_overview',
    title: 'Pricing & Cost',
    keywords: ['price', 'cost', 'how much', 'pricing', 'pay', 'charges', 'rate', 'subscription', 'plan', 'bundle'],
    answer: "You receive **2 free weekly logbook generations** upon signup. Upgrading to a premium pass costs **₦3,000 for 1 month** or **₦5,000 for a 2-month bundle**.\n\nThe final 5-Chapter Technical Report is a separate add-on for **₦8,000** (with a special discount available for AUST students), and the Defense Slides add-on is **₦1,500**.",
    suggestions: ['How to pay?', 'Is there a free tier?', 'AUST discount']
  },
  {
    id: 'free_tier',
    title: 'Free Tier',
    keywords: ['free', 'trial', 'free tier', 'test', 'demo', 'cost nothing'],
    answer: "Yes! Your account automatically starts on the **Free Tier**, giving you **2 free weekly generations** to test the AI workspace before making any payment.",
    suggestions: ['How much does it cost?', 'Upgrade account']
  },
  {
    id: 'paystack_issue',
    title: 'Payment Status Issue',
    keywords: ['paystack', 'paid', 'debited', 'still says free', 'payment succeeded', 'not active', 'pending payment', 'verify payment'],
    answer: "Please wait **2 minutes and refresh the page**—Paystack webhooks usually confirm instantly. If your status doesn't update, reach out on WhatsApp or email **support@logai.ng** with your Matric Number and Paystack transaction reference for instant activation.",
    suggestions: ['Contact support', 'Check plans']
  },
  {
    id: 'bundle_includes_report',
    title: 'Bundle vs Technical Report',
    keywords: ['bundle include report', 'does 5000 include', '5000 report', '2-month report', 'package include report'],
    answer: "No, the monthly passes (₦3,000 / ₦5,000) strictly cover your **weekly logbook generation and formatting**. The end-of-program 5-chapter Technical Report is a separate **₦8,000** purchase (AUST students are eligible for a discount at checkout).",
    suggestions: ['What is the Technical Report?', 'AUST discount']
  },
  {
    id: 'aust_discount',
    title: 'AUST Student Discount',
    keywords: ['aust', 'african university', 'student discount', 'discount', 'aust discount', 'school discount'],
    answer: "Students from the African University of Science and Technology (AUST) enjoy a **special subsidized discount** on the Technical Report add-on automatically applied during checkout when registered with your institutional details.",
    suggestions: ['How much does it cost?', 'Technical Report']
  },

  // --- Referrals & Earning ---
  {
    id: 'referral_program',
    title: 'Refer & Earn',
    keywords: ['refer', 'referral', 'earn', 'commission', 'bonus', 'refer and earn', 'affiliate', 'invite'],
    answer: "Share your unique referral link found on your dashboard. You earn **₦500 for every friend** who signs up and makes a payment! You can apply this wallet balance directly at checkout to offset the price of your own Log AI plans.",
    suggestions: ['How to withdraw referral earnings?', 'Where is my link?']
  },
  {
    id: 'referral_withdraw',
    title: 'Withdraw Earnings',
    keywords: ['withdraw', 'bank', 'cash out', 'transfer money', 'referral balance', 'payout', '10 referrals', '5000 balance'],
    answer: "Once you accumulate **10 paying referrals (a ₦5,000 balance)**, the **'Withdraw to Bank'** button unlocks automatically on your Referral Dashboard. You can transfer the funds straight to any verified Nigerian bank account within minutes.",
    suggestions: ['How does referral work?', 'Check my balance']
  },

  // --- Data Entry & Backfilling ---
  {
    id: 'image_extraction',
    title: 'Physical Photo Upload',
    keywords: ['image', 'photo', 'picture', 'upload image', 'handwritten', 'physical logbook', 'camera', 'scan', 'extract'],
    answer: "Yes! If you purchase the **Report Generation Plan**, you unlock our **Image Extraction tool**. Simply snap clear photos of your physical, handwritten logbook pages, and our optical AI will automatically extract and digitize the text into the workspace.",
    suggestions: ['How to edit extracted text?', 'Pricing details']
  },
  {
    id: 'bulk_entry',
    title: 'Bulk / Backfilling Logs',
    keywords: ['bulk', 'three months', 'didn\'t write', 'accumulated', 'backfill', 'late', 'behind', 'forgot to write', 'manual log', 'past weeks'],
    answer: "No problem! Navigate to the **'Manual Log'** or **'Bulk Entry'** tab from the sidebar. You can paste all your accumulated rough notes or bullet points at once, and Log AI will systematically structure them into compliant weekly chapters.",
    suggestions: ['Can I upload images?', 'Will it fit ITF logbook?']
  },

  // --- Formatting & Academic Compliance ---
  {
    id: 'itf_compliance',
    title: 'ITF Compliance',
    keywords: ['itf', 'official logbook', 'school format', 'compliance', 'approved', 'supervisor', 'siwes format', 'layout'],
    answer: "Yes! The interactive previewer maps all generated content directly to **official ITF-compliant layouts**. The daily entries and weekly summaries are formatted specifically to match standard Nigerian university and polytechnic logbooks.",
    suggestions: ['What do I draw in diagrams?', 'How AI knows my field?']
  },
  {
    id: 'department_terminology',
    title: 'Department Terminology',
    keywords: ['terminology', 'department', 'field', 'discipline', 'course', 'software', 'engineering', 'science', 'jargon', 'vocab'],
    answer: "You select your specific discipline (e.g., Software Engineering, Computer Science, Networking, Electrical, Mechanical) in your profile or workspace. The engine automatically injects industry-standard technical terminology suited to your faculty.",
    suggestions: ['Can I edit the AI text?', 'Will ITF accept it?']
  },
  {
    id: 'diagram_prompter',
    title: 'Diagram Prompter',
    keywords: ['diagram', 'drawing', 'sketch', 'draw', 'blank space', 'illustration', 'figure', 'chart'],
    answer: "The built-in **Diagram Prompter** analyzes your weekly tasks and suggests exact technical drawings, physical sketches, circuit diagrams, UI mockups, or flowcharts that you can sketch into your physical logbook to impress your supervisor.",
    suggestions: ['Can I edit the text?', 'ITF compliance']
  },
  {
    id: 'editing_text',
    title: 'Editing Generated Text',
    keywords: ['edit', 'modify', 'change text', 'tone', 'simpler', 'more technical', 'adjust', 'customise'],
    answer: "Yes, you have full control. You can either directly edit the text in the preview canvas or use the **Log AI chat box** to issue instructions like *'Make Tuesday sound more technical'* or *'Add more detail about database indexing on Wednesday'*.",
    suggestions: ['How do I print my logs?', 'What about diagrams?']
  },

  // --- Exports & Account Management ---
  {
    id: 'technical_report',
    title: 'Final Technical Report',
    keywords: ['report', '5-chapter', 'technical report', 'final report', 'docx', 'word', 'chapter 1', 'chapter 5', 'download report'],
    answer: "Purchase the **Technical Report add-on (₦8,000)** toward the end of your SIWES. It compiles all your weekly entries and industrial experience into a formatted 5-chapter academic report in Microsoft Word (.docx) format delivered directly to your registered email address ready for binding.",
    suggestions: ['How much does it cost?', 'AUST discount', 'Defense slides']
  },
  {
    id: 'defense_slides',
    title: 'Defense Presentation Slides',
    keywords: ['slides', 'defense', 'presentation', 'powerpoint', 'ppt', 'pptx', 'slide generator'],
    answer: "Our **Defense Slides generator (₦1,500)** transforms your completed SIWES logbook and technical report into a high-impact presentation deck covering your company background, key projects, challenges, and conclusions.",
    suggestions: ['How much does it cost?', 'Technical Report']
  },
  {
    id: 'print_pdf',
    title: 'Printing Weekly Logs',
    keywords: ['print', 'pdf', 'download pdf', 'export', 'hard copy', 'save pdf'],
    answer: "In the workspace, simply click the **'Download PDF'** or print action to export your finalized weekly entry directly to your device as an ITF-ready document ready for printing.",
    suggestions: ['Can I edit text before printing?', 'Technical Report']
  },
  {
    id: 'profile_lock',
    title: 'Name & Matric Number Locked',
    keywords: ['matric', 'name', 'change name', 'edit profile', 'locked', 'wrong matric', 'matric number', 'typo'],
    answer: "Profile details (Name and Matriculation Number) are **permanently locked upon registration** to safeguard academic integrity and prevent account sharing. If you made a typo during signup, please email **support@logai.ng** with proof of identity.",
    suggestions: ['Can course mates share accounts?', 'Reset password']
  },
  {
    id: 'account_sharing',
    title: 'Account Sharing Policy',
    keywords: ['share account', 'course mate', 'friend account', 'multiple users', 'same account', 'login together'],
    answer: "No. All generated PDFs, logbooks, and Word reports are **hardcoded with the Name and Matric Number** of the registered user. Sharing an account will cause your colleague's submissions to bear your academic identity.",
    suggestions: ['How does referral work?', 'Profile details locked']
  },
  {
    id: 'password_reset',
    title: 'Password Reset',
    keywords: ['password', 'reset password', 'forgot password', 'change password', 'recover account', 'login problem'],
    answer: "To reset your password, click **'Forgot Password'** on the Sign In page. Enter your registered email address, and we'll send you an encrypted reset link immediately.",
    suggestions: ['Pricing & Plans', 'Contact human support']
  },

  // --- Human Support & Contact ---
  {
    id: 'human_support',
    title: 'Human Support Contact',
    keywords: ['human', 'agent', 'support', 'whatsapp', 'customer care', 'phone', 'call', 'talk to someone', 'email', 'help desk'],
    answer: "You can reach our human support team directly via:\n\n• **Email**: support@logai.ng\n• **WhatsApp Support**: Available daily from 8 AM to 8 PM (WAT)\n\nWe respond to payment and account queries within minutes!",
    suggestions: ['Paystack issue', 'How much does it cost?']
  },

  // --- Greetings & General ---
  {
    id: 'greetings',
    title: 'Greetings',
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'how are you', 'what can you do', 'who are you'],
    answer: "Hello there! 👋 I am the **Log AI Support Assistant**. I can answer questions about plans & pricing, report generation, referrals, photo extraction, and ITF logbook formatting. What can I help you with today?",
    suggestions: ['How much does it cost?', 'Can I upload photos of my log?', 'How does referral work?']
  }
];

export default function SupportChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "Hi! 👋 I'm Log AI's instant support assistant. Ask me anything about pricing, log generation, referrals, or technical reports!",
      suggestions: ['How much does it cost?', 'Can I upload photos of my log?', 'How does referral work?']
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages, isTyping]);

  // Keyword Matching Engine
  const findBestAnswer = (query) => {
    const cleaned = query.toLowerCase().replace(/[^\w\s]/gi, ' ').trim();
    if (!cleaned) return null;

    const words = cleaned.split(/\s+/);
    let bestMatch = null;
    let highestScore = 0;

    for (const item of FAQ_DATABASE) {
      let score = 0;

      for (const keyword of item.keywords) {
        const kwLower = keyword.toLowerCase();
        // Exact phrase match gives high boost
        if (cleaned.includes(kwLower)) {
          score += kwLower.split(' ').length * 10;
        } else {
          // Token overlap
          const kwWords = kwLower.split(' ');
          for (const word of words) {
            if (word.length > 2 && kwWords.includes(word)) {
              score += 3;
            }
          }
        }
      }

      if (score > highestScore) {
        highestScore = score;
        bestMatch = item;
      }
    }

    // Minimum confidence score threshold
    if (highestScore >= 3 && bestMatch) {
      return bestMatch;
    }

    // Fallback response if no confident match
    return {
      answer: "I'm not completely sure about that specific question, but here are quick topics that might help, or you can contact our human support at **support@logai.ng** or on **WhatsApp**!",
      suggestions: [
        'How much does Log AI cost?',
        'Can I upload photos of my physical logbook?',
        'How does referral earning work?',
        'Contact human support'
      ]
    };
  };

  const handleSend = (textToSend) => {
    const query = (textToSend || inputValue).trim();
    if (!query || isTyping) return;

    // Add user message
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Realistic brief simulated delay (400ms - 700ms)
    setTimeout(() => {
      const match = findBestAnswer(query);
      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: match.answer,
        suggestions: match.suggestions || []
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 450);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: Date.now(),
        sender: 'ai',
        text: "Conversation reset! 👋 What can I help you with? Feel free to ask about pricing, photo extraction, or our 5-chapter report generator.",
        suggestions: ['How much does it cost?', 'Can I upload photos of my log?', 'How does referral work?']
      }
    ]);
  };

  return (
    <>
      {/* Floating Circular Trigger Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close AI Support" : "Open AI Support"}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 relative group cursor-pointer ${
            isOpen 
              ? 'bg-[#2C2C2E] text-white rotate-90 border border-white/20' 
              : 'bg-gradient-to-tr from-black via-[#1E1F20] to-[#2C2C2E] text-white border border-white/15 hover:border-white/40 hover:scale-105 active:scale-95 shadow-[0_10px_25px_rgba(0,0,0,0.5)]'
          }`}
        >
          {isOpen ? (
            <X size={24} weight="bold" />
          ) : (
            <>
              <Sparkle size={26} weight="fill" className="text-orange-400 animate-pulse" />
              {/* Online Green Indicator Dot */}
              <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#1C1C1E] rounded-full"></span>
            </>
          )}

          {/* Tooltip on hover when closed */}
          {!isOpen && (
            <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-[#1C1C1E] border border-white/10 rounded-xl shadow-xl text-xs text-white font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:block">
              💬 Instant AI Support
            </div>
          )}
        </button>
      </div>

      {/* Popout Chat Window */}
      {isOpen && (
        <div 
          className="fixed bottom-24 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[390px] max-w-[420px] h-[520px] sm:h-[560px] bg-[#1C1C1E] border border-white/15 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-col z-50 overflow-hidden backdrop-blur-2xl animate-in fade-in slide-in-from-bottom-5 duration-200"
        >
          {/* Header */}
          <div className="p-4 border-b border-white/10 bg-[#252528] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-orange-400 shadow-inner relative">
                <Sparkle size={22} weight="fill" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#252528]"></span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  Log AI Support
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-semibold px-1.5 py-0.5 rounded-full">Online</span>
                </h3>
                <p className="text-[11px] text-white/50 font-medium">Instant simulated client-side AI</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={resetChat}
                title="Reset conversation"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ArrowClockwise size={16} weight="bold" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close chat"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={18} weight="bold" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin scrollbar-thumb-white/10">
            {messages.map((msg) => {
              const isAi = msg.sender === 'ai';
              return (
                <div key={msg.id} className={`flex flex-col ${isAi ? 'items-start' : 'items-end'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isAi
                        ? 'bg-[#2C2C2E] border border-white/5 text-gray-200 shadow-md rounded-tl-sm'
                        : 'bg-white text-black font-medium shadow-md rounded-tr-sm'
                    }`}
                  >
                    {/* Render basic bold formatting and newlines */}
                    {msg.text.split('\n\n').map((paragraph, pIdx) => (
                      <p key={pIdx} className={pIdx > 0 ? 'mt-2' : ''}>
                        {paragraph.split('\n').map((line, lIdx) => (
                          <React.Fragment key={lIdx}>
                            {lIdx > 0 && <br />}
                            {line.split(/(\*\*.*?\*\*)/g).map((part, partIdx) => {
                              if (part.startsWith('**') && part.endsWith('**')) {
                                return (
                                  <strong key={partIdx} className={isAi ? 'text-white font-bold' : 'font-extrabold'}>
                                    {part.slice(2, -2)}
                                  </strong>
                                );
                              }
                              return part;
                            })}
                          </React.Fragment>
                        ))}
                      </p>
                    ))}
                  </div>

                  {/* Suggestion Chips */}
                  {isAi && msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[95%]">
                      {msg.suggestions.map((sug, sIdx) => (
                        <button
                          key={sIdx}
                          onClick={() => handleSend(sug)}
                          className="text-[11px] bg-white/5 hover:bg-white/15 text-white/80 border border-white/10 hover:border-white/25 rounded-full px-2.5 py-1 transition-all text-left cursor-pointer"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-1.5 bg-[#2C2C2E] border border-white/5 px-3.5 py-2.5 rounded-2xl rounded-tl-sm w-fit text-white/50 text-xs">
                <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce"></span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Category Action Pills */}
          <div className="px-3 pt-2 pb-1 border-t border-white/5 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs">
            <button
              onClick={() => handleSend("How much does Log AI cost?")}
              className="shrink-0 flex items-center gap-1 text-[11px] bg-[#252528] hover:bg-white/10 text-white/70 hover:text-white px-2.5 py-1 rounded-lg border border-white/5 transition-colors cursor-pointer"
            >
              <CreditCard size={12} weight="bold" />
              <span>Pricing</span>
            </button>
            <button
              onClick={() => handleSend("How does the referral program work?")}
              className="shrink-0 flex items-center gap-1 text-[11px] bg-[#252528] hover:bg-white/10 text-white/70 hover:text-white px-2.5 py-1 rounded-lg border border-white/5 transition-colors cursor-pointer"
            >
              <Users size={12} weight="bold" />
              <span>Referrals</span>
            </button>
            <button
              onClick={() => handleSend("Can I upload photos of my logbook?")}
              className="shrink-0 flex items-center gap-1 text-[11px] bg-[#252528] hover:bg-white/10 text-white/70 hover:text-white px-2.5 py-1 rounded-lg border border-white/5 transition-colors cursor-pointer"
            >
              <Camera size={12} weight="bold" />
              <span>Photos</span>
            </button>
            <button
              onClick={() => handleSend("How do I get my final 5-chapter report?")}
              className="shrink-0 flex items-center gap-1 text-[11px] bg-[#252528] hover:bg-white/10 text-white/70 hover:text-white px-2.5 py-1 rounded-lg border border-white/5 transition-colors cursor-pointer"
            >
              <FileText size={12} weight="bold" />
              <span>Report</span>
            </button>
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-[#202024] border-t border-white/10">
            <div className="flex items-center gap-2 bg-[#2C2C2E] border border-white/10 focus-within:border-white/30 rounded-2xl px-3 py-1.5 transition-colors">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question (e.g. price, reports)..."
                className="flex-1 bg-transparent text-sm text-gray-200 placeholder:text-white/40 focus:outline-none"
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputValue.trim() || isTyping}
                aria-label="Send message"
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  inputValue.trim() && !isTyping
                    ? 'bg-white text-black hover:bg-gray-200 shadow-sm'
                    : 'bg-white/5 text-white/30 cursor-not-allowed'
                }`}
              >
                <PaperPlaneRight size={14} weight="bold" className={inputValue.trim() ? "ml-0.5" : ""} />
              </button>
            </div>
            <p className="text-[10px] text-center text-white/40 mt-1.5">
              Simulated AI assistant • Instant offline answers
            </p>
          </div>
        </div>
      )}
    </>
  );
}
