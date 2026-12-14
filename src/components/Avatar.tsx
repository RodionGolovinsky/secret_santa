export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

const palette = [
  'from-wine-700 to-wine-900',
  'from-forest-600 to-forest-900',
  'from-gold-500 to-wine-800',
  'from-forest-700 to-wine-700',
];

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const idx = Math.abs(hash(name)) % palette.length;
  return (
    <div
      className={`rounded-full bg-gradient-to-br ${palette[idx]} flex items-center justify-center text-cream-50 font-display font-semibold shadow-inner`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden
    >
      {initials(name) || '?'}
    </div>
  );
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}
