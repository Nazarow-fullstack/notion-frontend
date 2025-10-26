'use client';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store/authStore';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { LayoutDashboard, LogOut, ClipboardList, FolderKanban, Users } from 'lucide-react';
import apiClient from '@/lib/axios';

export const Header = () => {
  const { isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  const { refreshToken } = useAuthStore.getState();

  const handleLogout = async () => {
    try {
      await apiClient.post('/auth/logout/', { refresh: refreshToken });
    } catch (error) {
      console.error('Failed to logout from server', error);
    } finally {
      logout();
      router.push('/login');
    }
  };

  if (!isAuthenticated || pathname === '/login' || pathname === '/register') {
    return null;
  }

  const navItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/commands', label: 'Commands', icon: Users },
    { href: '/prijects', label: 'Projects', icon: FolderKanban },
    { href: '/tasks', label: 'Tasks', icon: ClipboardList },
  ];

  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 bg-slate-900/50 backdrop-blur-sm"
    >
      <nav className="container mx-auto flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <Link href="/" className="text-2xl font-bold text-white">
            TaskManager
          </Link>
        </div>
        <div className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={`relative font-medium text-slate-300 hover:text-white transition-colors ${pathname === item.href ? 'text-white' : ''}`}>
              {item.label}
              {pathname === item.href && (
                <motion.div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-sky-500" layoutId="underline" />
              )}
            </Link>
          ))}
        </div>
        <motion.button
          onClick={handleLogout}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-red-600/20 rounded-md text-slate-300 hover:text-red-400 font-semibold transition-colors"
        >
          <LogOut size={18} />
          Logout
        </motion.button>
      </nav>
    </motion.header>
  );
};