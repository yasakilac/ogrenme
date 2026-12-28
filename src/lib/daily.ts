import type { DailyState, ModuleDailyState, UserProgressData } from '../types';
import type { DailyItem, LearningModule } from '../modules/types';
import { MODULE_REGISTRY } from '../modules/registry';
import { saveProgress } from '../utils/storage';
import { addStars } from './rewards';

/**
 * Günlük öğrenme akışı.
 *
 * Kurallar:
 *  - Her gün (kişinin yerel tarihine göre) her aktif modülden bir kart gelir.
 *  - Kart, modülün `daily` dizisinde henüz öğrenilmemiş ilk öğedir; kontrol sorusu
 *    cevaplanınca (doğru ya da yanlış) öğrenilmiş sayılır ve o gün için kart kilitlenir.
 *  - Modülün tüm kartları bitince o modül "tekrar" moduna geçer: her gün öğrenilmiş
 *    kartlardan biri sırayla tekrar sorulur.
 *  - Durum UserProgressData.daily içinde tutulur; böylece bulut senkronu da taşır.
 */

export const DAILY_STAR_REWARD = 5;

/** Yerel takvim günü (YYYY-MM-DD). toISOString UTC'ye kaydığı için kullanılmaz. */
export const localDateKey = (d: Date = new Date()): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const dayNumber = (dateKey: string): number => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
};

export const getDailyModules = (): LearningModule[] =>
  MODULE_REGISTRY.filter((m) => m.meta.status === 'active' && m.component && (m.daily?.length ?? 0) > 0);

const emptyState = (): DailyState => ({ modules: {}, history: {} });

const moduleState = (progress: UserProgressData, moduleId: string): ModuleDailyState =>
  progress.daily?.modules[moduleId] ?? { learned: [] };

export interface TodayEntry {
  module: LearningModule;
  item: DailyItem;
  /** Bugün tamamlandı mı. */
  done: boolean;
  /** Tamamlandıysa ilk cevap doğru muydu. */
  correct?: boolean;
  /** Tüm kartlar bitti, bu bir tekrar kartı. */
  review: boolean;
  /** Bu kart modülde kaçıncı (1'den). */
  position: number;
  total: number;
  learnedCount: number;
}

/** Bir modül için bugünün kartı. Saf fonksiyon: hiçbir şey yazmaz. */
export const getTodayEntry = (
  module: LearningModule,
  progress: UserProgressData,
  today: string = localDateKey()
): TodayEntry | null => {
  const items = module.daily ?? [];
  if (items.length === 0) return null;
  const state = moduleState(progress, module.meta.id);
  const learned = new Set(state.learned);
  const learnedCount = items.filter((i) => learned.has(i.id)).length;

  if (state.last?.date === today) {
    const item = items.find((i) => i.id === state.last!.itemId);
    if (item) {
      return {
        module,
        item,
        done: true,
        correct: state.last.correct,
        review: state.last.review,
        position: items.indexOf(item) + 1,
        total: items.length,
        learnedCount
      };
    }
  }

  const next = items.find((i) => !learned.has(i.id));
  if (next) {
    return {
      module,
      item: next,
      done: false,
      review: false,
      position: items.indexOf(next) + 1,
      total: items.length,
      learnedCount
    };
  }

  // Hepsi öğrenildi: gün numarasına göre sırayla tekrar.
  const learnedItems = items.filter((i) => learned.has(i.id));
  const item = learnedItems[dayNumber(today) % learnedItems.length];
  return {
    module,
    item,
    done: false,
    review: true,
    position: items.indexOf(item) + 1,
    total: items.length,
    learnedCount
  };
};

export const getTodayEntries = (progress: UserProgressData, today: string = localDateKey()): TodayEntry[] =>
  getDailyModules()
    .map((m) => getTodayEntry(m, progress, today))
    .filter((e): e is TodayEntry => e !== null);

/** Kontrol sorusu cevaplanınca çağrılır: kartı öğrenildi işaretler, kaydeder, yıldız verir. */
export const completeDailyItem = (
  progress: UserProgressData,
  entry: TodayEntry,
  correct: boolean,
  today: string = localDateKey()
): UserProgressData => {
  const daily = progress.daily ?? emptyState();
  const prev = daily.modules[entry.module.meta.id] ?? { learned: [] };
  if (prev.last?.date === today) return progress; // bugün zaten tamamlandı

  const learned = prev.learned.includes(entry.item.id) ? prev.learned : [...prev.learned, entry.item.id];
  const updated: UserProgressData = {
    ...progress,
    daily: {
      modules: {
        ...daily.modules,
        [entry.module.meta.id]: {
          learned,
          last: { date: today, itemId: entry.item.id, correct, review: entry.review }
        }
      },
      history: { ...daily.history, [today]: (daily.history[today] ?? 0) + 1 }
    }
  };
  saveProgress(updated);
  if (correct) addStars(DAILY_STAR_REWARD);
  return updated;
};

/** Son 7 günün (bugün dahil, eskiden yeniye) tamamlanan kart sayıları. */
export const getWeekStrip = (
  progress: UserProgressData,
  today: string = localDateKey()
): { date: string; count: number; isToday: boolean }[] => {
  const history = progress.daily?.history ?? {};
  const [y, m, d] = today.split('-').map(Number);
  return Array.from({ length: 7 }, (_, i) => {
    const date = localDateKey(new Date(y, m - 1, d - (6 - i)));
    return { date, count: history[date] ?? 0, isToday: i === 6 };
  });
};

/** Arka arkaya en az bir günlük kartın tamamlandığı gün sayısı (bugün henüz yapılmadıysa dünden geriye sayar). */
export const getDailyStreak = (progress: UserProgressData, today: string = localDateKey()): number => {
  const history = progress.daily?.history ?? {};
  const [y, m, d] = today.split('-').map(Number);
  let offset = (history[today] ?? 0) > 0 ? 0 : 1;
  let streak = 0;
  for (;;) {
    const key = localDateKey(new Date(y, m - 1, d - offset));
    if ((history[key] ?? 0) === 0) break;
    streak += 1;
    offset += 1;
  }
  return streak;
};

export const getTotalLearned = (progress: UserProgressData): number =>
  getDailyModules().reduce((sum, m) => {
    const learned = new Set(moduleState(progress, m.meta.id).learned);
    return sum + (m.daily ?? []).filter((i) => learned.has(i.id)).length;
  }, 0);

const TR_DAYS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
export const shortDayName = (dateKey: string): string => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return TR_DAYS[new Date(y, m - 1, d).getDay()];
};

/** "Rastgele öğren": tüm modüllerin kartlarından, günlük akışı etkilemeyen karışık bir oturum. */
export const RANDOM_STAR_REWARD = 1;

export const getRandomEntries = (count = 5): TodayEntry[] => {
  const pool = getDailyModules().flatMap((module) =>
    (module.daily ?? []).map((item, i) => ({ module, item, position: i + 1, total: module.daily!.length }))
  );
  const picked: typeof pool = [];
  const copy = [...pool];
  while (picked.length < count && copy.length > 0) {
    picked.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  }
  return picked.map((p) => ({ ...p, done: false, review: false, learnedCount: 0 }));
};
