/**
 * Kavram öğretim teknikleri için ortak, veriye dayalı tipler.
 *
 * Bir modül içeriğini bu şekillerden biriyle verir; TechniqueRunner hangi teknik olursa
 * olsun aynı akışı (cevapla → geri bildirim → ileri) çalıştırır. Günlük kartlar ve
 * "Rastgele öğren" bu altyapıyı kullanır; yeni modüller de doğrudan kullanabilir.
 */
export type Technique =
  /** Çoktan seçmeli (tanıma). */
  | { kind: 'choice'; question: string; options: string[]; correctIndex: number; explanation?: string }
  /** Doğru / yanlış kararı. */
  | { kind: 'truefalse'; statement: string; isTrue: boolean; explanation?: string }
  /** Tek boşluklu cümle tamamlama. */
  | { kind: 'cloze'; prompt?: string; before: string; after: string; options: string[]; answer: string; explanation?: string }
  /** Sıralama: items doğru sırayla verilir, ekranda karışık gösterilir. */
  | { kind: 'order'; prompt: string; items: string[]; explanation?: string }
  /** Eşleştirme: sol ↔ sağ çiftleri, sağ sütun karışık gösterilir. */
  | { kind: 'match'; prompt: string; pairs: { left: string; right: string }[]; explanation?: string };

export type TechniqueKind = Technique['kind'];

export const TECHNIQUE_LABEL: Record<TechniqueKind, string> = {
  choice: 'Kontrol sorusu',
  truefalse: 'Doğru mu, yanlış mı?',
  cloze: 'Boşluğu doldur',
  order: 'Sırala',
  match: 'Eşleştir'
};
