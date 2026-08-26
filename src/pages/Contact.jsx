import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, PaperPlaneRight, Headset, ChatCircleText, Bug } from '@phosphor-icons/react';
import { useToast } from '../components/shared/ToastContext';

const Contact = () => {
  const navigate = useNavigate();
  const { success } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      success("Message sent successfully! Our support team will get back to you shortly.");
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#1A1A1D] flex flex-col font-sans relative overflow-hidden">
      {/* Global Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 text-white/50 hover:text-white transition-colors font-bold z-50 text-sm bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full border border-white/5 backdrop-blur-md"
      >
        <ArrowLeft weight="bold" size={16} />
        Back
      </button>

      {/* Background glow effects removed */}

      <div className="flex-1 max-w-6xl w-full mx-auto px-6 py-24 md:py-32 flex flex-col lg:flex-row gap-16 relative z-10">
        
        {/* Left Side: Info */}
        <div className="lg:w-5/12 flex flex-col justify-center">
          <div className="mb-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/70 text-xs font-bold uppercase tracking-widest">
            <Headset size={16} weight="fill" className="text-white" />
            Support
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-6 leading-tight">
            Having issues?<br />
            Let's fix it.
          </h1>
          <p className="text-lg text-white/50 font-medium mb-12 leading-relaxed">
            Whether you've run into a bug, have a billing question, or just need help navigating the workspace, our support team is here to help you get back on track.
          </p>

          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/70 shrink-0">
                <ChatCircleText weight="fill" size={24} />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg mb-1">General Inquiries</h3>
                <p className="text-white/50 text-sm font-medium">Questions about plans or features? We aim to reply within 2 hours.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/70 shrink-0">
                <Bug weight="fill" size={24} />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg mb-1">Bug Reports</h3>
                <p className="text-white/50 text-sm font-medium">Found a glitch? Let us know with as much detail as possible so we can squash it.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="lg:w-7/12 flex flex-col justify-center relative">
          <div className="w-full bg-[#242528]/60 backdrop-blur-3xl rounded-[2.5rem] p-8 md:p-10 border border-white/[0.08] shadow-2xl relative z-10">
            <h2 className="text-2xl font-bold text-white mb-8 tracking-tight">Send us a message</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative">
                  <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required
                    className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                  <label htmlFor="name" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-white/80">
                    Your Name
                  </label>
                </div>
                <div className="relative">
                  <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required
                    className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors" placeholder=" " />
                  <label htmlFor="email" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-white/80">
                    Email Address
                  </label>
                </div>
              </div>

              <div className="relative">
                <select id="subject" name="subject" value={formData.subject} onChange={handleChange} required
                  className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors [&>option]:bg-[#242528] [&>option]:text-white">
                  <option value="" disabled hidden></option>
                  <option value="billing">Billing Issue</option>
                  <option value="bug">Report a Bug</option>
                  <option value="feature">Feature Request</option>
                  <option value="other">Other</option>
                </select>
                <label htmlFor="subject" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-focus:text-white/80">
                  Subject
                </label>
              </div>

              <div className="relative">
                <textarea id="message" name="message" value={formData.message} onChange={handleChange} required rows="5"
                  className="block px-5 pb-3 pt-7 w-full text-sm text-white bg-white/5 rounded-2xl border border-white/10 appearance-none focus:outline-none focus:border-white/30 peer transition-colors resize-none" placeholder=" "></textarea>
                <label htmlFor="message" className="absolute text-sm font-semibold text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-white/80">
                  How can we help?
                </label>
              </div>

              <button type="submit" disabled={isSubmitting}
                className="group relative overflow-hidden flex items-center justify-center w-full py-4 bg-white text-black hover:bg-gray-200 disabled:bg-gray-200 disabled:opacity-100 disabled:cursor-wait font-black text-sm tracking-widest uppercase rounded-2xl transition-all shadow-md mt-4">
                
                <div className={`flex items-center justify-center gap-2 transition-all duration-300 ease-in-out ${isSubmitting ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                  Send Message
                  <PaperPlaneRight weight="fill" size={18} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                </div>

                <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-in-out ${isSubmitting ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                  <span className="z-10 relative">Sending…</span>
                  <PaperPlaneRight 
                    weight="fill" 
                    size={24} 
                    className={`absolute z-0 text-black/20 transition-all duration-[1200ms] cubic-bezier(0.4, 0, 0.2, 1) ${isSubmitting ? 'translate-x-[200px] -translate-y-[200px] opacity-0 scale-50' : 'translate-x-[-30px] translate-y-[30px] opacity-100 scale-150'}`}
                  />
                </div>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
