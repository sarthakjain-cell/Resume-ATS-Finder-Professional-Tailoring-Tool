import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UploadCloud, File, X, BrainCircuit, AlertCircle, CheckCircle } from 'lucide-react';
import { analyzeResume } from '../services/api';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const validateFile = (selectedFile) => {
    // 1. Verify file exists
    if (!selectedFile) return false;

    // 2. Validate file type (only PDFs allowed)
    const isPDF = selectedFile.type === 'application/pdf' || selectedFile.name.toLowerCase().endsWith('.pdf');
    if (!isPDF) {
      setError("Invalid file format. Please upload your resume in PDF format only.");
      return false;
    }

    // 3. Validate file size (5 MB max = 5,242,880 bytes)
    const maxSizeBytes = 5 * 1024 * 1024;
    if (selectedFile.size > maxSizeBytes) {
      setError("File is too large. Resumes must be smaller than 5 MB.");
      return false;
    }

    setError(null);
    return true;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      } else {
        setFile(null);
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      } else {
        setFile(null);
        // Clear input value so same invalid file can be uploaded again to trigger error
        e.target.value = '';
      }
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please upload your resume to begin.");
      return;
    }
    if (!jd.trim()) {
      setError("Please paste the job description to match against.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await analyzeResume(file, jd);
      // Pass the result and JD via router state to the Result page
      navigate('/results', { state: { result, jobDescription: jd } });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center relative overflow-hidden">
      {/* Background gradients */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] rounded-full bg-blue-900/20 blur-[150px]" />
        <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] rounded-full bg-indigo-900/20 blur-[150px]" />
      </div>

      <motion.div 
        className="max-w-5xl w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-4">Analyze Your <span className="gradient-text">Resume</span></h1>
          <p className="text-gray-400">Upload your resume and the target job description to get your ATS score and personalized feedback.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="glass-panel p-8 rounded-3xl flex flex-col h-[500px]">
            <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
              <UploadCloud className="text-blue-400" /> Upload Resume
            </h2>
            
            {!file ? (
              <div 
                className={`flex-1 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${isDragging ? 'border-blue-500 bg-blue-500/10' : 'border-gray-600 hover:border-gray-500 hover:bg-white/5'}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="p-4 bg-blue-500/10 rounded-full mb-4">
                  <UploadCloud className="w-10 h-10 text-blue-400" />
                </div>
                <p className="text-lg font-medium mb-2">Drag & Drop your PDF here</p>
                <p className="text-sm text-gray-400 mb-6">or click to browse from your computer (Max 5MB)</p>
                <button className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors">
                  Browse Files
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".pdf"
                  onChange={handleFileChange}
                />
              </div>
            ) : (
              <div className="flex-1 bg-white/5 rounded-2xl flex flex-col items-center justify-center border border-white/10 relative">
                <button 
                  onClick={() => {
                    setFile(null);
                    setError(null);
                  }}
                  className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400 hover:text-white" />
                </button>
                <File className="w-16 h-16 text-blue-400 mb-4" />
                <p className="text-xl font-medium truncate max-w-[80%]">{file.name}</p>
                <p className="text-sm text-gray-400 mt-2">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                <div className="mt-8 px-4 py-2 bg-green-500/20 text-green-400 rounded-full text-sm font-medium flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Ready for analysis
                </div>
              </div>
            )}
          </div>

          {/* Job Description Section */}
          <div className="glass-panel p-8 rounded-3xl flex flex-col h-[500px]">
            <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
              <File className="text-purple-400" /> Job Description
            </h2>
            <div className="flex-1 flex flex-col">
              <textarea
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                placeholder="Paste the target job description here. Include requirements, responsibilities, and qualifications for the best results..."
                className="flex-1 w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none transition-all"
              ></textarea>
              <div className="text-right mt-2 text-xs text-gray-500">
                {jd.length} characters
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-400"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </motion.div>
        )}

        {/* Action Area */}
        <div className="mt-10 flex justify-center">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAnalyze}
            disabled={isLoading || !file || !jd.trim()}
            className={`px-10 py-4 rounded-xl font-bold text-lg flex items-center gap-3 transition-all ${
              isLoading || !file || !jd.trim() 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-[0_0_30px_rgba(59,130,246,0.3)] hover:shadow-[0_0_50px_rgba(168,85,247,0.5)]'
            }`}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                Analyzing Resume...
              </>
            ) : (
              <>
                <BrainCircuit className="w-6 h-6" />
                Generate ATS Score
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardPage;
