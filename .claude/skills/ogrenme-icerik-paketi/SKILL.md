---
name: ogrenme-icerik-paketi
description: Öğren uygulamasına (github.com/yasakilac/ogrenme) yeni bir konu, ders veya öğrenme kaynağı ekler. Kullanıcı "yeni konu ekle", "X öğrenmek istiyorum, paket hazırla", "İngilizce/Almanca/tarih/… modülü oluştur", "mevcut pakete ünite ekle" dediğinde ya da Öğren uygulaması için içerik istediğinde kullan. Çıktı, uygulamanın ortak ekranlarıyla çalışan bir içerik paketi (pack.ts) ve registry kaydıdır.
---

# Öğren uygulamasına içerik paketi ekleme

Öğren, `ContentPack` şemasındaki tek bir TypeScript dosyasını ünitelere, kelime kartlarına,
alıştırmalara ve bitirme testine çeviren bir öğrenme uygulaması. Bu skill o dosyayı üretir.

Şema ve kurallar: `references/format.md` ve `references/types.ts`.
Tam ve çalışan bir örnek: `examples/ingilizce-gunluk.pack.ts`. Yazmaya başlamadan önce üçünü de oku.

## 1. İsteği netleştir

Kullanıcının mesajından şunları çıkar (şablon: `templates/konu-istegi.md`):

- Konu ve kimin için olduğu
- Seviye (dil için CEFR: A1-C1; diğer konular için başlangıç/orta/ileri)
- Hedef, ünite sayısı (varsayılan 5), sesli okuma dili

Konu ve seviye belli değilse yalnızca bunları tek soruda sor. Gerisi için makul bir varsayım
yap ve cevabında söyle. Kullanıcı "hemen başla" diyorsa sorma: seviyeyi tahmin et, söyle, üret.

## 2. Üniteleri planla

- 2-6 ünite. Her ünite tek bir iletişim ihtiyacına ya da kavrama odaklansın ("Kafede sipariş", "Hücre bölünmesi").
- Kolaydan zora sırala; bir ünite yalnızca kendisinden önce öğretileni kullansın.
- Her ünite: 1-2 cümle `intro`, 1-2 kısa `notes` bloğu, 6-12 `items`, en az 5 alıştırma (en az 3 tip, hem tanıma hem üretme).
- `finalTest`: en az 8, ideali 10 soru; her üniteden en az bir soru; `mode` alanını doldur.

## 3. Dosyaları yaz

```
src/modules/<paket-id>/pack.ts
src/modules/<paket-id>/index.ts
src/modules/registry.ts   (tek import + dizide tek satır)
```

- `index.ts` her zaman `createPackModule(<pack>)` döndüren üç satırdır (format.md'de).
- İkonlar yalnız `lucide-react`'ten ve gerçekten var olan adlarla (Coffee, MapPin, Clock, BookOpen, Briefcase, Plane, Users, Languages…).
- Dil paketlerinde `term` ve örnekler hedef dilde, anlamlar ve açıklamalar Türkçe.
- Mevcut pakete ekleme isteniyorsa yeni paket açma; `units` dizisine ekle, `finalTest`'i genişlet, `id`'leri çakıştırma.
- `src/modules/paket/` motoruna ve diğer modüllere dokunma. Yeni alıştırma tipi gerekiyorsa önce kullanıcıya söyle.

## 4. Kontrol et

Depoya erişimin varsa:

```bash
npm run lint && npm run build
```

İkisi de geçmeden teslim etme. Ayrıca şunları kendin doğrula:

- Her `choice` ve `finalTest` sorusunda `correctIndex` gerçekten doğru seçeneği gösteriyor, doğru seçenek hep aynı sırada değil.
- Her `cloze` cümlesinde tam olarak bir `___` var ve `answers` tüm makul varyantları içeriyor (`is` / `'s`, `do not` / `don't`).
- `order` alıştırmasında `words` doğru sırada.
- `id`'ler paket içinde benzersiz.
- Dil bilgisi ve çeviriler doğru; emin olmadığın bilgiyi koyma.

Değişikliği ana dala değil yeni bir dala koy (örn. `icerik/<paket-id>`) ve kullanıcıya dal adını söyle.
Depoya erişimin yoksa üç dosyanın tam içeriğini ayrı kod blokları olarak ver, başlarına dosya yolunu yaz.

## 5. Cevap

Kısa tut: paketin adı, seviye, ünite başlıkları (birer satır), hangi varsayımları yaptığın ve dalın adı.
