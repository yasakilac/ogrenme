import type { LucideIcon } from 'lucide-react';
import type { FinalTestQuestion, LearningModuleMeta } from '../types';

/**
 * İÇERİK PAKETİ FORMATI
 *
 * Yeni bir konu eklemek için React yazmak gerekmez: bu şekle uyan tek bir `pack.ts`
 * dosyası yeter. `createPackModule(pack)` onu uygulamanın ortak ekranlarıyla
 * (konu stepper'ı, kelime kartları, alıştırmalar, bitirme testi) çalışan bir modüle çevirir.
 * Ayrıntılı kurallar: docs/icerik-paketi-formati.md
 */
export interface ContentPack {
  meta: PackMeta;
  /** Sesli okuma (SpeechSynthesis) dili. Dil paketlerinde hedef dil, örn. 'en-US'. Yoksa ses düğmesi çıkmaz. */
  speechLang?: string;
  /** 2-6 ünite. Her ünite giriş ekranındaki stepper'da bir adım olur. */
  units: PackUnit[];
  /** En az 8 soru; tüm üniteleri kapsar. Bilgi Yarışması havuzunu da besler. */
  finalTest: FinalTestQuestion[];
  /** Bilgi içerikli konularda kaynak listesi (opsiyonel). */
  sources?: string[];
}

export type PackMeta = Pick<
  LearningModuleMeta,
  'id' | 'title' | 'subtitle' | 'category' | 'tag' | 'description' | 'features' | 'difficulty' | 'estimatedMinutes'
> & {
  shortTitle: string;
  accent: { color: string; light: string };
  icon: LucideIcon;
  glyph?: string;
};

export interface PackUnit {
  id: string;
  title: string;
  /** Stepper'da dar alan etiketi (en fazla ~10 karakter). */
  shortTitle?: string;
  icon: LucideIcon;
  /** Ünitenin amacı, 1-2 cümle. */
  intro: string;
  /** Kısa konu anlatımı / dilbilgisi notları. */
  notes?: PackNote[];
  /** Kavram veya kelime kartları (6-12 arası ideal). */
  items: PackItem[];
  /** En az 5 alıştırma, en az 3 farklı tip. */
  exercises: PackExercise[];
}

export interface PackNote {
  title: string;
  body: string;
  /** Örnekler: [hedef ifade, açıklama/çeviri] */
  examples?: [string, string][];
}

export interface PackItem {
  id: string;
  /** Öğrenilen şey: kelime, kavram, terim. */
  term: string;
  /** Türkçe anlamı ya da tanımı. */
  meaning: string;
  example?: string;
  exampleMeaning?: string;
  /** Kalıcı, doğrudan görsel URL'si (opsiyonel). */
  image?: string;
}

export type PackExercise =
  | ChoiceExercise
  | ClozeExercise
  | OrderExercise
  | WriteExercise
  | TrueFalseExercise;

interface ExerciseBase {
  id: string;
  /** Cevaptan sonra gösterilen kısa açıklama. */
  explanation?: string;
}

/** Çoktan seçmeli (tanıma). */
export interface ChoiceExercise extends ExerciseBase {
  type: 'choice';
  prompt: string;
  options: string[];
  correctIndex: number;
}

/** Boşluk doldurma (üretme). Cümlede tek bir `___` olur. */
export interface ClozeExercise extends ExerciseBase {
  type: 'cloze';
  sentence: string;
  /** Kabul edilen cevaplar; büyük/küçük harf ve noktalama yok sayılır. */
  answers: string[];
  hint?: string;
}

/** Kelimeleri doğru sıraya dizme (üretme). `words` doğru sırayla yazılır, ekranda karıştırılır. */
export interface OrderExercise extends ExerciseBase {
  type: 'order';
  prompt: string;
  words: string[];
}

/** Serbest yazma / çeviri (üretme). */
export interface WriteExercise extends ExerciseBase {
  type: 'write';
  prompt: string;
  acceptedAnswers: string[];
}

/** Doğru / yanlış (tanıma). */
export interface TrueFalseExercise extends ExerciseBase {
  type: 'truefalse';
  statement: string;
  answer: boolean;
}
