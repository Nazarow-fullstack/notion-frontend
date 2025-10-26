'use client';
import { useState } from 'react';
import apiClient from '@/lib/axios';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = toast.loading('Creating account...');
    try {
      await apiClient.post('/auth/register/', { username, password });
      toast.success('Account created! Please log in.', { id });
      router.push('/login');
    } catch (error) {
      toast.error('Registration failed. Try another username.', { id });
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
          <h2 className="text-3xl font-bold text-center text-white mb-6">Create Account</h2>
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
          <Button type="submit">Sign Up</Button>
          <p className="text-center mt-4 text-slate-400">
            Already have an account?{' '}
            <Link href="/login" className="text-sky-400 hover:underline">
              Log In
            </Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
}