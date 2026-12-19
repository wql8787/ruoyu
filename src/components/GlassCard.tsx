import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

export const bentoItemVariants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 280,
      damping: 26,
      mass: 0.8,
    },
  },
};

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  variant?: 'light' | 'dark';
  allowOverflow?: boolean;
  className?: string;
}

export function GlassCard({
  children,
  variant = 'light',
  allowOverflow = false,
  className = '',
  ...rest
}: GlassCardProps) {
  const baseGlass =
    variant === 'dark' ? 'liquid-glass-dark text-white' : 'liquid-glass-card';

  return (
    <motion.div
      variants={bentoItemVariants}
      className={`bento-card relative rounded-[26px] ${allowOverflow ? 'overflow-visible' : 'overflow-hidden'} ${baseGlass} ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
