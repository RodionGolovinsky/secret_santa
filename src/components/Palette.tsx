'use client';
import { motion } from 'framer-motion';
import { metallicGradient } from '@/lib/colors';

export type PaletteColor = {
  id: string;
  name: string;
  hex: string;
  metallic?: string | null;
};

export function Palette({ colors }: { colors: PaletteColor[] }) {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-3">
      {colors.map((c, i) => {
        const bg =
          c.metallic === 'gold'
            ? metallicGradient('gold')
            : c.metallic === 'silver'
            ? metallicGradient('silver')
            : c.hex;
        return (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            whileHover={{ y: -4, scale: 1.04 }}
            className="relative aspect-square rounded-2xl border border-white/10 overflow-hidden group cursor-default"
            style={{ background: bg }}
          >
            <div className="absolute inset-0 flex items-end p-2">
              <span
                className="text-[10px] font-medium px-2 py-0.5 rounded-full backdrop-blur bg-black/35 text-white opacity-0 group-hover:opacity-100 transition"
                style={{ color: '#fff' }}
              >
                {c.name}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
