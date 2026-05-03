import { redirect } from 'next/navigation';
import { getAuthUser } from '@/lib/auth';
import { AuthProvider } from '@/hooks/useAuth';
import Sidebar from '@/components/layout/Sidebar';
import DashboardHeader from '@/components/layout/DashboardHeader';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect('/auth/login?redirect=/dashboard');

  return (
    <AuthProvider>
      <div className="flex h-screen bg-slate-50 overflow-hidden">
        <Sidebar user={user} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <DashboardHeader user={user} />
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AuthProvider>
  );
}
