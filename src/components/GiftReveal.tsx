'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { metallicGradient } from '@/lib/colors';

export type RevealData = {
  recipientName: string;
  wishes: string;
  avoid: string;
  color: { name: string; hex: string; metallic?: string | null } | null;
  budget: string | null;
  currency: string;
  giftDate: string;
};

export function GiftReveal({ data, onReveal }: { data: RevealData; onReveal?: () => void }) {
  const [stage, setStage] = useState<'closed' | 'opening' | 'name' | 'color' | 'done'>('closed');

  const boom = useCallback((color?: string) => {
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.4 },
      colors: color ? [color, '#f4ecd6', '#d4af37'] : ['#f4ecd6', '#d4af37', '#7a1a2d'],
    });
  }, []);

  function play() {
    onReveal?.();
    setStage('opening');
    setTimeout(() => {
      setStage('name');
      boom(data.color?.hex);
    }, 1200);
    if (data.color) {
      setTimeout(() => setStage('color'), 2400);
      setTimeout(() => {
        setStage('done');
        document.documentElement.style.setProperty('--accent', data.color!.hex);
      }, 3200);
    } else {
      setTimeout(() => setStage('done'), 2400);
    }
  }

  useEffect(() => {
    if (stage === 'done' && data.color) {
      document.documentElement.style.setProperty('--accent', data.color.hex);
    }
  }, [stage, data.color]);

  const accentStyle = data.color
    ? data.color.metallic === 'gold'
      ? { background: metallicGradient('gold') }
      : data.color.metallic === 'silver'
      ? { background: metallicGradient('silver') }
      : { background: data.color.hex }
    : { background: '#d4af37' };

  return (
    <div className="relative min-h-[60vh]">
      <AnimatePresence mode="wait">
        {stage === 'closed' && (
          <motion.div
            key="closed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="text-center space-y-6"
          >
            <GiftBox />
            <p className="text-cream-200/80 text-lg">Твой рождественский секрет уже внутри</p>
            <button onClick={play} className="btn-primary">
              Узнать, кому я дарю
            </button>
          </motion.div>
        )}
        {stage === 'opening' && (
          <motion.div
            key="opening"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 1, rotate: 0 }}
              animate={{ scale: [1, 1.1, 1.3], rotate: [0, -4, 8] }}
              transition={{ duration: 1.2 }}
            >
              <GiftBox opening />
            </motion.div>
          </motion.div>
        )}
        {(stage === 'name' || stage === 'color' || stage === 'done') && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="text-center">
              <div className="text-xs uppercase tracking-widest text-cream-200/50 mb-2">
                Твой подопечный
              </div>
              <motion.h2
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-5xl md:text-6xl font-display text-cream-50"
              >
                {data.recipientName}
              </motion.h2>
            </div>

            {data.color && (stage === 'color' || stage === 'done') && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-3"
              >
                <div className="text-xs uppercase tracking-widest text-cream-200/50">
                  Цвет подарка
                </div>
                <div className="flex flex-col items-center gap-3">
                  <div
                    className="w-32 h-32 rounded-full border border-white/20 shadow-2xl"
                    style={accentStyle}
                  />
                  <div className="font-display text-3xl text-cream-50">{data.color.name}</div>
                </div>
              </motion.div>
            )}

            <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              {data.wishes && (
                <div className="glass p-5">
                  <div className="text-xs uppercase tracking-widest text-cream-200/50 mb-2">
                    Пожелания
                  </div>
                  <p className="text-cream-100 whitespace-pre-wrap">{data.wishes}</p>
                </div>
              )}
              {data.avoid && (
                <div className="glass p-5">
                  <div className="text-xs uppercase tracking-widest text-cream-200/50 mb-2">
                    Избегать
                  </div>
                  <p className="text-cream-100 whitespace-pre-wrap">{data.avoid}</p>
                </div>
              )}
              {data.budget && (
                <div className="glass p-5">
                  <div className="text-xs uppercase tracking-widest text-cream-200/50 mb-2">
                    Бюджет
                  </div>
                  <p className="text-cream-100">
                    {data.budget} {data.currency}
                  </p>
                </div>
              )}
            </div>

            <div className="text-center pt-6">
              <button onClick={() => setStage('closed')} className="btn-secondary">
                Проиграть анимацию ещё раз
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function GiftBox({ opening = false }: { opening?: boolean }) {
  return (
    <div className="mx-auto w-48 h-48 relative animate-glow rounded-2xl">
      <div
        className="absolute inset-0 rounded-2xl border border-gold-500/40"
        style={{ background: 'linear-gradient(135deg,#5a1020 0%,#3b0a14 100%)' }}
      />
      <div
        className="absolute top-1/2 left-0 right-0 h-3 -translate-y-1/2"
        style={{ background: 'linear-gradient(135deg,#f5e6a3,#d4af37,#a9892c)' }}
      />
      <div
        className="absolute left-1/2 top-0 bottom-0 w-3 -translate-x-1/2"
        style={{ background: 'linear-gradient(135deg,#f5e6a3,#d4af37,#a9892c)' }}
      />
      <div
        className={`absolute -top-5 left-1/2 -translate-x-1/2 w-20 h-10 rounded-full ${
          opening ? 'opacity-0 transition-opacity duration-500' : ''
        }`}
        style={{ background: 'linear-gradient(135deg,#f5e6a3,#d4af37)' }}
      />
    </div>
  );
}
