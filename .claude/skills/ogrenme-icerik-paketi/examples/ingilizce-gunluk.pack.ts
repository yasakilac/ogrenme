import { Clock, Coffee, History, Languages, MapPin, UserRound } from 'lucide-react';
import type { ContentPack } from '../paket/types';

/** Günlük İngilizce (A2 → B1). İçerik paketi formatı: docs/icerik-paketi-formati.md */
export const ingilizceGunlukPack: ContentPack = {
  meta: {
    id: 'ingilizce-gunluk',
    title: 'Günlük İngilizce',
    subtitle: 'A2 → B1: kendini ifade etme',
    shortTitle: 'İngilizce',
    category: 'Dil',
    tag: 'Yeni • Dil',
    description:
      'Tanışma, günlük rutin, sipariş verme, yol sorma ve geçmişi anlatma: günlük hayatta en çok gereken İngilizce kalıplar, sesli örneklerle.',
    features: ['5 ünite, 40 kalıp', 'Sesli telaffuz', 'Boşluk doldurma ve cümle kurma', 'Bitirme testi'],
    difficulty: 'başlangıç',
    estimatedMinutes: 60,
    accent: { color: '#1D4ED8', light: '#DBEAFE' },
    icon: Languages,
    glyph: 'En'
  },
  speechLang: 'en-US',
  units: [
    {
      id: 'tanisma',
      title: 'Tanışma ve kendini anlatma',
      shortTitle: 'Tanışma',
      icon: UserRound,
      intro: 'Kendini tanıtmak, nereli olduğunu ve ne iş yaptığını söylemek için temel kalıplar.',
      notes: [
        {
          title: '"to be" fiili: am / is / are',
          body: 'I ile am, he/she/it ile is, you/we/they ile are kullanılır. Konuşmada genelde kısaltılır: I am → I\'m, she is → she\'s, they are → they\'re.',
          examples: [
            ["I'm from Istanbul.", "İstanbul'luyum."],
            ['She is a teacher.', 'O bir öğretmen.'],
            ['Are you busy?', 'Meşgul müsün?']
          ]
        }
      ],
      items: [
        { id: 't1', term: 'Nice to meet you.', meaning: 'Tanıştığımıza memnun oldum.', example: 'Hi, I\'m Tuba. Nice to meet you.', exampleMeaning: 'Merhaba, ben Tuba. Tanıştığımıza memnun oldum.' },
        { id: 't2', term: 'Where are you from?', meaning: 'Nerelisin?', example: "Where are you from? — I'm from Turkey.", exampleMeaning: "Nerelisin? — Türkiye'denim." },
        { id: 't3', term: 'What do you do?', meaning: 'Ne iş yapıyorsun?', example: "What do you do? — I'm a designer.", exampleMeaning: 'Ne iş yapıyorsun? — Tasarımcıyım.' },
        { id: 't4', term: 'I live in…', meaning: '…\'da yaşıyorum.', example: 'I live in Ankara with my family.', exampleMeaning: "Ailemle Ankara'da yaşıyorum." },
        { id: 't5', term: "I'm interested in…", meaning: '…ile ilgileniyorum.', example: "I'm interested in photography.", exampleMeaning: 'Fotoğrafçılıkla ilgileniyorum.' },
        { id: 't6', term: 'How long have you been here?', meaning: 'Ne zamandır buradasın?', example: 'How long have you been here? — Two weeks.', exampleMeaning: 'Ne zamandır buradasın? — İki haftadır.' },
        { id: 't7', term: 'Could you say that again?', meaning: 'Tekrar söyleyebilir misin?', example: "Sorry, could you say that again?", exampleMeaning: 'Pardon, tekrar söyleyebilir misin?' },
        { id: 't8', term: 'See you soon.', meaning: 'Yakında görüşürüz.', example: 'It was great talking to you. See you soon!', exampleMeaning: 'Seninle konuşmak harikaydı. Yakında görüşürüz!' }
      ],
      exercises: [
        { type: 'choice', id: 't-e1', prompt: '"Nerelisin?" nasıl sorulur?', options: ['Where are you from?', 'Where do you go?', 'What are you from?', 'Where you are from?'], correctIndex: 0 },
        { type: 'cloze', id: 't-e2', sentence: 'She ___ a doctor.', answers: ['is', "'s"], hint: 'to be fiili', explanation: 'She ile "is" kullanılır.' },
        { type: 'cloze', id: 't-e3', sentence: 'We ___ from Izmir.', answers: ['are', "'re"], explanation: 'We ile "are" kullanılır.' },
        { type: 'order', id: 't-e4', prompt: '"Fotoğrafçılıkla ilgileniyorum." cümlesini kur.', words: ["I'm", 'interested', 'in', 'photography'] },
        { type: 'truefalse', id: 't-e5', statement: '"What do you do?" sorusu "Şu an ne yapıyorsun?" anlamına gelir.', answer: false, explanation: 'Bu soru meslek sorar: "Ne iş yapıyorsun?". Şu an ne yaptığını sormak için "What are you doing?" denir.' },
        { type: 'write', id: 't-e6', prompt: '"Tanıştığımıza memnun oldum." İngilizcesini yaz.', acceptedAnswers: ['Nice to meet you', 'Nice to meet you too', 'Pleased to meet you'] }
      ]
    },
    {
      id: 'rutin',
      title: 'Günlük rutin',
      shortTitle: 'Rutin',
      icon: Clock,
      intro: 'Her gün ne yaptığını anlatmak için geniş zaman (present simple) ve sıklık zarfları.',
      notes: [
        {
          title: 'Geniş zaman ve -s takısı',
          body: 'Alışkanlıklar için fiilin yalın hali kullanılır. He/she/it ile fiile -s eklenir: I work → she works, I go → he goes.\nOlumsuz: I don\'t / she doesn\'t + fiilin yalın hali.\nSıklık zarfları fiilden önce gelir: I usually get up at seven.',
          examples: [
            ['I usually get up at seven.', 'Genelde yedide kalkarım.'],
            ['She works from home on Fridays.', 'Cuma günleri evden çalışır.'],
            ["He doesn't drink coffee.", 'O kahve içmez.']
          ]
        }
      ],
      items: [
        { id: 'r1', term: 'get up', meaning: 'kalkmak (yataktan)', example: 'I get up at 7 a.m.', exampleMeaning: 'Sabah yedide kalkarım.' },
        { id: 'r2', term: 'have breakfast', meaning: 'kahvaltı yapmak', example: 'We have breakfast together.', exampleMeaning: 'Birlikte kahvaltı yaparız.' },
        { id: 'r3', term: 'commute', meaning: 'işe gidip gelmek', example: 'I commute by metro.', exampleMeaning: 'İşe metroyla gidip gelirim.' },
        { id: 'r4', term: 'usually', meaning: 'genellikle', example: 'I usually cook dinner.', exampleMeaning: 'Genellikle akşam yemeğini ben pişiririm.' },
        { id: 'r5', term: 'sometimes', meaning: 'bazen', example: 'Sometimes I work late.', exampleMeaning: 'Bazen geç saate kadar çalışırım.' },
        { id: 'r6', term: 'never', meaning: 'asla, hiç', example: 'She never eats meat.', exampleMeaning: 'O hiç et yemez.' },
        { id: 'r7', term: 'take a break', meaning: 'mola vermek', example: 'Let\'s take a break at noon.', exampleMeaning: 'Öğlen mola verelim.' },
        { id: 'r8', term: 'go to bed', meaning: 'yatmak', example: 'I go to bed around midnight.', exampleMeaning: 'Gece yarısı gibi yatarım.' }
      ],
      exercises: [
        { type: 'cloze', id: 'r-e1', sentence: 'My sister ___ (work) in a hospital.', answers: ['works'], explanation: 'He/she/it ile fiile -s eklenir.' },
        { type: 'cloze', id: 'r-e2', sentence: 'He ___ like tea.', answers: ["doesn't", 'does not'], hint: 'olumsuz', explanation: 'He/she/it olumsuzu: doesn\'t + fiilin yalın hali.' },
        { type: 'choice', id: 'r-e3', prompt: 'Hangisi doğru?', options: ['I go usually to the gym.', 'I usually go to the gym.', 'Usually I goes to the gym.', 'I usually goes to the gym.'], correctIndex: 1, explanation: 'Sıklık zarfı fiilden önce gelir.' },
        { type: 'order', id: 'r-e4', prompt: '"Genelde metroyla işe giderim." cümlesini kur.', words: ['I', 'usually', 'go', 'to', 'work', 'by', 'metro'] },
        { type: 'truefalse', id: 'r-e5', statement: '"commute" kelimesi işe gidip gelmek anlamına gelir.', answer: true },
        { type: 'write', id: 'r-e6', prompt: '"Asla kahvaltıyı atlamam." İpucu: skip = atlamak', acceptedAnswers: ['I never skip breakfast'] }
      ]
    },
    {
      id: 'kafe',
      title: 'Kafede ve restoranda',
      shortTitle: 'Kafe',
      icon: Coffee,
      intro: 'Kibarca sipariş vermek, bir şey istemek ve hesabı ödemek.',
      notes: [
        {
          title: 'Kibar istek kalıpları',
          body: '"I want" kaba duyulabilir. Sipariş verirken "I\'d like…" (I would like) ya da "Can I have…?" / "Could I have…?" kullan. "Could" en kibar olanıdır.',
          examples: [
            ["I'd like a latte, please.", 'Bir latte rica ediyorum.'],
            ['Could I have the bill, please?', 'Hesabı alabilir miyim lütfen?'],
            ['Is this seat taken?', 'Bu koltuk dolu mu?']
          ]
        }
      ],
      items: [
        { id: 'k1', term: "I'd like…", meaning: '…istiyorum (kibar)', example: "I'd like a cappuccino, please.", exampleMeaning: 'Bir cappuccino rica ediyorum.' },
        { id: 'k2', term: 'Can I have…?', meaning: '…alabilir miyim?', example: 'Can I have some water?', exampleMeaning: 'Biraz su alabilir miyim?' },
        { id: 'k3', term: 'to go / takeaway', meaning: 'paket (götürmek üzere)', example: 'A small coffee to go, please.', exampleMeaning: 'Paket bir küçük kahve lütfen.' },
        { id: 'k4', term: 'for here', meaning: 'burada (içerde)', example: 'For here or to go?', exampleMeaning: 'Burada mı, paket mi?' },
        { id: 'k5', term: 'the bill (UK) / the check (US)', meaning: 'hesap', example: 'Could we get the check, please?', exampleMeaning: 'Hesabı alabilir miyiz lütfen?' },
        { id: 'k6', term: 'Is service included?', meaning: 'Servis ücreti dahil mi?', example: 'Excuse me, is service included?', exampleMeaning: 'Afedersiniz, servis ücreti dahil mi?' },
        { id: 'k7', term: "I'm allergic to…", meaning: '…alerjim var', example: "I'm allergic to nuts.", exampleMeaning: 'Kuruyemiş alerjim var.' },
        { id: 'k8', term: 'Keep the change.', meaning: 'Üstü kalsın.', example: 'Here you are. Keep the change.', exampleMeaning: 'Buyurun. Üstü kalsın.' }
      ],
      exercises: [
        { type: 'choice', id: 'k-e1', prompt: 'En kibar sipariş hangisi?', options: ['I want a tea.', 'Give me a tea.', 'Could I have a tea, please?', 'Tea.'], correctIndex: 2 },
        { type: 'cloze', id: 'k-e2', sentence: "I'd ___ a glass of orange juice, please.", answers: ['like'] },
        { type: 'choice', id: 'k-e3', prompt: '"For here or to go?" diye soran garson ne öğrenmek istiyor?', options: ['Kaç kişi olduğunuzu', 'İçeride mi yiyeceğinizi, paket mi alacağınızı', 'Nasıl ödeyeceğinizi', 'Rezervasyonunuz olup olmadığını'], correctIndex: 1 },
        { type: 'order', id: 'k-e4', prompt: '"Hesabı alabilir miyim lütfen?" cümlesini kur.', words: ['Could', 'I', 'have', 'the', 'bill', 'please'] },
        { type: 'truefalse', id: 'k-e5', statement: 'Amerikan İngilizcesinde hesap için genellikle "check" denir.', answer: true },
        { type: 'write', id: 'k-e6', prompt: '"Fıstık alerjim var." İpucu: peanuts = fıstık', acceptedAnswers: ["I'm allergic to peanuts", 'I am allergic to peanuts', 'I have a peanut allergy'] }
      ]
    },
    {
      id: 'sehir',
      title: 'Şehirde yol sorma',
      shortTitle: 'Şehir',
      icon: MapPin,
      intro: 'Yol sormak, tarif anlamak ve yer bildiren edatları kullanmak.',
      notes: [
        {
          title: 'Yer edatları ve tarif',
          body: 'next to = yanında, opposite = karşısında, between = arasında, on the corner = köşede.\nTarif verirken emir kipi kullanılır: Go straight, turn left, take the second right.',
          examples: [
            ['The bank is next to the pharmacy.', 'Banka eczanenin yanında.'],
            ['Turn left at the traffic lights.', 'Trafik ışıklarından sola dön.'],
            ["It's opposite the station.", 'İstasyonun karşısında.']
          ]
        }
      ],
      items: [
        { id: 's1', term: 'Excuse me, how do I get to…?', meaning: 'Afedersiniz, …a nasıl giderim?', example: 'Excuse me, how do I get to the museum?', exampleMeaning: 'Afedersiniz, müzeye nasıl giderim?' },
        { id: 's2', term: 'go straight', meaning: 'düz git', example: 'Go straight for two blocks.', exampleMeaning: 'İki blok düz git.' },
        { id: 's3', term: 'turn left / right', meaning: 'sola / sağa dön', example: 'Turn right after the bridge.', exampleMeaning: 'Köprüden sonra sağa dön.' },
        { id: 's4', term: 'next to', meaning: 'yanında', example: 'The café is next to the bookshop.', exampleMeaning: 'Kafe kitapçının yanında.' },
        { id: 's5', term: 'opposite', meaning: 'karşısında', example: 'My hotel is opposite the park.', exampleMeaning: 'Otelim parkın karşısında.' },
        { id: 's6', term: 'on the corner', meaning: 'köşede', example: "There's a pharmacy on the corner.", exampleMeaning: 'Köşede bir eczane var.' },
        { id: 's7', term: "Is it far from here?", meaning: 'Buraya uzak mı?', example: "Is it far from here? — No, it's a five-minute walk.", exampleMeaning: 'Buraya uzak mı? — Hayır, beş dakikalık yürüme mesafesi.' },
        { id: 's8', term: 'get off (the bus)', meaning: '(otobüsten) inmek', example: 'Get off at the third stop.', exampleMeaning: 'Üçüncü durakta in.' }
      ],
      exercises: [
        { type: 'choice', id: 's-e1', prompt: '"opposite the station" ne demek?', options: ['İstasyonun yanında', 'İstasyonun karşısında', 'İstasyonun içinde', 'İstasyondan uzakta'], correctIndex: 1 },
        { type: 'cloze', id: 's-e2', sentence: 'Turn ___ at the traffic lights. (sola)', answers: ['left'] },
        { type: 'cloze', id: 's-e3', sentence: 'The bakery is ___ to the bank. (yanında)', answers: ['next'] },
        { type: 'order', id: 's-e4', prompt: '"Afedersiniz, müzeye nasıl giderim?" cümlesini kur.', words: ['Excuse', 'me', 'how', 'do', 'I', 'get', 'to', 'the', 'museum'] },
        { type: 'truefalse', id: 's-e5', statement: '"Get off at the next stop" cümlesi "Bir sonraki durakta bin" demektir.', answer: false, explanation: '"get off" inmek demektir; binmek "get on".' },
        { type: 'write', id: 's-e6', prompt: '"Buraya uzak mı?" İngilizcesini yaz.', acceptedAnswers: ['Is it far from here', 'Is it far'] }
      ]
    },
    {
      id: 'gecmis',
      title: 'Geçmişi anlatma',
      shortTitle: 'Geçmiş',
      icon: History,
      intro: 'Dün, geçen hafta ya da tatilde ne yaptığını anlatmak için geçmiş zaman (past simple).',
      notes: [
        {
          title: 'Past simple',
          body: 'Düzenli fiillere -ed eklenir: work → worked, visit → visited.\nDüzensiz fiiller ezberlenir: go → went, see → saw, have → had, eat → ate.\nSoru ve olumsuzda did kullanılır, fiil yalın kalır: Did you go? / I didn\'t go.',
          examples: [
            ['I visited my grandparents last weekend.', 'Geçen hafta sonu büyükannemleri ziyaret ettim.'],
            ['We went to the beach yesterday.', 'Dün plaja gittik.'],
            ["I didn't see the film.", 'Filmi görmedim.']
          ]
        }
      ],
      items: [
        { id: 'g1', term: 'yesterday', meaning: 'dün', example: 'I worked from home yesterday.', exampleMeaning: 'Dün evden çalıştım.' },
        { id: 'g2', term: 'last week', meaning: 'geçen hafta', example: 'Last week we had a meeting in Bursa.', exampleMeaning: "Geçen hafta Bursa'da bir toplantımız vardı." },
        { id: 'g3', term: 'ago', meaning: 'önce', example: 'I moved here two years ago.', exampleMeaning: 'Buraya iki yıl önce taşındım.' },
        { id: 'g4', term: 'went (go)', meaning: 'gitti (gitmek)', example: 'She went to London in May.', exampleMeaning: "Mayısta Londra'ya gitti." },
        { id: 'g5', term: 'saw (see)', meaning: 'gördü (görmek)', example: 'We saw a great concert.', exampleMeaning: 'Harika bir konser izledik.' },
        { id: 'g6', term: 'had (have)', meaning: 'vardı / yedi', example: 'I had pasta for lunch.', exampleMeaning: 'Öğle yemeğinde makarna yedim.' },
        { id: 'g7', term: 'How was your weekend?', meaning: 'Hafta sonun nasıl geçti?', example: 'How was your weekend? — It was relaxing.', exampleMeaning: 'Hafta sonun nasıl geçti? — Dinlendiriciydi.' },
        { id: 'g8', term: 'Did you…?', meaning: '…yaptın mı?', example: 'Did you enjoy the trip?', exampleMeaning: 'Geziden keyif aldın mı?' }
      ],
      exercises: [
        { type: 'cloze', id: 'g-e1', sentence: 'We ___ (go) to Antalya last summer.', answers: ['went'], explanation: 'go düzensizdir: go → went.' },
        { type: 'cloze', id: 'g-e2', sentence: 'I ___ (visit) my friend yesterday.', answers: ['visited'] },
        { type: 'choice', id: 'g-e3', prompt: 'Hangisi doğru?', options: ['Did you saw the match?', 'Did you see the match?', 'Do you saw the match?', 'You did see the match?'], correctIndex: 1, explanation: 'did varsa fiil yalın kalır.' },
        { type: 'order', id: 'g-e4', prompt: '"Buraya üç yıl önce taşındım." cümlesini kur.', words: ['I', 'moved', 'here', 'three', 'years', 'ago'] },
        { type: 'truefalse', id: 'g-e5', statement: '"eat" fiilinin geçmiş hali "eated" olur.', answer: false, explanation: 'eat düzensizdir: eat → ate.' },
        { type: 'write', id: 'g-e6', prompt: '"Hafta sonun nasıl geçti?" İngilizcesini yaz.', acceptedAnswers: ['How was your weekend'] }
      ]
    }
  ],
  finalTest: [
    { id: 'ft1', question: '"Ne iş yapıyorsun?" sorusunun İngilizcesi hangisi?', options: ['What are you doing?', 'What do you do?', 'What is your job doing?', 'How do you do?'], correctIndex: 1, explanation: '"What are you doing?" şu an ne yaptığını sorar.', mode: 'recognition' },
    { id: 'ft2', question: '"They ___ from Spain." boşluğa ne gelir?', options: ['is', 'am', 'are', 'be'], correctIndex: 2, mode: 'production' },
    { id: 'ft3', question: '"She ___ coffee every morning." (drink)', options: ['drink', 'drinks', 'drinking', 'is drink'], correctIndex: 1, explanation: 'He/she/it ile fiile -s eklenir.', mode: 'production' },
    { id: 'ft4', question: 'Sıklık zarfı nereye gelir: "I ___ walk to work."', options: ['Cümlenin sonuna', 'Fiilden önce', 'Özneden önce', 'Fiilden sonra'], correctIndex: 1, mode: 'recognition' },
    { id: 'ft5', question: 'Kafede en kibar istek hangisi?', options: ['I want a muffin.', 'Give me a muffin.', "I'd like a muffin, please.", 'Muffin now.'], correctIndex: 2, mode: 'recognition' },
    { id: 'ft6', question: '"to go" kafede ne anlama gelir?', options: ['Yürüyerek', 'Paket, götürmek üzere', 'Hemen şimdi', 'Hesap'], correctIndex: 1, mode: 'recognition' },
    { id: 'ft7', question: '"The pharmacy is opposite the park." Eczane nerede?', options: ['Parkın yanında', 'Parkın arkasında', 'Parkın karşısında', 'Parkın içinde'], correctIndex: 2, mode: 'recognition' },
    { id: 'ft8', question: '"Otobüsten in" hangisi?', options: ['Get on the bus.', 'Get off the bus.', 'Get in the bus.', 'Go off the bus.'], correctIndex: 1, mode: 'production' },
    { id: 'ft9', question: '"go" fiilinin geçmiş hali nedir?', options: ['goed', 'gone', 'went', 'goes'], correctIndex: 2, mode: 'production' },
    { id: 'ft10', question: 'Hangisi doğru?', options: ["I didn't went home.", "I didn't go home.", "I not went home.", "I don't went home."], correctIndex: 1, explanation: 'did / didn\'t varsa fiil yalın kalır.', mode: 'production' }
  ]
};
