import type React from 'react';
import type { LucideIcon } from 'lucide-react';
import type { AlphabetType, UserProgressData } from '../types';
import type { Technique } from '../techniques/types';

/** Bir modülün üst navigasyonda (Header + MobileBottomNav) gösterdiği sekme. */
export interface ModuleNavTab {
  id: string;
  label: string;       // masaüstü menü etiketi ("Harf Tablosu")
  shortLabel?: string; // mobil alt bar etiketi ("Tablo"); yoksa label kullanılır
  icon: LucideIcon;
  /** Modül giriş ekranındaki stepper'a mı (topic) yoksa egzersiz ızgarasına mı (exercise) düşer. Yoksa 'topic' varsayılır. */
  kind?: 'topic' | 'exercise';
}

/** Egzersiz ızgarasında (Öğrenme Alanı giriş ekranı) tek bir karo. navTabs'ten daha ince taneli:
 * bir navTab'ın (ör. 'activities') içindeki tek bir alt-etkinliği doğrudan açabilir. */
export interface ModuleExerciseTile {
  id: string;
  label: string;
  icon: LucideIcon;
  tabId: string;          // hangi navTab/activeTab açılacak
  activityId?: string;    // o tab içinde hangi alt-etkinlik (LearningModuleProps.initialActivityId)
}

export interface LearningModuleMeta {
  id: string;                    // 'japanese', 'korean', 'kanji', ...
  title: string;
  subtitle: string;
  category: 'Dil' | 'Teknoloji' | 'Kültür & Sanat' | 'Doğa & Bilim' | 'Genel';
  tag: string;
  description: string;
  features: string[];
  status: 'active' | 'planned';
  colorTheme?: string;           // opsiyonel, ileride tema özelleştirmesi için
  /** Yeni tasarım dilinin modül rengi (bkz. design/ref). accent = ikon/metin, light = açık zemin. */
  accent?: { color: string; light: string };
  /** Çizgi ikon (hub, ModuleIntroScreen, ModuleTopBar, quiz rozeti hepsinde aynı ikon). Yoksa glyph metni kullanılır. */
  icon?: LucideIcon;
  shortTitle?: string;           // 'Japonca' — dar alanlar için
  glyph?: string;                // '日' — kart/menü ikonu
  navTabs?: ModuleNavTab[];      // sadece status='active' modüllerde
  /** Verilmişse Öğrenme Alanı giriş ekranının egzersiz ızgarası navTabs yerine bunu kullanır
   * (bir tab'ın içindeki tek tek alt-etkinlikleri karo olarak göstermek için). */
  exerciseTiles?: ModuleExerciseTile[];
  difficulty?: 'başlangıç' | 'orta' | 'ileri';
  estimatedMinutes?: number;     // hub kartında "~X dk" göstermek için
  /** Modüle özel buton/etiket metinleri (Türkçe ek grameri modüle ait). */
  labels?: {
    cta?: string;      // Hub kartındaki giriş butonu
    progress?: string; // Hub kartındaki ilerleme çubuğu başlığı
    back?: string;     // Header: modüle geri dön
    enter?: string;    // Header: modüle geç
  };
}

/** Bir modülün "ders bitirme testi" sorusu. Bilgi Yarışması havuzu buradan besleniyor. */
export interface FinalTestQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;          // doğru cevap sonrası kısa açıklama
  mode?: 'recognition' | 'production'; // ileride tekrar algoritması için
}

/**
 * Modül ekranlarına App.tsx'in geçtiği prop seti.
 * activeTab App'te tutulur çünkü üst navigasyon (Header/MobileBottomNav) uygulama
 * kabuğudur; App değeri yorumlamaz, modülün navTabs'inden gelen opak bir string'tir.
 */
export interface LearningModuleProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  progress: UserProgressData;
  setProgress: React.Dispatch<React.SetStateAction<UserProgressData>>;
  // ponytail: alphabet tek aktif modüle ait ama App'teki SettingsModal ve Header
  // markası da kullanıyor. İkinci aktif modül gelince modül state'ine indirilir.
  alphabet: AlphabetType;
  setAlphabet: (alp: AlphabetType) => void;
  /** ModuleIntroScreen'in egzersiz karosundan gelen alt-etkinlik id'si (bkz. ModuleExerciseTile.activityId). */
  initialActivityId?: string;
}

/** "Günün kavramı" akışının tek bir birimi: kişi her gün her modülden bir tane öğrenir.
 * Sıra dizideki sıradır; id modül içinde sabit kalmalı (ilerleme id ile saklanır). */
export interface DailyItem {
  id: string;
  /** Kartın büyük başlığı: kavramın adı ("Diyafram", "Büyük Flamingo"). */
  title: string;
  /** Başlığın üstünde büyük gösterilecek glif ("あ"). Yoksa imageUrl ya da modül ikonu kullanılır. */
  glyph?: string;
  /** Glifin yanında küçük ikinci glif (ör. katakana karşılığı). */
  glyphAlt?: string;
  imageUrl?: string;
  /** imageUrl yüklenemezse denenecek ikinci görsel. */
  imageFallbackUrl?: string;
  /** Başlığın altında küçük satır (bilimsel ad, okunuş...). */
  subtitle?: string;
  /** 1-3 cümlelik ana anlatım. */
  body: string;
  /** Akılda tutma ipucu / kural. */
  tip?: string;
  /** Kısa etiket-değer satırları (Yaşam alanı, Beslenme...). En fazla 3 tane göster. */
  facts?: { label: string; value: string }[];
  /** Sesli okuma: ja için soundManager, tr ve ko için tarayıcının konuşma sesi kullanılır. */
  speak?: { text: string; lang: 'ja' | 'tr' | 'ko' };
  /** Kartın ardından gelen tek etkinlik (çoktan seçmeli, doğru/yanlış, boşluk, sıralama, eşleştirme). */
  check: Technique;
}

export interface LearningModule {
  meta: LearningModuleMeta;
  /** Sadece status='active' modüllerde dolu; App bunu render eder. */
  component?: React.ComponentType<LearningModuleProps>;
  /** Hub kartındaki % ilerleme çubuğu için. */
  getProgressPercent?: (progress: UserProgressData) => number;
  /** Modülün ders bitirme testi. Yeni modüllerde ZORUNLU (bkz. ICERIK_MODUL_PROMPTU.md). */
  finalTest?: FinalTestQuestion[];
  /** Günlük öğrenme sırası (bkz. src/lib/daily.ts). Verilen her aktif modül hub'daki "Bugün" kartına girer. */
  daily?: DailyItem[];
}
