import type { Technique } from '../techniques/types';

/* Modüllerin daily.ts dosyalarının kullandığı yardımcılar. Bilerek registry'yi import etmez
 * (registry → modül → daily.ts → burası zinciri döngüye girmesin). */

/** Kontrol sorusu şıklarını karıştırmak için tohumlu, tekrarlanabilir karıştırma (her gün aynı sıra). */
export const seededShuffle = <T,>(arr: T[], seed: number): T[] => {
  const a = [...arr];
  let s = (seed * 9301 + 49297) % 233280 || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Doğru cevap + çeldiricilerden karışık bir soru üretir; modüllerin daily.ts dosyaları kullanır. */
export const buildCheck = (
  question: string,
  correct: string,
  distractors: string[],
  seed: number,
  explanation?: string
): Technique => {
  const unique = Array.from(new Set(distractors.filter((d) => d && d !== correct))).slice(0, 3);
  const options = seededShuffle([correct, ...unique], seed);
  return { kind: 'choice', question, options, correctIndex: options.indexOf(correct), explanation };
};
