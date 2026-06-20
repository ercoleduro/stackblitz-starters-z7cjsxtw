'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || loading) return;

    // Allow auth pages without login
    const authPages = ['/auth/login', '/auth/register', '/auth/reset-password'];
    const isAuthPage = authPages.some(page => pathname?.startsWith(page));

    if (!user && !isAuthPage) {
      router.push('/auth/login');
    }
  }, [user, loading, router, pathname, mounted]);

  // Show loading spinner while checking auth
  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--background)' }}>
        <div className="text-center">
          <span className="text-5xl animate-bounce block mb-4">🍞</span>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Caricamento...</p>
        </div>
      </div>
    );
  }

  // Allow access to auth pages or if user is logged in
  const authPages = ['/auth/login', '/auth/register', '/auth/reset-password'];
  const isAuthPage = authPages.some(page => pathname?.startsWith(page));

  if (!user && !isAuthPage) {
    return null; // Will redirect
  }

  return <>{children}</>;
}
