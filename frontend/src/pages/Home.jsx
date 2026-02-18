import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, FileText, ClipboardCheck, Shield, Zap } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-20 pb-16">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo */}
          <div className="mb-6">
            <h1 className="text-6xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
              SehatLog
            </h1>
            <p className="text-xl text-gray-600 mt-2 font-medium">
              AI-Powered Live Patient Documentation & Discharge System
            </p>
          </div>

          {/* AI Highlight Strip */}
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white border-2 border-accent-200 shadow-lg mb-12 ai-pulse">
            <Bot className="w-6 h-6 text-accent-600" />
            <span className="text-accent-700 font-semibold">
              AI-Assisted Clinical Documentation
            </span>
            <Bot className="w-6 h-6 text-accent-600" />
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-4 justify-center mb-20">
            <button
              onClick={() => navigate('/role-selection')}
              className="btn-primary text-lg px-10 py-4 shadow-xl hover:scale-105 transform"
            >
              Get Started
            </button>
            <button
              onClick={() => navigate('/role-selection')}
              className="btn-secondary text-lg px-10 py-4 shadow-xl hover:scale-105 transform"
            >
              Login
            </button>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <div className="card hover:scale-105 transform">
              <FileText className="w-12 h-12 text-primary-600 mb-4 mx-auto" />
              <h3 className="font-semibold text-lg mb-2">Live Documentation</h3>
              <p className="text-gray-600 text-sm">
                Real-time clinical notes with AI assistance
              </p>
            </div>

            <div className="card hover:scale-105 transform">
              <ClipboardCheck className="w-12 h-12 text-primary-600 mb-4 mx-auto" />
              <h3 className="font-semibold text-lg mb-2">Smart Reports</h3>
              <p className="text-gray-600 text-sm">
                AI-tagged lab reports and findings
              </p>
            </div>

            <div className="card hover:scale-105 transform">
              <Zap className="w-12 h-12 text-accent-600 mb-4 mx-auto" />
              <h3 className="font-semibold text-lg mb-2">Auto Discharge</h3>
              <p className="text-gray-600 text-sm">
                AI-generated discharge summaries
              </p>
            </div>

            <div className="card hover:scale-105 transform">
              <Shield className="w-12 h-12 text-primary-600 mb-4 mx-auto" />
              <h3 className="font-semibold text-lg mb-2">Secure & Role-Based</h3>
              <p className="text-gray-600 text-sm">
                HIPAA-grade security with access control
              </p>
            </div>
          </div>

          {/* Objective Section */}
          <div className="card max-w-3xl mx-auto text-left">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Our Objective
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              SehatLog revolutionizes hospital workflows by combining real-time clinical 
              documentation with AI-powered assistance. Our system helps healthcare 
              professionals focus on patient care while ensuring comprehensive, accurate 
              medical records.
            </p>
            <p className="text-gray-700 leading-relaxed">
              From admission to discharge, every step is streamlined with intelligent 
              automation, reducing administrative burden and improving patient outcomes.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 py-8 text-center text-gray-600">
        <p>© 2026 SehatLog. All rights reserved. | Healthcare Excellence Through AI</p>
      </div>
    </div>
  );
};

export default Home;
