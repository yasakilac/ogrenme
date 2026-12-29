import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ingilizceGunlukModule } from '../src/modules/ingilizce-gunluk';
import { ingilizceGunlukPack } from '../src/modules/ingilizce-gunluk/pack';
import type { PackExercise } from '../src/modules/paket/types';

// Günlük İngilizce paketini kullanıcı gibi baştan sona oynatır: her ünitenin her alıştırması,
// kartlar, karışık tekrar ve bitirme testi. Her alıştırma tipinin (choice, truefalse, cloze,
// order, write) doğru cevabı kabul ettiğini ve skorun kaydedildiğini doğrular.

const Module = ingilizceGunlukModule.component!;
const key = `ogrenme_${ingilizceGunlukPack.meta.id}_progress`;

const renderTab = (tab: string) =>
  render(
    <Module
      activeTab={tab}
      setActiveTab={() => {}}
      progress={{} as never}
      setProgress={() => {}}
      alphabet="hiragana"
      setAlphabet={() => {}}
    />
  );

beforeEach(() => {
  localStorage.clear();
  // jsdom'da SpeechSynthesis yok; ses düğmeleri çağrılınca çökmesin.
  (window as unknown as { speechSynthesis: unknown }).speechSynthesis = { cancel() {}, speak() {} };
  (globalThis as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = class {
    lang = '';
    rate = 1;
    constructor(public text: string) {}
  };
});

afterEach(cleanup);

/** Ekrandaki alıştırmayı doğru cevaplar ve sonraki soruya geçer. */
function answerCorrectly(ex: PackExercise) {
  switch (ex.type) {
    case 'choice':
      fireEvent.click(screen.getByRole('button', { name: ex.options[ex.correctIndex] }));
      break;
    case 'truefalse':
      fireEvent.click(screen.getByRole('button', { name: ex.answer ? 'Doğru' : 'Yanlış' }));
      break;
    case 'cloze':
    case 'write':
      fireEvent.change(screen.getByPlaceholderText('Cevabını yaz'), {
        target: { value: ex.type === 'cloze' ? ex.answers[0] : ex.acceptedAnswers[0] }
      });
      fireEvent.click(screen.getByRole('button', { name: 'Kontrol et' }));
      break;
    case 'order': {
      // Kelime havuzu, kesikli cevap kutusunun hemen arkasındaki blok.
      const answerBox = screen.getByText(ex.prompt).nextElementSibling as HTMLElement;
      const pool = answerBox.nextElementSibling as HTMLElement;
      for (const w of ex.words) fireEvent.click(within(pool).getAllByRole('button', { name: w })[0]);
      fireEvent.click(screen.getByRole('button', { name: 'Kontrol et' }));
      break;
    }
  }
  expect(screen.getByText('Doğru!', { exact: false })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Sonraki' }));
}

describe('Günlük İngilizce paketi', () => {
  for (const unit of ingilizceGunlukPack.units) {
    it(`${unit.title}: tüm alıştırmalar doğru cevapla %100 bitiyor ve ünite tamamlanıyor`, () => {
      renderTab(unit.id);
      for (const item of unit.items) expect(screen.getAllByText(item.term).length).toBeGreaterThan(0);
      fireEvent.click(screen.getByRole('button', { name: /Alıştırmalara geç/ }));
      for (const ex of unit.exercises) answerCorrectly(ex);
      expect(screen.getByText('%100')).toBeTruthy();
      const saved = JSON.parse(localStorage.getItem(key)!);
      expect(saved.completedUnits).toContain(unit.id);
      expect(saved.unitScores[unit.id]).toBe(100);
    });
  }

  it('yanlış cevapta doğrusunu gösteriyor ve ünite tamamlanmış sayılmıyor', () => {
    const unit = ingilizceGunlukPack.units[0];
    renderTab(unit.id);
    fireEvent.click(screen.getByRole('button', { name: /Alıştırmalara geç/ }));
    for (const ex of unit.exercises) {
      if (ex.type === 'choice') {
        const wrong = ex.options.find((_, i) => i !== ex.correctIndex)!;
        fireEvent.click(screen.getByRole('button', { name: wrong }));
      } else if (ex.type === 'truefalse') {
        fireEvent.click(screen.getByRole('button', { name: ex.answer ? 'Yanlış' : 'Doğru' }));
      } else if (ex.type === 'order') {
        const pool = (screen.getByText(ex.prompt).nextElementSibling as HTMLElement).nextElementSibling as HTMLElement;
        for (const w of [...ex.words].reverse()) fireEvent.click(within(pool).getAllByRole('button', { name: w })[0]);
        fireEvent.click(screen.getByRole('button', { name: 'Kontrol et' }));
      } else {
        fireEvent.change(screen.getByPlaceholderText('Cevabını yaz'), { target: { value: 'yanlış cevap' } });
        fireEvent.click(screen.getByRole('button', { name: 'Kontrol et' }));
      }
      expect(screen.getByText('Doğrusu:', { exact: false })).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Sonraki' }));
    }
    expect(screen.getByText('%0')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(key)!).completedUnits).not.toContain(unit.id);
  });

  it('cevap kontrolü büyük harf, noktalama ve kısaltma varyantını kabul ediyor', () => {
    const unit = ingilizceGunlukPack.units[0];
    renderTab(unit.id);
    fireEvent.click(screen.getByRole('button', { name: /Alıştırmalara geç/ }));
    answerCorrectly(unit.exercises[0]);
    // İkinci alıştırma: "She ___ a doctor." → "'s" de kabul.
    fireEvent.change(screen.getByPlaceholderText('Cevabını yaz'), { target: { value: " 'S " } });
    fireEvent.click(screen.getByRole('button', { name: 'Kontrol et' }));
    expect(screen.getByText('Doğru!', { exact: false })).toBeTruthy();
  });

  it('kartlar dönüyor ve ileri-geri gidiyor', () => {
    renderTab('kartlar');
    const [first, second] = ingilizceGunlukPack.units[0].items;
    fireEvent.click(screen.getByText(first.term));
    expect(screen.getByText(first.meaning)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Sonraki' }));
    expect(screen.getByText(second.term)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: `${second.term} sesli oku` }));
  });

  it('karışık tekrar 12 soruyu sonuna kadar oynatıyor', () => {
    renderTab('karisik');
    const all = ingilizceGunlukPack.units.flatMap((u) => u.exercises);
    for (let n = 0; n < 12; n++) {
      const counter = screen.getByText(`${n + 1}/12`);
      expect(counter).toBeTruthy();
      // Ekrandaki alıştırmayı veriden bul: soru metni, cümle ya da ifade.
      // Soru kartının metninden, veride o metni taşıyan alıştırmayı bul.
      const card = screen.getByText(`${n + 1}/12`).closest('.rounded-\\[24px\\]') as HTMLElement;
      const text = card.textContent ?? '';
      const ex = all.find((e) => {
        if (e.type === 'choice') return text.includes(e.prompt) && e.options.every((o) => text.includes(o));
        if (e.type === 'order' || e.type === 'write') return text.includes(e.prompt);
        if (e.type === 'truefalse') return text.includes(e.statement);
        const [a, b] = e.sentence.split('___');
        return text.includes(a + '…' + b);
      })!;
      expect(ex, text).toBeTruthy();
      answerCorrectly(ex);
    }
    expect(screen.getByText('%100')).toBeTruthy();
  });

  it('bitirme testi doğru cevaplarla %100 ve en iyi sonuç kaydediliyor', () => {
    renderTab('bitirme');
    for (const q of ingilizceGunlukPack.finalTest) {
      answerCorrectly({ type: 'choice', id: q.id, prompt: q.question, options: q.options, correctIndex: q.correctIndex });
    }
    expect(screen.getByText('%100')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(key)!).finalBest).toBe(100);
    expect(ingilizceGunlukModule.getProgressPercent!({} as never)).toBe(0);
  });

  it('ilerleme yüzdesi tamamlanan ünitelere göre hesaplanıyor', () => {
    localStorage.setItem(key, JSON.stringify({ completedUnits: ['tanisma', 'rutin'], unitScores: {}, finalBest: null }));
    expect(ingilizceGunlukModule.getProgressPercent!({} as never)).toBe(40);
  });
});
