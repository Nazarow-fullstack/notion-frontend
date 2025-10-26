'use client';
import { motion } from 'framer-motion';
import React from 'react';

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  return (
    <div className="relative">
      <motion.input
        ref={ref}
        className="w-full p-3 bg-slate-800 border-2 border-slate-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:border-sky-500 transition-colors"
        {...props}
      />
    </div>
  );
});

Input.displayName = 'Input';