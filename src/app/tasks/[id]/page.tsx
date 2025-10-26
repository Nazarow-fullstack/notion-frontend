'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import apiClient from '@/lib/axios';
import { AnimatedPage } from '@/components/AnimatedPage';
import toast from 'react-hot-toast';
import { MessageSquare, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  deadline: string;
  command: string;
  assigned_to: string;
}

interface Comment {
  id: number;
  content: string;
  author: string;
  task: number;
  created_at: string;
}

export default function TaskDetailPage() {
  const params = useParams();
  const { id } = params;
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        const [taskRes, commentsRes] = await Promise.all([
          apiClient.get(`/tasks/${id}/`),
          apiClient.get('/comments/'),
        ]);
        setTask(taskRes.data);
        const filteredComments = commentsRes.data.filter((c: Comment) => c.task === parseInt(id as string));
        setComments(filteredComments);
      } catch (error) {
        toast.error('Failed to fetch task details.');
      }
    };

    fetchData();
  }, [id]);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const idToast = toast.loading('Posting comment...');
    try {
      const response = await apiClient.post('/comments/', {
        content: newComment,
        task: id,
      });
      setComments((prev) => [...prev, response.data]);
      setNewComment('');
      toast.success('Comment posted!', { id: idToast });
    } catch (error) {
      toast.error('Failed to post comment.', { id: idToast });
    }
  };

  if (!task) {
    return <div className="text-center py-20">Loading...</div>;
  }

  return (
    <AnimatedPage>
      <div className="bg-slate-800 p-8 rounded-lg shadow-2xl">
        <h1 className="text-4xl font-bold text-white mb-2">{task.title}</h1>
        <p className="text-sky-400 mb-4">Command: {task.command}</p>
        <div className="flex gap-4 mb-6 text-slate-400">
          <span>Status: <span className="font-semibold text-amber-400">{task.status}</span></span>
          <span>Deadline: <span className="font-semibold text-red-400">{new Date(task.deadline).toLocaleString()}</span></span>
          <span>Assigned to: <span className="font-semibold text-emerald-400">{task.assigned_to || 'Unassigned'}</span></span>
        </div>
        <p className="text-slate-300 whitespace-pre-wrap">{task.description}</p>
      </div>

      <div className="mt-10">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <MessageSquare size={24} /> Comments
        </h2>
        <div className="space-y-4 mb-6">
          {comments.map((comment) => (
            <motion.div 
              key={comment.id} 
              className="bg-slate-800/50 p-4 rounded-lg"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <p className="text-slate-300">{comment.content}</p>
              <p className="text-xs text-slate-500 mt-2">By {comment.author} on {new Date(comment.created_at).toLocaleDateString()}</p>
            </motion.div>
          ))}
        </div>

        <form onSubmit={handleCommentSubmit} className="flex gap-4 items-center">
          <Input
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="flex-grow"
          />
          <Button type="submit" variant="ghost" size="icon">
            <Send />
          </Button>
        </form>
      </div>
    </AnimatedPage>
  );
}
