import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import { Sidebar } from '@/components/sidebar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 md:flex-row print:block print:bg-white">
      <Sidebar
        role={session.role}
        name={session.name}
      />

      <main className="min-w-0 flex-1 p-6 md:p-10 print:p-0">
        {children}
      </main>
    </div>
  );
}
