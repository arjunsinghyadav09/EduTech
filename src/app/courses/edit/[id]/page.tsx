'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CourseSchema, CourseInput } from '@/lib/validations';
import { Loader2, Plus, Trash2, ChevronDown, ChevronUp, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const CATEGORIES = [
  'Web Development', 'Mobile Development', 'Data Science',
  'Machine Learning', 'DevOps', 'Design', 'Business', 'Marketing', 'Other',
];

export default function EditCoursePage() {
  const router = useRouter();
  const params = useParams();
  const courseId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState('');
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set([0]));

  const { register, control, handleSubmit, reset, watch, formState: { errors, isSubmitting } } =
    useForm<CourseInput>({ resolver: zodResolver(CourseSchema) });

  const { fields, append, remove } = useFieldArray({ control, name: 'modules' });

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await fetch(`/api/courses/${courseId}`);
        const data = await res.json();
        if (data.success) {
          const c = data.data;
          reset({
            title: c.title,
            description: c.description,
            shortDescription: c.shortDescription,
            category: c.category,
            level: c.level,
            status: c.status,
            price: c.price,
            tags: c.tags,
            thumbnail: c.thumbnail || '',
            modules: c.modules.sort((a: { order: number }, b: { order: number }) => a.order - b.order),
          });
          setExpandedModules(new Set(c.modules.map((_: unknown, i: number) => i)));
        }
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [courseId, reset]);

  const toggleModule = (idx: number) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  const onSubmit = async (data: CourseInput) => {
    setServerError('');
    const modules = data.modules.map((m, idx) => ({ ...m, order: idx }));
    const res = await fetch(`/api/courses/${courseId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, modules }),
    });
    const result = await res.json();
    if (result.success) {
      router.push('/dashboard/courses');
    } else {
      setServerError(result.error || 'Update failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/dashboard/courses" className="p-2 rounded-lg hover:bg-slate-100 transition-colors">
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Edit Course</h1>
          <p className="text-slate-500 text-sm">Update your course content and settings</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {serverError && (
          <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{serverError}</div>
        )}

        {/* Basic Info */}
        <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-5">
          <h2 className="font-display font-semibold text-slate-900">Basic Information</h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Course Title *</label>
            <input {...register('title')} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Short Description *</label>
            <input {...register('shortDescription')} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            {errors.shortDescription && <p className="mt-1 text-xs text-red-600">{errors.shortDescription.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Description *</label>
            <textarea {...register('description')} rows={5} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Category *</label>
              <select {...register('category')} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Level *</label>
              <select {...register('level')} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Price (₹)</label>
              <input {...register('price', { valueAsNumber: true })} type="number" min="0" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
            <select {...register('status')} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Modules */}
        <div className="bg-white rounded-xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-slate-900">
              Modules <span className="text-sm font-normal text-slate-400 ml-1">({fields.length})</span>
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

          <div className="space-y-3">
            {fields.map((field, idx) => (
              <div key={field.id} className="border border-slate-200 rounded-xl overflow-hidden">
                <div
                  className="flex items-center gap-3 p-4 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => toggleModule(idx)}
                >
                  <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold flex items-center justify-center flex-shrink-0">{idx + 1}</div>
                  <span className="flex-1 text-sm font-medium text-slate-700 truncate">{watch(`modules.${idx}.title`) || `Module ${idx + 1}`}</span>
                  <div className="flex items-center gap-2">
                    {fields.length > 1 && (
                      <button type="button" onClick={(e) => { e.stopPropagation(); remove(idx); }} className="p-1 rounded text-red-400 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {expandedModules.has(idx) ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>

                {expandedModules.has(idx) && (
                  <div className="p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-600 mb-1.5">Title *</label>
                        <input {...register(`modules.${idx}.title`)} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1.5">Duration (min)</label>
                        <input {...register(`modules.${idx}.duration`, { valueAsNumber: true })} type="number" min="1" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Description *</label>
                      <input {...register(`modules.${idx}.description`)} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Content *</label>
                      <textarea {...register(`modules.${idx}.content`)} rows={4} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1.5">Video URL</label>
                      <input {...register(`modules.${idx}.videoUrl`)} placeholder="https://..." className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 pb-8">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-brand-600 text-white font-medium text-sm hover:bg-brand-700 transition-colors disabled:opacity-60 shadow-sm"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Saving…' : 'Save Changes'}
          </button>
          <Link href="/dashboard/courses" className="px-6 py-2.5 rounded-lg border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
