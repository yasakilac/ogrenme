import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Card, CheckBar, PrimaryButton, CORRECT, WRONG } from '../../components/ui';
import type { PackExercise } from './types';

/** Cevap karşılaştırması: büyük/küçük harf, baştaki/sondaki boşluk ve noktalama yok sayılır. */
export const normalize = (s: string) =>
  s
    .toLocaleLowerCase('en')
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const shuffle = <T,>(arr: T[], seed: string): T[] => {
  // Deterministik karıştırma: aynı alıştırma her açılışta aynı sırada gelir, ama doğru sırada gelmez.
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.length > 1 && out.every((w, i) => w === arr[i])) out.push(out.shift() as T);
  return out;
};

interface SingleProps {
  exercise: PackExercise;
  onAnswered: (correct: boolean) => void;
  onNext: () => void;
}

/** Tek bir alıştırmayı tipine göre çizer, cevabı kontrol eder ve CheckBar ile geri bildirim verir. */
const SingleExercise: React.FC<SingleProps> = ({ exercise, onAnswered, onNext }) => {
  const [result, setResult] = useState<boolean | null>(null);
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([]);

  const orderPool = useMemo(
    () => (exercise.type === 'order' ? shuffle(exercise.words.map((_, i) => i), exercise.id) : []),
    [exercise]
  );

  const finish = (correct: boolean) => {
    setResult(correct);
    onAnswered(correct);
  };

  const correctText = (() => {
    switch (exercise.type) {
      case 'choice':
        return exercise.options[exercise.correctIndex];
      case 'cloze':
        return exercise.answers[0];
      case 'order':
        return exercise.words.join(' ');
      case 'write':
        return exercise.acceptedAnswers[0];
      case 'truefalse':
        return exercise.answer ? 'Doğru' : 'Yanlış';
    }
  })();

  const optionButton = (label: string, index: number, isCorrect: boolean, onClick: () => void) => {
    const show = result !== null;
    const palette = show && isCorrect ? CORRECT : show && picked === index ? WRONG : null;
    return (
      <button
        key={label}
        type="button"
        disabled={show}
        onClick={onClick}
        className="w-full min-h-14 rounded-[18px] px-4 py-3 text-left font-semibold text-[15px] transition-all"
        style={{
          background: palette?.bg ?? '#FFFFFF',
          border: `2px solid ${palette?.border ?? '#E6E0D6'}`,
          color: palette?.fg ?? '#1C1B19'
        }}
      >
        {label}
      </button>
    );
  };

  let body: React.ReactNode;
  switch (exercise.type) {
    case 'choice':
      body = (
        <>
          <p className="font-display text-xl font-extrabold leading-snug">{exercise.prompt}</p>
          <div className="space-y-2.5">
            {exercise.options.map((o, i) =>
              optionButton(o, i, i === exercise.correctIndex, () => {
                setPicked(i);
                finish(i === exercise.correctIndex);
              })
            )}
          </div>
        </>
      );
      break;
    case 'truefalse':
      body = (
        <>
          <p className="font-display text-xl font-extrabold leading-snug">{exercise.statement}</p>
          <div className="grid grid-cols-2 gap-2.5">
            {[true, false].map((v, i) =>
              optionButton(v ? 'Doğru' : 'Yanlış', i, v === exercise.answer, () => {
                setPicked(i);
                finish(v === exercise.answer);
              })
            )}
          </div>
        </>
      );
      break;
    case 'cloze':
    case 'write': {
      const accepted = exercise.type === 'cloze' ? exercise.answers : exercise.acceptedAnswers;
      const [before, after] = exercise.type === 'cloze' ? exercise.sentence.split('___') : ['', ''];
      body = (
        <>
          {exercise.type === 'cloze' ? (
            <p className="font-display text-xl font-extrabold leading-relaxed">
              {before}
              <span className="inline-block min-w-16 border-b-2 mx-1 text-center" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                {result !== null ? text || '…' : '…'}
              </span>
              {after}
            </p>
          ) : (
            <p className="font-display text-xl font-extrabold leading-snug">{exercise.prompt}</p>
          )}
          {exercise.type === 'cloze' && exercise.hint && (
            <p className="text-sm" style={{ color: 'var(--muted)' }}>İpucu: {exercise.hint}</p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim() || result !== null) return;
              finish(accepted.some((a) => normalize(a) === normalize(text)));
            }}
            className="space-y-2.5"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={result !== null}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Cevabını yaz"
              className="w-full h-14 rounded-[18px] px-4 text-[16px] font-semibold bg-[var(--card)] outline-none"
              style={{ border: '2px solid var(--line)' }}
            />
            {result === null && (
              <PrimaryButton type="submit" disabled={!text.trim()} className="w-full">
                Kontrol et
              </PrimaryButton>
            )}
          </form>
        </>
      );
      break;
    }
    case 'order': {
      const remaining = orderPool.filter((i) => !order.includes(i));
      body = (
        <>
          <p className="font-display text-xl font-extrabold leading-snug">{exercise.prompt}</p>
          <div
            className="min-h-16 rounded-[18px] p-3 flex flex-wrap gap-2 bg-[var(--card)]"
            style={{ border: '2px dashed var(--line)' }}
          >
            {order.map((i, pos) => (
              <button
                key={`${i}-${pos}`}
                type="button"
                disabled={result !== null}
                onClick={() => setOrder(order.filter((_, p) => p !== pos))}
                className="px-3 py-2 rounded-xl font-semibold text-[15px]"
                style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
              >
                {exercise.words[i]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {remaining.map((i) => (
              <button
                key={i}
                type="button"
                disabled={result !== null}
                onClick={() => setOrder([...order, i])}
                className="px-3 py-2 rounded-xl font-semibold text-[15px] bg-[var(--card)]"
                style={{ border: '1.5px solid var(--line)' }}
              >
                {exercise.words[i]}
              </button>
            ))}
          </div>
          {result === null && (
            <PrimaryButton
              disabled={remaining.length > 0}
              onClick={() =>
                finish(normalize(order.map((i) => exercise.words[i]).join(' ')) === normalize(exercise.words.join(' ')))
              }
              className="w-full"
            >
              Kontrol et
            </PrimaryButton>
          )}
        </>
      );
      break;
    }
  }

  return (
    <div className="space-y-4">
      {body}
      {result !== null && (
        <CheckBar
          correct={result}
          onNext={onNext}
          message={
            <>
              {result ? 'Doğru!' : `Doğrusu: ${correctText}`}
              {exercise.explanation && <span className="block font-normal mt-1">{exercise.explanation}</span>}
            </>
          }
        />
      )}
    </div>
  );
};

interface RunnerProps {
  exercises: PackExercise[];
  title: string;
  /** Tüm alıştırmalar bitince doğru sayısıyla çağrılır. */
  onComplete?: (correct: number, total: number) => void;
  onAnswer?: (exerciseId: string, correct: boolean) => void;
}

/** Bir alıştırma listesini sırayla oynatır, sonunda puanı gösterir. */
export const ExerciseRunner: React.FC<RunnerProps> = ({ exercises, title, onComplete, onAnswer }) => {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [round, setRound] = useState(0);

  if (exercises.length === 0) return null;

  if (index >= exercises.length) {
    const percent = Math.round((correct / exercises.length) * 100);
    return (
      <Card className="text-center space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>{title}</p>
        <p className="font-display text-4xl font-extrabold">%{percent}</p>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          {exercises.length} sorudan {correct} doğru
        </p>
        <PrimaryButton
          icon={RotateCcw}
          className="w-full"
          onClick={() => {
            setIndex(0);
            setCorrect(0);
            setRound(round + 1);
          }}
        >
          Tekrar çöz
        </PrimaryButton>
      </Card>
    );
  }

  const exercise = exercises[index];
  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--muted)' }}>
        <span className="uppercase tracking-wider" style={{ color: 'var(--accent)' }}>{title}</span>
        <span>{index + 1}/{exercises.length}</span>
      </div>
      <div className="h-1.5 rounded-full" style={{ background: 'var(--surface-2)' }}>
        <div
          className="h-1.5 rounded-full transition-all"
          style={{ width: `${(index / exercises.length) * 100}%`, background: 'var(--accent)' }}
        />
      </div>
      <SingleExercise
        key={`${round}-${exercise.id}`}
        exercise={exercise}
        onAnswered={(ok) => {
          if (ok) setCorrect((c) => c + 1);
          onAnswer?.(exercise.id, ok);
        }}
        onNext={() => {
          const next = index + 1;
          if (next >= exercises.length) onComplete?.(correct, exercises.length);
          setIndex(next);
        }}
      />
    </Card>
  );
};
