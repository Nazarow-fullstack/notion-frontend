'use client';
import { useEffect, useState, useMemo } from 'react';
import apiClient from '@/lib/axios';
import { AnimatedPage } from '@/components/AnimatedPage';
import { motion } from 'framer-motion';
import { ClipboardList, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store/authStore';
import { useRouter } from 'next/navigation';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { DndContext, closestCorners, useSensor, useSensors, PointerSensor, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove } from '@dnd-kit/sortable';
import { TaskCard } from '@/components/TaskCard';

type Status = 'new' | 'in_progress' | 'done' | 'overdue';

interface Task {
  id: number;
  title: string;
  status: Status;
  deadline: string;
  command: string;
}

const statusConfig: Record<Status, { label: string; color: string }> = {
  new: { label: 'New', color: 'border-sky-500' },
  in_progress: { label: 'In Progress', color: 'border-amber-500' },
  done: { label: 'Done', color: 'border-emerald-500' },
  overdue: { label: 'Overdue', color: 'border-red-500' },
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [commands, setCommands] = useState<{ id: number; name_comand: string }[]>([]);
  const [users, setUsers] = useState<{ id: number; username: string }[]>([]);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    deadline: '',
    status: 'new' as Status,
    command: '',
    assigned_to: '',
  });
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    const fetchInitialData = async () => {
      try {
        const [tasksRes, commandsRes, usersRes] = await Promise.all([
          apiClient.get<Task[]>('/tasks/'),
          apiClient.get<{ id: number; name_comand: string }[]>('/commands/'),
          apiClient.get<{ id: number; username: string }[]>('/users/'),
        ]);
        setTasks(tasksRes.data);
        setCommands(commandsRes.data);
        setUsers(usersRes.data);
      } catch (error) {
        toast.error('Failed to fetch initial data.');
      }
    };
    fetchInitialData();
  }, [isAuthenticated, router]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const { title, command, deadline } = newTask;
    if (!title.trim() || !command || !deadline) {
      toast.error('Please fill in all required fields.');
      return;
    }
    const id = toast.loading('Creating task...');
    try {
      const response = await apiClient.post<Task>('/tasks/', { ...newTask, deadline: new Date(newTask.deadline).toISOString() });
      setTasks((prev) => [...prev, response.data]);
      toast.success('Task created!', { id });
      setIsModalOpen(false);
      setNewTask({
        title: '',
        description: '',
        deadline: '',
        status: 'new',
        command: '',
        assigned_to: '',
      });
    } catch (error) {
      toast.error('Failed to create task.', { id });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewTask((prev) => ({ ...prev, [name]: value }));
  };

  const groupedTasks = useMemo(() => {
    return tasks.reduce((acc, task) => {
      (acc[task.status] = acc[task.status] || []).push(task);
      return acc;
    }, {} as Record<Status, Task[]>);
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeTask = tasks.find(t => t.id === activeId);
    if (!activeTask) return;

    const overContainer = over.data.current?.sortable.containerId as Status;

    if (activeTask.status !== overContainer) {
      const updatedTask = { ...activeTask, status: overContainer };
      apiClient.patch(`/tasks/${activeTask.id}/`, { status: overContainer }).then(() => {
        toast.success(`Task moved to ${statusConfig[overContainer].label}`);
      }).catch(() => {
        toast.error('Failed to update task status.');
        // Revert UI on failure
        setTasks(tasks);
      });

      setTasks(currentTasks => {
        const newTasks = currentTasks.filter(t => t.id !== activeId);
        newTasks.push(updatedTask);
        return newTasks;
      });
    } else {
        const activeIndex = tasks.findIndex(t => t.id === activeId);
        const overIndex = tasks.findIndex(t => t.id === overId);
        setTasks(arrayMove(tasks, activeIndex, overIndex));
    }
  };

  return (
    <AnimatedPage>
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-4xl font-bold text-white">Tasks</h1>
          <motion.button 
              onClick={() => setIsModalOpen(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-semibold transition-colors"
          >
            <Plus size={18} />
            New Task
          </motion.button>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-20">
              <ClipboardList size={48} className="mx-auto text-slate-500" />
              <h3 className="mt-4 text-xl font-semibold text-slate-300">No Tasks Found</h3>
              <p className="text-slate-400">Get started by creating a new task.</p>
           </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {(Object.keys(statusConfig) as Status[]).map((status) => (
              <div key={status}>
                <h2 className="text-lg font-semibold text-slate-300 mb-4 flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${statusConfig[status].color.replace('border-', 'bg-')}`} />
                  {statusConfig[status].label}
                  <span className="text-sm text-slate-400">{groupedTasks[status]?.length || 0}</span>
                </h2>
                <SortableContext items={groupedTasks[status]?.map(t => t.id) || []}>
                  <div className="space-y-4">
                    {groupedTasks[status]?.map(task => (
                      <TaskCard key={task.id} task={task} />
                    ))}
                  </div>
                </SortableContext>
              </div>
            ))}
          </div>
        )}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Task">
          <form onSubmit={handleCreateTask} className="flex flex-col gap-4">
            <Input name="title" value={newTask.title} onChange={handleInputChange} placeholder="Task title" required />
            <textarea name="description" value={newTask.description} onChange={handleInputChange} placeholder="Description" className="bg-slate-700 text-white p-2 rounded-md" />
            <Input name="deadline" type="datetime-local" value={newTask.deadline} onChange={handleInputChange} required />
            <select name="command" value={newTask.command} onChange={handleInputChange} className="bg-slate-700 text-white p-2 rounded-md" required>
              <option value="">Select Command</option>
              {commands.map(c => <option key={c.id} value={c.id}>{c.name_comand}</option>)}
            </select>
            <select name="assigned_to" value={newTask.assigned_to} onChange={handleInputChange} className="bg-slate-700 text-white p-2 rounded-md">
              <option value="">Assign to (optional)</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.username}</option>)}
            </select>
            <Button type="submit">Create Task</Button>
          </form>
        </Modal>
      </DndContext>
    </AnimatedPage>
  );
}