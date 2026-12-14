export type DefaultColor = { name: string; hex: string; metallic?: 'gold' | 'silver' };

export const DEFAULT_PALETTE: DefaultColor[] = [
  { name: 'Красный', hex: '#DC2626' },
  { name: 'Оранжевый', hex: '#F97316' },
  { name: 'Жёлтый', hex: '#FACC15' },
  { name: 'Зелёный', hex: '#16A34A' },
  { name: 'Голубой', hex: '#38BDF8' },
  { name: 'Синий', hex: '#1D4ED8' },
  { name: 'Фиолетовый', hex: '#9333EA' },
  { name: 'Розовый', hex: '#EC4899' },
  { name: 'Бордовый', hex: '#800020' },
  { name: 'Коричневый', hex: '#795548' },
  { name: 'Белый', hex: '#FFFFFF' },
  { name: 'Чёрный', hex: '#171717' },
  { name: 'Золотой', hex: '#D4AF37', metallic: 'gold' },
  { name: 'Серебряный', hex: '#C0C0C0', metallic: 'silver' },
];

export function metallicGradient(kind: 'gold' | 'silver'): string {
  if (kind === 'gold')
    return 'linear-gradient(135deg,#f5e6a3 0%,#d4af37 35%,#a9892c 60%,#f5e6a3 100%)';
  return 'linear-gradient(135deg,#f1f1f1 0%,#c0c0c0 35%,#8a8a8a 60%,#f1f1f1 100%)';
}
