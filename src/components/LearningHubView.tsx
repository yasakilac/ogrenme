import React, { useEffect, useState } from 'react';
import { Flame, Star, Trophy, Lock, Settings, Code2, Globe2, Shuffle, Languages, Layers, Sun, Moon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { UserProgressData } from '../types';
import { MODULE_REGISTRY } from '../modules/registry';
import type { LearningModule } from '../modules/types';
import { MockExam, EXAM_POOL } from './MockExam';
import { getStars } from '../lib/rewards';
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

/** Planlanan modüller için karo ikonu (metin glif ya da çizgi ikon) ve modül rengi. */
const PLANNED_GLYPH: Record<string, { text?: string; icon?: LucideIcon; color: string }> = {
  kanji: { text: '漢', color: '#9F1239' },
  python: { icon: Code2, color: '#854D0E' },
  history_culture: { icon: Globe2, color: '#3F6212' }
};

const tileVars = (color: string) => ({ ['--a' as string]: color }) as React.CSSProperties;

/** Kare "tuş" karo: üstte büyük ikon, altında zarif yazıyla ad, en altta ince ilerleme çizgisi. */
const ModuleTile: React.FC<{ module: LearningModule; percent: number; onOpen: () => void }> = ({ module, percent, onOpen }) => {
  const { meta } = module;
  const color = meta.accent?.color ?? '#1C1B19';
  const Icon = meta.icon;
  return (
    <button
      type="button"
      id={`hub-open-${meta.id}`}
      onClick={onOpen}
      className="keycap aspect-square rounded-[26px] p-4 flex flex-col items-center justify-center gap-3 text-center"
      style={tileVars(color)}
    >
      <span className="tile-icon w-[78px] h-[78px] rounded-[24px] flex items-center justify-center">
        {Icon ? (
          <Icon className="w-10 h-10" strokeWidth={1.6} />
        ) : (
          <span className="font-japanese font-black text-[40px] leading-none">{meta.glyph ?? meta.title.charAt(0)}</span>
        )}
      </span>
      <span className="font-elegant text-[21px] font-semibold leading-tight tracking-[-0.01em]">
        {meta.shortTitle ?? meta.title}
      </span>
      <span className="w-14 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--cap-border)' }} aria-hidden="true">
        <span className="block h-full rounded-full" style={{ width: `${Math.max(4, percent)}%`, background: 'var(--a)' }} />
      </span>
      <span className="sr-only">%{percent} tamamlandı</span>
    </button>
  );
};

const ActionTile: React.FC<{
  id: string;
  icon: LucideIcon;
  title: string;
  hint: string;
  variant: 'plain' | 'quiz';
  disabled?: boolean;
  onClick: () => void;
}> = ({ id, icon: Icon, title, hint, variant, disabled, onClick }) => (
  <button
    type="button"
    id={id}
    onClick={onClick}
    disabled={disabled}
    className={`${variant === 'quiz' ? 'keycap keycap-quiz' : 'keycap'} aspect-square rounded-[26px] p-4 flex flex-col items-center justify-center gap-3 text-center disabled:opacity-60`}
  >
    <span
      className="w-[78px] h-[78px] rounded-[24px] flex items-center justify-center"
      style={
        variant === 'quiz'
          ? { background: 'radial-gradient(circle at 35% 30%, #3A4B75 0%, #24314F 100%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.15)' }
          : { background: 'radial-gradient(circle at 35% 30%, #3A3936 0%, #1C1B19 100%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.18)' }
      }
    >
      <Icon className="w-10 h-10" style={{ color: variant === 'quiz' ? '#FCD34D' : '#FFFFFF' }} strokeWidth={1.6} />
    </span>
    <span className="font-elegant text-[21px] font-semibold leading-tight tracking-[-0.01em]">{title}</span>
    <span className="text-[12px] font-semibold leading-tight" style={{ color: variant === 'quiz' ? '#C7D0E4' : 'var(--hub-muted)' }}>
      {hint}
    </span>
  </button>
);

const SectionTitle: React.FC<{ icon: LucideIcon; children: React.ReactNode }> = ({ icon: Icon, children }) => (
  <div className="pt-4 pb-0.5 flex items-center gap-2 px-1">
    <Icon className="w-[18px] h-[18px]" style={{ color: 'var(--hub-muted)' }} />
    <h2 className="font-elegant text-[20px] font-semibold tracking-[-0.01em]">{children}</h2>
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
  const [showExam, setShowExam] = useState(false);
  // null: günlük ders kapalı; '' : bugünün tüm kartları; '<moduleId>': sadece o modülün kartı.
  const [dailyModule, setDailyModule] = useState<string | null>(null);
  const [showRandom, setShowRandom] = useState(false);
  const subpageOpen = showExam || showRandom || dailyModule !== null;

  useEffect(() => {
    onSubpageChange?.(subpageOpen);
  }, [subpageOpen, onSubpageChange]);
  useEffect(() => () => onSubpageChange?.(false), [onSubpageChange]);

  if (showExam) {
    return <MockExam onExit={() => setShowExam(false)} />;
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

  const activeModules = MODULE_REGISTRY.filter((m) => m.meta.status === 'active');
  const languageModules = activeModules.filter((m) => m.meta.category === 'Dil');
  const otherModules = activeModules.filter((m) => m.meta.category !== 'Dil');
  const plannedModules = MODULE_REGISTRY.filter((m) => m.meta.status === 'planned');
  const streak = progress.stats.streakDays;
  const stars = getStars();

  const grid = (list: LearningModule[]) => (
    <div className="grid grid-cols-2 gap-3.5">
      {list.map((m) => (
        <ModuleTile key={m.meta.id} module={m} percent={m.getProgressPercent?.(progress) ?? 0} onOpen={() => onSelectModule(m.meta.id)} />
      ))}
    </div>
  );

  return (
    <div className="hub-surface pb-14 min-h-screen">
      <header className="h-[68px] px-1 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="keycap w-10 h-10 rounded-[13px] flex items-center justify-center font-elegant font-semibold text-[22px]"
            style={{
              ['--cap-top' as string]: '#34332F',
              ['--cap-bottom' as string]: '#1C1B19',
              ['--cap-border' as string]: '#1C1B19',
              color: '#F7F4EE'
            }}
          >
            ö
          </div>
          <span className="font-elegant font-semibold text-[25px] tracking-[-0.02em]">öğren</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="hub-chip h-9 px-3 rounded-full flex items-center gap-1.5 font-bold text-sm" aria-label={`${streak} günlük seri`}>
            <Flame className="w-[18px] h-[18px]" fill="#EA580C" stroke="#EA580C" strokeWidth={1.5} />
            <span>{streak}</span>
          </div>
          <div className="hub-chip h-9 px-3 rounded-full flex items-center gap-1.5 font-bold text-sm" aria-label={`${stars} yıldız`}>
            <Star className="w-[18px] h-[18px]" fill="#D97706" stroke="#D97706" strokeWidth={1.5} />
            <span>{stars}</span>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Açık moda geç' : 'Koyu moda geç'}
            className="hub-chip w-9 h-9 rounded-full flex items-center justify-center active:translate-y-0.5 transition-transform"
          >
            {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" strokeWidth={1.9} /> : <Moon className="w-[18px] h-[18px]" strokeWidth={1.9} />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Ayarlar"
            className="hub-chip w-9 h-9 rounded-full flex items-center justify-center active:translate-y-0.5 transition-transform"
          >
            <Settings className="w-[18px] h-[18px]" style={{ color: 'var(--hub-muted)' }} strokeWidth={1.8} />
          </button>
        </div>
      </header>

      <div className="px-1 pt-1 flex flex-col gap-3.5">
        <DailyCard progress={progress} onStart={(moduleId) => setDailyModule(moduleId ?? '')} />

        <div className="grid grid-cols-2 gap-3.5 pt-1">
          <ActionTile
            id="hub-open-random"
            icon={Shuffle}
            title="Rastgele öğren"
            hint="Her alandan 5 kart"
            variant="plain"
            onClick={() => setShowRandom(true)}
          />
          <ActionTile
            id="hub-open-mock-exam"
            icon={Trophy}
            title="Bilgi Yarışması"
            hint="Tüm konulardan sorular"
            variant="quiz"
            disabled={EXAM_POOL.length === 0}
            onClick={() => setShowExam(true)}
          />
        </div>

        {languageModules.length > 0 && (
          <>
            <SectionTitle icon={Languages}>Dil Öğren</SectionTitle>
            {grid(languageModules)}
          </>
        )}

        {otherModules.length > 0 && (
          <>
            <SectionTitle icon={Layers}>Öğrenme Alanları</SectionTitle>
            {grid(otherModules)}
          </>
        )}

        {plannedModules.length > 0 && (
          <>
            <SectionTitle icon={Lock}>Yakında</SectionTitle>
            <div className="grid grid-cols-3 gap-3">
              {plannedModules.map((module) => {
                const glyph = PLANNED_GLYPH[module.meta.id];
                const Icon = glyph?.icon;
                return (
                  <div
                    key={module.meta.id}
                    className="keycap aspect-square rounded-[22px] flex flex-col items-center justify-center gap-2 opacity-80"
                    style={tileVars(glyph?.color ?? '#6B665E')}
                  >
                    <span className="tile-icon w-12 h-12 rounded-[15px] flex items-center justify-center">
                      {Icon ? (
                        <Icon className="w-6 h-6" strokeWidth={1.7} />
                      ) : (
                        <span className="font-japanese font-black text-2xl leading-none">{glyph?.text ?? module.meta.title.charAt(0)}</span>
                      )}
                    </span>
                    <span className="font-elegant text-[15px] font-semibold text-center px-1 leading-tight">
                      {module.meta.shortTitle ?? module.meta.title}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
