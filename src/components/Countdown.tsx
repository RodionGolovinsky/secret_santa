'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type Props = { target: string | Date; label?: string; compact?: boolean };

function diff(target: Date) {
  const ms = Math.max(0, target.getTime() - Date.now());
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return { d, h, m, s, done: ms === 0 };
}

export function Countdown({ target, label, compact }: Props) {
  const t = new Date(target);
  const [state, setState] = useState(() => diff(t));
  useEffect(() => {
    const id = setInterval(() => setState(diff(t)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (state.done) {
    return (
      <div className="text-gold-400 font-display text-2xl">
        {label ? `${label}: ` : ''}время пришло
      </div>
    );
  }

  const parts: [string, number][] = [
    ['дней', state.d],
    ['часов', state.h],
    ['минут', state.m],
    ['секунд', state.s],
  ];

  return (
    <div className={compact ? 'flex gap-3' : 'flex flex-wrap gap-4'}>
      {parts.map(([k, v]) => (
        <div key={k} className="glass px-4 py-3 text-center min-w-[72px]">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={v}
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 8, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-2xl md:text-3xl font-display text-cream-50 tabular-nums"
            >
              {String(v).padStart(2, '0')}
            </motion.div>
          </AnimatePresence>
          <div className="text-[10px] uppercase tracking-widest text-cream-200/50 mt-1">{k}</div>
        </div>
      ))}
    </div>
  );
}
