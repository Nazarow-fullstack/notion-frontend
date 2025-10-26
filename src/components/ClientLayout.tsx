'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Toaster } from 'react-hot-toast';
import { Header } from '@/components/Header';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    const handleAuthError = () => {
      router.push('/login');
    };

    window.addEventListener('auth-error', handleAuthError);

    return () => {
      window.removeEventListener('auth-error', handleAuthError);
    };
  }, [router]);

  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          className: '',
          style: {
            background: '#1e293b',
            color: '#e2e8f0',
          },
        }}
      />
      <Header />
      <div className="container mx-auto px-6 py-8">
        {children}
      </div>
    </>
  );
}
