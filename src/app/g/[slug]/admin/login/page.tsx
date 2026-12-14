'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLogin({ params }: { params: { slug: string } }) {
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    const res = await fetch(`/api/games/${params.slug}/admin/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (!res.ok) {
      const d = await res.json();
      setErr(d.error || 'Неверный пароль');
      return;
    }
    router.push(`/g/${params.slug}/admin`);
    router.refresh();
  }

  return (
    <main className="max-w-md mx-auto px-6 py-24">
      <h1 className="text-4xl font-display mb-6">Панель организатора</h1>
      <form onSubmit={submit} className="glass p-6 space-y-4">
        <div>
          <label className="label">Пароль</label>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            required
          />
        </div>
        {err && <p className="text-wine-600 text-sm">{err}</p>}
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? 'Входим…' : 'Войти'}
        </button>
      </form>
    </main>
  );
}
