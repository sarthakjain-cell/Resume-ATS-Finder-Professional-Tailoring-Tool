import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Download, CheckCircle, XCircle, Lightbulb, BarChart2, Sparkles, Copy, Check } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const ResultPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('summary'); // 'summary' | 'bullets' | 'keywords'
  const [copiedText, setCopiedText] = useState(null);

  useEffect(() => {
    if (!location.state || !location.state.result) {
      navigate('/dashboard');
    } else {
      setResult(location.state.result);
    }
  }, [location, navigate]);

  if (!result) return null;

  const scoreColor = 
    result.ats_score >= 80 ? '#22c55e' : // green
    result.ats_score >= 60 ? '#eab308' : // yellow
    '#ef4444'; // red

  const pieData = [
    { name: 'Score', value: result.ats_score, color: scoreColor },
    { name: 'Remaining', value: 100 - result.ats_score, color: 'rgba(255,255,255,0.05)' }
  ];

  const barData = [
    { name: 'Keywords', score: Math.round(result.breakdown.keyword_match_score * (100/30)), full: 100 },
    { name: 'Skills', score: Math.round(result.breakdown.skill_match_score * (100/40)), full: 100 },
    { name: 'Structure', score: Math.round(result.breakdown.structure_score * (100/15)), full: 100 },
    { name: 'Relevance', score: Math.round(result.breakdown.relevance_score * (100/15)), full: 100 }
  ];

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleDownloadReport = () => {
    const reportContent = `# ATS Resume Analysis & Tailoring Report
Generated on: ${new Date().toLocaleDateString()}

==================================================
OVERALL ATS SCORE: ${result.ats_score}/100
==================================================
General Keyword Match: ${result.match_percentage}%
Skill Alignment Score: ${result.skill_match_percentage}%

## 📊 METRIC BREAKDOWN
- Skill Match Score: ${result.breakdown.skill_match_score} / 40.0 (40%)
- Keyword Match Score: ${result.breakdown.keyword_match_score} / 30.0 (30%)
- Resume Structure Score: ${result.breakdown.structure_score} / 15.0 (15%)
- Experience/Project Relevance Score: ${result.breakdown.relevance_score} / 15.0 (15%)

## 🎯 TECHNICAL SKILLS ASSESSMENT
### Matched Skills:
${result.matched_skills.length > 0 ? result.matched_skills.map(s => `* ${s}`).join('\n') : 'No exact matches found.'}

### Missing Skills (Add these to improve matching):
${result.missing_skills.length > 0 ? result.missing_skills.map(s => `* ${s}`).join('\n') : 'No missing skills identified!'}

## 💡 CRITICAL SUGGESTIONS
${result.suggestions.map((sug, i) => `${i + 1}. ${sug}`).join('\n')}

## 🔮 AI-POWERED ENHANCEMENTS

### 1. Tailored Professional Summary Template
Use this high-impact summary at the top of your resume:
"${result.ai_features?.summary_generator || ''}"

### 2. Bullet Point Optimizations (Google X-Y-Z Formula)
Make these replacements in your Experience section to project high-impact results:
${result.ai_features?.bullet_point_improver?.map((item, i) => `
Suggestion ${i + 1} (${item.tip}):
- Original (Weak):  "${item.before}"
- Optimized (XYZ):  "${item.after}"
`).join('\n') || 'None'}

### 3. Smart Keyword Insertion Recommendations
* High-Impact (Hard Tech Skills): ${result.ai_features?.keyword_suggestions?.high_impact?.join(', ') || 'None'}
* Recommended Industry Standard Terms: ${result.ai_features?.keyword_suggestions?.recommended?.join(', ') || 'None'}

---
Resume Tailoring Tool assessment. All scores are simulated based on text distance.
`;

    const blob = new Blob([reportContent], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Resume_ATS_Analysis_Report_${result.ats_score}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col relative overflow-hidden">
      {/* Background gradients */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[10%] right-[5%] w-[400px] h-[400px] rounded-full bg-blue-900/10 blur-[130px]" />
        <div className="absolute bottom-[20%] left-[5%] w-[450px] h-[450px] rounded-full bg-purple-900/10 blur-[130px]" />
      </div>

      <button 
        onClick={() => navigate('/dashboard')}
        className="self-start flex items-center text-gray-400 hover:text-white mb-8 transition-colors group text-sm font-medium"
      >
        <ChevronLeft className="w-5 h-5 mr-1 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
      </button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-bold mb-2">Analysis <span className="gradient-text">Results</span></h1>
          <p className="text-gray-400">Here is the detailed breakdown of your ATS compatibility.</p>
        </div>
        <button 
          onClick={handleDownloadReport}
          className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 hover:border-white/20 text-white rounded-xl font-medium transition-all border border-white/10 shadow-lg cursor-pointer"
        >
          <Download className="w-5 h-5" /> Download Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Top Left: Main Score */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="glass-panel p-8 rounded-3xl flex flex-col items-center justify-center lg:col-span-1"
        >
          <h2 className="text-xl font-semibold mb-6 w-full text-left flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-blue-400" /> ATS Compatibility
          </h2>
          <div className="relative w-60 h-60 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={95}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center">
              <span className="text-5xl font-extrabold" style={{ color: scoreColor }}>{result.ats_score}%</span>
              <span className="text-gray-400 text-xs mt-1 uppercase tracking-widest font-semibold">ATS Score</span>
            </div>
          </div>
          <p className="mt-6 text-center text-sm text-gray-300">
            {result.ats_score >= 80 ? "Excellent! Your resume is highly compatible with this role." :
             result.ats_score >= 60 ? "Good matching, but strategic updates will maximize interview chances." :
             "Needs significant revisions to bypass strict ATS filtering systems."}
          </p>
        </motion.div>

        {/* Top Right: Breakdown */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="glass-panel p-8 rounded-3xl lg:col-span-2 flex flex-col justify-between"
        >
          <div>
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-purple-400" /> Score Breakdown
            </h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" domain={[0, 100]} stroke="rgba(255,255,255,0.2)" fontSize={12} />
                  <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.6)" width={80} fontSize={12} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff', fontSize: '13px' }}
                    labelStyle={{ fontWeight: 'bold', fontSize: '13px' }}
                    formatter={(value) => [`${value}%`, 'Optimization']}
                  />
                  <Bar dataKey="score" fill="#3b82f6" radius={[0, 6, 6, 0]} barSize={16}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.score > 75 ? '#22c55e' : entry.score > 50 ? '#8b5cf6' : '#ec4899'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/5 text-center">
            <div>
              <div className="text-xs text-gray-500 font-medium">Keywords</div>
              <div className="text-sm font-semibold mt-1 text-white">{result.breakdown.keyword_match_score}/30</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Skills</div>
              <div className="text-sm font-semibold mt-1 text-white">{result.breakdown.skill_match_score}/40</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Structure</div>
              <div className="text-sm font-semibold mt-1 text-white">{result.breakdown.structure_score}/15</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Relevance</div>
              <div className="text-sm font-semibold mt-1 text-white">{result.breakdown.relevance_score}/15</div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Bottom Left: Skills */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="glass-panel p-8 rounded-3xl lg:col-span-2"
        >
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-400" /> Skill Analysis ({result.skill_match_percentage}%)
          </h2>
          
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">Matched Skills ({result.matched_skills.length})</h3>
            <div className="flex flex-wrap gap-2">
              {result.matched_skills.length > 0 ? result.matched_skills.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-green-500/10 text-green-300 border border-green-500/20 rounded-full text-xs font-medium">
                  {skill.toUpperCase()}
                </span>
              )) : <span className="text-gray-500 italic text-sm">No matched keywords identified.</span>}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">Missing Skills ({result.missing_skills.length})</h3>
            <div className="flex flex-wrap gap-2">
              {result.missing_skills.length > 0 ? result.missing_skills.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-red-500/10 text-red-300 border border-red-500/20 rounded-full text-xs font-medium">
                  {skill.toUpperCase()}
                </span>
              )) : <span className="text-gray-500 italic text-sm">No missing skills detected!</span>}
            </div>
          </div>
        </motion.div>

        {/* Bottom Right: Suggestions */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="glass-panel p-8 rounded-3xl lg:col-span-1"
        >
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-400" /> Action Items
          </h2>
          <ul className="space-y-4">
            {result.suggestions.map((sug, i) => (
              <li key={i} className="flex items-start gap-3 bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-400/10 text-yellow-400 flex items-center justify-center font-bold text-xs">
                  {i + 1}
                </span>
                <p className="text-xs text-gray-300 leading-relaxed font-medium">{sug}</p>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Advanced AI Features Section */}
      {result.ai_features && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="glass-panel p-8 rounded-3xl mb-12 border border-blue-500/25"
        >
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-6 h-6 text-blue-400 animate-pulse" />
            <h2 className="text-2xl font-bold">AI-Powered <span className="gradient-text">Enhancements</span></h2>
          </div>

          {/* Enhancement Navigation Tabs */}
          <div className="flex border-b border-white/10 mb-8 overflow-x-auto whitespace-nowrap">
            <button
              onClick={() => setActiveTab('summary')}
              className={`pb-4 px-6 font-semibold text-sm transition-all border-b-2 ${
                activeTab === 'summary' 
                  ? 'border-blue-500 text-white' 
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              Tailored Summary
            </button>
            <button
              onClick={() => setActiveTab('bullets')}
              className={`pb-4 px-6 font-semibold text-sm transition-all border-b-2 ${
                activeTab === 'bullets' 
                  ? 'border-blue-500 text-white' 
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              Bullet Point Optimizer
            </button>
            <button
              onClick={() => setActiveTab('keywords')}
              className={`pb-4 px-6 font-semibold text-sm transition-all border-b-2 ${
                activeTab === 'keywords' 
                  ? 'border-blue-500 text-white' 
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              Smart Keywords
            </button>
          </div>

          {/* Enhancement Content Window */}
          <div className="min-h-[220px]">
            <AnimatePresence mode="wait">
              {activeTab === 'summary' && (
                <motion.div
                  key="summary"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex flex-col gap-4"
                >
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Recruiters spend less than 6 seconds scanning summaries. This AI-tailored description includes your top matching skills and is custom-structured to capture this employer's interest:
                  </p>
                  <div className="relative bg-white/5 border border-white/10 p-6 rounded-2xl flex items-start justify-between gap-4 mt-2">
                    <p className="text-sm text-gray-200 leading-relaxed italic font-medium">
                      "{result.ai_features.summary_generator}"
                    </p>
                    <button
                      onClick={() => handleCopy(result.ai_features.summary_generator, 'summary')}
                      className="p-3 bg-white/5 hover:bg-white/10 hover:text-white rounded-xl text-gray-400 transition-all flex-shrink-0"
                    >
                      {copiedText === 'summary' ? (
                        <Check className="w-5 h-5 text-green-400" />
                      ) : (
                        <Copy className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab === 'bullets' && (
                <motion.div
                  key="bullets"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex flex-col gap-6"
                >
                  <p className="text-sm text-gray-400">
                    We scanned your resume for weak verbs or plain descriptions. Here are specific bullet-points refactored using the **Google X-Y-Z formula** (Accomplished [X] measured by [Y] by doing [Z]):
                  </p>
                  <div className="space-y-6">
                    {result.ai_features.bullet_point_improver.map((item, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                        <div className="text-xs text-blue-400 font-semibold mb-3 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                          Suggestion {idx + 1}: {item.tip}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-xl">
                            <span className="text-[10px] text-red-400 uppercase font-extrabold tracking-widest block mb-1">Before (Weak)</span>
                            <p className="text-sm text-gray-400 italic">"{item.before}"</p>
                          </div>
                          <div className="p-4 bg-green-500/5 border border-green-500/10 rounded-xl relative flex justify-between gap-4">
                            <div>
                              <span className="text-[10px] text-green-400 uppercase font-extrabold tracking-widest block mb-1">Optimized (XYZ Formula)</span>
                              <p className="text-sm text-white font-medium">"{item.after}"</p>
                            </div>
                            <button
                              onClick={() => handleCopy(item.after, `bullet-${idx}`)}
                              className="self-center p-2 bg-white/5 hover:bg-white/10 hover:text-white rounded-lg text-gray-400 transition-all flex-shrink-0"
                            >
                              {copiedText === `bullet-${idx}` ? (
                                <Check className="w-4 h-4 text-green-400" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'keywords' && (
                <motion.div
                  key="keywords"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex flex-col gap-6"
                >
                  <p className="text-sm text-gray-400">
                    Industry keywords are heavily weighted by parsing software. In addition to missing skills, weave these core operational terms seamlessly into your project and experience bullet points:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-2">
                    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                      <h4 className="text-xs uppercase font-extrabold tracking-widest text-amber-400 mb-4">🔥 High Impact Keywords</h4>
                      <div className="flex flex-wrap gap-2">
                        {result.ai_features.keyword_suggestions.high_impact.map((keyword, i) => (
                          <div 
                            key={i} 
                            onClick={() => handleCopy(keyword, `hi-${i}`)}
                            className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                          >
                            {keyword}
                            {copiedText === `hi-${i}` ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 opacity-60 hover:opacity-100" />}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                      <h4 className="text-xs uppercase font-extrabold tracking-widest text-blue-400 mb-4">📋 Recommended Section Terms</h4>
                      <div className="flex flex-wrap gap-2">
                        {result.ai_features.keyword_suggestions.recommended.map((keyword, i) => (
                          <div 
                            key={i} 
                            onClick={() => handleCopy(keyword, `rec-${i}`)}
                            className="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/20 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                          >
                            {keyword}
                            {copiedText === `rec-${i}` ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 opacity-60 hover:opacity-100" />}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

    </div>
  );
};

export default ResultPage;
