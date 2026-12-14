'use client';
import { useState, useEffect } from 'react';
import { Countdown } from '@/components/Countdown';
import { GiftReveal, type RevealData } from '@/components/GiftReveal';
import { writeToken } from '@/components/JoinForm';
import type { Phase } from '@/lib/state';

type Props = {
  slug: string;
  token: string;
  participant: { id: string; name: string; wishes: string; avoid: string };
  phase: Phase;
  registrationEndsAt: string;
  giftDate: string;
  gameTitle: string;
  reveal: RevealData | null;
};

export function ParticipantView(props: Props) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(props.participant.name);
  const [wishes, setWishes] = useState(props.participant.wishes);
  const [avoid, setAvoid] = useState(props.participant.avoid);
  const [msg, setMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    writeToken(props.slug, props.token);
  }, [props.slug, props.token]);

  const personalUrl = typeof window !== 'undefined' ? window.location.href : '';

  async function copyLink() {
    if (!personalUrl) return;
    await navigator.clipboard.writeText(personalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function save() {
    const res = await fetch(`/api/participants/${props.token}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name, wishes, avoid }),
    });
    if (!res.ok) {
      const d = await res.json();
      setMsg(d.error || 'Не удалось сохранить');
      return;
    }
    setMsg('Сохранено');
    setEditing(false);
    setTimeout(() => setMsg(null), 2000);
  }

  const isRevealPhase =
    props.phase === 'DRAW_COMPLETED' || props.phase === 'GIFT_DAY' || props.phase === 'COMPLETED';

  return (
    <main className="max-w-3xl mx-auto px-6 py-10 md:py-16 space-y-10">
      <header className="text-center space-y-2 animate-fadeUp">
        <div className="text-xs uppercase tracking-widest text-gold-400/80">{props.gameTitle}</div>
        <h1 className="text-4xl md:text-5xl font-display text-cream-50">
          Привет, {props.participant.name}
        </h1>
      </header>

      {!isRevealPhase && (
        <section className="text-center space-y-4">
          <div className="text-cream-200/60">
            {props.phase === 'REGISTRATION_OPEN'
              ? 'Регистрация открыта'
              : 'Ждём проведения жеребьёвки организатором'}
          </div>
          <div className="flex justify-center">
            <Countdown
              target={
                props.phase === 'REGISTRATION_OPEN' ? props.registrationEndsAt : props.giftDate
              }
            />
          </div>
        </section>
      )}

      {isRevealPhase && props.reveal && (
        <GiftReveal
          data={props.reveal}
          onReveal={() => {
            fetch(`/api/participants/${props.token}`, { method: 'POST' }).catch(() => {});
          }}
        />
      )}
      {isRevealPhase && !props.reveal && (
        <div className="glass p-6 text-cream-200/70">
          Результат пока не сформирован. Загляните чуть позже.
        </div>
      )}

      <section className="glass p-6 space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h2 className="text-xl font-display">Моя анкета</h2>
          {props.phase === 'REGISTRATION_OPEN' && !editing && (
            <button onClick={() => setEditing(true)} className="btn-secondary">
              Редактировать
            </button>
          )}
        </div>
        {!editing ? (
          <div className="space-y-3 text-cream-100/90">
            <div>
              <div className="text-xs uppercase tracking-widest text-cream-200/50">Имя</div>
              <div>{props.participant.name}</div>
            </div>
            {props.participant.wishes && (
              <div>
                <div className="text-xs uppercase tracking-widest text-cream-200/50">Пожелания</div>
                <div className="whitespace-pre-wrap">{props.participant.wishes}</div>
              </div>
            )}
            {props.participant.avoid && (
              <div>
                <div className="text-xs uppercase tracking-widest text-cream-200/50">
                  Не хотелось бы
                </div>
                <div className="whitespace-pre-wrap">{props.participant.avoid}</div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            <textarea
              className="input min-h-[80px]"
              value={wishes}
              onChange={(e) => setWishes(e.target.value)}
              placeholder="Пожелания"
            />
            <textarea
              className="input min-h-[60px]"
              value={avoid}
              onChange={(e) => setAvoid(e.target.value)}
              placeholder="Не хотелось бы"
            />
            <div className="flex gap-3">
              <button onClick={save} className="btn-primary">
                Сохранить
              </button>
              <button onClick={() => setEditing(false)} className="btn-secondary">
                Отмена
              </button>
            </div>
          </div>
        )}
        {msg && <p className="text-gold-400 text-sm">{msg}</p>}
      </section>

      <section className="glass p-6 space-y-3">
        <h3 className="font-display text-lg">Персональная ссылка</h3>
        <p className="text-cream-200/60 text-sm">
          Сохраните её, чтобы открыть эту страницу с другого устройства. Никому её не передавайте —
          через неё виден ваш результат.
        </p>
        <div className="flex gap-2">
          <input className="input flex-1 text-xs" readOnly value={personalUrl} />
          <button onClick={copyLink} className="btn-secondary">
            {copied ? 'Скопировано' : 'Скопировать'}
          </button>
        </div>
      </section>
    </main>
  );
}
