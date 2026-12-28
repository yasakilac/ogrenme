import type { DailyItem } from '../types';
import { buildCheck } from '../../lib/dailyCheck';
import {
  ANALOGY_ITEMS,
  CATEGORIZE_ITEMS,
  CLOZE_ITEMS,
  FLASHCARDS_DATA,
  SEQUENCE_ITEMS,
  TRUE_FALSE_ITEMS,
  type FlashcardItem
} from './data/photographyData';

/** Her kavram kartının kontrol sorusu. Doğru/yanlış maddeleri ilgili kavrama bağlanır,
 * diğerleri kartın kendi kuralından yazıldı. */
const cl1 = CLOZE_ITEMS[0];
const seq1 = SEQUENCE_ITEMS[0];

const CHECKS: Record<string, DailyItem['check']> = {
  'fc-4': cl1
    ? {
        kind: 'cloze',
        prompt: cl1.title,
        before: cl1.textBefore,
        after: ` ${cl1.textBetween} ${cl1.secondBlankAnswer ?? ''}${cl1.textAfter}`.replace(/\s+\./, '.'),
        options: cl1.options.filter((o) => o !== cl1.secondBlankAnswer && !/mal[ıi]y[ıi]z$/.test(o)),
        answer: cl1.blankAnswer,
        explanation: cl1.explanation
      }
    : buildCheck(
        'Diyaframı 1 stop kıstın. Fotoğrafın kararmaması için ne yapmalısın?',
        'Enstantaneyi 1 stop uzatmak ya da ISO\'yu 1 stop artırmak',
        ['ISO\'yu 1 stop düşürmek', 'Enstantaneyi 1 stop kısaltmak', 'Hiçbir şey, pozlama değişmez'],
        4
      ),
  'fc-6': buildCheck(
    'Kar manzarası çekerken pozometrede hangi telafi önerilir?',
    '+1 EV',
    ['-1 EV', '-3 EV', 'Telafi gerekmez'],
    6,
    'Pozometre karı %18 griye çekip koyu gösterir; +1 EV ile kar beyaz kalır.'
  ),
  'fc-7': buildCheck(
    'Histogram sağ duvara yaslanıp tırmanıyorsa bu ne demektir?',
    'Parlak alanlarda detay kaybı (patlama)',
    ['Gölgeler çökmüş', 'Pozlama kusursuz', 'Fotoğraf bulanık'],
    7,
    'Sağ uç saf beyazdır; oraya yığılma, parlak bölgelerin yandığını gösterir.'
  ),
  'fc-8': seq1
    ? {
        kind: 'order',
        prompt: seq1.instruction,
        items: [...seq1.items].sort((a, b) => a.correctOrder - b.correctOrder).map((i) => i.label),
        explanation: seq1.explanation
      }
    : buildCheck(
        'ISO 200\'den ISO 400\'e çıkmak ışığı nasıl değiştirir?',
        'Işığı 2 katına çıkarır (+1 stop)',
        ['Işığı yarıya indirir (-1 stop)', 'Işığı 4 katına çıkarır', 'Işığı değiştirmez'],
        8
      )
};

const TF_FOR_CARD: Record<string, number> = { 'fc-1': 0, 'fc-2': 1, 'fc-3': 2, 'fc-5': 3 };

const cardCheck = (card: FlashcardItem): DailyItem['check'] => {
  const tfIndex = TF_FOR_CARD[card.id];
  if (tfIndex !== undefined && TRUE_FALSE_ITEMS[tfIndex]) {
    const tf = TRUE_FALSE_ITEMS[tfIndex];
    return { kind: 'truefalse', statement: tf.statement, isTrue: tf.isTrue, explanation: tf.explanation };
  }
  return CHECKS[card.id] ?? buildCheck(`"${card.title}" hangi gruba girer?`, card.category, ['Diyafram', 'Enstantane', 'ISO', 'Pozlama'], 1);
};

const cardItem = (card: FlashcardItem): DailyItem => ({
  id: card.id,
  title: card.title,
  subtitle: card.category,
  body: `${card.summary} ${card.details}`,
  tip: card.formulaOrRule,
  facts: [{ label: 'Fotoğrafa etkisi', value: card.visualEffect }],
  speak: { text: `${card.title}. ${card.summary}`, lang: 'tr' },
  check: cardCheck(card)
});

const analogyItems: DailyItem[] = ANALOGY_ITEMS.map((a) => {
  const correctIndex = a.options.indexOf(a.correctOption);
  return {
    id: a.id,
    title: `Benzetme: ${a.premiseA}`,
    subtitle: 'Kavramı gündelik bir şeye bağla',
    body: `${a.premiseA}, ${a.premiseB} gibi çalışır. Aynı mantıkla ${a.targetC} neye benzer?`,
    tip: 'Bir kavramı tanıdık bir nesneye benzetmek, onu hatırlamayı kolaylaştırır.',
    speak: { text: `${a.premiseA}, ${a.premiseB} gibi çalışır.`, lang: 'tr' as const },
    check: {
      kind: 'choice' as const,
      question: `${a.targetC} neye benzer?`,
      options: a.options,
      correctIndex: correctIndex < 0 ? 0 : correctIndex,
      explanation: a.explanation
    }
  };
});

/** Üç ayarı birbirinden ayırma kartı: gruplama verisinden eşleştirme. */
const groupingItem: DailyItem | null = (() => {
  const picked: { left: string; right: string }[] = [];
  const seen = new Set<string>();
  for (const c of CATEGORIZE_ITEMS) {
    if (seen.has(c.correctCategory)) continue;
    seen.add(c.correctCategory);
    picked.push({ left: c.text, right: c.correctCategory });
  }
  if (picked.length < 3) return null;
  return {
    id: 'grp-1',
    title: 'Üç ayarı ayırt et',
    subtitle: 'Diyafram · Enstantane · ISO',
    body: 'Diyafram ışığın girdiği deliğin genişliğini, enstantane ışığın ne kadar süre gireceğini, ISO ise sensörün o ışığa ne kadar duyarlı olacağını belirler. Her etkiyi doğru ayara bağlamak, sahada hızlı karar vermenin temelidir.',
    tip: 'Bulanık arka plan: diyafram. Donmuş ya da akan hareket: enstantane. Kumlanma: ISO.',
    speak: { text: 'Diyafram, enstantane ve ISO farklı şeyleri kontrol eder.', lang: 'tr' },
    check: {
      kind: 'match',
      prompt: 'Her etkiyi onu kontrol eden ayarla eşleştir.',
      pairs: picked,
      explanation: 'Delik genişliği diyafram, süre enstantane, duyarlılık ISO.'
    }
  };
})();

/** Fotoğraf günlük sırası: 8 temel kavram, araya iki benzetme ve bir eşleştirme kartı. */
export const PHOTO_DAILY: DailyItem[] = (() => {
  const cards = FLASHCARDS_DATA.map(cardItem);
  const list: (DailyItem | null | undefined)[] = [
    ...cards.slice(0, 3),
    groupingItem,
    cards[3],
    analogyItems[0],
    ...cards.slice(4),
    ...analogyItems.slice(1)
  ];
  return list.filter((x): x is DailyItem => Boolean(x));
})();
