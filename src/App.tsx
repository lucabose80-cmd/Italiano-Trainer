import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  User,
} from 'firebase/auth';
import { BookOpen, Cloud, Coffee, Home, Library, MessageCircle, Settings } from 'lucide-react';
import { DailyMixSessionView } from './components/DailyMixSessionView';
import { ExamView } from './components/ExamView';
import { GrammarView } from './components/GrammarView';
import { CatchUpCard } from './components/CatchUpCard';
import { HomeView } from './components/HomeView';
import { OrderSimulatorView } from './components/OrderSimulatorView';
import { PracticeHubView } from './components/PracticeHubView';
import { ReferenceAndMenuView } from './components/ReferenceAndMenuView';
import { SettingsDialog } from './components/SettingsDialog';
import { UpdateBanner } from './components/UpdateBanner';
import { getModuleById } from './data/modules';
import { auth } from './firebase';
import { AppSettings, CafeMenuItem, CefrLevel, LevelFocus, SessionExercise, UserState } from './types/italian';
import { ApkUpdateInfo, checkForApkUpdate, dismissApkUpdate } from './utils/apkUpdateCheck';
import {
  CloudSyncStatus,
  flushCloudStatePush,
  mergeUserStateWithRemote,
  scheduleCloudStatePush,
  subscribeCloudState,
} from './utils/cloudSync';
import {
  ensureDailySyncCode,
  loadCachedSyncCode,
  pushDailySyncNow,
  rotateDailySyncCode,
  pushResetHourToNihongo,
  scheduleDailySyncPush,
  subscribeSharedResetHour,
} from './utils/dailySyncWriter';
import { triggerHaptic } from './utils/haptics';
import {
  loadDailyResetHour,
  loadDailyResetHourUpdatedAt,
  saveDailyResetHourLocal,
} from './utils/resetHour';
import { normalizeLoadedState } from './utils/storage';
import { signInWithGoogleUnified, signOutUnified } from './utils/nativeAuth';
import {
  checkOtaUpdate,
  initOfflineFirstOtaUpdater,
  isNativeAndroid,
  notifyNativeAppResumed,
  OtaCheckResult,
} from './utils/nativeUpdater';
import {
  buildDailyMixSession,
  buildGuidedLessonSession,
  buildWeakDrillSession,
  getEffectiveStreak,
  getTodayIso,
  getWeakSrsCount,
  markItemIntroduced,
  markItemKnown,
  recordAnswerResult,
  toggleVocabKnown,
} from './utils/srsEngine';
import { isGeneratedKey } from './utils/practiceGenerators';
import {
  exportUserStateJson,
  importUserStateJson,
  loadUserState,
  resetUserState,
  saveUserState,
} from './utils/storage';
import { clearExamData, loadExamHistory, saveExamHistory } from './utils/examStorage';
import {
  buildCatchUpRound,
  describeCatchUpPending,
  getCatchUpPending,
  recordCatchUpAnswer,
} from './utils/catchUp';
import { countCatchUpAnswer, useCatchUp } from './utils/useCatchUp';
import { buildLevelCheckSession } from './utils/levelCheck';
import { applyColorScheme, COLOR_SCHEME_STORAGE_KEY } from './utils/theme';

type Tab = 'home' | 'order' | 'smalltalk' | 'grammar' | 'ref';

export function App() {
  const [state, setState] = useState<UserState>(() => loadUserState());
  const [tab, setTab] = useState<Tab>('home');
  const [refInitialTab, setRefInitialTab] = useState<'vocab' | 'menu'>('vocab');
  const [activeSession, setActiveSession] = useState<{
    title: string;
    exercises: SessionExercise[];
    isLevelCheck?: CefrLevel;
    /** Zählt die Aufhol-Runden; jede beginnt mit einer frischen Ansicht. */
    catchUpRound?: number;
  } | null>(null);
  const [examOpen, setExamOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [otaUpdate, setOtaUpdate] = useState<OtaCheckResult | null>(null);
  const [apkUpdate, setApkUpdate] = useState<ApkUpdateInfo | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>('local');
  const [dailySyncCode, setDailySyncCode] = useState<string | null>(() => loadCachedSyncCode());
  const [resetHour, setResetHour] = useState<number>(() => loadDailyResetHour());
  const stateRef = useRef<UserState>(state);
  const userRef = useRef<User | null>(user);
  const dailySyncCodeRef = useRef<string | null>(dailySyncCode);
  const streakDays = getEffectiveStreak(state.streakDays, state.lastActiveDate);
  stateRef.current = state;
  userRef.current = user;
  dailySyncCodeRef.current = dailySyncCode;

  useEffect(() => {
    if (!user?.uid) return undefined;
    return subscribeSharedResetHour(user.uid, dailySyncCode, (hour, updatedAt, source) => {
      if (updatedAt > loadDailyResetHourUpdatedAt()) {
        saveDailyResetHourLocal(hour, updatedAt);
        setResetHour(hour);
        setState((prev) => normalizeLoadedState(prev));
        if (source === 'aufgabenliste') {
          void pushResetHourToNihongo(user.uid, dailySyncCode, hour, updatedAt);
        }
      }
    });
  }, [user?.uid, dailySyncCode]);
  const dismissedApkSessionRef = useRef<string | null>(null);
  const lastResumeCheckRef = useRef<number>(0);

  useEffect(() => {
    saveUserState(state);
  }, [state]);

  // Hier oder auf einem anderen Gerät zurückgesetzt: Der Prüfungsstand gehört zum alten Fortschritt.
  const lastResetRef = useRef(state.resetAt);
  useEffect(() => {
    if (lastResetRef.current === state.resetAt) return;
    lastResetRef.current = state.resetAt;
    clearExamData();
  }, [state.resetAt]);

  useEffect(() => {
    const flushAll = () => {
      const uid = userRef.current?.uid ?? null;
      const s = stateRef.current;
      if (uid) {
        flushCloudStatePush(uid, s, setCloudStatus);
        if (dailySyncCodeRef.current) {
          void pushDailySyncNow(uid, dailySyncCodeRef.current, {
            date: s.todayStats.date,
            answered: s.todayStats.answered,
            correct: s.todayStats.correct,
            goal: s.settings.dailyGoal,
            streakDays: getEffectiveStreak(s.streakDays, s.lastActiveDate),
          });
        }
      }
    };
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        flushAll();
        return;
      }
      // Über Nacht offen geblieben: Tageszähler auf den neuen Tag setzen.
      setState((prev) =>
        prev.todayStats.date === getTodayIso() ? prev : normalizeLoadedState(prev),
      );
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', flushAll);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', flushAll);
    };
  }, []);

  useEffect(() => {
    applyColorScheme(state.settings.colorScheme);
  }, [state.settings.colorScheme]);

  // Firebase Auth & Cloud-Sync listeners
  useEffect(() => {
    void getRedirectResult(auth).catch(() => undefined);
    let unsubCloud: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (unsubCloud) {
        unsubCloud();
        unsubCloud = null;
      }
      if (nextUser) {
        unsubCloud = subscribeCloudState(
          nextUser.uid,
          (remote) => {
            setState((prev) => mergeUserStateWithRemote(prev, remote));
          },
          setCloudStatus,
        );
        void ensureDailySyncCode(nextUser.uid)
          .then((code) => setDailySyncCode(code))
          .catch((err) => console.warn('Daily sync code init deferred:', err));
      } else {
        setCloudStatus('local');
        setDailySyncCode(null);
      }
    });
    return () => {
      unsubAuth();
      if (unsubCloud) unsubCloud();
    };
  }, []);

  // Debounced Firestore Cloud-Sync push
  useEffect(() => {
    scheduleCloudStatePush(user?.uid ?? null, state, setCloudStatus);
  }, [user?.uid, state]);

  // Debounced Aufgabenliste dailySync push
  useEffect(() => {
    scheduleDailySyncPush(user?.uid ?? null, dailySyncCode, {
      date: state.todayStats.date,
      answered: state.todayStats.answered,
      correct: state.todayStats.correct,
      goal: state.settings.dailyGoal,
      streakDays,
    });
  }, [
    user?.uid,
    dailySyncCode,
    state.todayStats.date,
    state.todayStats.answered,
    state.todayStats.correct,
    state.settings.dailyGoal,
    streakDays,
  ]);

  // Cross-tab color scheme sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === COLOR_SCHEME_STORAGE_KEY) {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system';
        setState((prev) => ({
          ...prev,
          settings: { ...prev.settings, colorScheme: next },
        }));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // OTA & App-Hub APK update checks on Android startup & resume (60 s cooldown)
  useEffect(() => {
    if (!isNativeAndroid()) return;
    let active = true;
    void initOfflineFirstOtaUpdater((res) => {
      if (active) setOtaUpdate(res);
    });
    void checkForApkUpdate({ force: true }).then((info) => {
      if (active && info && dismissedApkSessionRef.current !== info.versionKey) {
        setApkUpdate(info);
      }
    });

    const listenerPromise = CapApp.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) return;
      void notifyNativeAppResumed();
      const now = Date.now();
      if (now - lastResumeCheckRef.current > 60_000) {
        lastResumeCheckRef.current = now;
        void checkOtaUpdate().then((res) => {
          if (active && res.status === 'ready' && res.applyNow) {
            setOtaUpdate(res);
          }
        });
        void checkForApkUpdate({ force: true }).then((info) => {
          if (active && info && dismissedApkSessionRef.current !== info.versionKey) {
            setApkUpdate(info);
          }
        });
      }
    });

    return () => {
      active = false;
      void listenerPromise.then((l) => l.remove());
    };
  }, []);

  const handleRecordAnswer = useCallback((srsKey: string, isCorrect: boolean) => {
    setState((prev) => recordAnswerResult(prev, srsKey, isCorrect));
  }, []);

  const handleMarkKnown = useCallback((srsKey: string) => {
    setState((prev) => markItemKnown(prev, srsKey));
  }, []);

  const handleIntroduced = useCallback((srsKey: string) => {
    setState((prev) => markItemIntroduced(prev, srsKey));
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const handleUpdateCafeMenu = useCallback((cafeMenu: CafeMenuItem[]) => {
    setState((prev) => ({
      ...prev,
      cafeMenu,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const catchUp = useCatchUp(state.history, state.lastActiveDate, getTodayIso());
  const catchUpPending = useMemo(() => getCatchUpPending(state.srs, catchUp.pause), [state.srs, catchUp.pause]);
  const startCatchUp = () =>
    setActiveSession((prev) => ({
      title: 'Aufholen',
      exercises: buildCatchUpRound(state.srs, catchUp.pause),
      catchUpRound: (prev?.catchUpRound ?? 0) + 1,
    }));

  const startDailyMix = (moduleId?: string) => {
    const mod = moduleId ? getModuleById(moduleId) : undefined;
    const exercises = buildDailyMixSession(state.srs, 10, {
      moduleId,
      levelFocus: state.settings.targetLevel,
      cafeMenu: state.cafeMenu,
    });
    setActiveSession({
      title: mod ? mod.title : `Tages-Mix (${state.settings.targetLevel === 'ALL' ? 'A1 → B2' : state.settings.targetLevel})`,
      exercises,
    });
  };

  const startGuidedLesson = (moduleId: string, reviewFocus?: LevelFocus) => {
    const mod = getModuleById(moduleId);
    const exercises = buildGuidedLessonSession(moduleId, state.srs, 5, undefined, reviewFocus, state.cafeMenu);
    setActiveSession({
      title: mod ? `Lernen: ${mod.title}` : 'Geführte Lektion',
      exercises,
    });
  };

  const startLevelCheck = (level: CefrLevel) => {
    const { exercises, history } = buildLevelCheckSession(level, state.srs, loadExamHistory());
    saveExamHistory(history);
    setActiveSession({
      title: `Stufe ${level}-Check`,
      exercises,
      isLevelCheck: level,
    });
  };

  const handleCompleteCheck = useCallback((level: CefrLevel, passed: boolean) => {
    if (!passed) return;
    setState((prev) => {
      if (prev.passedChecks.includes(level)) return prev;
      return {
        ...prev,
        passedChecks: [...prev.passedChecks, level],
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const handleCompletePassage = useCallback((passageId: string, score: number, total: number) => {
    if (isGeneratedKey(passageId)) return;
    setState((prev) => {
      const existing = prev.readingProgress?.[passageId];
      const bestScore = Math.max(existing?.bestScore ?? 0, score);
      const passed = Boolean(existing?.passed || score / Math.max(1, total) >= 0.66);
      return {
        ...prev,
        readingProgress: {
          ...(prev.readingProgress ?? {}),
          [passageId]: { bestScore, total, passed, completedAt: new Date().toISOString() },
        },
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const handleChangeTargetLevel = useCallback((targetLevel: LevelFocus) => {
    handleUpdateSettings({ targetLevel });
  }, [handleUpdateSettings]);

  const handleExportBackup = () => {
    const blob = new Blob([exportUserStateJson(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `italiano-trainer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (json: string) => {
    const imported = importUserStateJson(json);
    // Das Backup ersetzt den aktuellen Stand, auch wenn es älter als das letzte Zurücksetzen ist.
    setState((prev) => ({ ...imported, resetAt: prev.resetAt ?? imported.resetAt }));
  };

  const handleCheckUpdates = async (): Promise<string> => {
    if (!isNativeAndroid()) {
      return 'Im Browser aktualisiert sich die App automatisch über Vercel.';
    }
    dismissedApkSessionRef.current = null;
    const apk = await checkForApkUpdate({ force: true });
    if (apk) {
      setApkUpdate(apk);
      return `Neue APK verfügbar (${apk.latestVersion || 'Update'}).`;
    }
    const ota = await checkOtaUpdate();
    if (ota.status === 'ready') setOtaUpdate(ota);
    return ota.message;
  };

  const handleSignInEmail = async (email: string, pass: string, isRegister: boolean) => {
    if (isRegister) {
      await createUserWithEmailAndPassword(auth, email, pass);
    } else {
      await signInWithEmailAndPassword(auth, email, pass);
    }
  };

  const navItems: { id: Tab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Start', icon: Home },
    { id: 'order', label: 'Bar', icon: Coffee },
    { id: 'smalltalk', label: 'Dialog', icon: MessageCircle },
    { id: 'grammar', label: 'Grammatik', icon: BookOpen },
    { id: 'ref', label: 'Karte', icon: Library },
  ];

  const openTab = (next: Tab) => {
    setActiveSession(null);
    setExamOpen(false);
    setRefInitialTab('vocab');
    setTab(next);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            setActiveSession(null);
            setTab('home');
          }}
        >
          <img src="/icons/icon-192.png" alt="" className="brand-icon" />
          <div>
            <div className="brand-title">Italiano-Trainer</div>
            <div className="brand-sub">A1 → B2 · Kaffeebar</div>
          </div>
        </button>

        <nav className="desktop-nav" aria-label="Hauptnavigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${!activeSession && tab === item.id ? 'active' : ''}`}
                onClick={() => openTab(item.id)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="badge sync-badge"
            onClick={() => setSettingsOpen(true)}
            title="Cloud-Sync-Status"
          >
            <Cloud size={12} />
            <span>
              {cloudStatus === 'synced'
                ? 'Aktuell'
                : cloudStatus === 'syncing'
                  ? 'Speichert…'
                  : cloudStatus === 'offline'
                    ? 'Offline'
                    : 'Lokal'}
            </span>
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Einstellungen öffnen"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      <main className="app-main">
        {activeSession ? (
          <DailyMixSessionView
            key={activeSession.catchUpRound ?? 0}
            title={activeSession.title}
            exercises={activeSession.exercises}
            ttsSpeed={state.settings.ttsSpeed}
            autoSpeak={state.settings.autoSpeak}
            isLevelCheck={activeSession.isLevelCheck}
            catchUp={
              activeSession.catchUpRound
                ? { pendingCount: catchUpPending.length, onContinue: startCatchUp }
                : undefined
            }
            onRecordAnswer={(srsKey, isCorrect) => {
              triggerHaptic(isCorrect ? 'success' : 'error', state.settings.hapticsEnabled);
              if (activeSession.catchUpRound) {
                catchUp.update(countCatchUpAnswer(isCorrect));
                setState((prev) => recordCatchUpAnswer(prev, srsKey, isCorrect));
              } else {
                handleRecordAnswer(srsKey, isCorrect);
              }
            }}
            onMarkKnown={handleMarkKnown}
            onIntroduced={handleIntroduced}
            cafeMenu={state.cafeMenu}
            showTranscript={state.settings.showTranscriptInAudio}
            hapticsEnabled={state.settings.hapticsEnabled}
            onCompletePractice={handleCompletePassage}
            onCompleteCheck={handleCompleteCheck}
            onExit={() => setActiveSession(null)}
          />
        ) : examOpen ? (
          <ExamView
            defaultLevelFocus={state.settings.targetLevel}
            hapticsEnabled={state.settings.hapticsEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompleteExam={(level, percent) => handleCompletePassage(`exam:${level}`, percent, 100)}
            onExit={() => setExamOpen(false)}
          />
        ) : tab === 'home' ? (
          <HomeView
            catchUpCard={
              <CatchUpCard
                catchUp={catchUp}
                pendingText={describeCatchUpPending(catchUpPending)}
                pendingCount={catchUpPending.length}
                onStart={startCatchUp}
              />
            }
            todayStats={state.todayStats}
            history={state.history ?? {}}
            dailyGoal={state.settings.dailyGoal}
            streakDays={streakDays}
            targetLevel={state.settings.targetLevel}
            passedChecks={state.passedChecks}
            srs={state.srs}
            activeMenuCount={state.cafeMenu.filter((m) => m.active).length}
            onChangeTargetLevel={handleChangeTargetLevel}
            onStartDailyMix={startDailyMix}
            onStartQuick5={() => {
              const exercises = buildDailyMixSession(state.srs, 5, { levelFocus: state.settings.targetLevel });
              setActiveSession({ title: '5er-Sprint', exercises });
            }}
            onStartWeakDrill={() => {
              const exercises = buildWeakDrillSession(state.srs, state.settings.targetLevel, 10);
              const hasWeak = getWeakSrsCount(state.srs, state.settings.targetLevel) > 0;
              setActiveSession({
                title: hasWeak ? 'Schwächen üben' : 'Keine Schwächen offen: Tages-Mix',
                exercises,
              });
            }}
            onStartGuidedLesson={startGuidedLesson}
            onStartLevelCheck={startLevelCheck}
            onOpenExam={() => setExamOpen(true)}
            onOpenOrderSim={() => setTab('order')}
            onOpenSmalltalk={() => setTab('smalltalk')}
            onOpenGrammar={() => setTab('grammar')}
            onOpenMenu={() => {
              setRefInitialTab('menu');
              setTab('ref');
            }}
          />
        ) : tab === 'order' ? (
          <OrderSimulatorView
            menu={state.cafeMenu}
            defaultTtsSpeed={state.settings.ttsSpeed}
            showTranscriptDefault={state.settings.showTranscriptInAudio}
            initialDifficulty={state.settings.targetLevel === 'ALL' ? 'A1' : state.settings.targetLevel}
            autoSpeak={state.settings.autoSpeak}
            onRecordAnswer={handleRecordAnswer}
          />
        ) : tab === 'smalltalk' ? (
          <PracticeHubView
            defaultLevelFocus={state.settings.targetLevel}
            srs={state.srs}
            autoSpeak={state.settings.autoSpeak}
            ttsSpeed={state.settings.ttsSpeed}
            readingProgress={state.readingProgress ?? {}}
            hapticsEnabled={state.settings.hapticsEnabled}
            onRecordAnswer={handleRecordAnswer}
            onCompletePassage={handleCompletePassage}
            onOpenExam={() => setExamOpen(true)}
          />
        ) : tab === 'grammar' ? (
          <GrammarView
            defaultLevelFocus={state.settings.targetLevel}
            isBeginner={Object.keys(state.srs).length < 20}
            autoSpeak={state.settings.autoSpeak}
            ttsSpeed={state.settings.ttsSpeed}
            onRecordAnswer={handleRecordAnswer}
          />
        ) : (
          <ReferenceAndMenuView
            cafeMenu={state.cafeMenu}
            srs={state.srs}
            key={refInitialTab}
            initialTab={refInitialTab}
            onUpdateCafeMenu={handleUpdateCafeMenu}
            onToggleVocabKnown={(vocabId, known) =>
              setState((prev) => toggleVocabKnown(prev, vocabId, known))
            }
          />
        )}
      </main>

      <nav className="bottom-nav" aria-label="Mobile Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-nav-btn ${!activeSession && !examOpen && tab === item.id ? 'active' : ''}`}
              onClick={() => openTab(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={state.settings}
        onUpdateSettings={handleUpdateSettings}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetProgress={() => {
          setState((prev) => resetUserState(prev));
          setActiveSession(null);
          setExamOpen(false);
          setTab('home');
          setSettingsOpen(false);
        }}
        onCheckUpdates={handleCheckUpdates}
        user={user}
        dailySyncCode={dailySyncCode}
        resetHour={resetHour}
        onChangeResetHour={(nextHour) => {
          const nowIso = new Date().toISOString();
          saveDailyResetHourLocal(nextHour, nowIso);
          setResetHour(nextHour);
          setState((prev) => {
            if (prev.todayStats.answered === 0) {
              return { ...prev, todayStats: { ...prev.todayStats, date: getTodayIso() } };
            }
            return prev;
          });
          if (user) {
            void pushResetHourToNihongo(user.uid, dailySyncCode, nextHour, nowIso);
          }
        }}
        onRotateDailySyncCode={async () => {
          if (!user) return;
          const next = await rotateDailySyncCode(user.uid, dailySyncCode);
          setDailySyncCode(next);
        }}
        onSignInEmail={handleSignInEmail}
        onSignInGoogle={() => signInWithGoogleUnified()}
        onSignOut={() => signOutUnified()}
      />

      <UpdateBanner
        otaUpdate={otaUpdate}
        apkUpdate={apkUpdate}
        onDismissApk={() => {
          if (apkUpdate?.versionKey) {
            dismissedApkSessionRef.current = apkUpdate.versionKey;
            dismissApkUpdate(apkUpdate.versionKey);
          }
          setApkUpdate(null);
        }}
        onDismissOta={() => setOtaUpdate(null)}
      />
    </div>
  );
}
