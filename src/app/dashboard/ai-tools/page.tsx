'use client';

import { useState } from 'react';
import { Brain, Sparkles, BookOpen, HelpCircle, Loader2, Copy, Check } from 'lucide-react';
import { AIGeneratedOutline, AIGeneratedQuiz } from '@/types';

export default function AIToolsPage() {
  const [activeTab, setActiveTab] = useState<'outline' | 'quiz'>('outline');

  // Outline state
  const [outlineTopic, setOutlineTopic] = useState('');
  const [outlineLevel, setOutlineLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [outlineAudience, setOutlineAudience] = useState('');
  const [outlineModules, setOutlineModules] = useState(5);
  const [outlineResult, setOutlineResult] = useState<AIGeneratedOutline | null>(null);
  const [outlineLoading, setOutlineLoading] = useState(false);

  // Quiz state
  const [quizTopic, setQuizTopic] = useState('');
  const [quizContent, setQuizContent] = useState('');
  const [quizNum, setQuizNum] = useState(5);
  const [quizResult, setQuizResult] = useState<AIGeneratedQuiz | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);

  const [copied, setCopied] = useState(false);

  const generateOutline = async () => {
    if (!outlineTopic.trim()) return;
    setOutlineLoading(true);
    setOutlineResult(null);
    try {
      const res = await fetch('/api/ai/generate-outline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: outlineTopic, level: outlineLevel, targetAudience: outlineAudience || 'learners', numModules: outlineModules }),
      });
      const data = await res.json();
      if (data.success) setOutlineResult(data.data);
    } finally {
      setOutlineLoading(false);
    }
  };

  const generateQuiz = async () => {
    if (!quizTopic.trim() || !quizContent.trim()) return;
    setQuizLoading(true);
    setQuizResult(null);
    try {
      const res = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: quizTopic, content: quizContent, numQuestions: quizNum }),
      });
      const data = await res.json();
      if (data.success) setQuizResult(data.data);
    } finally {
      setQuizLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Brain className="w-6 h-6 text-purple-600" />
          AI Tools
        </h2>
        <p className="text-slate-500 text-sm mt-1">Supercharge your course creation with AI</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {[
          { key: 'outline', label: 'Course Outline', icon: BookOpen },
          { key: 'quiz', label: 'Quiz Generator', icon: HelpCircle },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as 'outline' | 'quiz')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === key
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Outline Generator */}
      {activeTab === 'outline' && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <h3 className="font-semibold text-slate-800 text-sm">Generate Course Outline</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Topic *</label>
                <input
                  value={outlineTopic}
                  onChange={(e) => setOutlineTopic(e.target.value)}
                  placeholder="e.g., Full-stack development with Next.js"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Level</label>
                <select
                  value={outlineLevel}
                  onChange={(e) => setOutlineLevel(e.target.value as typeof outlineLevel)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Modules</label>
                <input
                  type="number"
                  min="3"
                  max="15"
                  value={outlineModules}
                  onChange={(e) => setOutlineModules(parseInt(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Target Audience</label>
                <input
                  value={outlineAudience}
                  onChange={(e) => setOutlineAudience(e.target.value)}
                  placeholder="e.g., Junior developers with basic JS knowledge"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
            </div>

            <button
              onClick={generateOutline}
              disabled={!outlineTopic.trim() || outlineLoading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-purple-600 text-white text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {outlineLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {outlineLoading ? 'Generating…' : 'Generate Outline'}
            </button>
          </div>

          {/* Outline Result */}
          {outlineResult && (
            <div className="bg-white rounded-xl border border-purple-100 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-slate-900">{outlineResult.title}</h3>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(outlineResult, null, 2))}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs hover:bg-slate-200 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy JSON'}
                </button>
              </div>
              <p className="text-sm text-slate-600">{outlineResult.description}</p>

              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Modules</h4>
                <div className="space-y-2">
                  {outlineResult.modules.map((m, i) => (
                    <div key={i} className="flex gap-3 p-3 bg-slate-50 rounded-lg">
                      <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800">{m.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{m.description}</p>
                        <p className="text-xs text-slate-400 mt-1">~{m.estimatedDuration} min · {m.topics.length} topics</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Prerequisites</h4>
                  <ul className="space-y-1">
                    {outlineResult.prerequisites.map((p, i) => (
                      <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                        <span className="text-purple-400 mt-0.5">•</span>{p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Learning Outcomes</h4>
                  <ul className="space-y-1">
                    {outlineResult.learningOutcomes.map((o, i) => (
                      <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                        <span className="text-emerald-400 mt-0.5">✓</span>{o}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <a
                href={`/courses/create`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors"
              >
                Use This Outline to Create Course →
              </a>
            </div>
          )}
        </div>
      )}

      {/* Quiz Generator */}
      {activeTab === 'quiz' && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle className="w-4 h-4 text-brand-500" />
              <h3 className="font-semibold text-slate-800 text-sm">Generate Quiz Questions</h3>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Topic *</label>
              <input
                value={quizTopic}
                onChange={(e) => setQuizTopic(e.target.value)}
                placeholder="e.g., React Hooks"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Module Content *</label>
              <textarea
                value={quizContent}
                onChange={(e) => setQuizContent(e.target.value)}
                rows={5}
                placeholder="Paste your module content here to generate relevant questions..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Number of Questions</label>
              <input
                type="number"
                min="3"
                max="15"
                value={quizNum}
                onChange={(e) => setQuizNum(parseInt(e.target.value))}
                className="w-32 px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <button
              onClick={generateQuiz}
              disabled={!quizTopic.trim() || !quizContent.trim() || quizLoading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors disabled:opacity-60"
            >
              {quizLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {quizLoading ? 'Generating…' : 'Generate Quiz'}
            </button>
          </div>

          {quizResult && (
            <div className="bg-white rounded-xl border border-brand-100 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-slate-900">{quizResult.questions.length} Questions Generated</h3>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(quizResult, null, 2))}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs hover:bg-slate-200 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy JSON'}
                </button>
              </div>
              <div className="space-y-4">
                {quizResult.questions.map((q, i) => (
                  <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-sm font-medium text-slate-800 mb-3">Q{i + 1}. {q.question}</p>
                    <div className="space-y-1.5 mb-3">
                      {q.options.map((opt, j) => (
                        <div
                          key={j}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${
                            j === q.correctAnswer ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium' : 'text-slate-600'
                          }`}
                        >
                          <span className="text-xs font-semibold text-slate-400">{String.fromCharCode(65 + j)}.</span>
                          {opt}
                          {j === q.correctAnswer && <span className="ml-auto text-xs text-emerald-600">✓ Correct</span>}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-slate-500 italic">{q.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
