'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { metallicGradient } from '@/lib/colors';

type Game = {
  id: string;
  slug: string;
  title: string;
  description: string;
  rules: string;
  mode: 'CLASSIC' | 'COLORS';
  status: string;
  phase: string;
  budget: string | null;
  currency: string;
  registrationEndsAt: string;
  giftDate: string;
  forbidMutualPairs: boolean;
};

type Participant = { id: string; name: string; token: string; viewedAt: string | null };
type Color = { id: string; name: string; hex: string; metallic: string | null };
type Exclusion = { id: string; fromId: string; toId: string };

export function AdminPanel({
  game,
  participants,
  colors,
  exclusions,
  drawDone,
  viewedCount,
}: {
  game: Game;
  participants: Participant[];
  colors: Color[];
  exclusions: Exclusion[];
  drawDone: boolean;
  viewedCount: number;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'settings' | 'participants' | 'colors' | 'exclusions' | 'draw'>(
    'settings',
  );
  const [msg, setMsg] = useState<string | null>(null);

  function notify(s: string) {
    setMsg(s);
    setTimeout(() => setMsg(null), 2500);
  }
  function refresh() {
    router.refresh();
  }

  async function logout() {
    await fetch(`/api/games/${game.slug}/admin/logout`, { method: 'POST' });
    router.push(`/g/${game.slug}`);
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-gold-400">
            Панель организатора
          </div>
          <h1 className="text-3xl font-display">{game.title}</h1>
          <div className="text-xs text-cream-200/50 mt-1">
            Статус: {game.phase} · Просмотрели результат: {viewedCount} из {participants.length}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              navigator.clipboard.writeText(
                `${window.location.origin}/g/${game.slug}`,
              );
              notify('Ссылка-приглашение скопирована');
            }}
            className="btn-secondary"
          >
            Скопировать ссылку
          </button>
          <button onClick={logout} className="btn-secondary">
            Выйти
          </button>
        </div>
      </header>

      <nav className="flex flex-wrap gap-2 border-b border-white/5 pb-3">
        {(
          [
            ['settings', 'Настройки'],
            ['participants', `Участники (${participants.length})`],
            ['colors', 'Палитра'],
            ['exclusions', 'Ограничения'],
            ['draw', 'Жеребьёвка'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-full text-sm transition ${
              tab === k
                ? 'bg-gold-500/20 text-gold-400 border border-gold-500/40'
                : 'bg-white/5 border border-white/10 text-cream-200/80 hover:bg-white/10'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {msg && <div className="glass p-3 text-gold-400 text-sm">{msg}</div>}

      {tab === 'settings' && <Settings game={game} onSaved={() => { notify('Сохранено'); refresh(); }} />}
      {tab === 'participants' && (
        <Participants
          slug={game.slug}
          participants={participants}
          onChange={() => { notify('Обновлено'); refresh(); }}
        />
      )}
      {tab === 'colors' && (
        <Colors slug={game.slug} colors={colors} onChange={() => { notify('Палитра обновлена'); refresh(); }} />
      )}
      {tab === 'exclusions' && (
        <Exclusions
          slug={game.slug}
          participants={participants}
          exclusions={exclusions}
          onChange={() => { notify('Обновлено'); refresh(); }}
        />
      )}
      {tab === 'draw' && (
        <DrawTab
          slug={game.slug}
          game={game}
          drawDone={drawDone}
          participants={participants}
          onChange={() => { notify('Готово'); refresh(); }}
        />
      )}
    </main>
  );
}

function Settings({ game, onSaved }: { game: Game; onSaved: () => void }) {
  const [state, setState] = useState({
    title: game.title,
    description: game.description,
    rules: game.rules,
    mode: game.mode,
    budget: game.budget ?? '',
    currency: game.currency,
    registrationEndsAt: toLocal(new Date(game.registrationEndsAt)),
    giftDate: toLocal(new Date(game.giftDate)),
    forbidMutualPairs: game.forbidMutualPairs,
  });
  const [err, setErr] = useState<string | null>(null);

  async function save() {
    setErr(null);
    const res = await fetch(`/api/games/${game.slug}/admin/settings`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...state,
        budget: state.budget || null,
        registrationEndsAt: new Date(state.registrationEndsAt).toISOString(),
        giftDate: new Date(state.giftDate).toISOString(),
      }),
    });
    if (!res.ok) {
      const d = await res.json();
      setErr(d.error || 'Ошибка');
      return;
    }
    onSaved();
  }

  return (
    <div className="glass p-6 space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <Field label="Название">
          <input className="input" value={state.title} onChange={(e) => setState({ ...state, title: e.target.value })} />
        </Field>
        <Field label="Режим">
          <select className="input" value={state.mode} onChange={(e) => setState({ ...state, mode: e.target.value as 'CLASSIC' | 'COLORS' })}>
            <option value="COLORS">Christmas in Colors</option>
            <option value="CLASSIC">Classic Secret Santa</option>
          </select>
        </Field>
        <Field label="Описание">
          <textarea className="input min-h-[80px]" value={state.description} onChange={(e) => setState({ ...state, description: e.target.value })} />
        </Field>
        <Field label="Правила">
          <textarea className="input min-h-[80px]" value={state.rules} onChange={(e) => setState({ ...state, rules: e.target.value })} />
        </Field>
        <Field label="Регистрация до">
          <input type="datetime-local" className="input" value={state.registrationEndsAt} onChange={(e) => setState({ ...state, registrationEndsAt: e.target.value })} />
        </Field>
        <Field label="День подарков">
          <input type="datetime-local" className="input" value={state.giftDate} onChange={(e) => setState({ ...state, giftDate: e.target.value })} />
        </Field>
        <Field label="Бюджет">
          <input className="input" value={state.budget} onChange={(e) => setState({ ...state, budget: e.target.value })} placeholder="Например, 2000" />
        </Field>
        <Field label="Валюта">
          <input className="input" value={state.currency} onChange={(e) => setState({ ...state, currency: e.target.value })} />
        </Field>
      </div>
      <label className="flex items-center gap-3 cursor-pointer">
        <input type="checkbox" checked={state.forbidMutualPairs} onChange={(e) => setState({ ...state, forbidMutualPairs: e.target.checked })} className="accent-gold-500 w-5 h-5" />
        <span className="text-cream-100">Запретить взаимные пары (A → B и B → A одновременно)</span>
      </label>
      {err && <p className="text-wine-600 text-sm">{err}</p>}
      <button onClick={save} className="btn-primary">Сохранить</button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label">{label}</div>
      {children}
    </div>
  );
}

function Participants({
  slug,
  participants,
  onChange,
}: {
  slug: string;
  participants: Participant[];
  onChange: () => void;
}) {
  const [name, setName] = useState('');

  async function add() {
    if (!name.trim()) return;
    await fetch(`/api/games/${slug}/admin/participants`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    setName('');
    onChange();
  }
  async function remove(id: string) {
    if (!confirm('Удалить участника? Это действие необратимо.')) return;
    await fetch(`/api/games/${slug}/admin/participants/${id}`, { method: 'DELETE' });
    onChange();
  }
  async function copyPersonal(token: string) {
    await navigator.clipboard.writeText(`${window.location.origin}/g/${slug}/p/${token}`);
  }

  return (
    <div className="space-y-4">
      <div className="glass p-5 flex gap-3">
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Имя нового участника" />
        <button onClick={add} className="btn-primary">Добавить</button>
      </div>
      <div className="glass p-0 divide-y divide-white/5">
        {participants.map((p) => (
          <div key={p.id} className="p-4 flex items-center gap-3 flex-wrap">
            <div className="flex-1">
              <div className="text-cream-100">{p.name}</div>
              <div className="text-xs text-cream-200/40">
                {p.viewedAt ? `Открыл результат ${new Date(p.viewedAt).toLocaleString('ru-RU')}` : 'Не открывал результат'}
              </div>
            </div>
            <button onClick={() => copyPersonal(p.token)} className="btn-secondary text-xs">Личная ссылка</button>
            <button onClick={() => remove(p.id)} className="btn-danger text-xs">Удалить</button>
          </div>
        ))}
        {participants.length === 0 && <div className="p-6 text-cream-200/50">Пока никого</div>}
      </div>
    </div>
  );
}

function Colors({ slug, colors, onChange }: { slug: string; colors: Color[]; onChange: () => void }) {
  const [name, setName] = useState('');
  const [hex, setHex] = useState('#D4AF37');
  const [metallic, setMetallic] = useState<'' | 'gold' | 'silver'>('');

  async function add() {
    if (!name.trim() || !/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    await fetch(`/api/games/${slug}/admin/colors`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name, hex, metallic: metallic || null }),
    });
    setName('');
    onChange();
  }
  async function remove(id: string) {
    await fetch(`/api/games/${slug}/admin/colors/${id}`, { method: 'DELETE' });
    onChange();
  }
  async function resetDefaults() {
    if (!confirm('Заменить палитру на стандартные 14 цветов?')) return;
    await fetch(`/api/games/${slug}/admin/colors/reset`, { method: 'POST' });
    onChange();
  }

  return (
    <div className="space-y-4">
      <div className="glass p-5 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[160px]">
          <div className="label">Название</div>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Малахитовый" />
        </div>
        <div>
          <div className="label">HEX</div>
          <input className="input w-32" value={hex} onChange={(e) => setHex(e.target.value)} />
        </div>
        <div>
          <div className="label">Металлик</div>
          <select className="input w-32" value={metallic} onChange={(e) => setMetallic(e.target.value as '' | 'gold' | 'silver')}>
            <option value="">—</option>
            <option value="gold">gold</option>
            <option value="silver">silver</option>
          </select>
        </div>
        <button onClick={add} className="btn-primary">Добавить</button>
        <button onClick={resetDefaults} className="btn-secondary">Стандартные 14 цветов</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {colors.map((c) => {
          const bg = c.metallic === 'gold' ? metallicGradient('gold') : c.metallic === 'silver' ? metallicGradient('silver') : c.hex;
          return (
            <div key={c.id} className="glass p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg border border-white/10" style={{ background: bg }} />
              <div className="flex-1 min-w-0">
                <div className="text-cream-100 text-sm truncate">{c.name}</div>
                <div className="text-xs text-cream-200/40">{c.hex}</div>
              </div>
              <button onClick={() => remove(c.id)} className="text-wine-600 text-xs hover:text-wine-500">×</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Exclusions({
  slug,
  participants,
  exclusions,
  onChange,
}: {
  slug: string;
  participants: Participant[];
  exclusions: Exclusion[];
  onChange: () => void;
}) {
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [bidirectional, setBi] = useState(true);

  const nameOf = (id: string) => participants.find((p) => p.id === id)?.name ?? '?';

  async function add() {
    if (!fromId || !toId || fromId === toId) return;
    await fetch(`/api/games/${slug}/admin/exclusions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fromId, toId, bidirectional }),
    });
    setFromId(''); setToId('');
    onChange();
  }
  async function remove(id: string) {
    await fetch(`/api/games/${slug}/admin/exclusions/${id}`, { method: 'DELETE' });
    onChange();
  }

  return (
    <div className="space-y-4">
      <div className="glass p-5 space-y-3">
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <div className="label">Не может дарить</div>
            <select className="input" value={fromId} onChange={(e) => setFromId(e.target.value)}>
              <option value="">—</option>
              {participants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <div className="label">Кому</div>
            <select className="input" value={toId} onChange={(e) => setToId(e.target.value)}>
              <option value="">—</option>
              {participants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-cream-200/80">
          <input type="checkbox" checked={bidirectional} onChange={(e) => setBi(e.target.checked)} className="accent-gold-500" />
          Двустороннее (оба не могут дарить друг другу)
        </label>
        <button onClick={add} className="btn-primary">Добавить ограничение</button>
      </div>
      <div className="glass p-0 divide-y divide-white/5">
        {exclusions.length === 0 && <div className="p-5 text-cream-200/50">Ограничений нет</div>}
        {exclusions.map((e) => (
          <div key={e.id} className="p-4 flex justify-between items-center">
            <span className="text-cream-100">
              <b>{nameOf(e.fromId)}</b> <span className="text-cream-200/50">не может дарить</span> <b>{nameOf(e.toId)}</b>
            </span>
            <button onClick={() => remove(e.id)} className="btn-danger text-xs">Удалить</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function DrawTab({
  slug,
  game,
  drawDone,
  participants,
  onChange,
}: {
  slug: string;
  game: Game;
  drawDone: boolean;
  participants: Participant[];
  onChange: () => void;
}) {
  const [running, setRunning] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [force, setForce] = useState(false);
  const [extendOpen, setExtendOpen] = useState(false);
  const [extendValue, setExtendValue] = useState(() => toLocal(nextDay(new Date(game.registrationEndsAt))));
  const [extendErr, setExtendErr] = useState<string | null>(null);

  async function closeReg() {
    await fetch(`/api/games/${slug}/admin/close-registration`, { method: 'POST' });
    onChange();
  }
  async function submitExtend() {
    setExtendErr(null);
    const d = new Date(extendValue);
    if (isNaN(d.getTime())) { setExtendErr('Некорректная дата'); return; }
    if (d.getTime() <= Date.now()) { setExtendErr('Дата должна быть в будущем'); return; }
    const res = await fetch(`/api/games/${slug}/admin/extend`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ registrationEndsAt: d.toISOString() }),
    });
    if (!res.ok) {
      const data = await res.json();
      setExtendErr(data.error || 'Ошибка');
      return;
    }
    setExtendOpen(false);
    onChange();
  }
  async function runDraw() {
    setErr(null);
    setRunning(true);
    const res = await fetch(`/api/games/${slug}/admin/draw`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ force }),
    });
    const d = await res.json();
    setRunning(false);
    if (!res.ok) { setErr(d.error || 'Ошибка'); return; }
    onChange();
  }

  return (
    <div className="glass p-6 space-y-4">
      <div className="text-cream-200/70">
        Участников: <b>{participants.length}</b>. Статус: <b>{game.phase}</b>.
      </div>
      <div className="flex flex-wrap gap-3">
        {game.phase === 'REGISTRATION_OPEN' && (
          <button onClick={closeReg} className="btn-secondary">Закрыть регистрацию сейчас</button>
        )}
        <button onClick={() => setExtendOpen(true)} className="btn-secondary">Продлить регистрацию</button>
      </div>

      {extendOpen && (
        <Modal onClose={() => setExtendOpen(false)} title="Продлить регистрацию">
          <div className="space-y-3">
            <div>
              <div className="label">Новая дата окончания</div>
              <input
                type="datetime-local"
                className="input"
                value={extendValue}
                onChange={(e) => setExtendValue(e.target.value)}
                autoFocus
              />
            </div>
            {extendErr && <p className="text-wine-600 text-sm">{extendErr}</p>}
            <div className="flex gap-3 justify-end pt-2">
              <button onClick={() => setExtendOpen(false)} className="btn-secondary">Отмена</button>
              <button onClick={submitExtend} className="btn-primary">Продлить</button>
            </div>
          </div>
        </Modal>
      )}

      <div className="border-t border-white/5 pt-4 space-y-3">
        <h3 className="font-display text-xl">
          {drawDone ? 'Повторная жеребьёвка' : 'Запустить жеребьёвку'}
        </h3>
        {drawDone && (
          <div className="text-wine-600 text-sm">
            Жеребьёвка уже проведена. Повторный запуск заменит результаты и обнулит просмотры.
          </div>
        )}
        {drawDone && (
          <label className="flex items-center gap-2 text-sm text-cream-200/80">
            <input type="checkbox" checked={force} onChange={(e) => setForce(e.target.checked)} className="accent-gold-500" />
            Понимаю последствия, повторить жеребьёвку
          </label>
        )}
        {err && <p className="text-wine-600 text-sm">{err}</p>}
        <button
          onClick={runDraw}
          className="btn-primary"
          disabled={running || participants.length < 2 || (drawDone && !force)}
        >
          {running ? 'Запускаем…' : drawDone ? 'Перезапустить' : 'Провести жеребьёвку'}
        </button>
      </div>
    </div>
  );
}

function toLocal(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function nextDay(d: Date) {
  const x = new Date(d);
  x.setDate(x.getDate() + 1);
  return x;
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="glass max-w-md w-full p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-cream-50">{title}</h3>
          <button onClick={onClose} className="text-cream-200/50 hover:text-cream-50 text-xl leading-none">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
