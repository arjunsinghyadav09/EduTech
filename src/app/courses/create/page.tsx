'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CourseSchema, CourseInput } from '@/lib/validations';
import { AIGeneratedOutline } from '@/types';
import { Loader2, Plus, Trash2, Brain, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  'Web Development', 'Mobile Development', 'Data Science',
  'Machine Learning', 'DevOps', 'Design', 'Business', 'Marketing', 'Other',
];

export default function CreateCoursePage() {
  const router = useRouter();
  const [serverError, setServerError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiAudience, setAiAudience] = useState('');
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set([0]));

  const { register, control, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<CourseInput>({
      resolver: zodResolver(CourseSchema),
      defaultValues: {
        level: 'beginner',
        status: 'draft',
        price: 0,
        tags: [],
        modules: [{ title: '', description: '', content: '', duration: 30, order: 0 }],
      },
    });

  const { fields, append, remove } = useFieldArray({ control, name: 'modules' });

  const toggleModule = (idx: number) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  const generateWithAI = async () => {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/generate-outline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic,
          level: watch('level') || 'beginner',
          targetAudience: aiAudience || 'beginners',
          numModules: 5,
        }),
      });
      const data = await res.json();
      if (data.success) {
        const outline: AIGeneratedOutline = data.data;
        setValue('title', outline.title);
        setValue('description', outline.description + '\n\nPrerequisites:\n' + outline.prerequisites.join('\n') + '\n\nWhat you\'ll learn:\n' + outline.learningOutcomes.join('\n'));
        setValue('shortDescription', outline.description.slice(0, 190));

        // Set modules
        const newModules = outline.modules.map((m, idx) => ({
          title: m.title,
          description: m.description,
          content: `Topics covered:\n${m.topics.join('\n- ')}`,
          duration: m.estimatedDuration,
          order: idx,
        }));
        setValue('modules', newModules);
        setExpandedModules(new Set(newModules.map((_, i) => i)));
      }
    } catch {
      console.error('AI generation failed');
    } finally {
      setAiLoading(false);
    }
  };

  const onSubmit = async (data: CourseInput) => {
    setServerError('');
    // Fix module orders
    const modules = data.modules.map((m, idx) => ({ ...m, order: idx }));
    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, modules }),
      });
      const result = await res.json();
      if (result.success) {
        router.push('/dashboard/courses');
      } else {
        setServerError(result.error || 'Failed to create course');
      }
    } catch {
      setServerError('Something went wrong');
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-slate-900 mb-1">Create New Course</h1>
        <p className="text-slate-500 text-sm">Build an impactful learning experience</p>
      </div>

      {/* AI Assistant */}
      <div className="bg-gradient-to-br from-purple-50 to-brand-50 rounded-2xl border border-purple-100 p-6 mb-8">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
            <Brain className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">AI Course Generator</h3>
            <p className="text-xs text-slate-500">Describe your topic and get a full curriculum instantly</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <input
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            placeholder="e.g., React.js for beginners"
            className="px-3.5 py-2.5 rounded-lg border border-purple-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
          <input
            value={aiAudience}
            onChange={(e) => setAiAudience(e.target.value)}
            placeholder="Target audience (e.g., junior devs)"
            className="px-3.5 py-2.5 rounded-lg border border-purple-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>
        <button
          type="button"
          onClick={generateWithAI}
          disabled={!aiTopic.trim() || aiLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 text-white text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {aiLoading ? 'Generating…' : 'Generate Outline'}
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {serverError && (
          <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {serverError}
          </div>
        )}

        {/* Basic Info */}
        <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-5">
          <h2 className="font-display font-semibold text-slate-900">Basic Information</h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Course Title *</label>
            <input
              {...register('title')}
              placeholder="e.g., Complete React.js Developer Course 2025"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Short Description * <span className="text-slate-400 font-normal">(shown in cards)</span></label>
            <input
              {...register('shortDescription')}
              placeholder="One compelling sentence about your course..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.shortDescription && <p className="mt-1 text-xs text-red-600">{errors.shortDescription.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Description *</label>
            <textarea
              {...register('description')}
              rows={5}
              placeholder="Describe what students will learn, prerequisites, and learning outcomes..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Category *</label>
              <select
                {...register('category')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
              >
                <option value="">Select…</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Level *</label>
              <select
                {...register('level')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Price (₹)</label>
              <input
                {...register('price', { valueAsNumber: true })}
                type="number"
                min="0"
                placeholder="0 = Free"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
            <select
              {...register('status')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
            >
              <option value="draft">Draft (not visible to students)</option>
              <option value="published">Published (live)</option>
            </select>
          </div>
        </div>

        {/* Modules */}
        <div className="bg-white rounded-xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-slate-900">
              Course Modules
              <span className="text-sm font-normal text-slate-400 ml-2">({fields.length})</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                const idx = fields.length;
                append({ title: '', description: '', content: '', duration: 30, order: idx });
                setExpandedModules((prev) => new Set([...prev, idx]));
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 text-sm font-medium hover:bg-brand-100 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Module
            </button>
          </div>

          {errors.modules?.root && (
            <p className="mb-3 text-xs text-red-600">{errors.modules.root.message}</p>
          )}

          <div className="space-y-3">
            {fields.map((field, idx) => (
              <div key={field.id} className="border border-slate-200 rounded-xl overflow-hidden">
                {/* Module header */}
                <div
                  className="flex items-center gap-3 p-4 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => toggleModule(idx)}
                >
                  <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </div>
                  <span className="flex-1 text-sm font-medium text-slate-700 truncate">
                    {watch(`modules.${idx}.title`) || `Module ${idx + 1}`}
                  </span>
                  <div className="flex items-center gap-2">
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); remove(idx); }}
                        className="p-1 rounded text-red-400 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {expandedModules.has(idx) ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Module fields */}
                {expandedModules.has(idx) && (
                  <div className="p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-600 mb-1.5">Title *</label>
                        <input
                          {...register(`modules.${idx}.title`)}
                          placeholder="Module title"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                        {errors.modules?.[idx]?.title && (
                          <p className="mt-1 text-xs text-red-600">{errors.modules[idx]?.title?.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1.5">Duration (min) *</label>
                        <input
                          {...register(`modules.${idx}.duration`, { valueAsNumber: true })}
                          type="number"
                          min="1"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Description *</label>
                      <input
                        {...register(`modules.${idx}.description`)}
                        placeholder="Brief overview of this module"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Content *</label>
                      <textarea
                        {...register(`modules.${idx}.content`)}
                        rows={4}
                        placeholder="Full module content, topics covered, exercises..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Video URL (optional)</label>
                      <input
                        {...register(`modules.${idx}.videoUrl`)}
                        placeholder="https://youtube.com/..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3 pb-8">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-brand-600 text-white font-medium text-sm hover:bg-brand-700 transition-colors disabled:opacity-60 shadow-sm"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Creating…' : 'Create Course'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2.5 rounded-lg border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
