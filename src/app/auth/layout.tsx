import Link from 'next/link';
import { GraduationCap } from 'lucide-react';
import { AuthProvider } from '@/hooks/useAuth';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-slate-50 flex flex-col">
        <nav className="px-6 py-4">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-slate-900">EduFlow</span>
          </Link>
        </nav>
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          {children}
        </div>
        <footer className="py-4 text-center text-xs text-slate-400">
          © 2025 EduFlow · Built by{' '}
          <a href="https://github.com/arjunsinghyadav09" className="text-brand-600 hover:underline">
            Arjun Singh Yadav
          </a>
        </footer>
      </div>
    </AuthProvider>
  );
}