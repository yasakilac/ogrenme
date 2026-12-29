import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Volume2, 
  ChevronLeft, 
  ChevronRight, 
  Shuffle, 
  CheckCircle, 
  XCircle, 
  Search,
  Eye,
  EyeOff,
  Play,
  Layers,
  HelpCircle,
  BookOpen,
  Bookmark,
  ArrowLeft,
  Sparkles,
  Image as ImageIcon
} from 'lucide-react';
import { PracticeWord, AlphabetType } from '../../../types';
import { PRACTICE_WORDS } from '../data/wordsData';
import { CORRECT, WRONG } from '../../../components/ui';
import { loadCustomWords } from '../../../utils/storage';
import { soundManager, splitKanaIntoMorae } from '../../../utils/sound';

interface VisualWordsTabProps {
  initialAlphabet?: AlphabetType;
  alphabet?: AlphabetType;
}

export const VisualWordsTab: React.FC<VisualWordsTabProps> = ({ 
  initialAlphabet = 'hiragana',
  alphabet
}) => {
  // Combine built-in visual words with any user-created words from admin panel
  const customWords = loadCustomWords();
  const allWords: PracticeWord[] = useMemo(() => {
    return [...PRACTICE_WORDS, ...customWords];
  }, [customWords]);

  // Tab sub-mode: 'cards' (Resimli Kartlar) | 'quiz' (Kırmızı Harfi Bul) | 'gallery' (Görsel Sözlük)
  const [subMode, setSubMode] = useState<'cards' | 'quiz' | 'gallery'>('cards');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedAlphabet, setSelectedAlphabet] = useState<string>(alphabet || initialAlphabet);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (alphabet) {
      setSelectedAlphabet(alphabet);
    }
  }, [alphabet]);

  // Synchronized Mora Playback State
  const [activePlayingWord, setActivePlayingWord] = useState<string>('');
  const [activePlayingMoraIdx, setActivePlayingMoraIdx] = useState<number>(-1);

  // Filtered words
  const filteredWords = useMemo(() => {
    return allWords.filter((w) => {
      const matchCat = selectedCategory === 'all' || w.category === selectedCategory;
      const matchAlp = selectedAlphabet === 'all' || w.alphabet === selectedAlphabet;
      const matchSearch = 
        !searchQuery ||
        w.kana.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.romaji.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.meaningTr.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchAlp && matchSearch;
    });
  }, [allWords, selectedCategory, selectedAlphabet, searchQuery]);

  // Card view state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showMeaning, setShowMeaning] = useState(true);

  // Quiz view state
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);

  // Listen to soundManager state
  useEffect(() => {
    const unsub = soundManager.addListener((isSpeaking, _text, _mora, idx) => {
      if (!isSpeaking) {
        setActivePlayingWord('');
        setActivePlayingMoraIdx(-1);
      } else if (idx !== undefined) {
        setActivePlayingMoraIdx(idx);
      }
    });
    return unsub;
  }, []);

  // Available categories matching the requested list
  const CATEGORY_ITEMS = [
    { id: 'all', label: 'Tümü' },
    { id: 'Doğa', label: 'Doğa' },
    { id: 'Hayvanlar', label: 'Hayvanlar' },
    { id: 'Şehir', label: 'Şehir' },
    { id: 'Yiyecek', label: 'Yiyecek' },
    { id: 'Eşyalar', label: 'Eşyalar' },
    { id: 'Ulaşım', label: 'Ulaşım' },
    { id: 'İnsanlar', label: 'İnsanlar' },
    { id: 'Ev', label: 'Ev' },
  ];

  const ALPHABET_ITEMS = [
    { id: 'all', label: 'Tümü' },
    { id: 'hiragana', label: 'Hiragana' },
    { id: 'katakana', label: 'Katakana' },
  ];

  // Session state: Do not start immediately; show launcher until user clicks Continue / Start
  const [isSessionActive, setIsSessionActive] = useState(false);

  const activeCardWord = filteredWords[currentIndex] || filteredWords[0] || allWords[0];

  // Helper to split and colorize the target letter in red + animate speaking syllable
  const renderHighlightedKana = (kana: string, targetKana: string) => {
    const morae = splitKanaIntoMorae(kana);
    const target = targetKana || kana.slice(0, 1);

    return (
      <span className="inline-flex items-center gap-0.5 select-none">
        {morae.map((mora, idx) => {
          const isTarget = mora === target || target.includes(mora);
          const isCurrentlySpeaking = activePlayingWord === kana && activePlayingMoraIdx === idx;

          return (
            <span
              key={`${mora}_${idx}`}
              className={`transition-all duration-150 inline-block px-0.5 rounded-lg ${
                isCurrentlySpeaking
                  ? 'scale-125 ring-2 ring-[var(--accent)] bg-[var(--accent-light)] shadow-sm'
                  : ''
              }`}
            >
              {isTarget ? (
                <span className="text-[var(--accent)] font-black text-4xl sm:text-6xl drop-shadow-xs underline decoration-[var(--accent)] decoration-wavy decoration-2">
                  {mora}
                </span>
              ) : (
                <span className="text-[var(--fg)] font-bold text-4xl sm:text-6xl">
                  {mora}
                </span>
              )}
            </span>
          );
        })}
      </span>
    );
  };

  // Helper to highlight Romaji
  const renderHighlightedRomaji = (romaji: string, targetRomaji: string) => {
    if (!targetRomaji) return <span className="">{romaji}</span>;
    const idx = romaji.toLowerCase().indexOf(targetRomaji.toLowerCase());
    if (idx === -1) return <span className="">{romaji}</span>;

    const before = romaji.slice(0, idx);
    const target = romaji.slice(idx, idx + targetRomaji.length);
    const after = romaji.slice(idx + targetRomaji.length);

    return (
      <span className="text-base sm:text-lg">
        {before}
        <strong className="text-[var(--accent)] font-black px-0.5 underline decoration-[var(--accent)]">{target}</strong>
        {after}
      </span>
    );
  };

  // Play audio strictly in the authentic native speaker's voice from the kana table
  const handlePlayLetter = (letter: string) => {
    soundManager.speakSingleLetter(letter);
  };

  const handlePlayWord = (word: string) => {
    setActivePlayingWord(word);
    soundManager.playWordInNativeVoice(word, (_mora, idx) => {
      setActivePlayingMoraIdx(idx);
    }).finally(() => {
      setActivePlayingWord('');
      setActivePlayingMoraIdx(-1);
    });
  };

  const handlePlayLetterThenWord = (letter: string, word: string) => {
    setActivePlayingWord(word);
    soundManager.playLetterThenWord(letter, word).finally(() => {
      setActivePlayingWord('');
      setActivePlayingMoraIdx(-1);
    });
  };

  // Card navigation
  const handleNextCard = () => {
    if (filteredWords.length === 0) return;
    soundManager.stopAllAudio();
    setCurrentIndex((prev) => (prev + 1) % filteredWords.length);
  };

  const handlePrevCard = () => {
    if (filteredWords.length === 0) return;
    soundManager.stopAllAudio();
    setCurrentIndex((prev) => (prev - 1 + filteredWords.length) % filteredWords.length);
  };

  const handleShuffleCards = () => {
    if (filteredWords.length <= 1) return;
    soundManager.stopAllAudio();
    const next = Math.floor(Math.random() * filteredWords.length);
    setCurrentIndex(next);
  };

  // Quiz logic
  const currentQuizWord = filteredWords[quizIndex % Math.max(1, filteredWords.length)] || allWords[0];
  
  // Generate 4 choices for the quiz
  const quizChoices = useMemo(() => {
    if (!currentQuizWord) return [];
    const correctLetter = currentQuizWord.targetKana || currentQuizWord.kana.slice(0, 1);
    
    // Pick other random letters
    const otherLetters = allWords
      .map((w) => w.targetKana || w.kana.slice(0, 1))
      .filter((l) => l !== correctLetter);
    
    const uniqueOthers = Array.from(new Set(otherLetters)).sort(() => 0.5 - Math.random());
    const distractors = uniqueOthers.slice(0, 3);
    
    return [correctLetter, ...distractors].sort(() => 0.5 - Math.random());
  }, [currentQuizWord, allWords]);

  const handleQuizAnswer = (choice: string) => {
    if (isAnswerChecked) return;
    // Immediately play the choice letter in that person's authentic voice
    soundManager.speakSingleLetter(choice);

    setSelectedAnswer(choice);
    setIsAnswerChecked(true);

    const correctLetter = currentQuizWord.targetKana || currentQuizWord.kana.slice(0, 1);
    const isCorrect = choice === correctLetter;

    if (isCorrect) {
      setTimeout(() => soundManager.playSuccessTone(), 400);
      setQuizScore((prev) => ({ correct: prev.correct + 1, total: prev.total + 1 }));
    } else {
      setTimeout(() => soundManager.playErrorTone(), 400);
      setQuizScore((prev) => ({ ...prev, total: prev.total + 1 }));
    }
  };

  const handleNextQuizQuestion = () => {
    soundManager.stopAllAudio();
    setSelectedAnswer(null);
    setIsAnswerChecked(false);
    setQuizIndex((prev) => (prev + 1) % Math.max(1, filteredWords.length));
  };

  return (
    <div className="space-y-5 pb-24 sm:pb-12 max-w-4xl mx-auto">
      {!isSessionActive ? (
        <>
          {/* Icon box + title (design screen header) */}
          <div className="flex items-center gap-2.5 px-1">
            <div className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0" style={{ background: 'var(--accent)' }}>
              <ImageIcon className="w-[22px] h-[22px] text-white" />
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight" style={{ color: 'var(--fg)' }}>Görselden Bul</h1>
          </div>

          {/* 1. AÇIKLAMA VE MODLAR */}
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-[24px] p-5 sm:p-6 shadow-2xs space-y-6">
            <div>
              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed max-w-2xl">
                Tüm harfler ve kelimeler harf tablosundaki gerçek Tokyo yerlisi konuşmacının stüdyo kayıtlarıyla seslendirilir.
              </p>
            </div>

            {/* 2. ÇALIŞMA MODLARI: KARTLAR, HARF TESTİ, GALERİ */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                id="mode-select-cards"
                onClick={() => {
                  soundManager.stopAllAudio();
                  setSubMode('cards');
                }}
                className={`p-4 rounded-[20px] border text-center transition-all flex flex-col items-center justify-center gap-2.5 ${
                  subMode === 'cards'
                    ? 'bg-[var(--accent-light)]/70 border-[var(--accent)] ring-2 ring-[var(--accent)] text-[var(--accent)] font-bold shadow-2xs'
                    : 'bg-[var(--card)] border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--fg)]'
                }`}
              >
                <div className={`w-12 h-12 rounded-[20px] flex items-center justify-center ${
                  subMode === 'cards' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface)] text-[var(--muted)]'
                }`}>
                  <Layers className="w-6 h-6" />
                </div>
                <span className="text-sm font-bold">Kartlar</span>
              </button>

              <button
                type="button"
                id="mode-select-quiz"
                onClick={() => {
                  soundManager.stopAllAudio();
                  setSubMode('quiz');
                }}
                className={`p-4 rounded-[20px] border text-center transition-all flex flex-col items-center justify-center gap-2.5 ${
                  subMode === 'quiz'
                    ? 'bg-[var(--accent-light)]/70 border-[var(--accent)] ring-2 ring-[var(--accent)] text-[var(--accent)] font-bold shadow-2xs'
                    : 'bg-[var(--card)] border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--fg)]'
                }`}
              >
                <div className={`w-12 h-12 rounded-[20px] flex items-center justify-center ${
                  subMode === 'quiz' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface)] text-[var(--muted)]'
                }`}>
                  <HelpCircle className="w-6 h-6" />
                </div>
                <span className="text-sm font-bold">Harf Testi</span>
              </button>

              <button
                type="button"
                id="mode-select-gallery"
                onClick={() => {
                  soundManager.stopAllAudio();
                  setSubMode('gallery');
                }}
                className={`p-4 rounded-[20px] border text-center transition-all flex flex-col items-center justify-center gap-2.5 ${
                  subMode === 'gallery'
                    ? 'bg-[var(--accent-light)]/70 border-[var(--accent)] ring-2 ring-[var(--accent)] text-[var(--accent)] font-bold shadow-2xs'
                    : 'bg-[var(--card)] border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--fg)]'
                }`}
              >
                <div className={`w-12 h-12 rounded-[20px] flex items-center justify-center ${
                  subMode === 'gallery' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface)] text-[var(--muted)]'
                }`}>
                  <BookOpen className="w-6 h-6" />
                </div>
                <span className="text-sm font-bold">Galeri ({allWords.length})</span>
              </button>
            </div>

            {/* 3. KATEGORİ: TÜMÜ, DOĞA, HAYVANLAR, ŞEHİR, YİYECEK, EŞYALAR, ULAŞIM, İNSANLAR, EV */}
            <div className="space-y-2 pt-3 border-t border-[var(--line)]">
              <div className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider">
                Kategori:
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORY_ITEMS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      soundManager.stopAllAudio();
                      setSelectedCategory(cat.id);
                      setCurrentIndex(0);
                    }}
                    className={`px-3.5 py-1.5 rounded-[16px] text-xs font-semibold transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-[var(--accent)] text-white shadow-2xs'
                        : 'bg-[var(--surface)] text-[var(--muted)] border border-[var(--line)] hover:bg-[var(--card)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. ALFABE: TÜMÜ, HIRAGANA, KATAKANA */}
            <div className="space-y-2 pt-3 border-t border-[var(--line)]">
              <div className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider">
                Alfabe:
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {ALPHABET_ITEMS.map((alp) => (
                  <button
                    key={alp.id}
                    type="button"
                    onClick={() => {
                      soundManager.stopAllAudio();
                      setSelectedAlphabet(alp.id);
                      setCurrentIndex(0);
                    }}
                    className={`px-3.5 py-1.5 rounded-[16px] text-xs font-semibold transition-all ${
                      selectedAlphabet === alp.id
                        ? 'bg-[var(--accent)] text-white shadow-2xs'
                        : 'bg-[var(--surface)] text-[var(--muted)] border border-[var(--line)] hover:bg-[var(--card)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {alp.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. KALDIĞIN YERDEN DEVAM ET */}
          <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--card)] border border-[var(--line)] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-[20px] bg-[var(--accent-light)] border border-[var(--accent)]/80 flex items-center justify-center text-center shrink-0 shadow-2xs">
                <Bookmark className="w-6 h-6 text-[var(--accent)]" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] block">
                  Kaldığın Yer
                </span>
                <h3 className="text-sm sm:text-base font-bold text-[var(--fg)] mt-0.5">
                  {activeCardWord ? `${activeCardWord.kana} (${activeCardWord.romaji}) • ${activeCardWord.meaningTr}` : 'Kelime Çalışması'}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                id="resume-visual-study-btn"
                onClick={() => {
                  soundManager.stopAllAudio();
                  setIsSessionActive(true);
                }}
                className="px-5 py-2.5 rounded-[16px] bg-[var(--accent)] hover:bg-[var(--accent)] text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shadow-2xs active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Devam Et</span>
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Active Session Return Bar */}
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-[20px] p-3 sm:p-4 shadow-2xs flex items-center justify-between gap-3">
            <button
              type="button"
              id="back-to-setup-screen-btn"
              onClick={() => {
                soundManager.stopAllAudio();
                setIsSessionActive(false);
              }}
              className="px-3.5 py-2 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] hover:bg-[var(--card)] hover:border-[var(--accent)] text-xs sm:text-sm font-bold text-[var(--fg)] flex items-center gap-2 transition-all shadow-2xs active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 text-[var(--accent)]" />
              <span>Seçim Ekranına Dön</span>
            </button>

            <div className="text-xs text-[var(--muted)] font-semibold flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-light)] text-[var(--accent)] font-bold border border-[var(--accent)]/30">
                {subMode === 'cards' ? 'Kartlar' : subMode === 'quiz' ? 'Harf Testi' : `Galeri (${filteredWords.length})`}
              </span>
              <span>•</span>
              <span>{selectedCategory === 'all' ? 'Tüm Kategoriler' : selectedCategory}</span>
              <span>•</span>
              <span>{selectedAlphabet === 'all' ? 'Tümü' : selectedAlphabet === 'hiragana' ? 'Hiragana' : 'Katakana'}</span>
            </div>
          </div>

      {/* ========================================================= */}
      {/* SUB-MODE 1: RESİMLİ KELİME KARTLARI                       */}
      {/* ========================================================= */}
      {subMode === 'cards' && (
        <div className="space-y-4">
          {activeCardWord ? (
            <motion.div
              key={activeCardWord.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[var(--card)] border border-[var(--line)] rounded-[24px] overflow-hidden shadow-2xs hover:shadow-sm transition-all"
            >
              {/* Card Image Container (More compact & elegant) */}
              <div className="p-3 sm:p-4 bg-[var(--surface)] border-b border-[var(--line)]">
                <div className="relative w-full max-w-md mx-auto h-44 sm:h-52 bg-[var(--surface-2)] rounded-[20px] overflow-hidden group border border-[var(--line)]/80 shadow-2xs">
                  <img
                    src={activeCardWord.imageUrl}
                    alt={activeCardWord.meaningTr}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    loading="eager"
                  />

                  {/* Top overlay pills */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-black/65 backdrop-blur-md text-white shadow-2xs">
                      {activeCardWord.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/90 backdrop-blur-md text-[var(--fg)] border border-white/40 shadow-2xs">
                      {currentIndex + 1} / {filteredWords.length}
                    </span>
                  </div>

                  {/* Target Letter Floating Badge on the image */}
                  <div className="absolute bottom-2.5 right-2.5 bg-white/95 backdrop-blur-md border border-white/60 rounded-[16px] p-1.5 sm:p-2 shadow-md flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[var(--accent-light)] border border-[var(--accent)]/30 flex items-center justify-center shadow-inner">
                      <span className="text-lg font-black text-[var(--accent)]">
                        {activeCardWord.targetKana || activeCardWord.kana.slice(0, 1)}
                      </span>
                    </div>
                    <div className="text-left pr-1">
                      <span className="text-[9px] uppercase font-bold text-[var(--muted)] block">Hedef</span>
                      <span className="text-xs font-bold text-[var(--fg)]">
                        {activeCardWord.targetRomaji || 'hedef'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePlayLetter(activeCardWord.targetKana || activeCardWord.kana.slice(0, 1))}
                      className="w-7 h-7 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent)] text-white flex items-center justify-center transition-all active:scale-95 shadow-xs"
                      title="Hedef harfin doğal insan sesini dinle"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Card Content & Japanese Word with Red Initial Letter */}
              <div className="p-5 sm:p-7 text-center space-y-4">
                {/* Highlighted Japanese Word with Real-time Syllable Glow */}
                <div className="flex flex-col items-center justify-center gap-1">
                  <div className="flex items-center justify-center gap-3">
                    {renderHighlightedKana(
                      activeCardWord.kana,
                      activeCardWord.targetKana || activeCardWord.kana.slice(0, 1)
                    )}

                    {/* Play Word Sound Button (Same person from table) */}
                    <button
                      type="button"
                      id="play-word-audio"
                      onClick={() => handlePlayWord(activeCardWord.kana)}
                      className="w-11 h-11 rounded-[20px] bg-[var(--accent-light)] hover:bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center transition-all shadow-2xs active:scale-95 ml-2"
                      title="Kelimeyi hece hece aynı doğal kişi sesinden dinle"
                    >
                      <Volume2 className="w-5 h-5 text-[var(--accent)]" />
                    </button>
                  </div>

                  {activePlayingWord === activeCardWord.kana && (
                    <span className="text-[11px] font-semibold text-[var(--accent)] animate-pulse">
                      Doğal insan sesi çalınıyor...
                    </span>
                  )}
                </div>

                {/* Romaji with red highlighted target sound */}
                <div className="text-[var(--muted)]">
                  {renderHighlightedRomaji(
                    activeCardWord.romaji,
                    activeCardWord.targetRomaji || ''
                  )}
                </div>

                {/* Meaning section with toggle */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowMeaning(!showMeaning)}
                    className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--fg)] inline-flex items-center gap-1.5 py-1 px-3 rounded-lg hover:bg-[var(--surface-2)] transition-colors"
                  >
                    {showMeaning ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showMeaning ? 'Türkçe Anlamı Gizle' : 'Türkçe Anlamı Göster'}</span>
                  </button>

                  <AnimatePresence>
                    {showMeaning && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2"
                      >
                        <span className="text-2xl sm:text-3xl font-extrabold text-[var(--accent)] block">
                          {activeCardWord.meaningTr}
                        </span>
                        {activeCardWord.hint && (
                          <span className="text-xs text-[var(--muted)] mt-1 block">
                            💡 {activeCardWord.hint}
                          </span>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Natural Human Voice Playback Buttons (3 Options) */}
                <div className="pt-3 border-t border-[var(--line)]/80 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handlePlayLetter(activeCardWord.targetKana || activeCardWord.kana.slice(0, 1))}
                    className="px-3.5 py-2 rounded-[16px] bg-[var(--accent-light)] hover:bg-[var(--accent-light)] text-[var(--accent)] border border-[var(--accent)]/30 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
                    title="Yalnızca hedef kırmızı harfi dinle"
                  >
                    <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                    <span>Kırmızı Harf ({activeCardWord.targetKana || activeCardWord.kana.slice(0, 1)})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePlayWord(activeCardWord.kana)}
                    className="px-3.5 py-2 rounded-[16px] bg-[var(--accent-light)] hover:bg-[var(--accent-light)] text-[var(--accent)] border border-[var(--accent)]/30 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
                    title="Tüm kelimeyi hece hece dinle"
                  >
                    <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                    <span>Kelime Okunuşu ({activeCardWord.kana})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePlayLetterThenWord(
                      activeCardWord.targetKana || activeCardWord.kana.slice(0, 1),
                      activeCardWord.kana
                    )}
                    className="px-3.5 py-2 rounded-[16px] bg-[var(--btn-ink)] hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-2xs"
                    title="Önce harfi, ardından kelimeyi art arda dinle"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>Harf + Kelime Sırayla</span>
                  </button>
                </div>
              </div>

              {/* Card Footer Navigation Buttons */}
              <div className="bg-[var(--surface)] border-t border-[var(--line)] p-3 sm:p-4 flex items-center justify-between">
                <button
                  type="button"
                  id="prev-word-card"
                  onClick={handlePrevCard}
                  className="px-4 py-2 rounded-[16px] bg-[var(--card)] border border-[var(--line)] text-xs sm:text-sm font-bold text-[var(--fg)] hover:bg-[var(--surface-2)] flex items-center gap-1.5 transition-all shadow-2xs active:scale-95"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Önceki</span>
                </button>

                <button
                  type="button"
                  onClick={handleShuffleCards}
                  className="px-3 py-2 rounded-[16px] text-xs font-semibold text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--card)] transition-all flex items-center gap-1"
                  title="Rastgele Karıştır"
                >
                  <Shuffle className="w-4 h-4" />
                  <span className="hidden sm:inline">Rastgele</span>
                </button>

                <button
                  type="button"
                  id="next-word-card"
                  onClick={handleNextCard}
                  className="px-5 py-2 rounded-[16px] bg-[var(--accent)] hover:bg-[var(--accent)] text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 transition-all shadow-2xs active:scale-95"
                >
                  <span>Sonraki</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="p-12 text-center bg-[var(--card)] border border-[var(--line)] rounded-[20px]">
              <p className="text-[var(--muted)] text-sm">Seçilen filtrelere uygun kelime bulunamadı.</p>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-MODE 2: KIRMIZI HARFİ SEÇME TESTİ                     */}
      {/* ========================================================= */}
      {subMode === 'quiz' && (
        <div className="space-y-4">
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-[24px] overflow-hidden shadow-2xs p-4 sm:p-6">
            {/* Quiz Top Score Bar */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--line)]">
              <div>
                <span className="text-xs font-bold text-[var(--accent)] uppercase tracking-wide">
                  Kırmızı Harfi Tamamlama
                </span>
                <h3 className="text-base sm:text-lg font-black text-[var(--fg)]">
                  Görseldeki kelimenin ilk harfi hangisidir?
                </h3>
              </div>
              <div className="text-right">
                <span className="text-xs text-[var(--muted)] block">Doğru / Toplam</span>
                <span className="text-base font-black" style={{ color: CORRECT.border }}>
                  {quizScore.correct} / {quizScore.total}
                </span>
              </div>
            </div>

            {/* Quiz Image (Görsel Eşleme E8: tam genişlik görsel) */}
            <div className="h-[200px] sm:h-[220px] rounded-[24px] overflow-hidden border border-[var(--line)] relative shadow-inner">
              <img
                src={currentQuizWord.imageUrl}
                alt={currentQuizWord.meaningTr}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/60 text-white backdrop-blur-xs">
                {currentQuizWord.category}
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-light)] text-[var(--accent)] border border-[var(--accent)]/30 text-xs font-semibold">
                <span>Türkçe Anlamı:</span>
                <strong className="text-sm text-[var(--accent)]">{currentQuizWord.meaningTr}</strong>
              </div>

              {/* Display Japanese word with missing red blank box */}
              <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                <div className="w-12 h-12 rounded-[16px] border-2 border-dashed border-[var(--accent)] bg-[var(--accent-light)] flex items-center justify-center shadow-inner">
                  {isAnswerChecked ? (
                    <span className="text-3xl font-black text-[var(--accent)]">
                      {currentQuizWord.targetKana || currentQuizWord.kana.slice(0, 1)}
                    </span>
                  ) : (
                    <span className="text-xl font-bold text-[var(--accent)]">?</span>
                  )}
                </div>
                <span className="text-3xl font-bold text-[var(--fg)]">
                  {currentQuizWord.kana.slice((currentQuizWord.targetKana || currentQuizWord.kana.slice(0, 1)).length)}
                </span>
              </div>

              <p className="text-xs text-[var(--muted)]">
                Romaji İpucu: <strong className="text-sm text-[var(--fg)]">{currentQuizWord.romaji}</strong>
              </p>
            </div>

            {/* Şık listesi — Görsel Eşleme (E8) dili: harf rozeti + büyük kana + sonuç ikonu */}
            <div className="mt-4 pt-4 border-t border-[var(--line)] flex flex-col gap-2.5">
              {quizChoices.map((choice, idx) => {
                const correctLetter = currentQuizWord.targetKana || currentQuizWord.kana.slice(0, 1);
                const isSelected = selectedAnswer === choice;
                const isCorrect = choice === correctLetter;

                let bg = '#FFFFFF';
                let border = '1px solid #E6E0D6';
                let fg = '#1C1B19';
                let kbg = '#EDE6DB';
                let kfg = '#6B665E';
                if (isAnswerChecked) {
                  if (isCorrect) {
                    bg = CORRECT.bg; border = `3px solid ${CORRECT.border}`; fg = CORRECT.fg; kbg = CORRECT.border; kfg = '#FFFFFF';
                  } else if (isSelected) {
                    bg = WRONG.bg; border = `3px solid ${WRONG.border}`; fg = WRONG.fg; kbg = WRONG.border; kfg = '#FFFFFF';
                  } else {
                    bg = '#FFFFFF'; border = '1px solid #E6E0D6'; fg = '#8C857B'; kbg = '#EDE6DB'; kfg = '#8C857B';
                  }
                }

                return (
                  <button
                    key={choice}
                    id={`vw-quiz-choice-${idx}`}
                    onClick={() => handleQuizAnswer(choice)}
                    disabled={isAnswerChecked}
                    style={{ background: bg, border, color: fg }}
                    className="min-h-[60px] rounded-[18px] px-3.5 py-2.5 flex items-center gap-3 transition-all active:scale-[0.99]"
                  >
                    <span
                      className="w-[38px] h-[38px] rounded-[12px] flex items-center justify-center font-extrabold text-base shrink-0"
                      style={{ background: kbg, color: kfg }}
                    >
                      {'ABCD'[idx]}
                    </span>
                    <span className="flex-grow text-left font-japanese font-black text-2xl">{choice}</span>
                    {isAnswerChecked && isCorrect && (
                      <CheckCircle className="w-[22px] h-[22px] shrink-0" style={{ color: CORRECT.border }} />
                    )}
                    {isAnswerChecked && isSelected && !isCorrect && (
                      <XCircle className="w-[22px] h-[22px] shrink-0" style={{ color: WRONG.border }} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quiz Result Banner & Next Button */}
            {isAnswerChecked && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 p-4 rounded-[20px] bg-[var(--surface)] border border-[var(--line)] flex flex-col sm:flex-row items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  {selectedAnswer === (currentQuizWord.targetKana || currentQuizWord.kana.slice(0, 1)) ? (
                    <>
                      <CheckCircle className="w-5 h-5 shrink-0" style={{ color: CORRECT.border }} />
                      <span className="text-sm font-bold" style={{ color: CORRECT.border }}>
                        Harika! Doğru harfi buldun: "{currentQuizWord.targetKana || currentQuizWord.kana.slice(0, 1)}"
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 shrink-0" style={{ color: WRONG.border }} />
                      <span className="text-sm font-bold" style={{ color: WRONG.border }}>
                        Doğru cevap: "{currentQuizWord.targetKana || currentQuizWord.kana.slice(0, 1)}" harfi olmalıydı.
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handlePlayWord(currentQuizWord.kana)}
                    className="px-3.5 py-2 rounded-[16px] bg-[var(--accent-light)] text-[var(--accent)] text-xs font-bold flex items-center gap-1.5 hover:bg-[var(--accent-light)] transition-all"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Kelimeyi Dinle</span>
                  </button>

                  <button
                    type="button"
                    id="quiz-next-question"
                    onClick={handleNextQuizQuestion}
                    className="flex-1 sm:flex-initial px-5 py-2 rounded-[16px] bg-[var(--accent)] hover:bg-[var(--accent)] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-2xs"
                  >
                    <span>Sıradaki Soru</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-MODE 3: GÖRSEL SÖZLÜK GALERİSİ (GRID)                  */}
      {/* ========================================================= */}
      {subMode === 'gallery' && (
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Türkçe anlam veya Japonca kelime ara (örn: kedi, inu, neko)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-[16px] bg-[var(--card)] border border-[var(--line)] text-sm text-[var(--fg)] placeholder-[#A09A8F] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-[var(--accent)]"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredWords.map((item) => (
              <div
                key={item.id}
                className="bg-[var(--card)] border border-[var(--line)] rounded-[20px] overflow-hidden shadow-2xs hover:shadow-xs transition-all group flex flex-col"
              >
                {/* Thumbnail Image (Compact) */}
                <div className="relative h-24 sm:h-26 w-full bg-[var(--surface-2)] overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.meaningTr}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/60 text-white backdrop-blur-xs">
                    {item.category}
                  </span>
                </div>

                {/* Content */}
                <div className="p-3 text-center flex-1 flex flex-col justify-between space-y-1.5">
                  <div>
                    <div className="text-xl font-bold">
                      {renderHighlightedKana(
                        item.kana,
                        item.targetKana || item.kana.slice(0, 1)
                      )}
                    </div>
                    <div className="text-xs text-[var(--muted)] ">
                      {item.romaji}
                    </div>
                    <div className="text-xs font-bold text-[var(--accent)] mt-1">
                      {item.meaningTr}
                    </div>
                  </div>

                  {/* Audio Buttons: All in that same person's voice */}
                  <div className="pt-2 border-t border-[var(--line)]/60 flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePlayLetter(item.targetKana || item.kana.slice(0, 1))}
                      className="px-2 py-1 rounded-md bg-[var(--accent-light)] hover:bg-[var(--accent-light)] text-[var(--accent)] text-[11px] font-bold flex items-center gap-1 transition-colors"
                      title="Kırmızı harfin doğal sesini dinle"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>{item.targetKana || item.kana.slice(0, 1)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePlayWord(item.kana)}
                      className="px-2 py-1 rounded-md bg-[var(--surface-2)] hover:bg-[var(--surface-2)] text-[var(--fg)] text-[11px] font-semibold flex items-center gap-1 transition-colors"
                      title="Kelimeyi aynı doğal sesle dinle"
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>Kelime</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
