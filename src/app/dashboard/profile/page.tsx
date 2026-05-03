'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UpdateProfileSchema } from '@/lib/validations';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, User, Mail, FileText, Camera, Check } from 'lucide-react';
import { z } from 'zod';

type ProfileInput = z.infer<typeof UpdateProfileSchema>;

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const [success, setSuccess] = useState('');
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<ProfileInput>({
      resolver: zodResolver(UpdateProfileSchema),
      defaultValues: {
        name: user?.name || '',
        bio: '',
        avatar: user?.avatar || '',
      },
    });

  const onSubmit = async (data: ProfileInput) => {
    setServerError('');
    setSuccess('');
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (result.success) {
      setSuccess('Profile updated successfully');
      await refresh();
    } else {
      setServerError(result.error || 'Update failed');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">Profile & Settings</h2>
        <p className="text-slate-500 text-sm mt-1">Manage your account information</p>
      </div>

      {/* Avatar section */}
      <div className="bg-white rounded-xl border border-slate-100 p-6">
        <h3 className="font-semibold text-slate-800 mb-5 text-sm">Profile Picture</h3>
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-2xl">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-full object-cover" />
              ) : (
                user.name[0].toUpperCase()
              )}
            </div>
            <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center shadow-md hover:bg-brand-700 transition-colors">
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-800">{user.name}</p>
            <p className="text-xs text-slate-500 mt-0.5 capitalize">{user.role} · {user.email}</p>
            <span className={`mt-2 inline-flex badge text-xs font-medium ${user.role === 'educator' ? 'bg-purple-100 text-purple-700' : 'bg-brand-100 text-brand-700'}`}>
              {user.role}
            </span>
          </div>
        </div>
      </div>

      {/* Profile form */}
      <div className="bg-white rounded-xl border border-slate-100 p-6">
        <h3 className="font-semibold text-slate-800 mb-5 text-sm">Personal Information</h3>

        {success && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
            <Check className="w-4 h-4" /> {success}
          </div>
        )}
        {serverError && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400" /> Full Name
            </label>
            <input
              {...register('name')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-2">
              <Mail className="w-4 h-4 text-slate-400" /> Email Address
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-slate-50 text-slate-400 cursor-not-allowed"
            />
            <p className="mt-1 text-xs text-slate-400">Email cannot be changed</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-400" /> Bio
            </label>
            <textarea
              {...register('bio')}
              rows={3}
              placeholder="Tell students about yourself..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
            {errors.bio && <p className="mt-1 text-xs text-red-600">{errors.bio.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Avatar URL</label>
            <input
              {...register('avatar')}
              type="url"
              placeholder="https://your-avatar-url.com/photo.jpg"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.avatar && <p className="mt-1 text-xs text-red-600">{errors.avatar.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-600 text-white font-medium text-sm hover:bg-brand-700 transition-colors disabled:opacity-60 shadow-sm"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Account info */}
      <div className="bg-white rounded-xl border border-slate-100 p-6">
        <h3 className="font-semibold text-slate-800 mb-4 text-sm">Account Details</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-slate-50">
            <span className="text-slate-500">Account Type</span>
            <span className="font-medium text-slate-800 capitalize">{user.role}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-50">
            <span className="text-slate-500">User ID</span>
            <span className="font-mono text-xs text-slate-500">{user.id.slice(-8).toUpperCase()}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-slate-500">Status</span>
            <span className="badge bg-emerald-100 text-emerald-700 text-xs">Active</span>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div className="bg-white rounded-xl border border-red-100 p-6">
        <h3 className="font-semibold text-red-700 mb-2 text-sm">Danger Zone</h3>
        <p className="text-xs text-slate-500 mb-4">Permanently delete your account and all associated data.</p>
        <button className="px-4 py-2 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors">
          Delete Account
        </button>
      </div>
    </div>
  );
}
