'use client';

import { usePathname } from 'next/navigation';
import Sidebar from '@/components/sidebar';
import { ProtectedRoute } from '@/components/protected-route';

export function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <ProtectedRoute>
      <Sidebar />
      <div className="ml-20">{children}</div>
    </ProtectedRoute>
  );
}
