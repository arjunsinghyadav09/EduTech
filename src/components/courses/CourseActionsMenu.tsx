'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MoreHorizontal, Globe, Archive, Loader2 } from 'lucide-react';

interface CourseActionsMenuProps {
  courseId: string;
  currentStatus: string;
}

export default function CourseActionsMenu({ courseId, currentStatus }: CourseActionsMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const updateStatus = async (status: string) => {
    setLoading(true);
    setOpen(false);
    try {
      await fetch(`/api/courses/${courseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MoreHorizontal className="w-4 h-4" />}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-8 z-20 w-44 bg-white rounded-xl border border-slate-200 shadow-lg py-1">
            {currentStatus !== 'published' && (
              <button
                onClick={() => updateStatus('published')}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" /> Publish
              </button>
            )}
            {currentStatus !== 'draft' && (
              <button
                onClick={() => updateStatus('draft')}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-amber-700 hover:bg-amber-50 transition-colors"
              >
                <Archive className="w-3.5 h-3.5" /> Set as Draft
              </button>
            )}
            {currentStatus !== 'archived' && (
              <button
                onClick={() => updateStatus('archived')}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <Archive className="w-3.5 h-3.5" /> Archive
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
