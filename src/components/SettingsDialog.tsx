import { Capacitor } from '@capacitor/core';
import { User } from 'firebase/auth';
import { useState } from 'react';
import { APP_VERSION } from '../data/appMeta';
import { AppSettings, ColorSchemePreference } from '../types/italian';
import { getSystemPrefersDark } from '../utils/theme';
import { testItalianTts } from '../utils/tts';
import { ModalDialog } from './ModalDialog';
import { ResetProgressSection } from './ResetProgressSection';

function formatAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const code = (err as { code?: string })?.code ?? raw;
  if (code.includes('invalid-credential') || code.includes('user-not-found') || code.includes('wrong-password')) {
    return 'E-Mail oder Passwort ungültig. Noch kein Konto? Tippe zuerst auf „Registrieren“.';
  }
  if (code.includes('email-already-in-use')) {
    return 'Diese E-Mail ist bereits registriert – bitte auf „Anmelden“ tippen.';
  }
  if (code.includes('weak-password')) {
    return 'Passwort muss mindestens 6 Zeichen lang sein.';
  }
  if (code.includes('unauthorized-domain')) {
    return 'Diese Domain ist in Firebase Auth noch nicht freigeschaltet.';
  }
  if (code.includes('popup-closed-by-user')) {
    return 'Anmeldung abgebrochen.';
  }
  return err instanceof Error ? err.message : 'Anmeldung fehlgeschlagen.';
}

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportBackup: () => void;
  onImportBackup: (json: string) => void;
  onResetProgress: () => void;
  onCheckUpdates: () => Promise<string>;
  user: User | null;
  dailySyncCode: string | null;
  onRotateDailySyncCode: () => Promise<void>;
  resetHour: number;
  onChangeResetHour: (hour: number) => void;
  onSignInEmail: (email: string, pass: string, isRegister: boolean) => Promise<void>;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function SettingsDialog({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onResetProgress,
  onCheckUpdates,
  user,
  dailySyncCode,
  onRotateDailySyncCode,
  resetHour,
  onChangeResetHour,
  onSignInEmail,
  onSignInGoogle,
  onSignOut,
}: SettingsDialogProps) {
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);
  const [ttsTestMsg, setTtsTestMsg] = useState<string | null>(null);
  const [ttsTesting, setTtsTesting] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [copiedSync, setCopiedSync] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const systemDark = getSystemPrefersDark();

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportBackup(text);
      setUpdateMsg('Backup erfolgreich importiert.');
    } catch {
      setUpdateMsg('Fehler: Backup-Datei konnte nicht gelesen werden.');
    }
    e.target.value = '';
  };

  const handleAuthSubmit = async (isRegister: boolean) => {
    if (!authEmail.trim() || !authPass.trim()) {
      setAuthMsg('Bitte E-Mail und Passwort eingeben.');
      return;
    }
    setAuthBusy(true);
    setAuthMsg(null);
    try {
      await onSignInEmail(authEmail.trim(), authPass, isRegister);
      setAuthPass('');
      setAuthMsg(isRegister ? 'Konto erstellt und verbunden.' : 'Erfolgreich angemeldet.');
    } catch (err) {
      setAuthMsg(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <ModalDialog open={open} onClose={onClose} title="Einstellungen">
      <div>
        <div className="setting-row">
          <div>
            <strong>Tagesziel</strong>
            <div className="muted" style={{ fontSize: '0.8rem' }}>Aufgaben pro Tag</div>
          </div>
          <div className="segmented">
            {[10, 15, 20, 30].map((goal) => (
              <button
                key={goal}
                type="button"
                className={settings.dailyGoal === goal ? 'active' : ''}
                onClick={() => onUpdateSettings({ dailyGoal: goal })}
              >
                {goal}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <div>
            <strong>Tageswechsel (Reset)</strong>
            <div className="muted" style={{ fontSize: '0.78rem' }}>
              Synchronisiert sich automatisch mit Aufgabenliste &amp; allen Trainern.
            </div>
          </div>
          <select
            aria-label="Tageswechsel-Uhrzeit"
            value={resetHour}
            onChange={(e) => onChangeResetHour(Number(e.target.value))}
            style={{
              minHeight: 36,
              padding: '0 10px',
              borderRadius: 10,
              border: '1px solid var(--border, rgba(128,128,128,0.3))',
              background: 'var(--surface, transparent)',
              color: 'inherit',
              fontSize: '0.88rem',
            }}
          >
            {Array.from({ length: 24 }, (_, i) => (
              <option key={i} value={i}>
                {String(i).padStart(2, '0')}:00 Uhr
              </option>
            ))}
          </select>
        </div>

        <div className="setting-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <strong>Lernfokus (A1 → B2)</strong>
          <div className="segmented" style={{ width: '100%' }}>
            {([
              ['A1', 'A1'],
              ['A2', 'A2'],
              ['B1', 'B1'],
              ['B2', 'B2'],
              ['ALL', 'Alle'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                style={{ flex: 1 }}
                className={settings.targetLevel === id ? 'active' : ''}
                onClick={() => onUpdateSettings({ targetLevel: id })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <strong>Erscheinungsbild</strong>
          <div className="segmented" style={{ width: '100%' }}>
            {(
              [
                { id: 'system', label: `System (${systemDark ? 'Dunkel' : 'Hell'})` },
                { id: 'light', label: 'Hell' },
                { id: 'dark', label: 'Dunkel' },
              ] as { id: ColorSchemePreference; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                style={{ flex: 1 }}
                className={settings.colorScheme === opt.id ? 'active' : ''}
                onClick={() => onUpdateSettings({ colorScheme: opt.id })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <div>
            <strong>Sprachtempo (it-IT)</strong>
            <div className="muted" style={{ fontSize: '0.8rem' }}>Tempo beim Vorlesen</div>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={settings.ttsSpeed === 'slow' ? 'active' : ''}
              onClick={() => onUpdateSettings({ ttsSpeed: 'slow' })}
            >
              Langsam
            </button>
            <button
              type="button"
              className={settings.ttsSpeed === 'normal' ? 'active' : ''}
              onClick={() => onUpdateSettings({ ttsSpeed: 'normal' })}
            >
              Normal
            </button>
          </div>
        </div>

        <div className="setting-row">
          <div>
            <strong>Automatisch vorlesen</strong>
            <div className="muted" style={{ fontSize: '0.8rem' }}>
              Neue Wörter, Auswahl &amp; richtige Antworten vorlesen
            </div>
          </div>
          <button
            type="button"
            className="pill-toggle"
            aria-pressed={settings.autoSpeak}
            onClick={() => onUpdateSettings({ autoSpeak: !settings.autoSpeak })}
          >
            {settings.autoSpeak ? 'An' : 'Aus'}
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>Vibration bei Antwort</strong>
            <div className="muted" style={{ fontSize: '0.82rem' }}>
              Kurzes Feedback am Handy bei richtig oder falsch.
            </div>
          </div>
          <button
            type="button"
            className="pill-toggle"
            aria-pressed={settings.hapticsEnabled}
            onClick={() => onUpdateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
          >
            {settings.hapticsEnabled ? 'An' : 'Aus'}
          </button>
        </div>

        <div className="stack" style={{ gap: 6 }}>
          <button
            type="button"
            className="btn-secondary"
            disabled={ttsTesting}
            onClick={async () => {
              setTtsTesting(true);
              setTtsTestMsg(null);
              const res = await testItalianTts(settings.ttsSpeed);
              setTtsTestMsg(res.message);
              setTtsTesting(false);
            }}
          >
            {ttsTesting ? 'Teste Sprachausgabe…' : 'Sprachausgabe testen (it-IT)'}
          </button>
          {ttsTestMsg && (
            <div className="muted" style={{ fontSize: '0.8rem', lineHeight: 1.4 }}>
              {ttsTestMsg}
            </div>
          )}
        </div>
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">Firebase Cloud-Sync &amp; Konto</div>
        <div className="auth-box">
          {user ? (
            <div className="space-between" style={{ flexWrap: 'wrap' }}>
              <span className="muted" style={{ fontSize: '0.84rem' }}>
                Verbunden als <strong>{user.email || 'Nutzer'}</strong>
              </span>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: 36, fontSize: '0.82rem' }}
                onClick={() => void onSignOut()}
              >
                Abmelden
              </button>
            </div>
          ) : (
            <div className="stack" style={{ gap: 8 }}>
              <input
                type="email"
                className="auth-input"
                placeholder="E-Mail"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                autoComplete="email"
              />
              <input
                type="password"
                className="auth-input"
                placeholder="Passwort"
                value={authPass}
                onChange={(e) => setAuthPass(e.target.value)}
                autoComplete="current-password"
              />
              <div className="row" style={{ gap: 8 }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: 1, minHeight: 38, fontSize: '0.84rem' }}
                  disabled={authBusy}
                  onClick={() => void handleAuthSubmit(false)}
                >
                  Anmelden
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, minHeight: 38, fontSize: '0.84rem' }}
                  disabled={authBusy}
                  onClick={() => void handleAuthSubmit(true)}
                >
                  Registrieren
                </button>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: 38, fontSize: '0.84rem' }}
                disabled={authBusy}
                onClick={() => {
                  setAuthBusy(true);
                  setAuthMsg(null);
                  onSignInGoogle()
                    .then(() => setAuthMsg('Mit Google verbunden.'))
                    .catch((e) => setAuthMsg(formatAuthError(e)))
                    .finally(() => setAuthBusy(false));
                }}
              >
                Mit Google anmelden
              </button>
              {Capacitor.isNativePlatform() && (
                <div className="muted" style={{ fontSize: '0.75rem' }}>
                  Natives Google-Login über Capacitor Firebase Auth (oder E-Mail &amp; Passwort).
                </div>
              )}
            </div>
          )}
          {authMsg && <div className="muted" style={{ fontSize: '0.8rem' }}>{authMsg}</div>}
          {user && (
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="space-between" style={{ flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.82rem' }}>Aufgabenliste-Sync-Code</strong>
                <div className="row" style={{ gap: 6 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ minHeight: 30, padding: '0 10px', fontSize: '0.76rem' }}
                    disabled={!dailySyncCode}
                    onClick={() => {
                      if (!dailySyncCode) return;
                      void navigator.clipboard?.writeText(dailySyncCode).then(() => {
                        setCopiedSync(true);
                        setTimeout(() => setCopiedSync(false), 2000);
                      });
                    }}
                  >
                    {copiedSync ? 'Kopiert ✓' : 'Kopieren'}
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ minHeight: 30, padding: '0 8px', fontSize: '0.76rem' }}
                    onClick={() => {
                      if (window.confirm('Neuen Sync-Code erzeugen?')) {
                        void onRotateDailySyncCode();
                      }
                    }}
                  >
                    Neu
                  </button>
                </div>
              </div>
              <code style={{ fontSize: '0.75rem', wordBreak: 'break-all' }}>
                {dailySyncCode || 'Wird erstellt…'}
              </code>
            </div>
          )}
        </div>
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">App &amp; Updates</div>
        <div className="space-between">
          <span className="muted">Version {APP_VERSION}</span>
          <button
            type="button"
            className="btn-secondary"
            style={{ minHeight: 38, fontSize: '0.84rem' }}
            onClick={async () => {
              setUpdateMsg('Prüfe …');
              setUpdateMsg(await onCheckUpdates());
            }}
          >
            Auf Updates prüfen
          </button>
        </div>
        {updateMsg && <div className="muted" style={{ fontSize: '0.82rem' }}>{updateMsg}</div>}
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">Daten &amp; Backup</div>
        <div className="row-wrap">
          <button type="button" className="btn-secondary" onClick={onExportBackup}>
            Backup exportieren
          </button>
          <label className="btn-secondary" style={{ cursor: 'pointer' }}>
            Backup importieren
            <input type="file" accept="application/json" className="visually-hidden" onChange={handleImportFile} />
          </label>
        </div>
      </div>

      {open && (
        <ResetProgressSection signedIn={!!user} onExportBackup={onExportBackup} onReset={onResetProgress} />
      )}
    </ModalDialog>
  );
}
