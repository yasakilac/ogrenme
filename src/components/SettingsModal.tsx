import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Settings,
  X,
  Volume2,
  Flame,
  User,
  ShieldCheck,
  Check,
  Sparkles,
  Lock,
  LogOut,
  ChevronRight,
  Award,
  Cloud,
  CloudOff,
  Loader2,
  Bell,
  Sun,
  Moon,
  Trash2,
  FileText
} from 'lucide-react';
import { getNativeInfo, isNativeApp, openExternal, postNative, PRIVACY_URL } from '../lib/native';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { AlphabetType, UserProgressData, UserProfile } from '../types';
import { soundManager } from '../utils/sound';
import { loadProfiles, getActiveUserId, setActiveUserId } from '../utils/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  alphabet: AlphabetType;
  setAlphabet: (alp: AlphabetType) => void;
  progress: UserProgressData;
  onOpenUserModal: () => void;
  onOpenAdminModal: () => void;
  onUserChanged: () => void;
  // Bulut senkronu (opsiyonel katman — giriş yapılmadan da uygulama tamamen çalışır)
  authUser: { email: string | null; uid: string } | null;
  authLoading: boolean;
  authError: string;
  onClearAuthError: () => void;
  onSignUp: (email: string, password: string) => Promise<void>;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignOut: () => void;
  /** Firebase ayarları derlemede yoksa bulut bölümü gizlenir. */
  cloudEnabled: boolean;
  onDeleteAccount: (password: string) => Promise<void>;
  theme: 'light' | 'dark';
  onSetTheme: (mode: 'light' | 'dark') => void;
}

interface ReminderSetting {
  enabled: boolean;
  hour: number;
  minute: number;
}

const REMINDER_KEY = 'ogrenme_reminder';
const DEFAULT_REMINDER: ReminderSetting = { enabled: false, hour: 19, minute: 0 };
const REMINDER_HOURS = [8, 12, 17, 19, 21];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  alphabet,
  setAlphabet,
  progress,
  onOpenUserModal,
  onOpenAdminModal,
  onUserChanged,
  authUser,
  authLoading,
  authError,
  onClearAuthError,
  onSignUp,
  onSignIn,
  onSignOut,
  cloudEnabled,
  onDeleteAccount,
  theme,
  onSetTheme
}) => {
  const native = getNativeInfo();
  const inApp = isNativeApp();
  const [reminder, setReminder] = useState<ReminderSetting>(() =>
    getStorageItem<ReminderSetting>(REMINDER_KEY, DEFAULT_REMINDER)
  );
  const [reminderNote, setReminderNote] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteDone, setDeleteDone] = useState(false);

  // Uygulama bildirim iznini reddederse hatırlatıcıyı geri kapatır.
  useEffect(() => {
    const onNative = (e: Event) => {
      const detail = (e as CustomEvent<{ type?: string }>).detail;
      if (detail?.type === 'reminder-denied') {
        const off = { ...getStorageItem<ReminderSetting>(REMINDER_KEY, DEFAULT_REMINDER), enabled: false };
        setStorageItem(REMINDER_KEY, off);
        setReminder(off);
        setReminderNote('Bildirim izni verilmedi. Telefonun Ayarlar > Bildirimler bölümünden Öğren için izin verebilirsin.');
      }
    };
    window.addEventListener('ogren-native', onNative);
    return () => window.removeEventListener('ogren-native', onNative);
  }, []);

  const updateReminder = (next: ReminderSetting) => {
    setReminder(next);
    setReminderNote('');
    setStorageItem(REMINDER_KEY, next);
    postNative({ type: 'reminder', ...next });
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleting(true);
    try {
      await onDeleteAccount(deletePassword);
      setDeletePassword('');
      setDeleteOpen(false);
      setDeleteDone(true);
    } catch {
      // Hata authError üzerinden gösteriliyor.
    } finally {
      setDeleting(false);
    }
  };
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [pinError, setPinError] = useState('');

  // Bulut senkronu formu
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const profiles = loadProfiles();
  const activeUserId = getActiveUserId();
  const activeProfile = profiles.find((p) => p.id === activeUserId) || profiles[0];
  const isAdmin = activeProfile?.role === 'admin';

  useEffect(() => {
    const unsub = soundManager.addListener((speaking) => {
      setIsPlayingAudio(speaking);
    });
    return unsub;
  }, []);

  if (!isOpen) return null;

  const handleTestAudio = () => {
    soundManager.speak(alphabet === 'hiragana' ? 'あ' : 'ア');
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Accept standard admin pins: "admin", "1234", or "ilyas"
    const cleaned = adminPin.trim().toLowerCase();
    if (cleaned === 'admin' || cleaned === '1234' || cleaned === 'ilyas') {
      // Find or activate admin profile
      let adminProfile = profiles.find((p) => p.role === 'admin');
      if (adminProfile) {
        setActiveUserId(adminProfile.id);
      }
      setAdminPin('');
      setPinError('');
      setShowAdminLogin(false);
      onUserChanged();
    } else {
      setPinError('Geçersiz yönetici şifresi. (Varsayılan: admin veya 1234)');
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      if (authMode === 'signup') {
        await onSignUp(authEmail.trim(), authPassword);
      } else {
        await onSignIn(authEmail.trim(), authPassword);
      }
      setAuthPassword('');
    } catch {
      // Hata mesajı authError üzerinden zaten gösteriliyor.
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAdminLogout = () => {
    // Switch to first student profile
    const studentProfile = profiles.find((p) => p.role === 'student') || profiles[0];
    if (studentProfile) {
      setActiveUserId(studentProfile.id);
      onUserChanged();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[var(--card)] border border-[var(--line)] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-[var(--line)] flex items-center justify-between bg-[var(--surface)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-2xs">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-[var(--fg)]">Ayarlar ve Tercihler</h2>
              <p className="text-xs text-[var(--muted)]">Görünüm, hatırlatıcı, hesap ve profil</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-11 h-11 rounded-xl hover:bg-[var(--surface-2)] flex items-center justify-center text-[var(--muted)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-5 overflow-y-auto">
          
          {/* 0. GÖRÜNÜM */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider block">Görünüm</span>
            <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Tema">
              {(['light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={theme === m}
                  onClick={() => onSetTheme(m)}
                  className={`h-12 rounded-2xl border font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
                    theme === m
                      ? 'border-transparent text-white bg-[var(--btn-ink)]'
                      : 'bg-[var(--surface)] border-[var(--line)] text-[var(--fg)]'
                  }`}
                >
                  {m === 'light' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {m === 'light' ? 'Açık' : 'Koyu'}
                </button>
              ))}
            </div>
          </div>

          {/* 3. ÇALIŞMA SERİSİ & İSTATİSTİK ÖZETİ */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                <Flame className="w-5 h-5 text-amber-600 fill-amber-500" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-amber-900 block">Çalışma Serisi</span>
                <span className="text-sm sm:text-base font-black text-amber-950">
                  {progress.stats.streakDays} Gün
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                <Award className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-emerald-900 block">Tamamlanan Test</span>
                <span className="text-sm sm:text-base font-black text-emerald-950">
                  {progress.stats.totalQuizzesCompleted} Oturum
                </span>
              </div>
            </div>
          </div>

          {/* 3.4 GÜNLÜK TEKRAR HATIRLATICISI (yalnızca mobil uygulamada) */}
          {native?.reminders && (
            <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-700 shrink-0">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-[var(--fg)] block">Günlük Tekrar Hatırlatıcısı</span>
                    <span className="text-xs text-[var(--muted)]">Her gün aynı saatte kısa bir tekrar bildirimi</span>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={reminder.enabled}
                  aria-label="Günlük tekrar hatırlatıcısı"
                  onClick={() => updateReminder({ ...reminder, enabled: !reminder.enabled })}
                  className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 ${
                    reminder.enabled ? 'bg-violet-600' : 'bg-[#D6D0C6]'
                  }`}
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-[var(--card)] shadow transition-transform ${
                      reminder.enabled ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>
              {reminder.enabled && (
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Hatırlatma saati">
                  {REMINDER_HOURS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      role="radio"
                      aria-checked={reminder.hour === h}
                      onClick={() => updateReminder({ ...reminder, hour: h, minute: 0 })}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        reminder.hour === h
                          ? 'bg-violet-600 border-violet-600 text-white'
                          : 'bg-[var(--card)] border-[var(--line)] text-[var(--fg)]'
                      }`}
                    >
                      {String(h).padStart(2, '0')}:00
                    </button>
                  ))}
                </div>
              )}
              {reminderNote && <span className="text-[11px] text-rose-600 font-semibold block">{reminderNote}</span>}
            </div>
          )}

          {/* 3.5 BULUT SENKRONU (Firebase Auth — opsiyonel, giriş yapılmadan yerel mod devam eder) */}
          {cloudEnabled && (
          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 shrink-0">
                {authUser ? <Cloud className="w-5 h-5" /> : <CloudOff className="w-5 h-5" />}
              </div>
              <div>
                <span className="text-sm font-bold text-[var(--fg)] block">Bulut Senkronu</span>
                <span className="text-xs text-[var(--muted)]">İlerlemeni cihazlar arasında senkronla</span>
              </div>
            </div>

            {authLoading ? (
              <div className="flex items-center gap-2 text-xs text-[var(--muted)] py-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Kontrol ediliyor...</span>
              </div>
            ) : authUser ? (
              <div className="space-y-1.5">
                <div className="p-3 rounded-xl bg-[var(--card)] border border-[var(--line)] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[var(--fg)] block">{authUser.email}</span>
                    <span className={`text-[11px] ${authError ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {authError ? 'Senkron hatası' : 'Senkron aktif'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="p-2 text-[var(--muted)] hover:text-rose-700 transition-colors"
                    title="Bulut hesabından çıkış yap"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
                {authError && <span className="text-[11px] text-rose-600 font-semibold block px-1">{authError}</span>}
                {!deleteOpen ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteOpen(true);
                      onClearAuthError();
                    }}
                    className="text-[11px] font-semibold text-rose-700 hover:text-rose-800 flex items-center gap-1 px-1 pt-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hesabımı sil</span>
                  </button>
                ) : (
                  <form onSubmit={handleDeleteAccount} className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
                    <p className="text-[11px] text-rose-900 leading-relaxed">
                      Hesabın ve buluttaki ilerleme verilerin kalıcı olarak silinir. Bu cihazdaki ilerlemen kalır. Onaylamak için şifreni gir.
                    </p>
                    <input
                      type="password"
                      required
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder="Şifre"
                      autoComplete="current-password"
                      className="w-full px-3 py-1.5 rounded-xl bg-[var(--card)] border border-rose-200 text-xs text-[var(--fg)] focus:outline-none focus:ring-1 focus:ring-rose-500"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={deleting}
                        className="flex-1 py-1.5 px-3 rounded-xl bg-rose-700 hover:bg-rose-800 disabled:opacity-60 text-white text-xs font-bold"
                      >
                        {deleting ? 'Siliniyor...' : 'Hesabı kalıcı olarak sil'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteOpen(false);
                          setDeletePassword('');
                          onClearAuthError();
                        }}
                        className="text-[11px] font-semibold text-[var(--muted)] shrink-0"
                      >
                        Vazgeç
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-2">
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="E-posta"
                  className="w-full px-3 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--line)] text-xs text-[var(--fg)] focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Şifre (en az 6 karakter)"
                  className="w-full px-3 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--line)] text-xs text-[var(--fg)] focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
                {deleteDone && (
                  <span className="text-[11px] text-emerald-700 font-semibold block">Hesabın ve buluttaki verilerin silindi.</span>
                )}
                {authError && <span className="text-[11px] text-rose-600 font-semibold block">{authError}</span>}
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="flex-1 py-1.5 px-3 rounded-xl bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white text-xs font-bold transition-all shadow-2xs"
                  >
                    {authSubmitting ? '...' : authMode === 'signup' ? 'Kayıt Ol' : 'Giriş Yap'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode((m) => (m === 'signup' ? 'signin' : 'signup'));
                      onClearAuthError();
                    }}
                    className="text-[11px] font-semibold text-[var(--muted-2)] hover:text-[var(--fg)] transition-colors shrink-0"
                  >
                    {authMode === 'signup' ? 'Zaten hesabın var mı?' : 'Hesabın yok mu?'}
                  </button>
                </div>
              </form>
            )}
          </div>
          )}

          {/* JAPONCA ÇALIŞMA AYARLARI */}
          <div className="pt-1 space-y-3">
            <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider block">Japonca</span>
          {/* 1. ALFABE SEÇİMİ (HIRAGANA / KATAKANA) */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider block">
              Çalışma alfabesi
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                id="settings-select-hiragana"
                onClick={() => setAlphabet('hiragana')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
                  alphabet === 'hiragana'
                    ? 'bg-rose-50/70 border-rose-300 ring-2 ring-rose-200 shadow-2xs'
                    : 'bg-[var(--surface)] border-[var(--line)] hover:bg-[var(--card)] hover:border-rose-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[var(--card)] border border-[var(--line)] flex items-center justify-center text-rose-700 font-japanese font-black text-xl shadow-2xs">
                    あ
                  </div>
                  <div>
                    <span className="font-black text-sm text-[var(--fg)] block">Hiragana</span>
                    <span className="text-[11px] text-[var(--muted)]">Temel Hece Sistemi</span>
                  </div>
                </div>
                {alphabet === 'hiragana' && (
                  <div className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </button>

              <button
                type="button"
                id="settings-select-katakana"
                onClick={() => setAlphabet('katakana')}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
                  alphabet === 'katakana'
                    ? 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-200 shadow-2xs'
                    : 'bg-[var(--surface)] border-[var(--line)] hover:bg-[var(--card)] hover:border-amber-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[var(--card)] border border-[var(--line)] flex items-center justify-center text-amber-700 font-japanese font-black text-xl shadow-2xs">
                    ア
                  </div>
                  <div>
                    <span className="font-black text-sm text-[var(--fg)] block">Katakana</span>
                    <span className="text-[11px] text-[var(--muted)]">Yabancı Kelimeler</span>
                  </div>
                </div>
                {alphabet === 'katakana' && (
                  <div className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* 2. DOĞAL SES & HOPARLÖR TESTİ */}
          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold text-[var(--fg)] block">Doğal İnsan Sesi Testi</span>
                <span className="text-xs text-[var(--muted)]">Tokyo yerlisi stüdyo kayıt sesini kontrol et</span>
              </div>
            </div>

            <button
              type="button"
              id="settings-test-audio-btn"
              onClick={handleTestAudio}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 shrink-0 ${
                isPlayingAudio
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-[var(--card)] border border-[var(--line)] hover:border-rose-300 text-rose-700'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{isPlayingAudio ? 'Çalınıyor...' : 'Sesi Test Et'}</span>
            </button>
          </div>

          </div>

          {/* 4. KULLANICI / ÖĞRENCİ PROFİLİ */}
          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider">
                Aktif Kullanıcı
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUserModal();
                }}
                className="text-xs font-bold text-rose-700 hover:text-rose-800 transition-colors"
              >
                Profil Değiştir
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[var(--card)] border border-[var(--line)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{activeProfile.avatar}</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[var(--fg)]">{activeProfile.name}</span>
                    {isAdmin ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                        Yönetici
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--muted)]">
                        Öğrenci
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[var(--muted)]">
                    {isAdmin ? 'Tam yönetim ve kelime yetkisi' : 'Öğrenci çalışma modu'}
                  </span>
                </div>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="p-2 text-[var(--muted)] hover:text-rose-700 transition-colors"
                  title="Yönetici modundan çık (Öğrenciye geç)"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* 5. YÖNETİCİ PANELİ: SADECE ADMİN GİRİŞİ YAPILDIĞINDA GÖZÜKÜR */}
          {inApp && !isAdmin ? null : isAdmin ? (
            <div className="p-4 rounded-2xl bg-[var(--btn-ink)] text-white space-y-3 shadow-sm border border-stone-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-400 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <span className="font-black text-sm text-white">Yönetici Paneli</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Admin Açık
                </span>
              </div>
              <p className="text-xs text-[var(--muted-2)] leading-relaxed">
                Kelimeleri düzenleyin, yeni görseller ekleyin, stüdyo seslerini yönetin veya yedek alın.
              </p>
              <button
                type="button"
                id="settings-open-admin-btn"
                onClick={() => {
                  onClose();
                  onOpenAdminModal();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-black transition-all shadow-xs flex items-center justify-center gap-2 active:scale-95"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Yönetici Panelini Aç</span>
              </button>
            </div>
          ) : (
            /* Admin Girişi Yapma Alanı (Normalde sadece gizli bir giriş seçeneği) */
            <div className="pt-2 border-t border-[var(--line)]">
              {!showAdminLogin ? (
                <button
                  type="button"
                  onClick={() => setShowAdminLogin(true)}
                  className="text-xs font-semibold text-[var(--muted-2)] hover:text-[var(--fg)] flex items-center gap-1.5 transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Yönetici Girişi</span>
                </button>
              ) : (
                <form onSubmit={handleAdminLoginSubmit} className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--fg)] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-rose-600" />
                      Yönetici Şifresi
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAdminLogin(false)}
                      className="text-xs text-[var(--muted)] hover:text-[var(--fg)]"
                    >
                      Kapat
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value)}
                      placeholder="Şifre girin (örn: admin)"
                      className="flex-1 px-3 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--line)] text-xs text-[var(--fg)] focus:outline-none focus:ring-1 focus:ring-rose-500"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold transition-all shadow-2xs"
                    >
                      Giriş
                    </button>
                  </div>
                  {pinError && (
                    <span className="text-[11px] text-rose-600 font-semibold block">{pinError}</span>
                  )}
                </form>
              )}
            </div>
          )}

          {/* 6. YASAL & SÜRÜM */}
          <div className="pt-2 border-t border-[var(--line)] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => openExternal(PRIVACY_URL)}
              className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--fg)] flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Gizlilik Politikası</span>
            </button>
            {native && <span className="text-[11px] text-[var(--muted-2)]">Sürüm {native.appVersion}</span>}
          </div>

        </div>
      </motion.div>
    </div>
  );
};
