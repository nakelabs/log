import React, { useState } from 'react';
import { X, CaretDown, CaretUp, Question } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { helpQuestions } from '../../data/helpQuestions';

const HelpModal = ({ isOpen, onClose }) => {
  const [openQuestionId, setOpenQuestionId] = useState(null);

  if (!isOpen) return null;

  const toggleQuestion = (id) => {
    if (openQuestionId === id) {
      setOpenQuestionId(null);
    } else {
      setOpenQuestionId(id);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#1C1C1E] border border-white/10 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-[#2C2C2E]/50">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[#aa3bff]/20 flex items-center justify-center text-[#aa3bff]">
              <Question weight="bold" size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Get Help</h2>
              <p className="text-sm text-white/50">Find answers to common questions below.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X weight="bold" size={18} />
          </button>
        </div>

        {/* Questions List */}
        <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
          <div className="space-y-4">
            {helpQuestions.map((q) => (
              <div 
                key={q.id} 
                className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden transition-all duration-300"
              >
                <button 
                  onClick={() => toggleQuestion(q.id)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                >
                  <span className="font-semibold text-white/90">{q.question}</span>
                  {openQuestionId === q.id ? (
                    <CaretUp weight="bold" size={18} className="text-white/50 shrink-0 ml-4" />
                  ) : (
                    <CaretDown weight="bold" size={18} className="text-white/50 shrink-0 ml-4" />
                  )}
                </button>
                
                {openQuestionId === q.id && (
                  <div className="px-6 pb-5 pt-1 text-white/60 leading-relaxed text-sm animate-in slide-in-from-top-2 fade-in duration-200 border-t border-white/5">
                    {q.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-white/5 bg-[#2C2C2E]/30 flex justify-between items-center">
          <p className="text-xs text-white/40">
            Still need help? <Link to="/contact" onClick={onClose} className="text-white hover:underline font-bold">Contact Support</Link>
          </p>
          <button 
            onClick={onClose}
            className="px-6 py-2.5 bg-white text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default HelpModal;
