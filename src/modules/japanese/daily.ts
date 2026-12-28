import type { DailyItem } from '../types';
import { buildCheck } from '../../lib/dailyCheck';
import { KANA_DATA } from './data/kanaData';

/** Japonca günlük sırası: her gün bir kana (hiragana + katakana birlikte), veri dosyasındaki sırayla
 * önce temel sesler, sonra sesli/yarı sesli ve birleşik sesler. */
export const JAPANESE_DAILY: DailyItem[] = KANA_DATA.map((kana, i) => {
  const sameGroup = KANA_DATA.filter((k) => k.category === kana.category && k.id !== kana.id);
  const pool = sameGroup.length >= 3 ? sameGroup : KANA_DATA.filter((k) => k.id !== kana.id);
  const distractors = [3, 7, 11, 17, 23]
    .map((step) => pool[(i + step) % pool.length].romaji)
    .filter((r) => r !== kana.romaji);
  const askKatakana = i % 2 === 1;
  const shown = askKatakana ? kana.katakana : kana.hiragana;
  const word = kana.sampleWords[0];

  return {
    id: kana.id,
    title: `${kana.hiragana} · ${kana.katakana}`,
    glyph: kana.hiragana,
    glyphAlt: kana.katakana,
    subtitle: `Okunuşu: ${kana.romaji}`,
    body: `${kana.trPronunciation} Hiragana ile ${kana.hiragana}, katakana ile ${kana.katakana} olarak yazılır.`,
    tip: kana.mnemonic,
    facts: [
      ...(word ? [{ label: 'Örnek kelime', value: `${word.word} (${word.romaji}): ${word.meaningTr}` }] : []),
      { label: 'Çizgi sayısı', value: String(kana.strokeCount) }
    ],
    speak: { text: kana.hiragana, lang: 'ja' as const },
    // Her 4 kartta bir: bugünkü kana + önceki 3 günün kanası ile eşleştirme (aralıklı tekrar).
    check:
      i >= 3 && i % 4 === 3
        ? {
            kind: 'match' as const,
            prompt: 'Bugünkü ve son üç günün harflerini okunuşlarıyla eşleştir.',
            pairs: KANA_DATA.slice(i - 3, i + 1).map((k) => ({ left: k.hiragana, right: k.romaji })),
            explanation: KANA_DATA.slice(i - 3, i + 1).map((k) => `${k.hiragana} = ${k.romaji}`).join(', ')
          }
        : buildCheck(
            `${askKatakana ? 'Katakana' : 'Hiragana'} 「${shown}」 nasıl okunur?`,
            kana.romaji,
            distractors,
            i + 1,
            `${shown} = ${kana.romaji}. ${kana.mnemonic}`
          )
  };
});
