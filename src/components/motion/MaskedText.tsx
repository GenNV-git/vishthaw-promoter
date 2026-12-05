'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { MOTION_GLOBAL } from './motion-tokens';

/**
 * Heading that rises word by word out of a mask (MOTION-GLOBAL heading
 * timing). Words from `accentFrom` onwards are set in gold italic.
 * Screen readers get the plain sentence once.
 */
export function MaskedText({
  text,
  as: Tag = 'h2',
  className,
  accentFrom,
  accentClassName = 'font-normal italic text-brand-600',
  delay = 0,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  accentFrom?: number;
  accentClassName?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const words = text.split(' ');

  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden
        className="block"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.6 }}
        variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: delay } } }}
      >
        {words.map((w, i) => (
          <span key={i}>
            <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
              <motion.span
                className={cn('inline-block', accentFrom !== undefined && i >= accentFrom && accentClassName)}
                variants={{
                  hidden: reduce ? { opacity: 0 } : { y: '108%' },
                  show: {
                    y: 0,
                    opacity: 1,
                    transition: { duration: MOTION_GLOBAL.heading, ease: MOTION_GLOBAL.ease },
                  },
                }}
              >
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

/** Body copy that fades up after the heading. */
export function FadeIn({
  children,
  className,
  delay = 0.35,
  as = 'p',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: 'p' | 'div';
}) {
  const reduce = useReducedMotion();
  const Cmp = as === 'p' ? motion.p : motion.div;
  return (
    <Cmp
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.7, ease: MOTION_GLOBAL.ease, delay }}
    >
      {children}
    </Cmp>
  );
}
