'use client';
import { useEffect, useState } from 'react';
import apiClient from '@/lib/axios';
import { AnimatedPage } from '@/components/AnimatedPage';
import { motion } from 'framer-motion';
import { FolderKanban, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store/authStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Project {
  id: number;
  name: string;
  owner: string;
  command: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    const fetchProjects = async () => {
      try {
        // ВАЖНО: используем 'prijects' как в твоем Django URL
        const response = await apiClient.get<Project[]>('/prijects/');
        setProjects(response.data);
      } catch (error) {
        toast.error('Failed to fetch projects.');
      }
    };
    fetchProjects();
  }, [isAuthenticated, router]);

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <AnimatedPage>
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-bold text-white">Projects</h1>
        <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 rounded-md text-white font-semibold transition-colors"
        >
          <Plus size={18} />
          New Project
        </motion.button>
      </div>
      
      {projects.length === 0 ? (
         <div className="text-center py-20">
            <FolderKanban size={48} className="mx-auto text-slate-500" />
            <h3 className="mt-4 text-xl font-semibold text-slate-300">No Projects Found</h3>
            <p className="text-slate-400">Click &quot;New Project&quot; to create your first one.</p>
         </div>
      ) : (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial="hidden"
          animate="visible"
          transition={{ staggerChildren: 0.05 }}
        >
          {projects.map((project) => (
            <motion.div key={project.id} variants={cardVariants}>
               {/* Этот Link пока никуда не ведет, но он нужен для будущей страницы деталей проекта */}
              <Link href={`/projects/${project.id}`}>
                <div className="bg-slate-800 p-6 rounded-lg shadow-lg h-full hover:bg-slate-700/70 transition-colors cursor-pointer flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">{project.name}</h3>
                    <p className="text-sm text-sky-400 mt-1">{project.command}</p>
                  </div>
                  <p className="text-xs text-slate-400 mt-4">Owner: {project.owner}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatedPage>
  );
}