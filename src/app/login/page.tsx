'use client';
import { useState } from 'react';
import { useAuthStore } from '../../lib/store/authStore'; // Corrected Path
import apiClient from '@/lib/axios';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { Input } from '@/components/ui/Input'; // Corrected Path
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { setTokens } = useAuthStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = toast.loading('Logging in...');
    try {
      const response = await apiClient.post('/auth/login/', { username, password });
      setTokens(response.data.access, response.data.refresh);
      toast.success('Welcome back!', { id });
      router.push('/');
    } catch (error) {
      toast.error('Login failed. Check your credentials.', { id });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-8 rounded-lg shadow-2xl"
        >
          <h2 className="text-3xl font-bold text-center text-white mb-6">Login</h2>
          <Input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
          />
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
          />
          <Button type="submit">Log In</Button>
          <p className="text-center mt-4 text-slate-400">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-sky-400 hover:underline">
              Register
            </Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
}