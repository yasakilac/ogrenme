import React, { useState, useEffect } from 'react';
import { KanaCharacter, AlphabetType, KanaCategory, UserProgressData } from '../../../types';
import { KANA_DATA, GOJUON_ROW_LABELS } from '../data/kanaData';
import { 
  Volume2, 
  Search, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Play, 
  PenTool, 
  Layers, 
  Flame,
  Info,
  Compass,
  Eye
} from 'lucide-react';
import { soundManager } from '../../../utils/sound';

interface KanaTableTabProps {
  alphabet: AlphabetType;
  setAlphabet: (alp: AlphabetType) => void;
  progress: UserProgressData;
  onSelectCharacter: (char: KanaCharacter) => void;
  onOpenDrawing?: (char: KanaCharacter) => void;
  onNavigateToFlashcards?: () => void;
}

export const KanaTableTab: React.FC<KanaTableTabProps> = ({
  alphabet,
  setAlphabet,
  progress,
  onSelectCharacter,
  onOpenDrawing,
  onNavigateToFlashcards
}) => {
  const [category, setCategory] = useState<KanaCategory | 'all'>('seion');
  const [viewMode, setViewMode] = useState<'by_row' | 'compact_grid'>('by_row');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentlyPlayingChar, setCurrentlyPlayingChar] = useState<string | null>(null);

  // Sound event listener to show visual feedback when sound is actively playing
  useEffect(() => {
    const unsub = soundManager.addListener((speaking, text) => {
      if (!speaking) {
        setCurrentlyPlayingChar(null);
      } else {
        setCurrentlyPlayingChar(text);
      }
    });
    return unsub;
  }, []);

  // Filter characters
  const filteredKana = KANA_DATA.filter((char) => {
    if (category !== 'all' && char.category !== category) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchRomaji = char.romaji.toLowerCase().includes(q);
      const matchKana = char.hiragana.includes(q) || char.katakana.includes(q);
      const matchPronunciation = char.trPronunciation.toLowerCase().includes(q);
      const matchWord = char.sampleWords.some((w) => 
        w.word.includes(q) || w.romaji.toLowerCase().includes(q) || w.meaningTr.toLowerCase().includes(q)
      );
      return matchRomaji || matchKana || matchPronunciation || matchWord;
    }
    return true;
  });

  // Calculate Next Recommended Letter in Japanese Order
  // Scan KANA_DATA seion characters first, then dakuon, etc.
  const allSeion = KANA_DATA.filter((c) => c.category === 'seion');
  const nextChar = 
    allSeion.find((char) => {
      const prog = progress.characters[`${alphabet}_${char.id}`];
      return !prog || prog.masteryLevel < 2;
    }) || allSeion[0];

  const nextCharKana = alphabet === 'hiragana' ? nextChar.hiragana : nextChar.katakana;

  // Mastered counts
  const seionMasteredCount = allSeion.filter((c) => {
    const p = progress.characters[`${alphabet}_${c.id}`];
    return p && p.masteryLevel >= 2;
  }).length;

  const progressPercent = Math.round((seionMasteredCount / allSeion.length) * 100);

  const handleAudioPlay = (e: React.MouseEvent, char: KanaCharacter) => {
    e.stopPropagation();
    const textToSpeak = alphabet === 'hiragana' ? char.hiragana : char.katakana;
    setCurrentlyPlayingChar(textToSpeak);
    soundManager.speak(textToSpeak);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 🎯 SPOTLIGHT BANNER: "SIRADAKİ ÇALIŞMAN GEREKEN HARF" */}
      <div className="p-5 sm:p-6 rounded-[24px] bg-[var(--card)] border border-[var(--line)] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        
        <div className="flex items-center gap-4">
          {/* Big Interactive Next Kana Tile */}
          <button
            id="spotlight-next-char"
            onClick={() => onSelectCharacter(nextChar)}
            className="group relative w-18 h-18 sm:w-20 sm:h-20 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--accent)] flex flex-col items-center justify-center shadow-2xs hover:scale-102 active:scale-95 transition-all"
            title="Detaylar ve telaffuz için tıkla"
          >
            <span className="text-3xl sm:text-4xl font-black text-[var(--fg)] group-hover:text-[var(--accent)] font-japanese leading-none">
              {nextCharKana}
            </span>
            <span className="text-xs font-bold text-[var(--accent)] mt-1">
              {nextChar.romaji}
            </span>
            <div className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-[var(--accent)] text-white text-[9px] font-bold shadow-2xs">
              Sıradaki
            </div>
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-light)] text-[var(--accent)] text-[11px] font-bold uppercase tracking-wider">
                Yolculuğundaki Sıradaki Harf
              </span>
              <span className="text-xs text-[var(--muted)] font-medium hidden sm:inline">
                {nextChar.strokeCount} çizgi
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-[var(--fg)] mt-1">
              {nextChar.romaji.toUpperCase()} ({nextCharKana}) Harfini Öğren
            </h2>

            <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5 max-w-lg">
              <strong>Türkçe Okunuşu:</strong> {nextChar.trPronunciation}
            </p>

            <div className="flex items-center gap-2 mt-2">
              <button
                id="btn-spotlight-audio"
                onClick={(e) => handleAudioPlay(e, nextChar)}
                className="px-3 py-1.5 rounded-[16px] bg-[var(--accent-light)] hover:bg-[var(--accent-light)] text-[var(--accent)] text-xs font-semibold flex items-center gap-1.5 border border-[var(--accent)]/30 transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Sesini Dinle</span>
              </button>

              {onOpenDrawing && (
                <button
                  id="btn-spotlight-draw"
                  onClick={() => onOpenDrawing(nextChar)}
                  className="px-3 py-1.5 rounded-[16px] bg-[var(--card)] hover:bg-[var(--surface-2)] text-[var(--muted)] text-xs font-semibold flex items-center gap-1.5 border border-[var(--line)] transition-colors"
                >
                  <PenTool className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>Çizerek Pratik Yap</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Learning Journey Overview Pill */}
        <div className="md:border-l md:border-[var(--line)] md:pl-6 space-y-2 min-w-[200px]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--muted)] font-medium">Temel Harf Başarısı</span>
            <span className="font-bold text-[var(--fg)]">{seionMasteredCount} / {allSeion.length}</span>
          </div>

          <div className="w-full h-2.5 bg-[var(--surface-2)] rounded-full overflow-hidden">
            <div 
              className="h-full bg-[var(--accent)] rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <p className="text-[11px] text-[var(--muted-2)]">
            {progressPercent === 100 
              ? 'Tüm temel seslerde ustalaştın! Tebrikler!'
              : `${allSeion.length - seionMasteredCount} temel harf sırada bekliyor.`}
          </p>
        </div>

      </div>

      {/* FILTER & VIEW SWITCHER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 rounded-[20px] bg-[var(--card)] border border-[var(--line)] shadow-2xs">
        
        {/* Category Selector Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'seion' as const, label: '1. Temel Sesler (46)' },
            { id: 'dakuon' as const, label: '2. Tenten (\") Ga/Za/Da/Ba' },
            { id: 'handakuon' as const, label: '3. Maru (°) Pa' },
            { id: 'yoon' as const, label: '4. Bileşik (Kya/Sha)' },
            { id: 'all' as const, label: 'Tüm Tablo' }
          ].map((tab) => (
            <button
              key={tab.id}
              id={`filter-table-${tab.id}`}
              onClick={() => {
                setCategory(tab.id);
                soundManager.playFlipSound();
              }}
              className={`px-3 py-1.5 rounded-[16px] text-xs font-semibold whitespace-nowrap transition-all ${
                category === tab.id
                  ? 'bg-[var(--btn-ink)] text-white shadow-xs'
                  : 'bg-[var(--surface-2)] text-[var(--muted)] hover:bg-[var(--surface-2)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Layout View Toggle */}
        <div className="flex items-center gap-2">
          
          {/* Quick Search */}
          <div className="relative flex-1 sm:w-44">
            <Search className="w-3.5 h-3.5 text-[var(--muted-2)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="input-search-kana"
              placeholder="Harf veya okunuş ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-[16px] bg-[var(--surface-2)] border border-transparent focus:border-[var(--accent)] focus:bg-[var(--card)] text-xs text-[var(--fg)] outline-hidden transition-all"
            />
          </div>

          {/* View Mode Toggle: Row-by-Row vs Grid */}
          <button
            id="btn-toggle-view-mode"
            onClick={() => setViewMode(viewMode === 'by_row' ? 'compact_grid' : 'by_row')}
            className="px-2.5 py-1.5 rounded-[16px] bg-[var(--surface-2)] hover:bg-[var(--surface-2)] text-[var(--muted)] text-xs font-semibold transition-colors whitespace-nowrap"
            title="Görünümü Değiştir"
          >
            {viewMode === 'by_row' ? 'Izgara Görünümü' : 'Satır Satır Düzen'}
          </button>
        </div>

      </div>

      {/* QUICK INSTRUCTION HINT */}
      <div className="flex items-center justify-between px-3 py-2 text-xs text-[var(--muted)]">
        <span className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
          <span>Her harfin altında <strong>Romaji</strong> ve <strong>Türkçe okunuşu</strong> yazılıdır. Harfe tıklayarak detay ve yazım pratiğini açabilirsin.</span>
        </span>
        <span className="hidden sm:inline text-[var(--muted-2)]">
          🎯 = Sıradaki önerilen harf
        </span>
      </div>

      {/* MAIN TABLE CONTENT */}
      {filteredKana.length === 0 ? (
        <div className="p-12 text-center bg-[var(--card)] rounded-[24px] border border-[var(--line)] shadow-xs">
          <p className="text-sm font-semibold text-[var(--fg)]">Aramanıza uygun karakter bulunamadı.</p>
          <p className="text-xs text-[var(--muted)] mt-1">Lütfen farklı bir arama terimi deneyin.</p>
        </div>
      ) : viewMode === 'by_row' && category === 'seion' && !searchQuery.trim() ? (
        
        /* 1. ORDERED JAPANESE GOJUON ROWS (A-KA-SA-TA-NA-HA-MA-YA-RA-WA-N) */
        <div className="space-y-4">
          {GOJUON_ROW_LABELS.map((rowInfo) => {
            const rowChars = KANA_DATA.filter((c) => c.category === 'seion' && c.row === rowInfo.row);
            if (rowChars.length === 0) return null;

            // Row mastery stats
            const rowMasteredCount = rowChars.filter((c) => {
              const p = progress.characters[`${alphabet}_${c.id}`];
              return p && p.masteryLevel >= 2;
            }).length;

            const isRowCompleted = rowMasteredCount === rowChars.length;

            return (
              <div 
                key={rowInfo.row}
                className="p-4 sm:p-5 rounded-[20px] bg-[var(--card)] border border-[var(--line)] shadow-2xs space-y-3"
              >
                {/* Row Header */}
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line)]">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm sm:text-base text-[var(--fg)]">
                      {rowInfo.label}
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      ({rowInfo.desc})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isRowCompleted ? (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-[var(--accent)] bg-[var(--accent-light)] px-2 py-0.5 rounded-full border border-[var(--accent)]/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tamamlandı
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--muted-2)] font-medium">
                        {rowMasteredCount} / {rowChars.length} Öğrenildi
                      </span>
                    )}
                  </div>
                </div>

                {/* Row Kana Cards (5 Columns standard) */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {rowChars.map((char) => {
                    const currentKana = alphabet === 'hiragana' ? char.hiragana : char.katakana;
                    const isNext = char.id === nextChar.id;
                    const prog = progress.characters[`${alphabet}_${char.id}`];
                    const mastery = prog?.masteryLevel ?? 0;
                    const isPlaying = currentlyPlayingChar === currentKana;

                    return (
                      <div
                        key={char.id}
                        id={`kana-card-${char.id}`}
                        onClick={() => onSelectCharacter(char)}
                        className={`group relative p-3 sm:p-4 rounded-[16px] border-2 transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                          isNext 
                            ? 'bg-[var(--accent-light)]/50 border-[var(--accent)] shadow-sm ring-2 ring-[var(--accent)]' 
                            : 'bg-[var(--card)] hover:bg-[var(--surface)] border-[var(--line)] hover:border-[var(--accent)] shadow-2xs hover:shadow-xs'
                        }`}
                      >
                        {/* Status Badges */}
                        <div className="flex items-center justify-between mb-1">
                          {isNext ? (
                            <span className="px-1.5 py-0.5 rounded-md bg-[var(--accent)] text-white text-[9px] font-bold">
                              🎯 Sıradaki
                            </span>
                          ) : mastery >= 2 ? (
                            <span className="w-2 h-2 rounded-full bg-[var(--accent)]" title="Öğrenildi" />
                          ) : mastery === 1 ? (
                            <span className="w-2 h-2 rounded-full bg-[var(--accent)]" title="Çalışılıyor" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-neutral-200" title="Yeni" />
                          )}

                          <button
                            id={`btn-listen-${char.id}`}
                            onClick={(e) => handleAudioPlay(e, char)}
                            title="Telaffuzu Dinle"
                            className={`p-1 rounded-lg transition-colors ${
                              isPlaying 
                                ? 'bg-[var(--accent)] text-white animate-pulse' 
                                : 'text-[var(--muted-2)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)]'
                            }`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Large Character */}
                        <div className="text-center py-1">
                          <div className="text-4xl sm:text-5xl font-bold text-[var(--fg)] group-hover:text-[var(--accent)] font-japanese transition-colors">
                            {currentKana}
                          </div>
                          <div className="text-sm font-bold text-[var(--accent)] mt-1">
                            {char.romaji}
                          </div>
                        </div>

                        {/* Direct Turkish Pronunciation Tag */}
                        <div className="mt-2 pt-2 border-t border-[var(--line)] text-center">
                          <span className="text-[11px] font-medium text-[var(--muted)] line-clamp-1 block" title={char.trPronunciation}>
                            {char.trPronunciation.replace("Türkçe ", "").replace("gibidir.", "").replace("gibi", "")}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            );
          })}
        </div>

      ) : (

        /* 2. COMPACT GRID VIEW (For all categories or quick overview) */
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
          {filteredKana.map((char) => {
            const currentKana = alphabet === 'hiragana' ? char.hiragana : char.katakana;
            const isNext = char.id === nextChar.id;
            const prog = progress.characters[`${alphabet}_${char.id}`];
            const mastery = prog?.masteryLevel ?? 0;
            const isPlaying = currentlyPlayingChar === currentKana;

            return (
              <div
                key={char.id}
                id={`grid-kana-${char.id}`}
                onClick={() => onSelectCharacter(char)}
                className={`group relative p-3 sm:p-4 rounded-[20px] border-2 transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  isNext 
                    ? 'bg-[var(--accent-light)]/60 border-[var(--accent)] shadow-sm ring-2 ring-[var(--accent)]' 
                    : 'bg-[var(--card)] hover:bg-[var(--surface)] border-[var(--line)] hover:border-[var(--accent)] shadow-2xs hover:shadow-xs'
                }`}
              >
                {/* Header inside card */}
                <div className="flex items-center justify-between mb-1">
                  {isNext ? (
                    <span className="px-1.5 py-0.5 rounded-md bg-[var(--accent)] text-white text-[9px] font-bold">
                      🎯 Sıradaki
                    </span>
                  ) : mastery >= 2 ? (
                    <span className="w-2 h-2 rounded-full bg-[var(--accent)]" title="Ustalaşıldı" />
                  ) : mastery === 1 ? (
                    <span className="w-2 h-2 rounded-full bg-[var(--accent)]" title="Öğreniliyor" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-neutral-200" title="Yeni" />
                  )}

                  <button
                    onClick={(e) => handleAudioPlay(e, char)}
                    title="Telaffuzu Dinle"
                    className={`p-1 rounded-lg transition-colors ${
                      isPlaying 
                        ? 'bg-[var(--accent)] text-white animate-pulse' 
                        : 'text-[var(--muted-2)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)]'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Kana and Romaji */}
                <div className="text-center py-2">
                  <div className="text-4xl sm:text-5xl font-bold text-[var(--fg)] group-hover:text-[var(--accent)] font-japanese transition-colors">
                    {currentKana}
                  </div>
                  <div className="text-sm font-bold text-[var(--accent)] mt-1">
                    {char.romaji}
                  </div>
                </div>

                {/* Turkish reading snippet */}
                <div className="mt-1 pt-1.5 border-t border-[var(--line)] text-center">
                  <span className="text-[10px] font-medium text-[var(--muted)] line-clamp-1">
                    {char.trPronunciation.slice(0, 24)}...
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
