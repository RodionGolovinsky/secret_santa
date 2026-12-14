'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewGamePage() {
  const router = useRouter();
  const [state, setState] = useState({
    title: 'Рождественский вечер',
    slug: 'xmas-' + Math.random().toString(36).slice(2, 7),
    mode: 'COLORS' as 'CLASSIC' | 'COLORS',
    registrationEndsAt: toLocal(addDays(7)),
    giftDate: toLocal(addDays(14)),
    password: '',
  });
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    const res = await fetch('/api/games', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...state,
        registrationEndsAt: new Date(state.registrationEndsAt).toISOString(),
        giftDate: new Date(state.giftDate).toISOString(),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setErr(data.error || 'Ошибка создания игры');
      return;
    }
    router.push(`/g/${data.slug}/admin`);
  }

  return (
    <main className="max-w-xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-display mb-2">Новая игра</h1>
      <p className="text-cream-200/60 mb-8">
        Задайте базовые параметры. Остальное настроите в панели организатора.
      </p>
      <form onSubmit={submit} className="glass p-6 space-y-4">
        <div>
          <label className="label">Название</label>
          <input
            className="input"
            value={state.title}
            onChange={(e) => setState({ ...state, title: e.target.value })}
            maxLength={120}
            required
          />
        </div>
        <div>
          <label className="label">Идентификатор в ссылке (латиница, цифры, дефисы)</label>
          <input
            className="input"
            value={state.slug}
            onChange={(e) => setState({ ...state, slug: e.target.value })}
            pattern="[a-z0-9-]{3,40}"
            required
          />
        </div>
        <div>
          <label className="label">Режим</label>
          <select
            className="input"
            value={state.mode}
            onChange={(e) => setState({ ...state, mode: e.target.value as 'CLASSIC' | 'COLORS' })}
          >
            <option value="COLORS">Christmas in Colors</option>
            <option value="CLASSIC">Classic Secret Santa</option>
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Регистрация до</label>
            <input
              type="datetime-local"
              className="input"
              value={state.registrationEndsAt}
              onChange={(e) => setState({ ...state, registrationEndsAt: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">День подарков</label>
            <input
              type="datetime-local"
              className="input"
              value={state.giftDate}
              onChange={(e) => setState({ ...state, giftDate: e.target.value })}
              required
            />
          </div>
        </div>
        <div>
          <label className="label">Пароль организатора</label>
          <input
            type="password"
            className="input"
            value={state.password}
            onChange={(e) => setState({ ...state, password: e.target.value })}
            required
            minLength={1}
          />
          <p className="text-xs text-cream-200/40 mt-1">
            Должен совпадать с переменной окружения ADMIN_PASSWORD.
          </p>
        </div>
        {err && <p className="text-wine-600">{err}</p>}
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? 'Создаём…' : 'Создать игру'}
        </button>
      </form>
    </main>
  );
}

function addDays(d: number) {
  const x = new Date();
  x.setDate(x.getDate() + d);
  x.setHours(20, 0, 0, 0);
  return x;
}
function toLocal(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
