import React from 'react';
import { motion } from 'framer-motion';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading,
  fullWidth,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const base = 'uppercase tracking-widest font-sans font-bold transition-all duration-300 inline-flex items-center justify-center gap-2';

  const variants = {
    primary: 'bg-walnut text-ivory hover:bg-accent hover:text-walnut shadow-md',
    secondary: 'bg-accent text-walnut hover:bg-walnut hover:text-ivory shadow-md',
    outline: 'border border-accent text-accent hover:bg-accent hover:text-walnut',
    ghost: 'text-gray-500 hover:text-accent hover:bg-gray-100',
  };

  const sizes = {
    sm: 'text-[10px] px-4 py-2',
    md: 'text-xs px-6 py-3',
    lg: 'text-sm px-8 py-4',
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      disabled={disabled || loading}
      {...(props as any)}
    >
      {loading && <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />}
      {children}
    </motion.button>
  );
}
