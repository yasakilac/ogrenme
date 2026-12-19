import type { FinalTestQuestion } from '../types';

export interface HangulLetter {
  id: string;
  char: string;
  kind: 'ünsüz' | 'ünlü';
  /** Harfin Korece adı (Hangul + okunuş). */
  name: string;
  /** Revize Romanizasyon karşılığı. */
  romaja: string;
  /** Türkçe konuşan biri için ses tarifi. */
  trSound: string;
  /** Şekilden akılda tutma ipucu. */
  mnemonic: string;
  example: { word: string; romaja: string; meaningTr: string };
  /** Unicode hece birleştirmedeki sırası (ünsüz: ilk ses indeksi, ünlü: ünlü indeksi). */
  jamoIndex: number;
}

export const HANGUL_CONSONANTS: HangulLetter[] = [
  { id: 'g', char: 'ㄱ', kind: 'ünsüz', name: '기역 (giyeok)', romaja: 'g / k', trSound: 'Hecenin başında yumuşak "g", sonunda "k" gibi.', mnemonic: 'Dilin arkasının damağa kalktığı köşeyi çizer.', example: { word: '가방', romaja: 'gabang', meaningTr: 'çanta' }, jamoIndex: 0 },
  { id: 'n', char: 'ㄴ', kind: 'ünsüz', name: '니은 (nieun)', romaja: 'n', trSound: 'Türkçedeki "n" ile aynı.', mnemonic: 'Dil ucunun üst dişlerin arkasına yaslanışı.', example: { word: '나무', romaja: 'namu', meaningTr: 'ağaç' }, jamoIndex: 2 },
  { id: 'd', char: 'ㄷ', kind: 'ünsüz', name: '디귿 (digeut)', romaja: 'd / t', trSound: 'Başta yumuşak "d", sonda "t" gibi.', mnemonic: 'ㄴ\'nin üstüne bir çizgi: aynı yerden, daha güçlü bir ses.', example: { word: '다리', romaja: 'dari', meaningTr: 'bacak, köprü' }, jamoIndex: 3 },
  { id: 'r', char: 'ㄹ', kind: 'ünsüz', name: '리을 (rieul)', romaja: 'r / l', trSound: 'İki ünlü arasında hafif "r", hece sonunda "l".', mnemonic: 'Kıvrılan dil gibi zikzak bir şerit.', example: { word: '라면', romaja: 'ramyeon', meaningTr: 'ramen çorbası' }, jamoIndex: 5 },
  { id: 'm', char: 'ㅁ', kind: 'ünsüz', name: '미음 (mieum)', romaja: 'm', trSound: 'Türkçedeki "m" ile aynı.', mnemonic: 'Kapalı dudakları gösteren kare bir ağız.', example: { word: '물', romaja: 'mul', meaningTr: 'su' }, jamoIndex: 6 },
  { id: 'b', char: 'ㅂ', kind: 'ünsüz', name: '비읍 (bieup)', romaja: 'b / p', trSound: 'Başta yumuşak "b", sonda "p" gibi.', mnemonic: 'ㅁ\'nin iki kulak çıkarmış hali: dudaklardan patlayan ses.', example: { word: '바다', romaja: 'bada', meaningTr: 'deniz' }, jamoIndex: 7 },
  { id: 's', char: 'ㅅ', kind: 'ünsüz', name: '시옷 (siot)', romaja: 's', trSound: 'Türkçedeki "s"; ㅣ ile birleşince "şi" gibi duyulur.', mnemonic: 'Bir diş şekli: ses dişlerin arasından çıkar.', example: { word: '사람', romaja: 'saram', meaningTr: 'insan' }, jamoIndex: 9 },
  { id: 'ng', char: 'ㅇ', kind: 'ünsüz', name: '이응 (ieung)', romaja: '- / ng', trSound: 'Hecenin başında sessizdir; sonunda "renk" kelimesindeki genizden gelen n gibi "ng" okunur.', mnemonic: 'Açık bir boğaz: başta yer tutucu, sonda genizden "ng".', example: { word: '아이', romaja: 'ai', meaningTr: 'çocuk' }, jamoIndex: 11 },
  { id: 'j', char: 'ㅈ', kind: 'ünsüz', name: '지읒 (jieut)', romaja: 'j', trSound: 'Türkçedeki "c" sesine yakın.', mnemonic: 'ㅅ\'nin üstüne şapka: dişlerden daha sert bir ses.', example: { word: '자동차', romaja: 'jadongcha', meaningTr: 'otomobil' }, jamoIndex: 12 },
  { id: 'ch', char: 'ㅊ', kind: 'ünsüz', name: '치읓 (chieut)', romaja: 'ch', trSound: 'Nefesli bir "ç".', mnemonic: 'ㅈ\'nin üstüne bir çizgi daha: üstüne hava eklenmiş ses.', example: { word: '차', romaja: 'cha', meaningTr: 'çay, araba' }, jamoIndex: 14 },
  { id: 'k', char: 'ㅋ', kind: 'ünsüz', name: '키읔 (kieuk)', romaja: 'k', trSound: 'Nefesli, güçlü bir "k".', mnemonic: 'ㄱ\'ye eklenen çizgi = fazladan nefes.', example: { word: '코', romaja: 'ko', meaningTr: 'burun' }, jamoIndex: 15 },
  { id: 't', char: 'ㅌ', kind: 'ünsüz', name: '티읕 (tieut)', romaja: 't', trSound: 'Nefesli, güçlü bir "t".', mnemonic: 'ㄷ\'ye eklenen çizgi = fazladan nefes.', example: { word: '토끼', romaja: 'tokki', meaningTr: 'tavşan' }, jamoIndex: 16 },
  { id: 'p', char: 'ㅍ', kind: 'ünsüz', name: '피읖 (pieup)', romaja: 'p', trSound: 'Nefesli, güçlü bir "p".', mnemonic: 'İki direkli bir kapı; dudaklardan sert hava.', example: { word: '포도', romaja: 'podo', meaningTr: 'üzüm' }, jamoIndex: 17 },
  { id: 'h', char: 'ㅎ', kind: 'ünsüz', name: '히읗 (hieut)', romaja: 'h', trSound: 'Türkçedeki "h" ile aynı.', mnemonic: 'Şapkalı bir ㅇ: açık boğazdan çıkan nefes.', example: { word: '하늘', romaja: 'haneul', meaningTr: 'gökyüzü' }, jamoIndex: 18 }
];

export const HANGUL_VOWELS: HangulLetter[] = [
  { id: 'a', char: 'ㅏ', kind: 'ünlü', name: '아 (a)', romaja: 'a', trSound: 'Türkçedeki "a".', mnemonic: 'Dik çizginin sağına uzanan kol: açık, geniş ses.', example: { word: '아빠', romaja: 'appa', meaningTr: 'baba' }, jamoIndex: 0 },
  { id: 'ya', char: 'ㅑ', kind: 'ünlü', name: '야 (ya)', romaja: 'ya', trSound: '"ya" gibi.', mnemonic: 'ㅏ\'ya ikinci kol eklenince başına "y" gelir.', example: { word: '야구', romaja: 'yagu', meaningTr: 'beyzbol' }, jamoIndex: 2 },
  { id: 'eo', char: 'ㅓ', kind: 'ünlü', name: '어 (eo)', romaja: 'eo', trSound: 'Dudakları yuvarlamadan, ağız açık bir "o"; "ı" ile "o" arası.', mnemonic: 'ㅏ\'nın aynadaki hali: kol sola döner.', example: { word: '어머니', romaja: 'eomeoni', meaningTr: 'anne' }, jamoIndex: 4 },
  { id: 'yeo', char: 'ㅕ', kind: 'ünlü', name: '여 (yeo)', romaja: 'yeo', trSound: 'Başına "y" gelmiş ㅓ sesi.', mnemonic: 'ㅓ\'ya ikinci kol = "y" eklenir.', example: { word: '여자', romaja: 'yeoja', meaningTr: 'kadın' }, jamoIndex: 6 },
  { id: 'o', char: 'ㅗ', kind: 'ünlü', name: '오 (o)', romaja: 'o', trSound: 'Türkçedeki "o".', mnemonic: 'Yatay çizginin üstünde yukarı bakan kol.', example: { word: '오리', romaja: 'ori', meaningTr: 'ördek' }, jamoIndex: 8 },
  { id: 'yo', char: 'ㅛ', kind: 'ünlü', name: '요 (yo)', romaja: 'yo', trSound: '"yo" gibi.', mnemonic: 'ㅗ\'ya ikinci kol = "y".', example: { word: '요리', romaja: 'yori', meaningTr: 'yemek pişirme' }, jamoIndex: 12 },
  { id: 'u', char: 'ㅜ', kind: 'ünlü', name: '우 (u)', romaja: 'u', trSound: 'Türkçedeki "u".', mnemonic: 'Kol aşağı bakar: ㅗ\'nun ters hali.', example: { word: '우유', romaja: 'uyu', meaningTr: 'süt' }, jamoIndex: 13 },
  { id: 'yu', char: 'ㅠ', kind: 'ünlü', name: '유 (yu)', romaja: 'yu', trSound: '"yu" gibi.', mnemonic: 'ㅜ\'ya ikinci kol = "y".', example: { word: '유리', romaja: 'yuri', meaningTr: 'cam' }, jamoIndex: 17 },
  { id: 'eu', char: 'ㅡ', kind: 'ünlü', name: '으 (eu)', romaja: 'eu', trSound: 'Türkçedeki "ı" sesine çok yakın.', mnemonic: 'Düz bir çizgi: yeryüzü. Dudaklar düz kalır.', example: { word: '그림', romaja: 'geurim', meaningTr: 'resim' }, jamoIndex: 18 },
  { id: 'i', char: 'ㅣ', kind: 'ünlü', name: '이 (i)', romaja: 'i', trSound: 'Türkçedeki "i".', mnemonic: 'Dik duran bir insan.', example: { word: '이름', romaja: 'ireum', meaningTr: 'isim' }, jamoIndex: 20 }
];

export const HANGUL_LETTERS: HangulLetter[] = [...HANGUL_CONSONANTS, ...HANGUL_VOWELS];

/** Bir ilk ünsüz ve bir ünlüyü (son ünsüz olmadan) Unicode hece bloğuna birleştirir. */
export const composeSyllable = (consonantIndex: number, vowelIndex: number): string =>
  String.fromCharCode(0xac00 + (consonantIndex * 21 + vowelIndex) * 28);

export interface HangulWord {
  id: string;
  word: string;
  romaja: string;
  meaningTr: string;
}

export const HANGUL_WORDS: HangulWord[] = [
  { id: 'w-annyeong', word: '안녕하세요', romaja: 'annyeonghaseyo', meaningTr: 'Merhaba' },
  { id: 'w-gamsa', word: '감사합니다', romaja: 'gamsahamnida', meaningTr: 'Teşekkür ederim' },
  { id: 'w-ne', word: '네', romaja: 'ne', meaningTr: 'Evet' },
  { id: 'w-aniyo', word: '아니요', romaja: 'aniyo', meaningTr: 'Hayır' },
  { id: 'w-mul', word: '물', romaja: 'mul', meaningTr: 'Su' },
  { id: 'w-bap', word: '밥', romaja: 'bap', meaningTr: 'Pilav, yemek' },
  { id: 'w-chingu', word: '친구', romaja: 'chingu', meaningTr: 'Arkadaş' },
  { id: 'w-hakgyo', word: '학교', romaja: 'hakgyo', meaningTr: 'Okul' },
  { id: 'w-saranghae', word: '사랑해요', romaja: 'saranghaeyo', meaningTr: 'Seni seviyorum' },
  { id: 'w-hanguk', word: '한국', romaja: 'hanguk', meaningTr: 'Kore' },
  { id: 'w-tokki', word: '토끼', romaja: 'tokki', meaningTr: 'Tavşan' },
  { id: 'w-haneul', word: '하늘', romaja: 'haneul', meaningTr: 'Gökyüzü' }
];

export interface HangulConcept {
  id: string;
  title: string;
  example: string;
  body: string;
  tip: string;
}

export const HANGUL_CONCEPTS: HangulConcept[] = [
  {
    id: 'c-block',
    title: 'Hece blokları',
    example: 'ㅎ + ㅏ + ㄴ = 한',
    body: 'Hangul harfleri yan yana dizilmez, her hece için bir kare blokta toplanır. Önce ünsüz, sonra ünlü gelir; dik ünlüler (ㅏ, ㅣ) sağa, yatık ünlüler (ㅗ, ㅜ) alta yazılır.',
    tip: 'Dik ünlü sağa, yatık ünlü alta.'
  },
  {
    id: 'c-ieung',
    title: 'ㅇ harfinin iki görevi',
    example: '아 = a, 강 = gang',
    body: 'Korece bir hece ünlüyle başlayamaz; ünlü ile başlayan hecelerde başa sessiz ㅇ konur. Aynı harf hecenin sonuna gelince "ng" okunur.',
    tip: 'Başta sessiz yer tutucu, sonda "ng".'
  },
  {
    id: 'c-batchim',
    title: 'Son ünsüz (batchim)',
    example: '밥 = bap, 물 = mul',
    body: 'Bloğun altına gelen ünsüze batchim denir. Bazı ünsüzler sonda farklı okunur: ㄱ "k", ㄷ ve ㅅ "t", ㅂ "p", ㄹ "l" olur.',
    tip: 'Sondaki ünsüz kısa ve yutulmuş söylenir.'
  },
  {
    id: 'c-aspirated',
    title: 'Nefesli ünsüzler',
    example: 'ㄱ → ㅋ, ㄷ → ㅌ, ㅂ → ㅍ, ㅈ → ㅊ',
    body: 'Temel ünsüze bir çizgi eklenince aynı sesin nefesli, güçlü hali çıkar. Ağzının önüne elini tutup söylersen nefesli olanlarda hava hissedersin.',
    tip: 'Fazladan çizgi = fazladan nefes.'
  }
];

export const HANGUL_FINAL_TEST: FinalTestQuestion[] = [
  { id: 'ko-1', question: 'ㅁ harfi hangi sesi verir?', options: ['m', 'n', 'b', 'h'], correctIndex: 0, explanation: 'ㅁ kapalı dudakları gösterir: "m".' },
  { id: 'ko-2', question: 'ㅏ ünlüsü nasıl okunur?', options: ['a', 'o', 'eo', 'u'], correctIndex: 0, explanation: 'Sağa uzanan kol: "a".' },
  { id: 'ko-3', question: 'ㄱ + ㅏ birleşince hangi hece olur?', options: ['가', '나', '고', '거'], correctIndex: 0, explanation: 'ㄱ (g) + ㅏ (a) = 가 (ga).' },
  { id: 'ko-4', question: 'Hecenin başındaki ㅇ nasıl okunur?', options: ['Okunmaz, yer tutar', 'ng', 'o', 'h'], correctIndex: 0, explanation: 'Başta sessizdir; sonda "ng" okunur.' },
  { id: 'ko-5', question: 'ㄱ harfine bir çizgi eklenince hangi harf olur?', options: ['ㅋ', 'ㄲ', 'ㄴ', 'ㅎ'], correctIndex: 0, explanation: 'ㅋ, ㄱ\'nin nefesli halidir.' },
  { id: 'ko-6', question: '"감사합니다" ne demektir?', options: ['Teşekkür ederim', 'Merhaba', 'Hayır', 'Arkadaş'], correctIndex: 0 },
  { id: 'ko-7', question: 'ㅡ ünlüsü Türkçedeki hangi sese en yakındır?', options: ['ı', 'u', 'e', 'a'], correctIndex: 0, explanation: 'ㅡ (eu), dudaklar düzken "ı" gibi okunur.' },
  { id: 'ko-8', question: 'Yatık ünlüler (ㅗ, ㅜ) hece bloğunda nereye yazılır?', options: ['Ünsüzün altına', 'Ünsüzün sağına', 'Ünsüzün soluna', 'Bloğun üstüne'], correctIndex: 0, explanation: 'Dik ünlü sağa, yatık ünlü alta.' },
  { id: 'ko-9', question: '"물" kelimesinin anlamı nedir?', options: ['Su', 'Pilav', 'Okul', 'Gökyüzü'], correctIndex: 0 },
  { id: 'ko-10', question: 'ㅂ harfi hecenin sonunda nasıl okunur?', options: ['p', 'b', 'm', 'okunmaz'], correctIndex: 0, explanation: 'Sondaki ㅂ "p" olur: 밥 = bap.' }
];
