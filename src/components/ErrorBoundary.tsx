import React from 'react';

interface State {
  failed: boolean;
}

/**
 * Bir ekran beklenmedik bir hatayla çökerse beyaz ekran yerine sakin bir hata ekranı gösterir.
 * İlerleme yerel depoda kaldığı için "Ana sayfaya dön" güvenle sayfayı yeniden yükler.
 */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Ekran hatası', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-8 text-center" role="alert">
        <h1 className="text-2xl">Bir şeyler ters gitti</h1>
        <p className="text-sm max-w-xs" style={{ color: 'var(--muted)' }}>
          Bu ekran açılamadı. İlerlemen kayıtlı; ana sayfaya dönüp tekrar deneyebilirsin.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn-3d mt-3 h-12 px-6 rounded-[16px] font-bold text-sm"
        >
          Ana sayfaya dön
        </button>
      </div>
    );
  }
}
