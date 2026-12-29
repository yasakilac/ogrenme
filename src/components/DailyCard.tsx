import React from 'react';
import { ArrowRight, Check, Sun, RotateCcw } from 'lucide-react';
import type { UserProgressData } from '../types';
import { getTodayEntries, getWeekStrip, getTotalLearned, shortDayName } from '../lib/daily';
import { themedAccent } from '../lib/theme';

interface DailyCardProps {
  progress: UserProgressData;
  /** moduleId verilirse sadece o modülün kartı açılır. */
  onStart: (moduleId?: string) => void;
}

/** Hub'ın en üstündeki "Bugün" kartı: her alandan günün kavramı, haftalık şerit ve başlat butonu. */
export const DailyCard: React.FC<DailyCardProps> = ({ progress, onStart }) => {
  const entries = getTodayEntries(progress);
  if (entries.length === 0) return null;

  const doneCount = entries.filter((e) => e.done).length;
  const allDone = doneCount === entries.length;
  const week = getWeekStrip(progress);
  const totalLearned = getTotalLearned(progress);

  return (
    <section className="keycap keycap-daily rounded-[28px] p-[18px] flex flex-col gap-3.5" aria-labelledby="daily-title">
      <div className="flex items-center gap-3">
        <div
          className="w-12 h-12 rounded-[15px] flex items-center justify-center shrink-0"
          style={{
            background: 'radial-gradient(circle at 35% 30%, #8B74F2 0%, #5B3FD0 100%)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 3px 0 rgba(46,37,96,.35)'
          }}
        >
          <Sun className="w-6 h-6 text-white" strokeWidth={1.9} />
        </div>
        <div className="flex-grow min-w-0">
          <h2 id="daily-title" className="font-elegant font-semibold text-[23px] leading-tight tracking-[-0.01em]">
            Günün öğrenmesi
          </h2>
          <p className="text-[13px] font-semibold opacity-80">
            {allDone
              ? 'Hepsi tamam. Yarın yenileri gelecek.'
              : `${entries.length - doneCount} kart seni bekliyor, yaklaşık ${Math.max(2, (entries.length - doneCount) * 2)} dk`}
          </p>
        </div>
        <span
          className="h-9 min-w-9 px-2.5 rounded-full flex items-center justify-center font-extrabold text-sm shrink-0"
          style={{ background: 'var(--cap-top)', color: 'var(--daily-accent)', boxShadow: '0 2px 0 var(--daily-edge)' }}
          aria-label={`${doneCount} / ${entries.length} tamamlandı`}
        >
          {doneCount}/{entries.length}
        </span>
      </div>

      <ul className="flex flex-col gap-2">
        {entries.map((e) => {
          const accent = themedAccent(e.module.meta.accent);
          const Icon = e.module.meta.icon;
          return (
            <li key={e.module.meta.id}>
              <button
                type="button"
                onClick={() => onStart(e.module.meta.id)}
                className="keycap w-full flex items-center gap-3 p-2.5 pr-3 rounded-[18px] text-left"
                style={{ ['--a' as string]: accent.color }}
              >
                <span className="tile-icon w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 font-japanese font-black text-lg">
                  {e.item.glyph ?? (Icon ? <Icon className="w-5 h-5" strokeWidth={1.9} /> : e.module.meta.glyph)}
                </span>
                <span className="flex-grow min-w-0">
                  <span className="tile-accent-text block text-[11px] font-bold uppercase tracking-wider">
                    {e.module.meta.shortTitle ?? e.module.meta.title}
                    {e.review ? ' · tekrar' : ''}
                  </span>
                  <span className="block font-bold text-[15px] truncate" style={{ color: 'var(--hub-fg)' }}>{e.item.title}</span>
                </span>
                {e.done ? (
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                    style={{ background: e.correct ? '#DBEAFE' : '#FFEDD5', color: e.correct ? '#1D4ED8' : '#C2410C' }}
                    aria-label="Tamamlandı"
                  >
                    {e.correct ? <Check className="w-4 h-4" strokeWidth={3} /> : <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  </span>
                ) : (
                  <ArrowRight className="w-5 h-5 shrink-0" style={{ color: 'var(--hub-muted)' }} />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center justify-between gap-1" aria-label="Son 7 gün">
        {week.map((d) => (
          <div key={d.date} className="flex flex-col items-center gap-1 flex-1">
            <span
              className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-extrabold"
              style={
                d.count > 0
                  ? { background: 'var(--daily-accent-strong)', color: '#FFFFFF' }
                  : d.isToday
                    ? { background: 'var(--cap-top)', color: 'var(--daily-accent)', border: '2px dashed var(--daily-accent)' }
                    : { background: 'color-mix(in oklab, var(--cap-top) 60%, transparent)', color: 'var(--daily-fg)' }
              }
            >
              {d.count > 0 ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : ''}
            </span>
            <span className="text-[10px] font-bold" style={{ color: d.isToday ? 'var(--daily-accent)' : 'var(--daily-fg)', opacity: d.isToday ? 1 : 0.75 }}>
              {shortDayName(d.date)}
            </span>
          </div>
        ))}
      </div>

      {!allDone && (
        <button
          type="button"
          id="hub-start-daily"
          onClick={() => onStart()}
          className="keycap h-[54px] rounded-[18px] font-bold text-[15px] text-white flex items-center justify-center gap-2"
          style={{
            ['--cap-top' as string]: '#6E55E0',
            ['--cap-bottom' as string]: '#4C35B5',
            ['--cap-border' as string]: '#4C35B5',
            ['--cap-edge' as string]: '#33237F',
            ['--cap-highlight' as string]: 'rgba(255,255,255,.3)'
          }}
        >
          {doneCount === 0 ? 'Bugünkü derse başla' : 'Kaldığın yerden devam et'}
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
      {totalLearned > 0 && (
        <p className="text-center text-xs font-semibold opacity-80">
          Şimdiye kadar {totalLearned} kavram öğrendin.
        </p>
      )}
    </section>
  );
};
