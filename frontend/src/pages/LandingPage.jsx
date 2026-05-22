import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, CheckCircle, Target, Zap } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    { icon: <Target className="w-6 h-6 text-blue-400" />, title: "Precision Matching", desc: "Compare your resume directly with job descriptions using advanced NLP." },
    { icon: <Zap className="w-6 h-6 text-purple-400" />, title: "Instant ATS Score", desc: "Get real-time feedback and a comprehensive ATS compatibility score." },
    { icon: <CheckCircle className="w-6 h-6 text-green-400" />, title: "Actionable Insights", desc: "Receive specific suggestions to improve formatting, keywords, and skills." },
    { icon: <FileText className="w-6 h-6 text-pink-400" />, title: "Skill Extraction", desc: "Automatically identify and map technical skills from your experience." }
  ];

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-[120px]" />

      <div className="relative z-10 max-w-6xl w-full px-6 py-20 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center px-4 py-2 rounded-full glass-panel border-blue-500/30 text-blue-300 text-sm font-medium mb-8">
            <span className="flex h-2 w-2 rounded-full bg-blue-500 mr-2 animate-pulse"></span>
            AI-Powered Resume Analysis
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
            Land Your Dream Job with <br/>
            <span className="gradient-text">Smart ATS Scoring</span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            Stop guessing what recruiters want. Our AI analyzes your resume against any job description, extracts key technical skills, and gives you actionable steps to bypass the ATS and land interviews.
          </p>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard')}
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-[0_0_40px_rgba(59,130,246,0.5)] hover:shadow-[0_0_60px_rgba(168,85,247,0.6)] transition-all duration-300 text-lg"
          >
            Start Free Analysis
          </motion.button>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-24 w-full"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {features.map((feat, idx) => (
            <div key={idx} className="glass-panel p-6 rounded-2xl flex flex-col items-start text-left hover:-translate-y-2 transition-transform duration-300">
              <div className="p-3 bg-white/5 rounded-xl mb-4">
                {feat.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">{feat.title}</h3>
              <p className="text-gray-400 text-sm">{feat.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default LandingPage;
