'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  ClipboardList,
  PlusCircle,
  GraduationCap,
  TrendingUp,
  Brain,
  Settings,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { AuthUser } from '@/types';
import { cn, getInitials } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface SidebarProps {
  user: AuthUser;
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuth();

  const studentNav = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/my-courses', label: 'My Courses', icon: BookOpen },
    { href: '/dashboard/assignments', label: 'Assignments', icon: ClipboardList },
    { href: '/courses', label: 'Explore Courses', icon: TrendingUp },
  ];

  const educatorNav = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/courses', label: 'My Courses', icon: BookOpen },
    { href: '/dashboard/students', label: 'Students', icon: Users },
    { href: '/dashboard/assignments', label: 'Assignments', icon: ClipboardList },
    { href: '/courses/create', label: 'Create Course', icon: PlusCircle },
    { href: '/dashboard/ai-tools', label: 'AI Tools', icon: Brain },
  ];

  const navItems = user.role === 'educator' ? educatorNav : studentNav;

  return (
    <aside className="hidden lg:flex w-64 flex-col bg-white border-r border-slate-100 h-full">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-slate-100">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-display font-bold text-lg text-slate-900">EduFlow</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          {user.role === 'educator' ? 'Educator' : 'Learning'} Hub
        </p>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'nav-item',
                isActive && 'nav-item-active'
              )}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-slate-100 p-3 space-y-1">
        <Link href="/dashboard/profile" className={cn('nav-item', pathname === '/dashboard/profile' && 'nav-item-active')}>
          <Settings className="w-4 h-4 flex-shrink-0" />
          Profile & Settings
        </Link>
        <button onClick={logout} className="nav-item w-full text-left text-red-500 hover:text-red-600 hover:bg-red-50">
          <LogOut className="w-4 h-4 flex-shrink-0" />
          Sign Out
        </button>
        {/* User info */}
        <div className="flex items-center gap-3 px-3 py-2 mt-2">
          <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-xs flex-shrink-0">
            {user.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
            ) : (
              getInitials(user.name)
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{user.name}</p>
            <p className="text-xs text-slate-500 capitalize">{user.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
