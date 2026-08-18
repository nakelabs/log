import React from 'react';
import { ArrowLeft } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';

const Privacy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white font-sans relative py-20 px-6 md:px-12">
      <div className="max-w-4xl mx-auto">
        
        <button 
          onClick={() => navigate(-1)}
          className="mb-12 flex items-center gap-2 text-gray-500 hover:text-black transition-colors font-medium"
        >
          <ArrowLeft weight="bold" size={20} />
          Go Back
        </button>

        <h1 className="text-4xl md:text-5xl font-black text-black tracking-tight mb-4">
          Privacy Policy
        </h1>
        <p className="text-gray-500 font-medium mb-12">Last updated: August 18, 2026</p>

        <div className="prose max-w-none prose-p:text-gray-700 prose-p:leading-relaxed prose-headings:text-black prose-headings:font-bold">
          <h2>1. Information We Collect</h2>
          <p>
            We collect information that you provide directly to us, such as when you create or modify your account, 
            request services, or communicate with us. This information may include: name, email address, matriculation number, 
            institution, department, and any other information you choose to provide.
          </p>

          <h2>2. How We Use Your Information</h2>
          <p>
            We use the information we collect to provide, maintain, and improve our services, such as to personalize 
            the AI-generated content for your specific logbook, process transactions, and send you technical notices and 
            support messages.
          </p>

          <h2>3. Data Storage and Security</h2>
          <p>
            We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access. 
            However, no security system is impenetrable, and we cannot guarantee the security of our database, nor can we 
            guarantee that the information you supply will not be intercepted while being transmitted to us over the Internet.
          </p>

          <h2>4. Sharing of Information</h2>
          <p>
            We do not share your personal information with third parties except as described in this policy. We may share 
            information with vendors, consultants, and other service providers (such as Paystack for payment processing and 
            OpenAI for text generation) who need access to such information to carry out work on our behalf.
          </p>

          <h2>5. Your Choices</h2>
          <p>
            You may update, correct, or delete your account information at any time by logging into your online account or by 
            contacting us. Note that we may retain certain information as required by law or for legitimate business purposes.
          </p>

          <h2>6. Contact Us</h2>
          <p>
            If you have any questions about this Privacy Policy, please contact us at support@logai.online.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
