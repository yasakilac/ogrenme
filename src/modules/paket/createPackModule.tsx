import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Layers, ListChecks, Shuffle, Trophy, Volume2 } from 'lucide-react';
import type { FinalTestQuestion, LearningModule, LearningModuleProps } from '../types';
import { Card, PrimaryButton, TopicHeader } from '../../components/ui';
import { getStorageItem, setStorageItem } from '../../utils/storage';
import { ExerciseRunner } from './ExerciseRunner';
import type { ContentPack, PackExercise, PackItem, PackUnit } from './types';

interface PackProgress {
  completedUnits: string[];
  /** Ünite id → en iyi yüzde */
  unitScores: Record<string, number>;
  finalBest: number | null;
}

const EMPTY: PackProgress = { completedUnits: [], unitScores: {}, finalBest: null };
const storageKey = (id: string) => `ogrenme_${id}_progress`;
/** Bir üniteyi "tamamlandı" saymak için alıştırmalardaki en düşük başarı. */
const PASS_PERCENT = 60;

const TAB_CARDS = 'kartlar';
const TAB_REVIEW = 'karisik';
const TAB_FINAL = 'bitirme';

const speak = (text: string, lang?: string) => {
  if (!lang || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
};

const SpeakButton: React.FC<{ text: string; lang?: string }> = ({ text, lang }) =>
  lang ? (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speak(text, lang);
      }}
      aria-label={`${text} sesli oku`}
      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
      style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
    >
      <Volume2 className="w-5 h-5" />
    </button>
  ) : null;

const ItemCard: React.FC<{ item: PackItem; lang?: string }> = ({ item, lang }) => (
  <div className="rounded-[20px] bg-[var(--card)] p-4 space-y-1.5" style={{ border: '1px solid var(--line)' }}>
    {item.image && (
      <img
        src={item.image}
        alt={item.term}
        loading="lazy"
        onError={(e) => (e.currentTarget.style.display = 'none')}
        className="w-full h-36 object-cover rounded-[14px] mb-2"
      />
    )}
    <div className="flex items-center gap-3">
      <div className="flex-grow min-w-0">
        <p className="font-display text-lg font-extrabold leading-tight">{item.term}</p>
        <p className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>{item.meaning}</p>
      </div>
      <SpeakButton text={item.term} lang={lang} />
    </div>
    {item.example && (
      <div className="flex items-start gap-2 pt-1">
        <div className="flex-grow text-sm leading-snug">
          <p className="italic">{item.example}</p>
          {item.exampleMeaning && <p style={{ color: 'var(--muted)' }}>{item.exampleMeaning}</p>}
        </div>
        {lang && (
          <button
            type="button"
            onClick={() => speak(item.example!, lang)}
            aria-label="Örneği sesli oku"
            className="text-xs font-bold px-2 py-1 rounded-lg shrink-0"
            style={{ color: 'var(--accent)' }}
          >
            Dinle
          </button>
        )}
      </div>
    )}
  </div>
);

const UnitView: React.FC<{
  unit: PackUnit;
  lang?: string;
  best?: number;
  onFinish: (percent: number) => void;
}> = ({ unit, lang, best, onFinish }) => {
  const [practicing, setPracticing] = useState(false);
  return (
    <div className="space-y-4 py-4">
      <TopicHeader icon={unit.icon} title={unit.title} eyebrow={best !== undefined ? `En iyi sonuç %${best}` : 'Ünite'} />
      <p className="text-[15px] leading-relaxed" style={{ color: 'var(--muted)' }}>{unit.intro}</p>

      {unit.notes?.map((n) => (
        <Card key={n.title} className="space-y-2">
          <p className="font-display text-lg font-extrabold">{n.title}</p>
          <p className="text-[15px] leading-relaxed whitespace-pre-line">{n.body}</p>
          {n.examples && (
            <ul className="space-y-1.5 pt-1">
              {n.examples.map(([target, gloss]) => (
                <li key={target} className="flex items-start gap-2 text-sm">
                  <div className="flex-grow">
                    <span className="font-semibold">{target}</span>
                    <span style={{ color: 'var(--muted)' }}> · {gloss}</span>
                  </div>
                  <SpeakButton text={target} lang={lang} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      ))}

      <div className="space-y-2.5">
        {unit.items.map((item) => (
          <ItemCard key={item.id} item={item} lang={lang} />
        ))}
      </div>

      {practicing ? (
        <ExerciseRunner
          title={`${unit.shortTitle ?? unit.title} alıştırmaları`}
          exercises={unit.exercises}
          onComplete={(correct, total) => onFinish(Math.round((correct / total) * 100))}
        />
      ) : (
        <PrimaryButton className="w-full" icon={ListChecks} onClick={() => setPracticing(true)}>
          Alıştırmalara geç ({unit.exercises.length} soru)
        </PrimaryButton>
      )}
    </div>
  );
};

const Flashcards: React.FC<{ items: PackItem[]; lang?: string }> = ({ items, lang }) => {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const item = items[i];
  const go = (d: number) => {
    setFlipped(false);
    setI((i + d + items.length) % items.length);
  };
  return (
    <div className="space-y-4 py-4">
      <TopicHeader icon={Layers} title="Kartlar" eyebrow={`${i + 1}/${items.length}`} />
      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        className="w-full min-h-64 rounded-[28px] p-6 flex flex-col items-center justify-center gap-3 text-center bg-[var(--card)]"
        style={{ border: '1px solid var(--line)' }}
      >
        {flipped ? (
          <>
            <p className="font-display text-2xl font-extrabold" style={{ color: 'var(--accent)' }}>{item.meaning}</p>
            {item.example && <p className="italic text-[15px]">{item.example}</p>}
            {item.exampleMeaning && <p className="text-sm" style={{ color: 'var(--muted)' }}>{item.exampleMeaning}</p>}
          </>
        ) : (
          <>
            <p className="font-display text-3xl font-extrabold">{item.term}</p>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>Çevirmek için dokun</p>
          </>
        )}
      </button>
      <div className="flex items-center gap-2.5">
        <button type="button" onClick={() => go(-1)} aria-label="Önceki" className="w-14 h-14 rounded-[18px] bg-[var(--card)] flex items-center justify-center" style={{ border: '1px solid var(--line)' }}>
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex-grow flex justify-center"><SpeakButton text={item.term} lang={lang} /></div>
        <button type="button" onClick={() => go(1)} aria-label="Sonraki" className="w-14 h-14 rounded-[18px] flex items-center justify-center" style={{ background: 'var(--btn-ink)', color: '#FFFFFF' }}>
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

const finalToExercises = (qs: FinalTestQuestion[]): PackExercise[] =>
  qs.map((q) => ({
    type: 'choice',
    id: q.id,
    prompt: q.question,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation
  }));

/** Karışık tekrar: her üniteden alıştırmalar, gün içinde sabit, güne göre değişen bir sırayla. */
const mixedReview = (units: PackUnit[], size = 12): PackExercise[] => {
  const all = units.flatMap((u) => u.exercises);
  const day = Math.floor(Date.now() / 86_400_000);
  return [...all]
    .map((e, i) => ({ e, k: ((i + 1) * 2654435761 + day * 40503) % 1000 }))
    .sort((a, b) => a.k - b.k)
    .slice(0, size)
    .map((x) => x.e);
};

/** İçerik paketini (ContentPack) uygulamanın LearningModule sözleşmesine çevirir. */
export function createPackModule(pack: ContentPack): LearningModule {
  const key = storageKey(pack.meta.id);
  const readProgress = () => getStorageItem<PackProgress>(key, EMPTY);

  const PackComponent: React.FC<LearningModuleProps> = ({ activeTab }) => {
    const [progress, setProgress] = useState<PackProgress>(readProgress);
    useEffect(() => setStorageItem(key, progress), [progress]);
    const allItems = useMemo(() => pack.units.flatMap((u) => u.items), []);
    const review = useMemo(() => mixedReview(pack.units), []);

    const unit = pack.units.find((u) => u.id === activeTab);
    if (unit) {
      return (
        <UnitView
          key={unit.id}
          unit={unit}
          lang={pack.speechLang}
          best={progress.unitScores[unit.id]}
          onFinish={(percent) =>
            setProgress((p) => ({
              ...p,
              unitScores: { ...p.unitScores, [unit.id]: Math.max(percent, p.unitScores[unit.id] ?? 0) },
              completedUnits:
                percent >= PASS_PERCENT && !p.completedUnits.includes(unit.id)
                  ? [...p.completedUnits, unit.id]
                  : p.completedUnits
            }))
          }
        />
      );
    }
    if (activeTab === TAB_CARDS) return <Flashcards items={allItems} lang={pack.speechLang} />;
    if (activeTab === TAB_REVIEW) {
      return (
        <div className="space-y-4 py-4">
          <TopicHeader icon={Shuffle} title="Karışık tekrar" eyebrow="Tüm ünitelerden" />
          <ExerciseRunner title="Karışık tekrar" exercises={review} />
        </div>
      );
    }
    if (activeTab === TAB_FINAL) {
      return (
        <div className="space-y-4 py-4">
          <TopicHeader
            icon={Trophy}
            title="Bitirme testi"
            eyebrow={progress.finalBest !== null ? `En iyi sonuç %${progress.finalBest}` : `${pack.finalTest.length} soru`}
          />
          <ExerciseRunner
            title="Bitirme testi"
            exercises={finalToExercises(pack.finalTest)}
            onComplete={(correct, total) => {
              const percent = Math.round((correct / total) * 100);
              setProgress((p) => ({ ...p, finalBest: Math.max(percent, p.finalBest ?? 0) }));
            }}
          />
        </div>
      );
    }
    return null;
  };

  const { meta } = pack;
  return {
    meta: {
      ...meta,
      status: 'active',
      navTabs: [
        ...pack.units.map((u) => ({ id: u.id, label: u.shortTitle ?? u.title, icon: u.icon, kind: 'topic' as const })),
        { id: TAB_CARDS, label: 'Kartlar', icon: Layers, kind: 'exercise' as const },
        { id: TAB_REVIEW, label: 'Karışık tekrar', shortLabel: 'Tekrar', icon: Shuffle, kind: 'exercise' as const },
        { id: TAB_FINAL, label: 'Bitirme testi', shortLabel: 'Test', icon: Trophy, kind: 'exercise' as const }
      ],
      labels: { cta: 'Çalışmaya başla' }
    },
    component: PackComponent,
    // Hub ve stepper için: tamamlanan ünite oranı. Paket kendi ilerlemesini localStorage'da tutar.
    getProgressPercent: () => {
      const done = readProgress().completedUnits.filter((id) => pack.units.some((u) => u.id === id)).length;
      return Math.round((done / pack.units.length) * 100);
    },
    finalTest: pack.finalTest
  };
}
