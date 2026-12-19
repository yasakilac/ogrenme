import type { DailyItem } from '../types';
import { buildCheck } from '../../lib/dailyCheck';
import { HANGUL_CONCEPTS, HANGUL_CONSONANTS, HANGUL_VOWELS, HANGUL_WORDS, type HangulLetter } from './data';

const letterItem = (letter: HangulLetter, i: number, ordered: HangulLetter[]): DailyItem => {
  const sameKind = letter.kind === 'ünsüz' ? HANGUL_CONSONANTS : HANGUL_VOWELS;
  const pool = sameKind.filter((l) => l.id !== letter.id);
  const distractors = [2, 5, 7].map((s) => pool[(i + s) % pool.length].romaja);
  const prev = ordered.slice(Math.max(0, i - 3), i + 1);
  return {
    id: `l-${letter.id}`,
    title: `${letter.char} · ${letter.romaja}`,
    glyph: letter.char,
    subtitle: `${letter.kind === 'ünsüz' ? 'Ünsüz' : 'Ünlü'} · ${letter.name}`,
    body: `${letter.trSound} Örnek: ${letter.example.word} (${letter.example.romaja}), "${letter.example.meaningTr}".`,
    tip: letter.mnemonic,
    facts: [{ label: 'Örnek kelime', value: `${letter.example.word} (${letter.example.romaja}): ${letter.example.meaningTr}` }],
    speak: { text: letter.example.word, lang: 'ko' },
    check:
      i % 4 === 3 && prev.length === 4
        ? {
            kind: 'match',
            prompt: 'Bugünkü ve son üç günün harflerini sesleriyle eşleştir.',
            pairs: prev.map((l) => ({ left: l.char, right: l.romaja })),
            explanation: prev.map((l) => `${l.char} = ${l.romaja}`).join(', ')
          }
        : buildCheck(`${letter.char} hangi sesi verir?`, letter.romaja, distractors, i + 1, `${letter.char} = ${letter.romaja}. ${letter.mnemonic}`)
  };
};

const CONCEPT_GLYPH: Record<string, string> = { 'c-block': '한', 'c-ieung': '아', 'c-batchim': '밥', 'c-aspirated': 'ㅋ' };

const conceptItem = (c: (typeof HANGUL_CONCEPTS)[number], i: number): DailyItem => {
  const checks: Record<string, DailyItem['check']> = {
    'c-block': { kind: 'choice', question: 'ㄴ + ㅏ hangi heceyi oluşturur?', options: ['나', '노', '너', '니'], correctIndex: 0, explanation: 'ㄴ (n) + ㅏ (a) = 나 (na). Dik ünlü sağa yazılır.' },
    'c-ieung': { kind: 'truefalse', statement: '아 hecesinin başındaki ㅇ "ng" diye okunur.', isTrue: false, explanation: 'Başta sessizdir; 아 sadece "a" okunur.' },
    'c-batchim': { kind: 'choice', question: '밥 kelimesi nasıl okunur?', options: ['bap', 'bab', 'pap', 'bam'], correctIndex: 0, explanation: 'Sondaki ㅂ "p" okunur.' },
    'c-aspirated': {
      kind: 'match',
      prompt: 'Temel ünsüzü nefesli eşiyle eşleştir.',
      pairs: [
        { left: 'ㄱ', right: 'ㅋ' },
        { left: 'ㄷ', right: 'ㅌ' },
        { left: 'ㅂ', right: 'ㅍ' },
        { left: 'ㅈ', right: 'ㅊ' }
      ],
      explanation: 'Fazladan çizgi = fazladan nefes.'
    }
  };
  return {
    id: c.id,
    title: c.title,
    glyph: CONCEPT_GLYPH[c.id],
    subtitle: c.example,
    body: c.body,
    tip: c.tip,
    speak: { text: c.body, lang: 'tr' },
    check: checks[c.id] ?? buildCheck(c.title, c.tip, [], i)
  };
};

const wordItem = (w: (typeof HANGUL_WORDS)[number], i: number): DailyItem => ({
  id: w.id,
  title: w.word,
  glyph: w.word.length <= 3 ? w.word : undefined,
  subtitle: w.romaja,
  body: `"${w.word}" (${w.romaja}) Türkçede "${w.meaningTr}" demektir. Hecelerini tek tek okumayı dene.`,
  tip: `Okunuşu: ${w.romaja}`,
  speak: { text: w.word, lang: 'ko' },
  check: buildCheck(
    `"${w.word}" ne demektir?`,
    w.meaningTr,
    HANGUL_WORDS.filter((x) => x.id !== w.id).map((x) => x.meaningTr),
    i + 3
  )
});

/** Korece günlük sırası: önce 14 ünsüz ve 10 ünlü (dönüşümlü), sonra hece kuralları, sonra kelimeler. */
export const HANGUL_DAILY: DailyItem[] = (() => {
  const letters: HangulLetter[] = [];
  const n = Math.max(HANGUL_CONSONANTS.length, HANGUL_VOWELS.length);
  for (let i = 0; i < n; i++) {
    if (HANGUL_VOWELS[i]) letters.push(HANGUL_VOWELS[i]);
    if (HANGUL_CONSONANTS[i]) letters.push(HANGUL_CONSONANTS[i]);
  }
  const letterItems = letters.map((l, i) => letterItem(l, i, letters));
  const concepts = HANGUL_CONCEPTS.map(conceptItem);
  // İlk kural kartı ilk 6 harften sonra gelir ki hemen hece kurmaya başlansın.
  return [...letterItems.slice(0, 6), concepts[0], ...letterItems.slice(6, 12), concepts[1], ...letterItems.slice(12), concepts[2], concepts[3], ...HANGUL_WORDS.map(wordItem)];
})();
