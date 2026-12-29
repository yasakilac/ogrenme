import React, { useMemo, useState } from 'react';
import { Grid3X3, Blocks, BookOpen, ListChecks, Shuffle, Volume2, RotateCcw } from 'lucide-react';
import type { LearningModule, LearningModuleProps } from '../types';
import type { Technique } from '../../techniques/types';
import { TechniqueRunner } from '../../techniques/TechniqueRunner';
import { TopicHeader } from '../../components/ui';
import { seededShuffle } from '../../lib/dailyCheck';
import { getStorageItem, setStorageItem } from '../../utils/storage';
import {
  HANGUL_CONSONANTS,
  HANGUL_VOWELS,
  HANGUL_LETTERS,
  HANGUL_WORDS,
  HANGUL_FINAL_TEST,
  composeSyllable,
  type HangulLetter
} from './data';
import { HANGUL_DAILY } from './daily';

const MODULE_ID = 'korece-hangul';
const BEST_KEY = 'ogrenme_korece_hangul_best_test';

const speakKo = (text: string) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  u.rate = 0.8;
  window.speechSynthesis.speak(u);
};

const SpeakButton: React.FC<{ text: string; label?: string }> = ({ text, label = 'Sesli dinle' }) => (
  <button
    type="button"
    onClick={() => speakKo(text)}
    aria-label={label}
    className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
    style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
  >
    <Volume2 className="w-5 h-5" />
  </button>
);

/* ---------- Harfler ---------- */
const LettersTab: React.FC = () => {
  const [selected, setSelected] = useState<HangulLetter>(HANGUL_VOWELS[0]);
  const grid = (title: string, list: HangulLetter[]) => (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-bold" style={{ color: 'var(--muted)' }}>
        {title}
      </h3>
      <div className="grid grid-cols-5 gap-2">
        {list.map((l) => {
          const active = l.id === selected.id;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => setSelected(l)}
              aria-pressed={active}
              className="h-16 rounded-[16px] flex flex-col items-center justify-center transition-colors"
              style={
                active
                  ? { background: 'var(--accent)', color: '#FFFFFF' }
                  : { background: 'var(--card)', border: '1px solid var(--line)', color: 'var(--fg)' }
              }
            >
              <span className="text-2xl font-bold leading-none">{l.char}</span>
              <span className="text-[11px] font-semibold mt-1 opacity-80">{l.romaja}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <TopicHeader icon={Grid3X3} eyebrow="Temel 24 harf" title="Hangul harfleri" />
      <div className="rounded-[24px] bg-[var(--card)] border border-[var(--line)] p-4 flex gap-4 items-start">
        <div
          className="w-24 h-24 rounded-[20px] flex items-center justify-center shrink-0 text-6xl font-bold"
          style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
        >
          {selected.char}
        </div>
        <div className="flex-grow min-w-0 flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-display text-xl font-extrabold">{selected.romaja}</p>
              <p className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                {selected.kind === 'ünsüz' ? 'Ünsüz' : 'Ünlü'} · {selected.name}
              </p>
            </div>
            <SpeakButton text={selected.example.word} />
          </div>
          <p className="text-sm leading-snug">{selected.trSound}</p>
          <p className="text-sm leading-snug font-semibold" style={{ color: 'var(--accent)' }}>
            {selected.mnemonic}
          </p>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            Örnek: <span className="font-bold">{selected.example.word}</span> ({selected.example.romaja}), {selected.example.meaningTr}
          </p>
        </div>
      </div>
      {grid('Ünlüler', HANGUL_VOWELS)}
      {grid('Ünsüzler', HANGUL_CONSONANTS)}
    </div>
  );
};

/* ---------- Hece kur ---------- */
const BuilderTab: React.FC = () => {
  const [c, setC] = useState<HangulLetter>(HANGUL_CONSONANTS[0]);
  const [v, setV] = useState<HangulLetter>(HANGUL_VOWELS[0]);
  const syllable = composeSyllable(c.jamoIndex, v.jamoIndex);
  const romaja = `${c.id === 'ng' ? '' : c.romaja.split(' / ')[0]}${v.romaja}`;

  const row = (list: HangulLetter[], current: HangulLetter, onPick: (l: HangulLetter) => void) => (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
      {list.map((l) => (
        <button
          key={l.id}
          type="button"
          onClick={() => onPick(l)}
          aria-pressed={l.id === current.id}
          className="w-12 h-12 rounded-[14px] shrink-0 text-xl font-bold"
          style={
            l.id === current.id
              ? { background: 'var(--accent)', color: '#FFFFFF' }
              : { background: 'var(--card)', border: '1px solid var(--line)' }
          }
        >
          {l.char}
        </button>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <TopicHeader icon={Blocks} eyebrow="Harfleri birleştir" title="Hece kur" />
      <div className="rounded-[24px] bg-[var(--card)] border border-[var(--line)] p-5 flex flex-col items-center gap-2">
        <div className="flex items-center gap-3 text-2xl font-bold" style={{ color: 'var(--muted)' }}>
          <span>{c.char}</span>+<span>{v.char}</span>=
        </div>
        <div
          className="w-36 h-36 rounded-[28px] flex items-center justify-center text-[88px] font-bold leading-none"
          style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
        >
          {syllable}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-display text-2xl font-extrabold">{romaja}</span>
          <SpeakButton text={syllable} />
        </div>
        <p className="text-xs font-semibold text-center" style={{ color: 'var(--muted)' }}>
          {['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ'].includes(v.char) ? 'Yatık ünlü ünsüzün altına yazılır.' : 'Dik ünlü ünsüzün sağına yazılır.'}
          {c.id === 'ng' ? ' Baştaki ㅇ okunmaz.' : ''}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-bold" style={{ color: 'var(--muted)' }}>
          Ünsüz seç
        </h3>
        {row(HANGUL_CONSONANTS, c, setC)}
        <h3 className="text-sm font-bold mt-1" style={{ color: 'var(--muted)' }}>
          Ünlü seç
        </h3>
        {row(HANGUL_VOWELS, v, setV)}
      </div>
    </div>
  );
};

/* ---------- Kelimeler ---------- */
const WordsTab: React.FC = () => {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  return (
    <div className="flex flex-col gap-4">
      <TopicHeader icon={BookOpen} eyebrow="İlk kelimeler" title="Kelime kartları" />
      <p className="text-sm font-semibold" style={{ color: 'var(--muted)' }}>
        Önce okumayı dene, sonra kartı çevir.
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        {HANGUL_WORDS.map((w) => {
          const open = !!flipped[w.id];
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                setFlipped((f) => ({ ...f, [w.id]: !f[w.id] }));
                if (!open) speakKo(w.word);
              }}
              className="h-28 rounded-[20px] p-3 flex flex-col items-center justify-center gap-1 text-center transition-colors"
              style={
                open
                  ? { background: 'var(--accent-light)', border: '1px solid var(--accent)' }
                  : { background: 'var(--card)', border: '1px solid var(--line)' }
              }
            >
              <span className="text-2xl font-bold">{w.word}</span>
              {open ? (
                <>
                  <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
                    {w.romaja}
                  </span>
                  <span className="text-sm font-semibold">{w.meaningTr}</span>
                </>
              ) : (
                <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                  Çevirmek için dokun
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- Hızlı eşleştirme ---------- */
const MatchTab: React.FC = () => {
  const [round, setRound] = useState(1);
  const technique: Technique = useMemo(() => {
    const picked = seededShuffle(HANGUL_LETTERS, round * 13 + Date.now() % 97).slice(0, 4);
    return {
      kind: 'match',
      prompt: 'Harfleri sesleriyle eşleştir.',
      pairs: picked.map((l) => ({ left: l.char, right: l.romaja })),
      explanation: picked.map((l) => `${l.char} = ${l.romaja}`).join(', ')
    };
  }, [round]);
  return (
    <div className="flex flex-col gap-4">
      <TopicHeader icon={Shuffle} eyebrow="Hızlı tekrar" title="Eşleştir" />
      <TechniqueRunner key={round} technique={technique} seed={round} onAnswer={() => undefined} onNext={() => setRound((r) => r + 1)} />
    </div>
  );
};

/* ---------- Bitirme testi ---------- */
const TestTab: React.FC = () => {
  const [attempt, setAttempt] = useState(1);
  const questions = useMemo<Technique[]>(
    () =>
      HANGUL_FINAL_TEST.map((q, i) => {
        const order = seededShuffle(q.options.map((_, idx) => idx), attempt * 31 + i);
        return {
          kind: 'choice',
          question: q.question,
          options: order.map((idx) => q.options[idx]),
          correctIndex: order.indexOf(q.correctIndex),
          explanation: q.explanation
        };
      }),
    [attempt]
  );
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => getStorageItem<number>(BEST_KEY, 0));
  const done = index >= questions.length;

  if (done) {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div className="flex flex-col gap-4">
        <TopicHeader icon={ListChecks} eyebrow="Sonuç" title="Bitirme testi" />
        <div className="rounded-[24px] bg-[var(--card)] border border-[var(--line)] p-6 text-center flex flex-col gap-2">
          <p className="font-display text-4xl font-extrabold" style={{ color: 'var(--accent)' }}>
            %{percent}
          </p>
          <p className="text-sm font-semibold">
            {questions.length} sorudan {score} doğru. En iyi sonucun: %{Math.max(best, percent)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAttempt((a) => a + 1);
            setIndex(0);
            setScore(0);
          }}
          className="h-14 rounded-[18px] font-bold text-sm text-white flex items-center justify-center gap-2"
          style={{ background: 'var(--btn-ink)' }}
        >
          <RotateCcw className="w-5 h-5" />
          Testi yeniden çöz
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <TopicHeader icon={ListChecks} eyebrow={`Soru ${index + 1}/${questions.length}`} title="Bitirme testi" />
      <TechniqueRunner
        key={`${attempt}-${index}`}
        technique={questions[index]}
        onAnswer={(ok) => {
          const nextScore = score + (ok ? 1 : 0);
          setScore(nextScore);
          if (index === questions.length - 1) {
            const percent = Math.round((nextScore / questions.length) * 100);
            if (percent > best) {
              setBest(percent);
              setStorageItem(BEST_KEY, percent);
            }
          }
        }}
        onNext={() => setIndex((i) => i + 1)}
      />
    </div>
  );
};

const KoreanModule: React.FC<LearningModuleProps> = ({ activeTab }) => {
  switch (activeTab) {
    case 'builder':
      return <BuilderTab />;
    case 'words':
      return <WordsTab />;
    case 'match':
      return <MatchTab />;
    case 'test':
      return <TestTab />;
    default:
      return <LettersTab />;
  }
};

export const koreanModule: LearningModule = {
  daily: HANGUL_DAILY,
  meta: {
    id: MODULE_ID,
    title: 'Korece Hangul Alfabesi',
    subtitle: 'Bilimsel Alfabe Mimarisi',
    shortTitle: 'Korece',
    category: 'Dil',
    tag: 'Yeni • Dil Modülü',
    description:
      'Kral Sejong tarafından tasarlanan Hangul harfleri, harflerden hece bloğu kurma ve ilk günlük kelimeler.',
    features: ['24 Temel Harf', 'Hece Kurucu', 'Kelime Kartları', 'Bitirme Testi'],
    status: 'active',
    glyph: '한',
    accent: { color: '#1D4ED8', light: '#E8F1FB' },
    difficulty: 'başlangıç',
    estimatedMinutes: 10,
    navTabs: [
      { id: 'letters', label: 'Harfler', icon: Grid3X3, kind: 'topic' },
      { id: 'builder', label: 'Hece Kur', icon: Blocks, kind: 'topic' },
      { id: 'words', label: 'Kelimeler', icon: BookOpen, kind: 'topic' },
      { id: 'match', label: 'Eşleştir', icon: Shuffle, kind: 'exercise' },
      { id: 'test', label: 'Bitirme Testi', icon: ListChecks, kind: 'exercise' }
    ]
  },
  component: KoreanModule,
  getProgressPercent: (progress) => {
    const learned = new Set(progress.daily?.modules[MODULE_ID]?.learned ?? []);
    const total = HANGUL_DAILY.length;
    return total === 0 ? 0 : Math.round((HANGUL_DAILY.filter((i) => learned.has(i.id)).length / total) * 100);
  },
  finalTest: HANGUL_FINAL_TEST
};
