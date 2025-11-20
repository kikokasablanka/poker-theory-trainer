import { ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import MobileHeader from './MobileHeader';
import MobileNav from './MobileNav';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { profile } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 pb-20 safe-area-inset-bottom">
      {/* Mobile Header */}
      <MobileHeader />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-4 max-w-6xl">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      {profile && <MobileNav />}
    </div>
  );
}
