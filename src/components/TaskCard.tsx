'use client';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Clock } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  status: 'new' | 'in_progress' | 'done' | 'overdue';
  deadline: string;
  command: string;
}

const statusConfig: Record<Task['status'], { label: string; color: string }> = {
  new: { label: 'New', color: 'border-sky-500' },
  in_progress: { label: 'In Progress', color: 'border-amber-500' },
  done: { label: 'Done', color: 'border-emerald-500' },
  overdue: { label: 'Overdue', color: 'border-red-500' },
};

export const TaskCard = ({ task }: { task: Task }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <motion.div
        variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
        layout
      >
        <Link href={`/tasks/${task.id}`}>
          <div className={`bg-slate-800 p-4 rounded-lg shadow-md border-l-4 ${statusConfig[task.status].color} hover:bg-slate-700/70 cursor-pointer transition-colors`}>
            <h4 className="font-bold text-white">{task.title}</h4>
            <p className="text-sm text-slate-400">{task.command}</p>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
              <Clock size={12} />
              <span>{new Date(task.deadline).toLocaleDateString()}</span>
            </div>
          </div>
        </Link>
      </motion.div>
    </div>
  );
};
