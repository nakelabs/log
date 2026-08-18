import React from 'react';
import { ArrowLeft } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';

const Terms = () => {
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
          Terms of Service
        </h1>
        <p className="text-gray-500 font-medium mb-12">Last updated: August 18, 2026</p>

        <div className="prose max-w-none prose-p:text-gray-700 prose-p:leading-relaxed prose-headings:text-black prose-headings:font-bold">
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing and using Log AI ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. 
            If you do not agree to abide by the above, please do not use this service.
          </p>

          <h2>2. Description of Service</h2>
          <p>
            Log AI provides an AI-powered tool to automate and format Student Industrial Work Experience Scheme (SIWES) logbooks and reports. 
            The generated content is meant to be a guide and should be reviewed by the user before official submission.
          </p>

          <h2>3. User Accounts</h2>
          <p>
            To use certain features of the Service, you must register for an account. You are responsible for maintaining the confidentiality 
            of your account information, including your password, and for all activity that occurs under your account.
          </p>

          <h2>4. Payments and Subscriptions</h2>
          <p>
            Certain aspects of the Service may be provided for a fee or other charge. If you elect to use paid features, you agree to the 
            pricing and payment terms as we may update them from time to time. All payments are processed securely via our third-party 
            payment gateway.
          </p>

          <h2>5. AI Content Generation</h2>
          <p>
            Log AI uses artificial intelligence to generate text. While we strive for high quality, we do not guarantee the accuracy, 
            completeness, or appropriateness of the generated content. Users are solely responsible for reviewing and verifying all 
            generated materials before academic or professional use.
          </p>

          <h2>6. Limitation of Liability</h2>
          <p>
            In no event shall Log AI, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, 
            incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, 
            or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Terms;
