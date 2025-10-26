'use client';
import { useAuthStore } from '@/lib/store/authStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { AnimatedPage } from '@/components/AnimatedPage';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Users, FolderKanban, ClipboardList } from 'lucide-react';

export default function Dashboard() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);
  
  if (!isAuthenticated) {
    return null; 
  }

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1 },
  };
  
  const dashboardItems = [
      { title: 'Commands', icon: Users, href: '/commands', color: 'bg-sky-500' },
      { title: 'Projects', icon: FolderKanban, href: '/prijects', color: 'bg-teal-500' },
      { title: 'Tasks', icon: ClipboardList, href: '/tasks', color: 'bg-indigo-500' },
  ];

  return (
    <AnimatedPage>
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-2">Welcome! Here is a quick overview of your workspace.</p>
      </div>
      
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        initial="hidden"
        animate="visible"
        transition={{ staggerChildren: 0.1 }}
      >
        {dashboardItems.map(item => (
            <motion.div key={item.title} variants={cardVariants}>
              <Link href={item.href}>
                <div className="p-6 bg-slate-800 rounded-lg shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 h-full flex flex-col justify-between">
                    <div>
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${item.color}`}>
                            <item.icon size={24} className="text-white"/>
                        </div>
                        <h3 className="text-2xl font-bold text-white mt-4">{item.title}</h3>
                    </div>
                    <p className="text-slate-400 mt-2">Manage your {item.title.toLowerCase()}.</p>
                </div>
              </Link>
            </motion.div>
        ))}
      </motion.div>
    </AnimatedPage>
  );
}