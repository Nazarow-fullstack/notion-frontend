'use client';
import { useEffect, useState } from 'react';
import apiClient from '@/lib/axios';
import { AnimatedPage } from '@/components/AnimatedPage';
import { motion } from 'framer-motion';
import { Plus, Users } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store/authStore';
import { useRouter } from 'next/navigation';


interface Command {
  id: number;
  name_comand: string;
}

export default function CommandsPage() {
  const [commands, setCommands] = useState<Command[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCommandName, setNewCommandName] = useState('');
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    const fetchCommands = async () => {
      try {
        const response = await apiClient.get<Command[]>('/commands/');
        setCommands(response.data);
      } catch (error) {
        toast.error('Failed to fetch commands.');
      }
    };

    fetchCommands();
  }, [isAuthenticated, router]);

  const handleCreateCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommandName.trim()) {
      toast.error('Command name cannot be empty.');
      return;
    }
    const id = toast.loading('Creating command...');
    try {
      const response = await apiClient.post<Command>('/commands/', { name_comand: newCommandName });
      setCommands((prev) => [...prev, response.data]);
      toast.success('Command created!', { id });
      setIsModalOpen(false);
      setNewCommandName('');
    } catch (error) {
      toast.error('Failed to create command.', { id });
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <AnimatedPage>
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-bold text-white">Commands</h1>
        <motion.button 
            onClick={() => setIsModalOpen(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 rounded-md text-white font-semibold transition-colors"
        >
          <Plus size={18} />
          New Command
        </motion.button>
      </div>
      
      {commands.length === 0 ? (
        <div className="text-center py-20">
          <Users size={48} className="mx-auto text-slate-500" />
          <h3 className="mt-4 text-xl font-semibold text-slate-300">No Commands Found</h3>
          <p className="text-slate-400">Click &quot;New Command&quot; to create your first one.</p>
        </div>
      ) : (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial="hidden"
          animate="visible"
          transition={{ staggerChildren: 0.05 }}
        >
          {commands.map((command) => (
            <motion.div
              key={command.id}
              variants={cardVariants}
              className="bg-slate-800 p-6 rounded-lg shadow-lg hover:bg-slate-700/70 transition-colors cursor-pointer"
            >
              <h3 className="text-xl font-bold text-white">{command.name_comand}</h3>
            </motion.div>
          ))}
        </motion.div>
      )}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Command">
        <form onSubmit={handleCreateCommand} className="flex flex-col gap-4">
          <Input
            type="text"
            value={newCommandName}
            onChange={(e) => setNewCommandName(e.target.value)}
            placeholder="Enter command name"
            autoFocus
          />
          <Button type="submit">Create Command</Button>
        </form>
      </Modal>
    </AnimatedPage>
  );
}