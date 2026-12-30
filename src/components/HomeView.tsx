import { type ReactNode, useState } from 'react';
import { Award, BookOpen, Coffee, Flame, GraduationCap, MessageCircle, Play, Sparkles, Target, Zap } from 'lucide-react';
import { GRAMMAR_BANK } from '../data/grammarBank';
import { MODULES } from '../data/modules';
import { VERB_BANK } from '../data/verbBank';
import { CefrLevel, DailyStats, HistoryDayStats, LevelFocus, SrsEntry } from '../types/italian';
import {
  getDueSrsCount,
  getLevelReadiness,
  getModuleProgress,
  getNextRecommendedModule,
  getTodayIso,
  getWeakSrsCount,
} from '../utils/srsEngine';
import { WeeklySummaryStrip } from './WeeklySummaryStrip';

interface HomeViewProps {
  catchUpCard: ReactNode;
  todayStats: DailyStats;
  history: Record<string, HistoryDayStats>;
  dailyGoal: number;
  streakDays: number;
  targetLevel: LevelFocus;
  passedChecks: CefrLevel[];
  srs: Record<string, SrsEntry>;
  activeMenuCount: number;
  onChangeTargetLevel: (level: LevelFocus) => void;
  onStartGuidedLesson: (moduleId: string, reviewFocus?: LevelFocus) => void;
  onStartDailyMix: (moduleId?: string) => void;
  onStartQuick5: () => void;
  onStartWeakDrill: () => void;
  onStartLevelCheck: (level: CefrLevel) => void;
  onOpenExam: () => void;
  onOpenOrderSim: () => void;
  onOpenSmalltalk: () => void;
  onOpenGrammar: () => void;
  onOpenMenu: () => void;
}

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];

export function HomeView({
  catchUpCard,
  todayStats,
  history,
  dailyGoal,
  streakDays,
  targetLevel,
  passedChecks,
  srs,
  activeMenuCount,
  onChangeTargetLevel,
  onStartGuidedLesson,
  onStartDailyMix,
  onStartQuick5,
  onStartWeakDrill,
  onStartLevelCheck,
  onOpenExam,
  onOpenOrderSim,
  onOpenSmalltalk,
  onOpenGrammar,
  onOpenMenu,
}: HomeViewProps) {
  const [moduleLevelTab, setModuleLevelTab] = useState<CefrLevel>(
    targetLevel === 'ALL' ? 'A1' : targetLevel,
  );

  const goalPct = Math.min(100, Math.round((todayStats.answered / Math.max(1, dailyGoal)) * 100));
  const goalDone = todayStats.answered >= dailyGoal;
  const accuracy =
    todayStats.answered > 0
      ? Math.round((todayStats.correct / todayStats.answered) * 100)
      : 0;

  const isBrandNew = Object.keys(srs).length === 0;
  const nextMod = getNextRecommendedModule(targetLevel, srs);
  const dueCount = getDueSrsCount(srs, targetLevel);
  const weakCount = getWeakSrsCount(srs, targetLevel);
  const visibleModules = MODULES.filter((m) => m.level === moduleLevelTab);

  return (
    <div className="stack" style={{ gap: 22 }}>
      {catchUpCard}
      <section className="hero-card">
        <div className="space-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div className="stack" style={{ gap: 6 }}>
            <span className="eyebrow">A1 → B2 · Kaffeebar &amp; Alltag</span>
            <h1 className="display-title">
              {goalDone
                ? 'Bravissimo! Tagesziel erreicht.'
                : isBrandNew
                  ? 'Bei 0 starten — Schritt für Schritt.'
                  : 'Ciao! Bereit für heute?'}
            </h1>
            <p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
              {isBrandNew
                ? 'Erst Bausteine, Pronomen & Satzbau mit Aussprache verstehen — danach sofort aktiv Sätze bauen.'
                : `${todayStats.answered} von ${dailyGoal} Aufgaben geschafft${todayStats.answered > 0 ? ` · ${accuracy}% richtig` : ''}`}
            </p>
          </div>
          <span className="badge crema" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
            <Flame size={14} /> {streakDays} {streakDays === 1 ? 'Tag' : 'Tage'} Streak
          </span>
        </div>

        <div className="progress-track" aria-label={`Tagesziel: ${goalPct}%`}>
          <div className={`progress-fill ${goalDone ? 'sage' : ''}`} style={{ width: `${goalPct}%` }} />
        </div>

        <div className="space-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="segmented" role="group" aria-label="Lernfokus">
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
                className={targetLevel === id ? 'active' : ''}
                onClick={() => {
                  onChangeTargetLevel(id);
                  if (id !== 'ALL') setModuleLevelTab(id);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="row-wrap">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onStartGuidedLesson(nextMod.id, targetLevel)}
            >
              <Play size={16} />
              <span>Lektion: {nextMod.title} ({nextMod.level})</span>
            </button>
            <button type="button" className="btn-secondary" onClick={() => onStartDailyMix()}>
              <span>{dueCount > 0 ? `Tages-Mix (${dueCount} fällig)` : 'Tages-Mix'}</span>
            </button>
          </div>
        </div>

        <div className="row-wrap" style={{ gap: 8, paddingTop: 4 }}>
          <button
            type="button"
            className="chip"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px' }}
            onClick={onStartQuick5}
          >
            <Zap size={14} /> <span>5er-Sprint</span>
          </button>
          <button
            type="button"
            className="chip"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px' }}
            onClick={onStartWeakDrill}
          >
            <Target size={14} /> <span>{weakCount > 0 ? `Schwächen üben (${weakCount})` : 'Schwächen üben'}</span>
          </button>
        </div>
      </section>

      <WeeklySummaryStrip
        history={history}
        todayKey={getTodayIso()}
        dailyGoal={dailyGoal}
      />

      {isBrandNew && (
        <section className="card stack" style={{ gap: 8, borderColor: 'var(--sage)' }}>
          <div className="eyebrow" style={{ color: 'var(--sage)' }}>So lernst du komplett von 0</div>
          <div style={{ fontSize: '0.9rem', lineHeight: 1.55 }}>
            <strong>1. Bausteine &amp; Satzbau zuerst:</strong> Jede Stufe startet mit Grundwörtern,
            Pronomen und Grammatik-Strukturen — ganze Sätze bekommst du mit Wort-für-Wort-Aufschlüsselung.
            <br />
            <strong>2. Sofort aktiv anwenden:</strong> Danach baust du eigene Sätze im Satz-Puzzle und
            übst mit italienischer Sprachausgabe (Normal &amp; Langsam).
            <br />
            <strong>3. Stufe abschließen:</strong> Arbeite dich von A1 → A2 → B1 → B2 mit
            jeweils 20-Aufgaben-Meilenstein-Checks hoch.
          </div>
        </section>
      )}

      {/* 4 CEFR Meilenstein-Karten */}
      <section className="stack" style={{ gap: 10 }}>
        <div>
          <div className="eyebrow">Dein Weg: A1 → A2 → B1 → B2</div>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.8rem' }}>
            Vokabeln und Grammatik zählen erst, wenn du sie kannst: dreimal richtig oder als gekonnt abgehakt.
          </p>
        </div>
        <div className="level-grid">
          {LEVELS.map((lv) => {
            const st = getLevelReadiness(lv, srs);
            const passed = passedChecks.includes(lv);
            return (
              <article key={lv} className="card stack" style={{ gap: 10 }}>
                <div className="space-between">
                  <div className="row" style={{ gap: 8 }}>
                    <span className="badge accent">Stufe {lv}</span>
                    {passed && (
                      <span className="badge sage">
                        <Award size={12} /> Bestanden
                      </span>
                    )}
                  </div>
                  <strong style={{ fontSize: '0.9rem' }}>{st.percent}%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill sage" style={{ width: `${st.percent}%` }} />
                </div>
                <div className="muted" style={{ fontSize: '0.78rem' }}>
                  Vokabeln {st.vocabLearned}/{st.vocabTotal} · Grammatik {st.grammarLearned}/{st.grammarTotal} · Dialoge {st.dialoguesLearned}/{st.dialoguesTotal} · Texte {st.readingsLearned}/{st.readingsTotal}
                </div>
                <button
                  type="button"
                  className={passed ? 'btn-secondary' : 'btn-primary'}
                  style={{ minHeight: 38, fontSize: '0.84rem' }}
                  onClick={() => onStartLevelCheck(lv)}
                >
                  <Award size={15} />
                  <span>{lv}-Check starten (20 Aufgaben)</span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="card stack" style={{ gap: 10 }}>
        <div>
          <div className="eyebrow">Prüfungssimulation A1 bis B1</div>
          <h2 style={{ margin: '4px 0 0', fontSize: '1.1rem' }}>Jedes Mal eine neue Prüfung</h2>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.88rem' }}>
            Hören, Lesen, Grammatik, Schreiben und Sprechen, als ganze Prüfung oder einzeln.
          </p>
        </div>
        <button type="button" className="btn-primary" style={{ alignSelf: 'flex-start' }} onClick={onOpenExam}>
          <GraduationCap size={16} /> <span>Prüfung starten</span>
        </button>
      </section>

      <section className="stack" style={{ gap: 10 }}>
        <div className="eyebrow">Trainingsmodi</div>
        <div className="quick-grid">
          <button type="button" className="quick-tile" onClick={onOpenOrderSim}>
            <Coffee size={20} color="var(--accent)" />
            <strong>Bestell-Simulator</strong>
            <span>{activeMenuCount} Produkte · A1–B2</span>
          </button>
          <button type="button" className="quick-tile" onClick={onOpenSmalltalk}>
            <MessageCircle size={20} color="var(--sage)" />
            <strong>Praxis-Studio</strong>
            <span>Sprechen, Hören, Lesen &amp; Schreiben</span>
          </button>
          <button type="button" className="quick-tile" onClick={onOpenGrammar}>
            <BookOpen size={20} color="var(--crema)" />
            <strong>Grammatik &amp; Verben</strong>
            <span>{GRAMMAR_BANK.length} Regeln &amp; {VERB_BANK.length} Verben</span>
          </button>
          <button type="button" className="quick-tile" onClick={onOpenMenu}>
            <Sparkles size={20} color="var(--accent)" />
            <strong>Unsere Speisekarte</strong>
            <span>Produkte &amp; Preise pflegen</span>
          </button>
        </div>
      </section>

      <section className="stack" style={{ gap: 10 }}>
        <div className="space-between" style={{ flexWrap: 'wrap' }}>
          <div className="eyebrow">{MODULES.length} Module nach GER-Stufe</div>
          <div className="row-wrap" style={{ gap: 6 }}>
            {LEVELS.map((lv) => (
              <button
                key={lv}
                type="button"
                className={`chip ${moduleLevelTab === lv ? 'active' : ''}`}
                onClick={() => setModuleLevelTab(lv)}
              >
                {lv} ({MODULES.filter((m) => m.level === lv).length})
              </button>
            ))}
          </div>
        </div>
        <div className="module-grid">
          {visibleModules.map((mod) => {
            const prog = getModuleProgress(mod.id, srs);
            return (
              <article key={mod.id} className="card stack" style={{ gap: 10 }}>
                <div className="space-between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
                      <span className="badge accent">{mod.level}</span>
                      <span className="badge">
                        {mod.track === 'kaffeebar'
                          ? 'Kaffeebar'
                          : mod.track === 'smalltalk'
                            ? 'Smalltalk'
                            : mod.track === 'grammatik'
                              ? 'Grammatik'
                              : 'Alltag'}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1rem' }}>{mod.title}</h3>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>{mod.subtitle}</div>
                  </div>
                  <span className="muted" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                    {prog.percent}%
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill sage" style={{ width: `${prog.percent}%` }} />
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ minHeight: 38, fontSize: '0.84rem' }}
                  onClick={() => onStartGuidedLesson(mod.id)}
                >
                  Lektion lernen ({prog.learned}/{prog.total})
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
