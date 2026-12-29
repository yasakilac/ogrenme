import React, { useMemo, useState } from 'react';
import { Check, X, RotateCcw } from 'lucide-react';
import type { Technique } from './types';
import { TECHNIQUE_LABEL } from './types';
import { CheckBar, CORRECT, WRONG } from '../components/ui';
import { seededShuffle } from '../lib/dailyCheck';

interface TechniqueRunnerProps {
  technique: Technique;
  /** Karıştırma tohumu: aynı kart her açılışta aynı sırayla gelsin. */
  seed?: number;
  /** İlk kesin cevapta bir kez çağrılır. */
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  /** Kart daha önce tamamlandıysa: cevap gösterilir, etkileşim kapalı. */
  reviewOnly?: { correct: boolean };
  /** Geri bildirim şeridinde doğru cevap için ek metin (ör. "+5 yıldız"). */
  correctNote?: string;
}

type Tone = 'idle' | 'right' | 'wrong' | 'dim' | 'picked';

const toneStyle = (tone: Tone): React.CSSProperties => {
  switch (tone) {
    case 'right':
      return { background: CORRECT.bg, border: `2px solid ${CORRECT.border}`, color: CORRECT.fg };
    case 'wrong':
      return { background: WRONG.bg, border: `2px solid ${WRONG.border}`, color: WRONG.fg };
    case 'dim':
      return { background: 'var(--card)', border: '2px solid var(--line)', color: 'var(--muted-2)' };
    case 'picked':
      return { background: 'var(--accent-light)', border: '2px solid var(--accent)', color: 'var(--fg)' };
    default:
      return { background: 'var(--card)', border: '2px solid var(--line)', color: 'var(--fg)' };
  }
};

const optionBtn =
  'min-h-14 px-4 py-3 rounded-[18px] text-left text-sm font-semibold flex items-center gap-3 transition-colors disabled:cursor-default';

/** Herhangi bir öğretim tekniğini aynı akışta çalıştırır: cevapla → geri bildirim → ileri. */
export const TechniqueRunner: React.FC<TechniqueRunnerProps> = ({
  technique,
  seed = 1,
  onAnswer,
  onNext,
  reviewOnly,
  correctNote
}) => {
  const [result, setResult] = useState<boolean | null>(reviewOnly ? reviewOnly.correct : null);
  const finished = result !== null;

  const finish = (ok: boolean) => {
    if (finished) return;
    setResult(ok);
    onAnswer(ok);
  };

  const header = (
    <div className="rounded-[24px] bg-[var(--card)] border border-[var(--line)] p-5">
      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
        {TECHNIQUE_LABEL[technique.kind]}
      </span>
      <h2 className="font-display text-[21px] leading-snug mt-1">
        {technique.kind === 'choice'
          ? technique.question
          : technique.kind === 'truefalse'
            ? technique.statement
            : technique.kind === 'cloze'
              ? technique.prompt ?? 'Cümledeki boşluğa uygun olanı seç.'
              : technique.prompt}
      </h2>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      {header}
      {technique.kind === 'choice' && (
        <ChoiceBody technique={technique} finished={finished} reviewOnly={!!reviewOnly} onFinish={finish} />
      )}
      {technique.kind === 'truefalse' && (
        <TrueFalseBody technique={technique} finished={finished} reviewOnly={!!reviewOnly} onFinish={finish} />
      )}
      {technique.kind === 'cloze' && (
        <ClozeBody technique={technique} seed={seed} finished={finished} reviewOnly={!!reviewOnly} onFinish={finish} />
      )}
      {technique.kind === 'order' && (
        <OrderBody technique={technique} seed={seed} finished={finished} reviewOnly={!!reviewOnly} onFinish={finish} />
      )}
      {technique.kind === 'match' && (
        <MatchBody technique={technique} seed={seed} finished={finished} reviewOnly={!!reviewOnly} onFinish={finish} />
      )}
      {finished && (
        <CheckBar
          correct={!!result}
          message={
            <>
              <span className="block font-bold">
                {reviewOnly
                  ? 'Bu kartı bugün tamamladın.'
                  : result
                    ? `Doğru!${correctNote ? ` ${correctNote}` : ''}`
                    : 'Bu sefer olmadı, ama artık biliyorsun.'}
              </span>
              {technique.explanation && <span className="block font-medium mt-0.5">{technique.explanation}</span>}
            </>
          }
          onNext={onNext}
        />
      )}
    </div>
  );
};

interface BodyProps<T extends Technique['kind']> {
  technique: Extract<Technique, { kind: T }>;
  finished: boolean;
  reviewOnly: boolean;
  onFinish: (correct: boolean) => void;
  seed?: number;
}

const ChoiceBody: React.FC<BodyProps<'choice'>> = ({ technique, finished, onFinish }) => {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Seçenekler">
      {technique.options.map((opt, i) => {
        const isRight = i === technique.correctIndex;
        const tone: Tone = !finished ? 'idle' : isRight ? 'right' : i === picked ? 'wrong' : 'dim';
        return (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={i === picked}
            disabled={finished}
            onClick={() => {
              setPicked(i);
              onFinish(isRight);
            }}
            className={optionBtn}
            style={toneStyle(tone)}
          >
            <span className="flex-grow">{opt}</span>
            {finished && isRight && <Check className="w-5 h-5 shrink-0" />}
            {finished && i === picked && !isRight && <X className="w-5 h-5 shrink-0" />}
          </button>
        );
      })}
    </div>
  );
};

const TrueFalseBody: React.FC<BodyProps<'truefalse'>> = ({ technique, finished, onFinish }) => {
  const [picked, setPicked] = useState<boolean | null>(null);
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {[true, false].map((value) => {
        const isRight = value === technique.isTrue;
        const tone: Tone = !finished ? 'idle' : isRight ? 'right' : value === picked ? 'wrong' : 'dim';
        return (
          <button
            key={String(value)}
            type="button"
            disabled={finished}
            onClick={() => {
              setPicked(value);
              onFinish(isRight);
            }}
            className="h-20 rounded-[20px] font-display font-extrabold text-lg flex items-center justify-center gap-2 transition-colors"
            style={toneStyle(tone)}
          >
            {value ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
            {value ? 'Doğru' : 'Yanlış'}
          </button>
        );
      })}
    </div>
  );
};

const ClozeBody: React.FC<BodyProps<'cloze'>> = ({ technique, finished, onFinish, seed = 1, reviewOnly }) => {
  const options = useMemo(() => seededShuffle(technique.options, seed), [technique.options, seed]);
  const [picked, setPicked] = useState<string | null>(reviewOnly ? technique.answer : null);
  const filled = finished ? (picked && picked === technique.answer ? picked : technique.answer) : picked;
  return (
    <>
      <div className="rounded-[20px] bg-[var(--card)] border border-[var(--line)] p-4 text-[15px] leading-relaxed">
        {technique.before}{' '}
        <span
          className="inline-block min-w-20 px-2 rounded-[10px] font-bold text-center"
          style={
            finished
              ? { background: CORRECT.bg, color: CORRECT.fg }
              : { background: 'var(--accent-light)', color: 'var(--accent)', borderBottom: '2px dashed var(--accent)' }
          }
        >
          {filled ?? '\u00A0'}
        </span>
        {technique.after}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const isRight = opt === technique.answer;
          const tone: Tone = !finished ? 'idle' : isRight ? 'right' : opt === picked ? 'wrong' : 'dim';
          return (
            <button
              key={opt}
              type="button"
              disabled={finished}
              onClick={() => {
                setPicked(opt);
                onFinish(isRight);
              }}
              className="h-12 px-4 rounded-[14px] text-sm font-bold transition-colors"
              style={toneStyle(tone)}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </>
  );
};

const OrderBody: React.FC<BodyProps<'order'>> = ({ technique, finished, onFinish, seed = 1, reviewOnly }) => {
  const shuffled = useMemo(() => {
    let s = seededShuffle(technique.items, seed);
    // Karışık hal tesadüfen doğru sırayla aynıysa bir kez kaydır.
    if (s.every((x, i) => x === technique.items[i])) s = [...s.slice(1), s[0]];
    return s;
  }, [technique.items, seed]);
  const [chosen, setChosen] = useState<string[]>(reviewOnly ? technique.items : []);
  const remaining = shuffled.filter((x) => !chosen.includes(x));

  const pick = (x: string) => {
    if (finished) return;
    const next = [...chosen, x];
    setChosen(next);
    if (next.length === technique.items.length) {
      onFinish(next.every((v, i) => v === technique.items[i]));
    }
  };

  return (
    <>
      <ol className="flex flex-col gap-2">
        {technique.items.map((_, i) => {
          const value = chosen[i];
          const tone: Tone = !value ? 'idle' : !finished ? 'picked' : value === technique.items[i] ? 'right' : 'wrong';
          return (
            <li
              key={i}
              className="min-h-12 px-3 rounded-[16px] flex items-center gap-3 text-sm font-semibold"
              style={value ? toneStyle(tone) : { border: '2px dashed var(--line)', color: 'var(--muted-2)' }}
            >
              <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0" style={{ background: 'var(--surface-2)', color: 'var(--fg)' }}>
                {i + 1}
              </span>
              <span className="flex-grow">{value ?? 'Sıradakini aşağıdan seç'}</span>
              {finished && value && value !== technique.items[i] && (
                <span className="text-xs font-bold shrink-0">→ {technique.items[i]}</span>
              )}
            </li>
          );
        })}
      </ol>
      {!finished && (
        <div className="flex flex-wrap gap-2 items-center">
          {remaining.map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => pick(x)}
              className="h-12 px-4 rounded-[14px] text-sm font-bold"
              style={toneStyle('idle')}
            >
              {x}
            </button>
          ))}
          {chosen.length > 0 && (
            <button
              type="button"
              onClick={() => setChosen([])}
              aria-label="Sıralamayı sıfırla"
              className="h-12 w-12 rounded-[14px] flex items-center justify-center"
              style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </>
  );
};

const MatchBody: React.FC<BodyProps<'match'>> = ({ technique, finished, onFinish, seed = 1, reviewOnly }) => {
  const rights = useMemo(() => seededShuffle(technique.pairs.map((p) => p.right), seed + 7), [technique.pairs, seed]);
  const [activeLeft, setActiveLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<Record<number, string>>(
    reviewOnly ? Object.fromEntries(technique.pairs.map((p, i) => [i, p.right])) : {}
  );
  const [mistakes, setMistakes] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);

  const usedRights = new Set(Object.values(matched));

  const tryRight = (right: string) => {
    if (finished || activeLeft === null || usedRights.has(right)) return;
    if (technique.pairs[activeLeft].right === right) {
      const next = { ...matched, [activeLeft]: right };
      setMatched(next);
      setActiveLeft(null);
      if (Object.keys(next).length === technique.pairs.length) onFinish(mistakes === 0);
    } else {
      setMistakes((m) => m + 1);
      setFlash(right);
      window.setTimeout(() => setFlash(null), 500);
    }
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-2">
          {technique.pairs.map((p, i) => {
            const done = matched[i] !== undefined;
            const tone: Tone = done ? 'right' : activeLeft === i ? 'picked' : 'idle';
            return (
              <button
                key={`l-${i}`}
                type="button"
                disabled={done || finished}
                onClick={() => setActiveLeft(i)}
                className="min-h-14 px-3 py-2 rounded-[16px] text-sm font-bold text-center font-japanese transition-colors"
                style={toneStyle(tone)}
              >
                {p.left}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-2">
          {rights.map((r) => {
            const done = usedRights.has(r);
            const tone: Tone = done ? 'right' : flash === r ? 'wrong' : 'idle';
            return (
              <button
                key={`r-${r}`}
                type="button"
                disabled={done || finished}
                onClick={() => tryRight(r)}
                className="min-h-14 px-3 py-2 rounded-[16px] text-sm font-semibold text-center transition-colors"
                style={toneStyle(tone)}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>
      {!finished && (
        <p className="text-xs font-semibold text-center" style={{ color: 'var(--muted)' }}>
          {activeLeft === null ? 'Soldan bir öğe seç, sonra sağdaki eşini.' : 'Şimdi sağdan eşini seç.'}
          {mistakes > 0 ? ` Hatalı deneme: ${mistakes}` : ''}
        </p>
      )}
    </>
  );
};
