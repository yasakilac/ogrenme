/**
 * Mobil uygulama (ogrenme-mobile, Expo + WebView) ile köprü.
 *
 * Uygulama sayfa yüklenmeden önce `window.__OGREN_NATIVE__` nesnesini enjekte eder.
 * Web'de bu nesne yoktur; tüm fonksiyonlar orada sessizce hiçbir şey yapmaz.
 */

export interface NativeInfo {
  platform: 'ios' | 'android';
  appVersion: string;
  /** Uygulama, günlük tekrar hatırlatıcısını destekliyor mu. */
  reminders?: boolean;
}

export type NativeMessage =
  | { type: 'haptic'; kind: 'success' | 'error' | 'light' }
  | { type: 'theme'; mode: 'light' | 'dark'; background: string }
  | { type: 'reminder'; enabled: boolean; hour: number; minute: number }
  | { type: 'open-url'; url: string };

declare global {
  interface Window {
    __OGREN_NATIVE__?: NativeInfo;
    ReactNativeWebView?: { postMessage: (data: string) => void };
  }
}

export const getNativeInfo = (): NativeInfo | null =>
  typeof window !== 'undefined' && window.__OGREN_NATIVE__ ? window.__OGREN_NATIVE__ : null;

export const isNativeApp = (): boolean => getNativeInfo() !== null;

export const postNative = (message: NativeMessage): void => {
  if (typeof window === 'undefined' || !window.ReactNativeWebView) return;
  try {
    window.ReactNativeWebView.postMessage(JSON.stringify(message));
  } catch {
    // Köprü yoksa (web) ya da kapanmışsa yok say.
  }
};

export const haptic = (kind: 'success' | 'error' | 'light') => postNative({ type: 'haptic', kind });

/** Uygulamanın sunduğu yasal sayfalar; hem web'de hem uygulamada aynı adres. */
export const PRIVACY_URL = 'https://yasakilac.github.io/ogrenme/gizlilik.html';

/** Dış bağlantıyı açar: uygulamada sistem tarayıcısında, web'de yeni sekmede. */
export const openExternal = (url: string) => {
  if (isNativeApp()) postNative({ type: 'open-url', url });
  else window.open(url, '_blank', 'noopener');
};
