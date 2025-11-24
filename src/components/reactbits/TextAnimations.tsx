'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface TextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const GradientText = ({ children, className, delay = 0 }: TextProps) => {
  return (
    <motion.span
      initial={{ backgroundPosition: '0% 50%', opacity: 0 }}
      animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'], opacity: 1 }}
      transition={{
        backgroundPosition: { duration: 5, repeat: Infinity, ease: 'linear' },
        opacity: { duration: 0.5, delay }
      }}
      className={cn(
        'bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-500 to-secondary bg-[length:200%_auto]',
        className
      )}
    >
      {children}
    </motion.span>
  );
};

export const FadeIn = ({ children, className, delay = 0 }: TextProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const SlideUp = ({ children, className, delay = 0 }: TextProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', damping: 20, stiffness: 100, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const BlurReveal = ({ children, className, delay = 0 }: TextProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, filter: 'blur(0px)' }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
