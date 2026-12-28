import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Code2,
  Flame,
  Globe2,
  Heart,
  HelpCircle,
  Home,
  LayoutGrid,
  Lock,
  Moon,
  Play,
  Star,
  Sun,
  Timer,
  Trophy,
  User
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { UserProgressData } from '../types';
import { MODULE_REGISTRY } from '../modules/registry';
import type { LearningModule } from '../modules/types';
import { MockExam, EXAM_POOL, MAX_LIVES, MAX_QUESTIONS, QUESTION_SECONDS, examPoolFor } from './MockExam';
import { getStars } from '../lib/rewards';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { haptic } from '../lib/native';
import { DailyCard } from './DailyCard';
import { DailyLesson } from './DailyLesson';

interface LearningHubViewProps {
  progress: UserProgressData;
  setProgress: React.Dispatch<React.SetStateAction<UserProgressData>>;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  /** Hub içinden tam ekran bir alt sayfa (sınav, günlük ders) açılınca true. */
  onSubpageChange?: (open: boolean) => void;
  onSelectModule: (moduleId: string) => void;
  onOpenSettings: () => void;
}

/**
 * Ana sayfa, "Öğrenme Uygulaması Arayüzü" tasarımındaki (Main) bilgi yarışması sahnesini izler:
 * üstte seçili kategorinin renginde yarışma kartı, altında oyun düğmesi gibi kategori karoları,
 * kilitli alanlar ve alt menü (Ana / Öğren / Yarış).
 */

/** Kategori renkleri: g1 → g2 gradyan, edge alt kenar, glow gölge. Tasarımdaki dört kategori + sonradan gelenler. */
interface CategoryLook {
  g1: string;
  g2: string;
  edge: string;
  glow: string;
  /** 24'lük viewBox'ta çizgi ikon yolu (tasarımdan). Yoksa glyph yazılır. */
  path?: string;
  glyph?: string;
}

const MIXED_ID = 'karisik';

const LOOKS: Record<string, CategoryLook> = {
  [MIXED_ID]: {
    g1: '#7360EC',
    g2: '#4A3AB6',
    edge: '#392B96',
    glow: 'rgba(88,64,214,0.45)',
    path: 'M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2zM19 3v4M21 5h-4'
  },
  japanese: {
    g1: '#DD3F5C',
    g2: '#AE1D3C',
    edge: '#85152D',
    glow: 'rgba(200,40,70,0.42)',
    path: 'M4 6h16M12 3v3M7 6c0 6 3 10 5 12M17 6c0 6-3 10-5 12M5 21h14'
  },
  'kus-turleri': {
    g1: '#0B8A7B',
    g2: '#06594E',
    edge: '#04463D',
    glow: 'rgba(8,120,104,0.42)',
    path: 'M16 7h.01M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20M20 7l2 .5-2 .5M10 18v3M14 17.75V21M7 18a6 6 0 0 0 3.84-10.61'
  },
  'dijital-fotograf-ayarlari': {
    g1: '#D86A1B',
    g2: '#A9410D',
    edge: '#7F3207',
    glow: 'rgba(190,85,15,0.45)',
    path: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'
  },
  'korece-hangul': { g1: '#3B74E8', g2: '#1D4ED8', edge: '#173C9E', glow: 'rgba(37,85,210,0.42)', glyph: '한' },
  'ingilizce-gunluk': { g1: '#1E94C7', g2: '#0E6A98', edge: '#0A5174', glow: 'rgba(14,110,160,0.42)', glyph: 'En' }
};

const fallbackLook = (m: LearningModule): CategoryLook => {
  const c = m.meta.accent?.color ?? '#4A3AB6';
  return {
    g1: `color-mix(in oklab, ${c} 78%, white)`,
    g2: c,
    edge: `color-mix(in oklab, ${c} 70%, black)`,
    glow: `color-mix(in oklab, ${c} 45%, transparent)`,
    glyph: m.meta.glyph ?? m.meta.title.charAt(0)
  };
};

interface Category {
  id: string;
  name: string;
  look: CategoryLook;
  /** Karışık için yok: tüm alanlar. */
  module?: LearningModule;
}

const lookVars = (look: CategoryLook) =>
  ({
    ['--g1' as string]: look.g1,
    ['--g2' as string]: look.g2,
    ['--edge' as string]: look.edge,
    ['--glow' as string]: look.glow
  }) as React.CSSProperties;

const CategoryIcon: React.FC<{ look: CategoryLook; size: number }> = ({ look, size }) =>
  look.path ? (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={look.path} />
    </svg>
  ) : (
    <span className="font-elegant font-bold leading-none text-shadow-3d" style={{ fontSize: size * 0.72 }} aria-hidden="true">
      {look.glyph}
    </span>
  );

/** Planlanan alanların kilitli küçük karoları. */
const PLANNED_GLYPH: Record<string, { text?: string; icon?: LucideIcon }> = {
  kanji: { text: '漢' },
  python: { icon: Code2 },
  history_culture: { icon: Globe2 }
};

const CATEGORY_KEY = 'ogrenme_hub_category';

const Chip: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="hub-chip h-[38px] px-3 rounded-full flex items-center gap-1.5 font-extrabold text-[15px]" aria-label={label}>
    {children}
  </div>
);

export const LearningHubView: React.FC<LearningHubViewProps> = ({
  progress,
  setProgress,
  theme,
  onToggleTheme,
  onSubpageChange,
  onSelectModule,
  onOpenSettings
}) => {
  // exam: null kapalı, '' karışık, '<moduleId>' tek alan.
  const [examModule, setExamModule] = useState<string | null>(null);
  // null: günlük ders kapalı; '' : bugünün tüm kartları; '<moduleId>': sadece o modülün kartı.
  const [dailyModule, setDailyModule] = useState<string | null>(null);
  const [showRandom, setShowRandom] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(() => getStorageItem<string>(CATEGORY_KEY, MIXED_ID));
  const subpageOpen = examModule !== null || showRandom || dailyModule !== null;

  useEffect(() => {
    onSubpageChange?.(subpageOpen);
  }, [subpageOpen, onSubpageChange]);
  useEffect(() => () => onSubpageChange?.(false), [onSubpageChange]);

  if (examModule !== null) {
    return <MockExam moduleId={examModule || undefined} onExit={() => setExamModule(null)} />;
  }

  if (showRandom) {
    return <DailyLesson progress={progress} setProgress={setProgress} mode="random" onExit={() => setShowRandom(false)} />;
  }

  if (dailyModule !== null) {
    return (
      <DailyLesson
        progress={progress}
        setProgress={setProgress}
        startModuleId={dailyModule || undefined}
        onExit={() => setDailyModule(null)}
      />
    );
  }

  const activeModules = MODULE_REGISTRY.filter((m) => m.meta.status === 'active' && m.component);
  const plannedModules = MODULE_REGISTRY.filter((m) => m.meta.status === 'planned');
  const categories: Category[] = [
    { id: MIXED_ID, name: 'Karışık', look: LOOKS[MIXED_ID] },
    ...activeModules.map((m) => ({
      id: m.meta.id,
      name: m.meta.shortTitle ?? m.meta.title,
      look: LOOKS[m.meta.id] ?? fallbackLook(m),
      module: m
    }))
  ];
  const selected = categories.find((c) => c.id === selectedId) ?? categories[0];
  const selectedModuleId = selected.module?.meta.id;
  const questionCount = Math.min(MAX_QUESTIONS, examPoolFor(selectedModuleId).length);
  const streak = progress.stats.streakDays;
  const stars = getStars();

  const pick = (id: string) => {
    haptic('light');
    setSelectedId(id);
    setStorageItem(CATEGORY_KEY, id);
  };

  const learnSelected = () => {
    if (selected.module) onSelectModule(selected.module.meta.id);
    else setShowRandom(true);
  };

  const startQuiz = () => setExamModule(selectedModuleId ?? '');

  return (
    <div className="hub-surface min-h-screen flex flex-col">
      <header className="h-[68px] px-1 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Profil ve ayarlar"
          className="hub-chip w-[42px] h-[42px] rounded-full flex items-center justify-center active:translate-y-0.5 transition-transform"
        >
          <User className="w-[22px] h-[22px]" strokeWidth={2} />
        </button>
        <div className="flex items-center gap-2">
          <Chip label={`${MAX_LIVES} can`}>
            <Heart className="w-[18px] h-[18px]" fill="var(--heart)" stroke="var(--heart)" strokeWidth={1.5} />
            <span>{MAX_LIVES}</span>
          </Chip>
          <Chip label={`${streak} günlük seri`}>
            <Flame className="w-[18px] h-[18px]" fill="#EA580C" stroke="#EA580C" strokeWidth={1.5} />
            <span>{streak}</span>
          </Chip>
          <Chip label={`${stars} puan`}>
            <Star className="w-[18px] h-[18px]" fill="#D97706" stroke="#D97706" strokeWidth={1.5} />
            <span>{stars}</span>
          </Chip>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Açık moda geç' : 'Koyu moda geç'}
            className="hub-chip w-[42px] h-[42px] rounded-full flex items-center justify-center active:translate-y-0.5 transition-transform"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" strokeWidth={2} /> : <Moon className="w-5 h-5" strokeWidth={2} />}
          </button>
        </div>
      </header>

      <main className="px-1 pt-1 pb-6 flex flex-col">
        {/* Yarışma sahnesi: seçili kategorinin renginde */}
        <section
          className="stage-card relative h-[232px] rounded-[32px] overflow-hidden p-4 flex flex-col justify-between"
          style={lookVars(selected.look)}
          aria-label={`${selected.name} yarışması`}
        >
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 350 232" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <circle cx="175" cy="96" r="62" fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth="3" />
            <circle cx="175" cy="96" r="96" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="3" />
            <circle cx="175" cy="96" r="130" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="3" />
          </svg>
          <span className="shine absolute left-0 top-0 right-0 h-[110px]" />
          <div className="relative flex justify-between">
            <span className="h-9 pl-[11px] pr-[13px] rounded-full bg-black/25 flex items-center gap-[7px] font-extrabold text-[15px]" aria-label={`${questionCount} soru`}>
              <HelpCircle className="w-[18px] h-[18px]" strokeWidth={2.2} />
              {questionCount}
            </span>
            <span className="h-9 pl-[11px] pr-[13px] rounded-full bg-black/25 flex items-center gap-[7px] font-extrabold text-[15px]" aria-label={`Soru başına ${QUESTION_SECONDS} saniye`}>
              <Timer className="w-[18px] h-[18px]" strokeWidth={2.2} />
              {QUESTION_SECONDS}
            </span>
          </div>
          <div className="relative flex items-center justify-center gap-4">
            <span className="glass-orb w-20 h-20 rounded-full flex items-center justify-center">
              <CategoryIcon look={selected.look} size={46} />
            </span>
            <span className="font-elegant font-bold text-[34px] tracking-[-0.01em] text-shadow-3d">{selected.name}</span>
          </div>
          <div className="relative flex gap-3 pb-[5px]">
            <button
              type="button"
              id="hub-learn-selected"
              onClick={learnSelected}
              aria-label={selected.module ? `${selected.name} öğren` : 'Karışık öğren'}
              className="stage-button w-[66px] h-14 rounded-[20px] flex items-center justify-center"
            >
              <BookOpen className="w-[26px] h-[26px]" style={{ color: selected.look.g2 }} strokeWidth={2.2} />
            </button>
            <button
              type="button"
              id="hub-open-mock-exam"
              onClick={startQuiz}
              disabled={EXAM_POOL.length === 0}
              aria-label="Yarışmayı başlat"
              className="stage-button flex-grow h-14 rounded-[20px] flex items-center justify-center disabled:opacity-60"
            >
              <Play className="w-[30px] h-[30px]" fill={selected.look.g2} style={{ color: selected.look.g2 }} strokeWidth={2} />
            </button>
          </div>
        </section>

        <div className="flex items-center gap-2 pt-6 pb-3">
          <LayoutGrid className="w-5 h-5" strokeWidth={2} />
          <h2 className="font-elegant font-bold text-[21px] tracking-[-0.01em]">Kategoriler</h2>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          {categories.map((c) => {
            const on = c.id === selected.id;
            const percent = c.module?.getProgressPercent?.(progress);
            return (
              <button
                key={c.id}
                type="button"
                id={`hub-pick-${c.id}`}
                onClick={() => (on && c.module ? onSelectModule(c.module.meta.id) : pick(c.id))}
                aria-label={on && c.module ? `${c.name} alanını aç` : c.name}
                aria-pressed={on}
                className="cat-tile relative h-[152px] rounded-[28px] overflow-hidden flex flex-col items-center justify-center gap-[9px]"
                style={lookVars(c.look)}
              >
                <span className="shine absolute left-0 top-0 right-0 h-[70px]" />
                <span className="glass-orb relative w-[78px] h-[78px] rounded-full flex items-center justify-center">
                  <CategoryIcon look={c.look} size={46} />
                </span>
                <span className="relative font-elegant font-bold text-[20px] tracking-[0.01em] text-shadow-3d">{c.name}</span>
                {on && (
                  <span className="absolute right-2.5 top-2.5 w-[26px] h-[26px] rounded-full bg-white flex items-center justify-center shadow-[0_2px_0_rgba(0,0,0,0.25)]">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={c.look.g2} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                )}
                {percent !== undefined && percent > 0 && (
                  <span className="absolute left-4 right-4 bottom-3 h-1.5 rounded-full bg-black/20 overflow-hidden" aria-hidden="true">
                    <span className="block h-full rounded-full bg-white/85" style={{ width: `${percent}%` }} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="text-[12px] font-semibold text-center pt-3" style={{ color: 'var(--hub-muted)' }}>
          Seçili kategoriye tekrar dokununca o alanın dersleri açılır.
        </p>

        <div className="pt-5">
          <DailyCard progress={progress} onStart={(moduleId) => setDailyModule(moduleId ?? '')} />
        </div>

        {plannedModules.length > 0 && (
          <div className="grid grid-cols-4 gap-2.5 pt-5">
            {plannedModules.map((module) => {
              const glyph = PLANNED_GLYPH[module.meta.id];
              const Icon = glyph?.icon;
              const name = module.meta.shortTitle ?? module.meta.title;
              return (
                <div key={module.meta.id} className="lock-tile h-14 rounded-[18px] flex items-center justify-center gap-1.5" aria-label={`${name}, yakında`}>
                  {Icon ? (
                    <Icon className="w-[22px] h-[22px]" strokeWidth={2} />
                  ) : (
                    <span className="font-extrabold text-[22px] font-japanese">{glyph?.text ?? name.charAt(0)}</span>
                  )}
                  <Lock className="w-3.5 h-3.5" strokeWidth={2.4} />
                </div>
              );
            })}
          </div>
        )}
      </main>

      <nav
        className="hub-nav sticky bottom-0 mt-auto -mx-4 -mb-8 px-5 pt-2 grid grid-cols-3 rounded-t-[26px]"
        style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}
        aria-label="Ana menü"
      >
        <button type="button" aria-current="page" className="flex flex-col items-center justify-center gap-1 h-[62px]">
          <span className="nav-active w-[58px] h-9 rounded-[18px] flex items-center justify-center">
            <Home className="w-[22px] h-[22px] text-white" fill="#FFFFFF" strokeWidth={2} />
          </span>
          <span className="text-[11px] font-extrabold">Ana</span>
        </button>
        <button
          type="button"
          id="hub-nav-learn"
          onClick={() => setDailyModule('')}
          className="flex flex-col items-center justify-center gap-1 h-[62px]"
          style={{ color: 'var(--hub-muted)' }}
        >
          <span className="w-[58px] h-9 flex items-center justify-center">
            <BookOpen className="w-6 h-6" strokeWidth={2} />
          </span>
          <span className="text-[11px] font-bold">Öğren</span>
        </button>
        <button
          type="button"
          id="hub-nav-quiz"
          onClick={startQuiz}
          disabled={EXAM_POOL.length === 0}
          className="flex flex-col items-center justify-center gap-1 h-[62px]"
          style={{ color: 'var(--hub-muted)' }}
        >
          <span className="w-[58px] h-9 flex items-center justify-center">
            <Trophy className="w-6 h-6" strokeWidth={2} />
          </span>
          <span className="text-[11px] font-bold">Yarış</span>
        </button>
      </nav>
    </div>
  );
};
