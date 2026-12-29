import React, { useState } from 'react';
import { ArrowLeft, Volume2, Lightbulb, Flame, Star, Sparkles, CalendarCheck, Shuffle } from 'lucide-react';
import type { UserProgressData } from '../types';
import type { DailyItem } from '../modules/types';
import { soundManager } from '../utils/sound';
import { addStars } from '../lib/rewards';
import { TechniqueRunner } from '../techniques/TechniqueRunner';
import { themedAccent } from '../lib/theme';
import {
  completeDailyItem,
  getDailyStreak,
  getRandomEntries,
  getTodayEntries,
  DAILY_STAR_REWARD,
  RANDOM_STAR_REWARD,
  type TodayEntry
} from '../lib/daily';

interface DailyLessonProps {
  progress: UserProgressData;
  setProgress: React.Dispatch<React.SetStateAction<UserProgressData>>;
  /** daily: günün kartları (ilerleme kaydedilir). random: tüm alanlardan karışık 5 kart (günlük akışı etkilemez). */
  mode?: 'daily' | 'random';
  /** Verilirse sadece o modülün bugünkü kartı açılır; yoksa bugün yapılmamış tüm kartlar sırayla. */
  startModuleId?: string;
  onExit: () => void;
}

const RANDOM_SESSION = 5;

const speak = (item: DailyItem) => {
  if (!item.speak) return;
  if (item.speak.lang === 'ja') {
    void soundManager.speak(item.speak.text);
    return;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(item.speak.text);
  u.lang = item.speak.lang === 'ko' ? 'ko-KR' : 'tr-TR';
  u.rate = item.speak.lang === 'ko' ? 0.8 : 0.95;
  window.speechSynthesis.speak(u);
};

const ItemVisual: React.FC<{ entry: TodayEntry }> = ({ entry }) => {
  const { item, module } = entry;
  const [src, setSrc] = useState(item.imageUrl);
  const Icon = module.meta.icon;

  if (item.glyph) {
    return (
      <div
        className="h-44 rounded-[22px] flex items-center justify-center gap-6"
        style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
      >
        <span className="font-japanese font-black text-[96px] leading-none">{item.glyph}</span>
        {item.glyphAlt && (
          <span className="font-japanese font-bold text-[44px] leading-none opacity-70">{item.glyphAlt}</span>
        )}
      </div>
    );
  }
  if (src) {
    return (
      <img
        src={src}
        alt={item.title}
        loading="lazy"
        onError={() => setSrc(src !== item.imageFallbackUrl ? item.imageFallbackUrl : undefined)}
        className="h-48 w-full object-cover rounded-[22px]"
        style={{ background: 'var(--accent-light)' }}
      />
    );
  }
  return (
    <div
      className="h-28 rounded-[22px] flex items-center justify-center"
      style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
    >
      {Icon ? <Icon className="w-12 h-12" strokeWidth={1.6} /> : <span className="text-5xl">{module.meta.glyph}</span>}
    </div>
  );
};

export const DailyLesson: React.FC<DailyLessonProps> = ({
  progress,
  setProgress,
  mode = 'daily',
  startModuleId,
  onExit
}) => {
  const isRandom = mode === 'random';
  // Sıra açılışta sabitlenir: kart tamamlanınca listeden düşmesin, kişi kendi sırasında ilerlesin.
  const [queue, setQueue] = useState<TodayEntry[]>(() => {
    if (isRandom) return getRandomEntries(RANDOM_SESSION);
    const all = getTodayEntries(progress);
    if (startModuleId) return all.filter((e) => e.module.meta.id === startModuleId);
    return all.filter((e) => !e.done);
  });

  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<'learn' | 'check'>('learn');
  const [answered, setAnswered] = useState(false);
  const [earned, setEarned] = useState(0);
  const [learnedNow, setLearnedNow] = useState(0);
  const [correctNow, setCorrectNow] = useState(0);

  const entry = queue[index];
  const finished = !entry;

  const restartRandom = () => {
    setQueue(getRandomEntries(RANDOM_SESSION));
    setIndex(0);
    setStep('learn');
    setAnswered(false);
    setEarned(0);
    setLearnedNow(0);
    setCorrectNow(0);
  };

  if (finished && isRandom) {
    return (
      <div className="min-h-screen px-4 pb-10" style={{ background: 'var(--app-bg)' }}>
        <nav className="h-16 flex items-center">
          <button
            type="button"
            onClick={onExit}
            aria-label="Ana sayfa"
            className="w-11 h-11 rounded-[14px] bg-[var(--card)] border border-[var(--line)] flex items-center justify-center active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </nav>
        <div className="rounded-[28px] p-6 bg-[var(--card)] border border-[var(--line)] text-center flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-[20px] flex items-center justify-center" style={{ background: 'var(--btn-ink)' }}>
            <Shuffle className="w-8 h-8 text-white" strokeWidth={1.8} />
          </div>
          <h1 className="font-display text-[26px] leading-tight">Karışık tur bitti</h1>
          <p className="text-sm font-semibold" style={{ color: 'var(--muted)' }}>
            {queue.length} karttan {correctNow} tanesini doğru bildin{earned > 0 ? `, +${earned} yıldız kazandın` : ''}.
          </p>
        </div>
        <div className="mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={restartRandom}
            className="w-full h-14 rounded-[18px] font-bold text-sm text-white flex items-center justify-center gap-2"
            style={{ background: 'var(--btn-ink)' }}
          >
            <Shuffle className="w-5 h-5" />
            5 kart daha
          </button>
          <button
            type="button"
            onClick={onExit}
            className="w-full h-14 rounded-[18px] font-bold text-sm bg-[var(--card)] border border-[var(--line)]"
          >
            Ana sayfaya dön
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    const today = getTodayEntries(progress);
    const doneCount = today.filter((e) => e.done).length;
    const streak = getDailyStreak(progress);
    const allDone = doneCount === today.length && today.length > 0;
    return (
      <div className="min-h-screen px-4 pb-10" style={{ background: 'var(--app-bg)' }}>
        <nav className="h-16 flex items-center">
          <button
            type="button"
            onClick={onExit}
            aria-label="Ana sayfa"
            className="w-11 h-11 rounded-[14px] bg-[var(--card)] border border-[var(--line)] flex items-center justify-center active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </nav>
        <div className="rounded-[28px] p-6 daily-glow border border-[#E4DBFF] text-center flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-[20px] flex items-center justify-center" style={{ background: 'var(--color-daily)' }}>
            <CalendarCheck className="w-8 h-8 text-white" strokeWidth={1.8} />
          </div>
          <h1 className="font-display text-[26px] leading-tight">
            {allDone ? 'Bugünün kavramları tamam' : learnedNow > 0 ? 'Güzel ilerleme' : 'Bugün için hazırsın'}
          </h1>
          <p className="text-sm font-semibold" style={{ color: 'var(--muted)' }}>
            {learnedNow > 0
              ? `Bu oturumda ${learnedNow} kavram öğrendin. Bugün ${doneCount}/${today.length} kart bitti.`
              : `Bugün ${doneCount}/${today.length} kart bitti.`}
            {allDone ? ' Yarın her alandan yeni bir kavram seni bekliyor.' : ''}
          </p>
          <div className="grid grid-cols-2 gap-2.5 w-full mt-2">
            <div className="rounded-[18px] bg-[var(--card)] border border-[var(--line)] p-3 flex flex-col items-center gap-1">
              <Flame className="w-6 h-6" fill="#C2410C" stroke="#C2410C" strokeWidth={1.5} />
              <span className="font-display font-extrabold text-xl">{streak} gün</span>
              <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>günlük seri</span>
            </div>
            <div className="rounded-[18px] bg-[var(--card)] border border-[var(--line)] p-3 flex flex-col items-center gap-1">
              <Star className="w-6 h-6" fill="#B45309" stroke="#B45309" strokeWidth={1.5} />
              <span className="font-display font-extrabold text-xl">+{earned}</span>
              <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>yıldız</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 w-full h-14 rounded-[18px] font-bold text-sm text-white"
          style={{ background: 'var(--btn-ink)' }}
        >
          Ana sayfaya dön
        </button>
      </div>
    );
  }

  const { item, module, done: alreadyDone } = entry;
  const accent = themedAccent(module.meta.accent);
  const reward = isRandom ? RANDOM_STAR_REWARD : DAILY_STAR_REWARD;

  const handleAnswer = (ok: boolean) => {
    setAnswered(true);
    if (ok) {
      soundManager.playCorrectSound();
      setEarned((e) => e + reward);
      setCorrectNow((n) => n + 1);
    } else {
      soundManager.playIncorrectSound();
    }
    setLearnedNow((n) => n + 1);
    if (isRandom) {
      if (ok) addStars(RANDOM_STAR_REWARD);
    } else {
      setProgress((prev) => completeDailyItem(prev, entry, ok));
    }
  };

  const next = () => {
    setIndex((i) => i + 1);
    setStep('learn');
    setAnswered(false);
  };

  const stepsTotal = queue.length * 2;
  const stepsDone = index * 2 + (step === 'check' ? 1 : 0) + (answered || (step === 'check' && alreadyDone) ? 1 : 0);

  return (
    <div
      className="min-h-screen px-4 pb-12"
      style={{ background: 'var(--app-bg)', ['--accent' as string]: accent.color, ['--accent-light' as string]: accent.light }}
    >
      <nav className="h-16 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onExit}
          aria-label="Kapat"
          className="w-11 h-11 rounded-[14px] bg-[var(--card)] border border-[var(--line)] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-grow h-2.5 rounded-full" style={{ background: 'var(--surface-2)' }}>
          <div
            className="h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${Math.round((stepsDone / stepsTotal) * 100)}%`, background: isRandom ? 'var(--btn-ink)' : 'var(--color-daily)' }}
          />
        </div>
        <span className="text-sm font-bold shrink-0" style={{ color: 'var(--muted)' }}>
          {index + 1}/{queue.length}
        </span>
      </nav>

      <div className="flex items-center gap-2 mb-3">
        <span
          className="h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-bold"
          style={{ background: accent.light, color: accent.color }}
        >
          {module.meta.icon ? <module.meta.icon className="w-4 h-4" /> : <span>{module.meta.glyph}</span>}
          {module.meta.shortTitle ?? module.meta.title}
        </span>
        <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
          {isRandom ? 'Karışık tur' : entry.review ? 'Tekrar günü' : `Kavram ${entry.position}/${entry.total}`}
        </span>
      </div>

      {step === 'learn' ? (
        <div className="flex flex-col gap-3">
          <div className="rounded-[24px] bg-[var(--card)] border border-[var(--line)] p-4 flex flex-col gap-4">
            <ItemVisual key={item.id} entry={entry} />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="font-display text-[26px] leading-tight">{item.title}</h1>
                {item.subtitle && (
                  <p className="text-sm font-semibold mt-0.5" style={{ color: accent.color }}>
                    {item.subtitle}
                  </p>
                )}
              </div>
              {item.speak && (
                <button
                  type="button"
                  onClick={() => speak(item)}
                  aria-label="Sesli dinle"
                  className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
                  style={{ background: accent.light, color: accent.color }}
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              )}
            </div>
            <p className="text-[15px] leading-relaxed" style={{ color: 'var(--fg)' }}>
              {item.body}
            </p>
            {item.facts && item.facts.length > 0 && (
              <dl className="flex flex-col gap-2">
                {item.facts.slice(0, 3).map((f) => (
                  <div key={f.label} className="rounded-[14px] px-3 py-2.5" style={{ background: 'var(--surface-2)' }}>
                    <dt className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                      {f.label}
                    </dt>
                    <dd className="text-sm font-semibold mt-0.5">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {item.tip && (
            <div className="rounded-[20px] p-4 flex gap-3" style={{ background: 'var(--daily-top)' }}>
              <Lightbulb className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--daily-accent)' }} />
              <p className="text-sm font-semibold leading-snug" style={{ color: 'var(--daily-fg)' }}>
                {item.tip}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setStep('check')}
            className="h-14 rounded-[18px] font-bold text-sm text-white flex items-center justify-center gap-2 active:scale-[0.99] transition-transform"
            style={{ background: 'var(--btn-ink)' }}
          >
            <Sparkles className="w-5 h-5" />
            {alreadyDone ? 'Soruya bak' : 'Anladım, soruya geç'}
          </button>
        </div>
      ) : (
        <TechniqueRunner
          key={`${module.meta.id}-${item.id}-${index}`}
          technique={item.check}
          seed={entry.position}
          reviewOnly={alreadyDone ? { correct: !!entry.correct } : undefined}
          correctNote={`+${reward} yıldız`}
          onAnswer={handleAnswer}
          onNext={next}
        />
      )}
    </div>
  );
};
