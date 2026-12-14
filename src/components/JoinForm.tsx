'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const LS_KEY = 'ss_participant_token';

export function JoinForm({ gameSlug, canRegister }: { gameSlug: string; canRegister: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [wishes, setWishes] = useState('');
  const [avoid, setAvoid] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = readToken(gameSlug);
    if (t) router.replace(`/g/${gameSlug}/p/${t}`);
  }, [gameSlug, router]);

  if (!canRegister) {
    return (
      <div className="glass p-6">
        <p className="text-cream-200/70">Регистрация закрыта.</p>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    const res = await fetch(`/api/games/${gameSlug}/join`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name, wishes, avoid }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setErr(data.error || 'Ошибка регистрации');
      return;
    }
    writeToken(gameSlug, data.token);
    router.push(`/g/${gameSlug}/p/${data.token}`);
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-primary text-lg px-10 py-4">
        Участвовать
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="glass p-6 space-y-4 animate-fadeUp">
      <div>
        <label className="label">Имя</label>
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={60}
          placeholder="Как вас зовут"
        />
      </div>
      <div>
        <label className="label">Пожелания к подарку (опционально)</label>
        <textarea
          className="input min-h-[80px]"
          value={wishes}
          onChange={(e) => setWishes(e.target.value)}
          maxLength={500}
          placeholder="Что было бы приятно получить"
        />
      </div>
      <div>
        <label className="label">Чего точно не хотелось бы (опционально)</label>
        <textarea
          className="input min-h-[60px]"
          value={avoid}
          onChange={(e) => setAvoid(e.target.value)}
          maxLength={500}
        />
      </div>
      {err && <p className="text-wine-600 text-sm">{err}</p>}
      <div className="flex gap-3">
        <button className="btn-primary" disabled={loading}>
          {loading ? 'Регистрируем…' : 'Присоединиться'}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
          Отмена
        </button>
      </div>
    </form>
  );
}

function readToken(slug: string): string | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw);
    return map[slug] ?? null;
  } catch {
    return null;
  }
}

export function writeToken(slug: string, token: string) {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[slug] = token;
    localStorage.setItem(LS_KEY, JSON.stringify(map));
  } catch {}
}
