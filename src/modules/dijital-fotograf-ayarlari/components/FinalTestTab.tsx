import React, { useState } from 'react';
import { Award, CheckCircle2, XCircle, RotateCcw, Sparkles, BookOpen } from 'lucide-react';
import type { FinalTestQuestion } from '../../types';
import { cameraAudio } from '../utils/cameraAudio';
import { CORRECT, WRONG } from '../../../components/ui';

interface FinalTestTabProps {
  questions?: FinalTestQuestion[];
  onFinish?: (score: number) => void;
}

export const FinalTestTab: React.FC<FinalTestTabProps> = ({ questions = [], onFinish }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [showExplanations, setShowExplanations] = useState<boolean>(false);

  const safeQuestions = Array.isArray(questions) ? questions : [];

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    cameraAudio.playDialTick();
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const isAllAnswered = safeQuestions.length > 0 && answeredCount === safeQuestions.length;

  const calculateScore = () => {
    let correct = 0;
    safeQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    });
    return {
      correct,
      total: safeQuestions.length,
      percentage: safeQuestions.length > 0 ? Math.round((correct / safeQuestions.length) * 100) : 0,
    };
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
    setShowExplanations(true);
    const result = calculateScore();
    if (result.percentage >= 70) {
      cameraAudio.playSuccessSound();
    } else {
      cameraAudio.playErrorSound();
    }
    if (onFinish) onFinish(result.percentage);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
    setShowExplanations(false);
    cameraAudio.playDialTick();
  };

  const result = calculateScore();

  return (
    <div className="space-y-6">
      {/* Üst Kart */}
      <div className="bg-[var(--card)] p-5 rounded-[20px] border border-[var(--line)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[var(--accent)] uppercase tracking-wider block">
              Zorunlu Bitirme Değerlendirmesi
            </span>
            <h3 className="text-lg font-bold text-[var(--fg)]">Ders Bitirme Sınavı</h3>
            <p className="text-sm text-[var(--muted)] mt-0.5">
              Diyafram, enstantane, ISO ve pozlama dengesini kapsayan {safeQuestions.length} soruluk resmi modül testi.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-[var(--muted-2)]">
              Cevaplanan: <strong className="text-[var(--fg)]">{answeredCount}</strong> / {safeQuestions.length}
            </span>
            {isSubmitted && (
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-2)] text-xs font-bold text-[var(--muted)] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Tekrar Çöz
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sınav Sonuç Özeti (Tamamlandığında Çıkar) */}
      {isSubmitted && (
        <div
          className="p-6 sm:p-8 rounded-[24px] border-2 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm"
          style={{
            background: result.percentage >= 70 ? CORRECT.bg : WRONG.bg,
            borderColor: result.percentage >= 70 ? CORRECT.border : WRONG.border,
            color: result.percentage >= 70 ? CORRECT.fg : WRONG.fg
          }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-[20px] flex items-center justify-center text-white"
              style={{ background: result.percentage >= 70 ? CORRECT.border : WRONG.border }}
            >
              <Award className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider block">
                {result.percentage >= 70 ? '🎉 MODÜL BAŞARIYLA TAMAMLANDI' : '📚 GELİŞTİRİLMESİ GEREKEN ALANLAR VAR'}
              </span>
              <h2 className="text-2xl font-extrabold mt-0.5">
                {result.correct} / {result.total} Doğru (%{result.percentage})
              </h2>
              <p className="text-xs mt-1 max-w-md opacity-90">
                {result.percentage >= 70
                  ? 'Tebrikler! Pozlama üçgeninin tüm parametrelerine hakimsiniz. Dijital fotoğraf makinesi ayarları modülünü başarıyla bitirdiniz.'
                  : 'Bazı kavramlarda takıldınız. Simülatörü ve kavram flashcardlarını tekrar incelemenizi öneririz.'}
              </p>
            </div>
          </div>

          {result.percentage >= 70 && (
            <button
              onClick={() => {
                cameraAudio.playDialTick();
                window.dispatchEvent(new CustomEvent('open-certificate-modal'));
              }}
              className="shrink-0 px-5 py-3 rounded-[20px] bg-gradient-to-r from-[var(--accent)] to-[var(--accent)] text-[var(--fg)] font-black text-xs sm:text-sm flex items-center gap-2 shadow-md hover:scale-105 transition-all cursor-pointer border border-[var(--accent)] animate-pulse"
            >
              <Award className="w-4 h-4 text-[var(--fg)]" />
              <span>Ustalık Sertifikasını Görüntüle</span>
            </button>
          )}
        </div>
      )}

      {/* Soru Listesi */}
      <div className="space-y-6">
        {safeQuestions.map((q, qIndex) => {
          const userAnswer = selectedAnswers[q.id];
          const isAnswered = userAnswer !== undefined;
          const isCorrect = isAnswered && userAnswer === q.correctIndex;

          return (
            <div
              key={q.id}
              className="bg-[var(--card)] border border-[var(--line)] rounded-[24px] p-6 sm:p-7 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3 text-xs text-[var(--muted-2)]">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[var(--fg)]">SORU {qIndex + 1}</span>
                </div>
                {isSubmitted && (
                  <span
                    className="font-bold flex items-center gap-1"
                    style={{ color: isCorrect ? CORRECT.border : WRONG.border }}
                  >
                    {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    {isCorrect ? 'Doğru' : 'Yanlış'}
                  </span>
                )}
              </div>

              {/* Soru Metni */}
              <h4 className="font-bold text-base text-[var(--fg)] leading-relaxed">{q.question}</h4>

              {/* Seçenekler */}
              <div className="space-y-2">
                {q.options.map((opt, optIndex) => {
                  const isThisSelected = userAnswer === optIndex;
                  const isThisTheCorrectAnswer = optIndex === q.correctIndex;

                  let style: React.CSSProperties = { background: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--fg)' };

                  if (isSubmitted) {
                    if (isThisTheCorrectAnswer) {
                      style = { background: CORRECT.bg, borderColor: CORRECT.border, color: CORRECT.fg, fontWeight: 700 };
                    } else if (isThisSelected) {
                      style = { background: WRONG.bg, borderColor: WRONG.border, color: WRONG.fg };
                    } else {
                      style = { background: 'var(--surface)', borderColor: 'var(--line)', opacity: 0.4 };
                    }
                  } else if (isThisSelected) {
                    // Henüz gönderilmedi: doğru/yanlış değil, sadece nötr "seçili" durumu (modül aksanı).
                    style = { background: 'var(--accent-light)', borderColor: 'var(--accent)', color: 'var(--accent)', fontWeight: 700 };
                  }

                  return (
                    <button
                      key={optIndex}
                      onClick={() => handleSelect(q.id, optIndex)}
                      disabled={isSubmitted}
                      style={style}
                      className="w-full p-4 rounded-[16px] border text-left text-xs sm:text-sm font-medium transition-all flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="text-xs opacity-60 mt-0.5">
                          {String.fromCharCode(65 + optIndex)})
                        </span>
                        <span>{opt}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Çözüm Açıklaması */}
              {showExplanations && q.explanation && (
                <div className="p-3.5 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--fg)] space-y-1">
                  <span className="font-bold text-[var(--accent)] block">Eğitmen Açıklaması:</span>
                  <p className="leading-relaxed">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Sınavı Tamamla Butonu */}
      {!isSubmitted && (
        <div className="flex justify-center pt-4">
          <button
            onClick={handleSubmit}
            disabled={!isAllAnswered}
            className="w-full sm:w-96 py-4 rounded-[20px] font-bold text-sm bg-[var(--accent)] hover:bg-[var(--accent)] text-white shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAllAnswered
              ? 'Sınavı Tamamla ve Sonucu Gör'
              : `Lütfen Kalan ${safeQuestions.length - answeredCount} Soruyu Yanıtlayın`}
          </button>
        </div>
      )}
    </div>
  );
};
