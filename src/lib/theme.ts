/**
 * Uygulama teması (açık / koyu). Renkler src/index.css'teki --app-bg, --card, --fg ... değişkenlerinden gelir;
 * modül rengi (accent) koyu modda okunaklı kalsın diye burada açılır.
 */
export type ThemeMode = 'light' | 'dark';

let mode: ThemeMode = 'light';

/** App her render'da çağırır; alt bileşenler aynı render içinde doğru temayı görür. */
export const setThemeMode = (m: ThemeMode) => {
  mode = m;
};
export const getThemeMode = () => mode;

export interface Accent {
  color: string;
  light: string;
}

/** Koyu modda: vurgu rengi biraz açılır (koyu zeminde yazı olarak okunur, beyaz yazıyı taşır),
 * açık tonu ise kart rengine karışır (soluk pembe yerine koyu, renkli bir zemin). */
export const themedAccent = (accent: Accent | undefined): Accent => {
  const a = accent ?? { color: '#1B1D33', light: '#E6EAF6' };
  if (mode !== 'dark') return a;
  return {
    color: `color-mix(in oklab, ${a.color} 72%, white)`,
    light: `color-mix(in oklab, ${a.color} 26%, #1E2137)`
  };
};

/** Mobil uygulamanın durum çubuğu ve kenarları için sayfa zemini. */
export const pageBackground = (m: ThemeMode, hub: boolean) =>
  m === 'dark' ? (hub ? '#0D0E18' : '#11121D') : hub ? '#E3E8F8' : '#EEF1FB';
