# İçerik paketi formatı

Yeni bir konu (dil, bilim, hobi, sınav hazırlığı) eklemek için React yazmana gerek yok.
Bir **içerik paketi** yazarsın, uygulama onu ortak ekranlarla çalıştırır:

- Giriş ekranında her ünite bir adım olur (stepper), ilerleme ünite bazında tutulur.
- Her ünitede konu notları, kelime/kavram kartları (sesli okuma dahil) ve alıştırmalar.
- Ortak egzersizler: **Kartlar**, **Karışık tekrar** (her gün farklı sıra), **Bitirme testi**.
- İlerleme cihazda `localStorage`'da `ogrenme_<paket-id>_progress` anahtarıyla saklanır.

Tasarımı tamamen özel bir modül gerekiyorsa (harita, sürükle-bırak oyunu vb.) eski yol
`ICERIK_MODUL_PROMPTU.md` hâlâ geçerli. Konuların çoğu için paket yeterli ve çok daha hızlı.

## Dosyalar

```
src/modules/<paket-id>/pack.ts    ← içerik (ContentPack)
src/modules/<paket-id>/index.ts   ← 3 satır, aşağıda
src/modules/registry.ts           ← MODULE_REGISTRY dizisine 1 satır
```

`index.ts`:

```ts
import { createPackModule } from '../paket/createPackModule';
import { xPack } from './pack';

export const xModule = createPackModule(xPack);
```

`registry.ts`: üstte `import { xModule } from './<paket-id>';`, dizide `xModule,`.

## Şema

Tip tanımlarının tamamı `src/modules/paket/types.ts` içinde. Özet:

```ts
ContentPack {
  meta: {
    id: string;              // kebab-case, benzersiz: 'ingilizce-gunluk'
    title: string;           // 'Günlük İngilizce'
    subtitle: string;        // 'A2 → B1: kendini ifade etme'
    shortTitle: string;      // dar alanlar için: 'İngilizce'
    category: 'Dil' | 'Teknoloji' | 'Kültür & Sanat' | 'Doğa & Bilim' | 'Genel';
    tag: string;             // 'Yeni • Dil'
    description: string;     // 1-2 cümle
    features: string[];      // hub kartında 3-4 madde
    difficulty: 'başlangıç' | 'orta' | 'ileri';
    estimatedMinutes: number;
    accent: { color: string; light: string };  // koyu vurgu + açık zemin, örn. '#1D4ED8' / '#DBEAFE'
    icon: LucideIcon;        // lucide-react'te GERÇEKTEN var olan ikon
    glyph?: string;
  };
  speechLang?: string;       // sesli okuma dili: 'en-US', 'de-DE', 'ja-JP'… Dil dışı konularda boş bırak.
  units: PackUnit[];         // 2-6 ünite
  finalTest: FinalTestQuestion[];  // en az 8, tüm üniteleri kapsar
  sources?: string[];        // bilgi içerikli konularda kaynaklar
}

PackUnit {
  id: string; title: string; shortTitle?: string;  // shortTitle ≤ 10 karakter (stepper etiketi)
  icon: LucideIcon;
  intro: string;             // ünitenin amacı, 1-2 cümle
  notes?: { title: string; body: string; examples?: [hedef, açıklama][] }[];
  items: { id, term, meaning, example?, exampleMeaning?, image? }[];  // 6-12 kart
  exercises: PackExercise[]; // en az 5, en az 3 farklı tip
}
```

### Alıştırma tipleri

| type | Ne yapar | Alanlar |
|---|---|---|
| `choice` | Çoktan seçmeli (tanıma) | `prompt`, `options[]`, `correctIndex` |
| `truefalse` | Doğru / yanlış (tanıma) | `statement`, `answer: boolean` |
| `cloze` | Boşluk doldurma (üretme) | `sentence` (tam olarak bir `___`), `answers[]`, `hint?` |
| `order` | Kelimeleri sıraya dizme (üretme) | `prompt`, `words[]` (DOĞRU sırayla yaz, ekran karıştırır) |
| `write` | Serbest yazma / çeviri (üretme) | `prompt`, `acceptedAnswers[]` |

Hepsinde `id` zorunlu, `explanation?` cevaptan sonra gösterilir.
Cevap kontrolünde büyük/küçük harf, noktalama ve fazla boşluk yok sayılır; yine de
`cloze` ve `write` için makul tüm doğru varyantları (kısaltmalar dahil: `is` / `'s`) listele.

`finalTest` soruları `{ id, question, options[], correctIndex, explanation?, mode?: 'recognition' | 'production' }`.

## Kalite kuralları

- Her ünitede hem tanıma (`choice`, `truefalse`) hem üretme (`cloze`, `order`, `write`) olsun.
- Bir alıştırma sadece o ünitede ya da önceki ünitelerde öğretileni sorsun.
- `id`'ler paket içinde benzersiz olsun (ünite öneki iyi çalışır: `t1`, `t-e1`).
- `correctIndex` gerçekten doğru seçeneği göstersin; doğru seçenek hep aynı sırada olmasın.
- Dil paketlerinde `term` ve örnek cümleler hedef dilde, `meaning` ve açıklamalar Türkçe.
- Görsel kullanırsan kalıcı ve doğrudan URL ver (Unsplash `images.unsplash.com/photo-…`, Wikimedia). Yüklenmezse kart görselsiz görünür.
- Bilgi içerikli konularda yanlış bilgi verme; emin olmadığın bilgiyi koyma, `sources` ekle.

## Kontrol

```bash
npm run lint
npm run build
```
