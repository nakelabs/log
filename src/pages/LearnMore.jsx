import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Sparkles, FileText, ArrowRight, Zap, Shield, MessageSquare, Download, Layers } from 'lucide-react';

const LearnMore = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const steps = [
    {
      icon: <FileText size={24} className="text-[#aa3bff]" />,
      title: "1. Dump Your Thoughts",
      description: "Don't worry about formatting or sounding professional. Just type out the rough activities you performed each day of the week. Log AI understands messy notes, bullet points, and even fragmented sentences."
    },
    {
      icon: <Layers size={24} className="text-[#aa3bff]" />,
      title: "2. Choose Your Field",
      description: "Select your specific engineering or science discipline. Log AI uses this context to infuse your logbook with the appropriate technical jargon, industry standards, and relevant methodologies."
    },
    {
      icon: <Sparkles size={24} className="text-[#aa3bff]" />,
      title: "3. AI Generation",
      description: "Our advanced Gemini-powered engine instantly processes your input and structures it into a pristine, day-by-day (Monday to Friday) professional entry, complete with proper headings and descriptions."
    },
    {
      icon: <MessageSquare size={24} className="text-[#aa3bff]" />,
      title: "4. Refine in Chat",
      description: "Not quite right? Use our intuitive chat interface to tell the AI exactly what to change. Ask it to 'expand on Tuesday', 'make it sound more technical', or 'add a conclusion' and watch the logbook update live."
    },
    {
      icon: <Download size={24} className="text-[#aa3bff]" />,
      title: "5. Export & Print",
      description: "Once you're satisfied with the live preview, hit the download button to generate a perfectly formatted, submission-ready PDF document that aligns with standard SIWES requirements."
    }
  ];

  const faqs = [
    {
      question: "Is my data private and secure?",
      answer: "Absolutely. We do not store your rough notes or generated logbooks on our servers long-term. All processing is done securely, and your specific weekly entries belong entirely to you."
    },
    {
      question: "How accurate is the technical jargon?",
      answer: "Log AI utilizes state-of-the-art language models fine-tuned to understand specific engineering disciplines. However, we always recommend reviewing the generated output to ensure it accurately reflects your actual work."
    },
    {
      question: "Can I edit the PDF after it's downloaded?",
      answer: "The downloaded PDF is a finalized document. However, you can make infinite revisions in the Log AI chat interface before downloading. If you need to make changes later, simply load your saved workspace and adjust."
    },
    {
      question: "Does it support weekend entries?",
      answer: "Currently, Log AI is optimized for the standard Monday-Friday work week, as is typical for most SIWES programs. We are exploring support for custom schedules in future updates."
    }
  ];

  return (
    <div className="min-h-screen bg-[#131314] text-white selection:bg-[#aa3bff]/30">
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-8 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#aa3bff]/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm">
            <BookOpen size={16} className="text-[#aa3bff]" />
            <span className="text-sm font-medium tracking-wide">THE COMPLETE GUIDE</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-8 leading-tight tracking-tight">
            How Everything <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/40">Actually Works.</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            We built Log AI to eliminate the tedious process of writing SIWES logbooks. 
            Here is a comprehensive breakdown of our technology, process, and features.
          </p>
        </div>
      </section>

      {/* The Process Section */}
      <section className="py-24 px-8 border-t border-white/5 bg-[#1C1C1E]/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">The Step-by-Step Process</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              From chaotic brain-dump to a polished, submission-ready PDF in under two minutes.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, index) => (
              <div key={index} className="bg-white/5 border border-white/5 p-8 rounded-[24px] hover:bg-white/10 transition-colors group">
                <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold mb-4">{step.title}</h3>
                <p className="text-gray-400 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology & Features */}
      <section className="py-24 px-8 border-t border-white/5">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-16 items-center">
          <div className="flex-1 space-y-8">
            <h2 className="text-3xl md:text-5xl font-bold leading-tight">
              Powered by advanced <br />
              <span className="text-[#aa3bff]">Generative AI</span>
            </h2>
            <p className="text-gray-400 text-lg leading-relaxed">
              Log AI isn't just a simple template filler. It uses state-of-the-art Large Language Models (LLMs) to understand context, infer missing details, and synthesize technical language that matches your specific engineering discipline.
            </p>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-gray-300">
                <Zap className="text-[#aa3bff]" size={20} />
                <span>Instant context-aware generation</span>
              </li>
              <li className="flex items-center gap-3 text-gray-300">
                <Shield className="text-[#aa3bff]" size={20} />
                <span>Secure, private processing</span>
              </li>
              <li className="flex items-center gap-3 text-gray-300">
                <Sparkles className="text-[#aa3bff]" size={20} />
                <span>Iterative refinement via chat interface</span>
              </li>
            </ul>
          </div>
          <div className="flex-1 bg-gradient-to-br from-[#2C2C2E] to-[#1C1C1E] p-1 rounded-3xl">
            <div className="bg-[#131314] rounded-[22px] p-8 h-full">
              <div className="space-y-6">
                <div className="h-4 w-1/3 bg-white/10 rounded-full animate-pulse"></div>
                <div className="space-y-3">
                  <div className="h-3 w-full bg-white/5 rounded-full"></div>
                  <div className="h-3 w-5/6 bg-white/5 rounded-full"></div>
                  <div className="h-3 w-4/6 bg-white/5 rounded-full"></div>
                </div>
                <div className="p-4 bg-[#aa3bff]/10 border border-[#aa3bff]/20 rounded-xl">
                  <p className="text-sm text-[#aa3bff] font-medium font-mono">
                    System: Optimizing output for Software Engineering context...
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="h-3 w-full bg-white/5 rounded-full"></div>
                  <div className="h-3 w-full bg-white/5 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 px-8 border-t border-white/5 bg-[#1C1C1E]/50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">Frequently Asked Questions</h2>
            <p className="text-gray-400 text-lg">
              Everything else you might want to know.
            </p>
          </div>

          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-[#131314] border border-white/5 rounded-[20px] p-8 hover:border-white/10 transition-colors">
                <h3 className="text-xl font-bold mb-3">{faq.question}</h3>
                <p className="text-gray-400 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-8 border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-[#aa3bff]/5 to-transparent pointer-events-none"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-black mb-8">Ready to automate your logbook?</h2>
          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
            Join thousands of students who have reclaimed their weekends by letting AI handle the heavy lifting.
          </p>
          <Link to="/signup" className="inline-flex items-center gap-3 px-10 py-5 bg-white text-black hover:bg-gray-200 font-bold text-sm tracking-[0.15em] uppercase btn-cut transition-all hover:scale-105 active:scale-95">
            Start Generating Free
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </div>
  );
};

export default LearnMore;
