/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { AlphabetType, UserProgressData } from './types';
import { MODULE_REGISTRY, getModule } from './modules/registry';
import { LearningHubView } from './components/LearningHubView';
import { ModuleIntroScreen } from './components/ModuleIntroScreen';
import { ModuleTopBar } from './components/ModuleTopBar';
import { AdminPanelModal } from './components/AdminPanelModal';
import { UserRegisterModal } from './components/UserRegisterModal';
import { SettingsModal } from './components/SettingsModal';
import { loadProgress, saveProgress, getActiveUserId, getStorageItem, setStorageItem } from './utils/storage';
import { useFirebaseSync } from './hooks/useFirebaseSync';
import { postNative } from './lib/native';
import { pageBackground, setThemeMode, themedAccent } from './lib/theme';

const firstActiveModule = MODULE_REGISTRY.find((m) => m.component) ?? MODULE_REGISTRY[0];

export type ThemeMode = 'light' | 'dark';
const THEME_KEY = 'ogrenme_theme';
const initialTheme = (): ThemeMode => {
  const saved = getStorageItem<ThemeMode | null>(THEME_KEY, null);
  if (saved === 'light' || saved === 'dark') return saved;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  return 'light';
};

export default function App() {
  // Navigation: hangi modüldeyiz + modülün hangi sekmesi (App sekme değerini yorumlamaz)
  const [currentModuleId, setCurrentModuleId] = useState<string>(firstActiveModule.meta.id);
  const [isHub, setIsHub] = useState(true);
  // Modüle girince önce ortak "Öğrenme Alanı" giriş ekranı (design/ref: 02) gösterilir;
  // bir konu/egzersiz seçilince false olur ve modülün kendi ekranı (ModuleView) render edilir.
  const [isModuleIntro, setIsModuleIntro] = useState(true);
  const [activeTab, setActiveTab] = useState<string>(firstActiveModule.meta.navTabs?.[0]?.id ?? '');
  // ModuleIntroScreen'in egzersiz karosundan gelen alt-etkinlik id'si (bkz. ModuleExerciseTile.activityId).
  const [initialActivityId, setInitialActivityId] = useState<string | undefined>(undefined);

  // ponytail: alphabet + progress tek aktif modülün şeması; ikinci modül kendi
  // şemasını getirdiğinde modül state'ine indirilir (şimdi değil).
  const [alphabet, setAlphabet] = useState<AlphabetType>('hiragana');
  const [progress, setProgress] = useState<UserProgressData>(() => loadProgress());

  // Tema: şimdilik yalnızca ana sayfa (hub) açık/koyu moda geçer; modül sayfaları açık kalır.
  const [theme, setTheme] = useState<ThemeMode>(initialTheme);
  const toggleTheme = () =>
    setTheme((t) => {
      const next: ThemeMode = t === 'dark' ? 'light' : 'dark';
      setStorageItem(THEME_KEY, next);
      return next;
    });

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  // Sync state with storage
  const reloadUserData = useCallback(() => {
    setProgress(loadProgress(getActiveUserId()));
  }, []);

  useEffect(() => {
    reloadUserData();
  }, [reloadUserData]);

  // Bulut senkronu: opsiyonel katman, giriş yapılmadan yerel-mod olduğu gibi çalışır.
  const cloudSync = useFirebaseSync({
    onCloudProgress: (cloudProgress) => {
      // Bulutta veri varsa aktif profilin üzerine yaz (basit kural: bulut kazanır).
      saveProgress(cloudProgress, getActiveUserId());
      setProgress(cloudProgress);
    },
    getLocalProgress: () => progress
  });

  // Write-through: ilerleme değiştikçe (hangi mutasyon olursa olsun) giriş yapılmışsa
  // debounce ile buluta yaz. Tüm setProgress çağrıları buradan tek noktadan geçer.
  useEffect(() => {
    cloudSync.pushProgress(progress);
  }, [progress, cloudSync.pushProgress]);

  const currentModule = getModule(currentModuleId) ?? firstActiveModule;
  const [hubSubpage, setHubSubpage] = useState(false);
  const showingHub = (isHub || !currentModule.component) && !hubSubpage;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (showingHub) root.setAttribute('data-hub', '');
    else root.removeAttribute('data-hub');
    const meta = document.querySelector('meta[name="theme-color"]');
    const themeColor = pageBackground(theme, showingHub);
    if (meta) meta.setAttribute('content', themeColor);
    // Mobil uygulamada durum çubuğu ve kenar boşlukları sayfanın rengine uyar.
    postNative({ type: 'theme', mode: theme, background: themeColor });
  }, [showingHub, theme]);
  const ModuleView = currentModule.component;

  const openModule = (moduleId: string) => {
    const target = getModule(moduleId);
    if (!target?.component) return; // planlanan modüller henüz açılamaz
    setCurrentModuleId(moduleId);
    setActiveTab(target.meta.navTabs?.[0]?.id ?? '');
    setIsHub(false);
    setIsModuleIntro(true);
  };

  const openTab = (tab: string, activityId?: string) => {
    setActiveTab(tab);
    setInitialActivityId(activityId);
    setIsHub(false);
    setIsModuleIntro(false);
  };

  setThemeMode(theme);
  const { color: accentColor, light: accentLight } = themedAccent(currentModule.meta.accent);

  return (
    <div
      className="min-h-screen max-w-[480px] mx-auto font-sans selection:bg-rose-100 selection:text-rose-900"
      style={showingHub ? { background: 'var(--hub-bg)', color: 'var(--hub-fg)' } : { background: 'var(--app-bg)', color: 'var(--fg)' }}
    >

      {isHub || !ModuleView ? (
        <main className="px-4 pt-1 pb-8">
          <LearningHubView
            progress={progress}
            setProgress={setProgress}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSubpageChange={setHubSubpage}
            onSelectModule={openModule}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        </main>
      ) : isModuleIntro ? (
        <ModuleIntroScreen
          module={currentModule}
          progress={progress}
          onOpenTab={openTab}
          onExitToHub={() => setIsHub(true)}
        />
      ) : (
        // --accent/--accent-light: modül içi tüm etkinlik component'leri bu CSS değişkenlerini
        // (bg-[var(--accent)] gibi arbitrary Tailwind class'larla) kullanarak tek bir modül rengine bağlanır.
        <div style={{ ['--accent' as string]: accentColor, ['--accent-light' as string]: accentLight }}>
          <ModuleTopBar
            onBack={() => setIsModuleIntro(true)}
            onHome={() => setIsHub(true)}
            accentColor={accentColor}
            accentLight={accentLight}
            progressPercent={currentModule.getProgressPercent?.(progress)}
            showModuleBadge
            ModuleIcon={currentModule.meta.icon}
            moduleGlyph={currentModule.meta.glyph}
          />
          <main className="px-4 pb-16">
            <ModuleView
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              progress={progress}
              setProgress={setProgress}
              alphabet={alphabet}
              setAlphabet={setAlphabet}
              initialActivityId={initialActivityId}
            />
          </main>
        </div>
      )}

      {/* Settings Modal (Alfabe seçimi, ses testi, profil ve admin erişimi) */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        alphabet={alphabet}
        setAlphabet={setAlphabet}
        progress={progress}
        onOpenUserModal={() => setIsUserModalOpen(true)}
        onOpenAdminModal={() => setIsAdminOpen(true)}
        onUserChanged={reloadUserData}
        authUser={cloudSync.user}
        authLoading={cloudSync.authLoading}
        authError={cloudSync.error}
        onClearAuthError={() => cloudSync.setError('')}
        onSignUp={cloudSync.signUp}
        onSignIn={cloudSync.signIn}
        onSignOut={cloudSync.signOutUser}
        cloudEnabled={cloudSync.enabled}
        onDeleteAccount={cloudSync.deleteAccount}
        theme={theme}
        onSetTheme={(m) => {
          setStorageItem(THEME_KEY, m);
          setTheme(m);
        }}
      />

      {/* Admin Panel Modal (Kelime & Veri Yönetimi) */}
      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onDataChanged={reloadUserData}
      />

      {/* User Registration & Profile Switch Modal */}
      <UserRegisterModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onUserChanged={reloadUserData}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />
    </div>
  );
}
