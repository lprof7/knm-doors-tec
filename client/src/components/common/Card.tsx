import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

interface CardProps {
  children: React.ReactNode;
  to?: string;
  className?: string;
  onClick?: () => void;
}

export default function Card({ children, to, className = '', onClick }: CardProps) {
  const base = 'bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden';

  if (to) {
    return (
      <motion.div
        whileHover={{ scale: 1.02, boxShadow: '0 8px 32px rgba(196,154,60,0.25)' }}
        className={`${base} ${className}`}
      >
        <Link to={to} className="block w-full h-full">
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: onClick ? 1.02 : 1 }}
      onClick={onClick}
      className={`${base} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
}
