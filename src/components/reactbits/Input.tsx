'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const AnimatedInput = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, ...props }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false);

    return (
      <div className="relative w-full">
        {label && (
          <motion.label
            animate={{
              y: isFocused || props.value ? -24 : 0,
              scale: isFocused || props.value ? 0.85 : 1,
              color: isFocused ? 'var(--primary)' : 'var(--muted-foreground)',
            }}
            className="absolute left-3 top-2.5 z-10 origin-left text-sm cursor-text pointer-events-none"
          >
            {label}
          </motion.label>
        )}
        <motion.div
          animate={{
            borderColor: error ? 'var(--destructive)' : isFocused ? 'var(--primary)' : 'var(--border)',
            boxShadow: isFocused ? '0 0 0 2px var(--ring)' : 'none',
          }}
          className="rounded-md border bg-transparent"
        >
          <input
            type={type}
            className={cn(
              'flex h-10 w-full rounded-md bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-transparent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
              className
            )}
            ref={ref}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            {...props}
          />
        </motion.div>
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-1 text-xs text-destructive"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }
);
AnimatedInput.displayName = 'AnimatedInput';
