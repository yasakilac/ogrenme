import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../src/App';

// jsdom'da olmayan tarayıcı API'leri: uygulamanın açılışta çökmemesi için basit taklitler.
beforeEach(() => {
  localStorage.clear();
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false
  })) as unknown as typeof window.matchMedia;
  window.scrollTo = () => {};
  delete window.__OGREN_NATIVE__;
  delete window.ReactNativeWebView;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ana sayfa', () => {
  it('kategorileri ve yarışma kartını gösterir', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Kategoriler' })).toBeTruthy();
    for (const name of ['Karışık', 'Japonca', 'Kuşlar', 'Fotoğrafçılık', 'Korece', 'İngilizce']) {
      expect(screen.getAllByText(name).length).toBeGreaterThan(0);
    }
    expect(screen.getByLabelText('Karışık yarışması')).toBeTruthy();
  });

  it('kategori seçince yarışma kartı o renge ve ada geçer, ikinci dokunuş alanı açar', () => {
    render(<App />);
    fireEvent.click(document.getElementById('hub-pick-japanese')!);
    expect(screen.getByLabelText('Japonca yarışması')).toBeTruthy();
    fireEvent.click(document.getElementById('hub-pick-japanese')!);
    expect(screen.queryByRole('heading', { name: 'Kategoriler' })).toBeNull();
  });

  it('yarışmayı başlatır', () => {
    render(<App />);
    fireEvent.click(document.getElementById('hub-open-mock-exam')!);
    expect(screen.queryByRole('heading', { name: 'Kategoriler' })).toBeNull();
  });

  it('koyu moda geçer ve tercihi saklar', () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText('Koyu moda geç'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('ogrenme_theme')).toContain('dark');
  });
});

describe('ayarlar', () => {
  it('web sürümünde gizlilik bağlantısı var, hatırlatıcı yok', () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText('Profil ve ayarlar'));
    expect(screen.getByText('Gizlilik Politikası')).toBeTruthy();
    expect(screen.queryByText('Günlük Tekrar Hatırlatıcısı')).toBeNull();
  });

  it('uygulamada hatırlatıcıyı açar, yönetici girişini gizler ve köprüye mesaj yollar', () => {
    const postMessage = vi.fn();
    window.__OGREN_NATIVE__ = { platform: 'ios', appVersion: '1.1.0', reminders: true };
    window.ReactNativeWebView = { postMessage };
    render(<App />);
    fireEvent.click(screen.getByLabelText('Profil ve ayarlar'));
    expect(screen.queryByText('Yönetici Girişi')).toBeNull();
    expect(screen.getByText('Sürüm 1.1.0')).toBeTruthy();
    fireEvent.click(screen.getByRole('switch', { name: 'Günlük tekrar hatırlatıcısı' }));
    const sent = postMessage.mock.calls.map(([m]) => JSON.parse(m as string));
    expect(sent).toContainEqual({ type: 'reminder', enabled: true, hour: 19, minute: 0 });
    // İzin reddedilince anahtar geri kapanır.
    act(() => {
      window.dispatchEvent(new CustomEvent('ogren-native', { detail: { type: 'reminder-denied' } }));
    });
    const sw = screen.getByRole('switch', { name: 'Günlük tekrar hatırlatıcısı' });
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(screen.getByText(/Bildirim izni verilmedi/)).toBeTruthy();
  });

  it('Firebase ayarı olmayan derlemede bulut bölümünü gizler', () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText('Profil ve ayarlar'));
    expect(screen.queryByText('Bulut Senkronu')).toBeNull();
  });
});
