'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Search, Menu, X, GraduationCap, LayoutDashboard, BookOpen, ClipboardList, TrendingUp, PlusCircle, Brain, Users } from 'lucide-react';
import { AuthUser } from '@/types';
import { cn, getInitials } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface DashboardHeaderProps {
  user: AuthUser;
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/my-courses': 'My Courses',
  '/dashboard/courses': 'My Courses',
  '/dashboard/assignments': 'Assignments',
  '/dashboard/students': 'Students',
  '/dashboard/ai-tools': 'AI Tools',
  '/dashboard/profile': 'Profile & Settings',
  '/courses': 'Explore Courses',
  '/courses/create': 'Create Course',
};

export default function DashboardHeader({ user }: DashboardHeaderProps) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const title = pageTitles[pathname] || 'EduFlow';

  const navItems = user.role === 'educator'
    ? [
        { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
        { href: '/dashboard/courses', label: 'My Courses', icon: BookOpen },
        { href: '/dashboard/students', label: 'Students', icon: Users },
        { href: '/dashboard/assignments', label: 'Assignments', icon: ClipboardList },
        { href: '/courses/create', label: 'Create Course', icon: PlusCircle },
        { href: '/dashboard/ai-tools', label: 'AI Tools', icon: Brain },
      ]
    : [
        { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
        { href: '/dashboard/my-courses', label: 'My Courses', icon: BookOpen },
        { href: '/dashboard/assignments', label: 'Assignments', icon: ClipboardList },
        { href: '/courses', label: 'Explore', icon: TrendingUp },
      ];

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 sm:px-6 flex-shrink-0">
        {/* Left: Mobile menu + title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-5 h-5 text-slate-600" />
          </button>
          <h1 className="font-display font-semibold text-lg text-slate-900">{title}</h1>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2">
          <Link href="/courses" className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors text-sm text-slate-600">
            <Search className="w-4 h-4" />
            <span className="hidden md:inline">Search courses…</span>
          </Link>
          <button className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors">
            <Bell className="w-5 h-5 text-slate-600" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-brand-500" />
          </button>
          <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-xs ml-1">
            {getInitials(user.name)}
          </div>
        </div>
      </header>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 bg-white h-full shadow-xl flex flex-col">
            <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                  <GraduationCap className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-display font-bold text-lg text-slate-900">EduFlow</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn('nav-item', isActive && 'nav-item-active')}
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-slate-100 p-4">
              <button onClick={logout} className="w-full text-sm text-red-500 text-left px-3 py-2 hover:bg-red-50 rounded-lg transition-colors">
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
