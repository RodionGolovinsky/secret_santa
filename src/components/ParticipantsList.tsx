'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { Avatar } from './Avatar';

export function ParticipantsList({ names }: { names: string[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      <AnimatePresence>
        {names.map((n, i) => (
          <motion.div
            key={n + i}
            layout
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ delay: i * 0.02 }}
            className="glass p-3 flex items-center gap-3"
          >
            <Avatar name={n} />
            <span className="text-cream-100 truncate">{n}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
